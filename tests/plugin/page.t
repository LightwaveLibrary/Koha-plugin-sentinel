#!/usr/bin/perl
# Renders page.tt with Template Toolkit and stand-ins for Koha's staff
# includes, then checks the dashboard is inlined whole (it must not depend on
# Koha serving a static file) and the strings are present. With a Chromium
# available (KS_CHROME), also opens the page and checks the app mounts.
use strict;
use warnings;
use FindBin;
use Test::More;
use JSON::PP;

BEGIN { eval { require Template; 1 } or plan skip_all => 'Template Toolkit is not installed' }

package Koha::Template::Plugin::To {
    use parent 'Template::Plugin';
    sub json { my $j = JSON::PP->new->allow_nonref(1)->encode( $_[1] ); $j =~ s/^"|"$//g; $j }
}
$INC{"Koha/Template/Plugin/To.pm"} = __FILE__;
package Koha::Template::Plugin::raw { use parent "Template::Plugin::Filter"; sub filter { $_[1] } }
$INC{"Koha/Template/Plugin/raw.pm"} = __FILE__;
package main;

my $dir  = "$FindBin::Bin/../../Koha/Plugin/Com/LightwaveLibrary/Sentinel";
my $tmpl = "$FindBin::Bin/stubs/koha-tmpl";
my $tt   = Template->new( { ABSOLUTE => 1, ENCODING => 'UTF-8', INCLUDE_PATH => $tmpl, PRE_PROCESS => 'html_helpers.inc',
        PLUGIN_BASE => 'Koha::Template::Plugin', FILTERS => { raw => sub { $_[0] } } } ) or die Template->error;

my $out = '';
$tt->process( "$dir/page.tt",
    { LANG => 'es-ES', PLUGIN_DIR => $dir, raw => 'raw', sentinel_view => 'settings', sentinel_api => '/api/v1/contrib/sentinel',
      sentinel_version => '0.0.0', sentinel_instance => 'test' }, \$out ) or die $tt->error;

open my $fh, '<:encoding(UTF-8)', "$dir/ui/sentinel.js" or die $!;
my $js = do { local $/; <$fh> };
my $at = index( $out, "<script type=\"module\">" ); my $got = $at < 0 ? "" : substr( $out, $at + 22, length $js );
ok( $got eq $js, 'dashboard script is inlined whole' );
unlike( $js, qr/[^\x00-\x7f]/, 'script is pure ASCII (INSERT does not decode)' );
like( $out, qr/<style>\.legend/, 'dashboard styles are inlined' );
unlike( $out, qr{static/ui/sentinel}, 'no dependency on the static file route' );
like( $out, qr/id="ks-i18n">\{.*"save":"Guardar cambios"/s, 'Spanish strings handed to the app' );
like( $out, qr/data-instance="test"/, 'instance passed' );

if ( my $chrome = $ENV{KS_CHROME} ) {
    my $file = "/tmp/ks-page-test.html";
    open my $w, '>:encoding(UTF-8)', $file or die $!;
    print {$w} $out;
    close $w;
    my $dom = `"$chrome" --headless=new --no-sandbox --disable-gpu --virtual-time-budget=3000 --dump-dom file://$file 2>/dev/null`;
    like( $dom, qr/Koha Sentinel/, 'app mounted in Chromium' );
    like( $dom, qr/No se pudo contactar con Koha/, 'mounted in Spanish and reports the missing API' );
}

done_testing;
