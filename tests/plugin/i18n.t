#!/usr/bin/perl
# Renders Sentinel/i18n.tt the way Koha does (Template Toolkit, ABSOLUTE
# paths, LANG and PLUGIN_DIR set) and checks the strings the Svelte app gets.
use strict;
use warnings;
use utf8;
use FindBin;
use Test::More;
use JSON::PP;

BEGIN {
    eval { require Template; 1 } or plan skip_all => 'Template Toolkit is not installed';
}

# Stand-in for Koha::Template::Plugin::To, copied in behaviour from Koha.
package Koha::Template::Plugin::To {
    use parent 'Template::Plugin';
    sub json {
        my ( $self, $value ) = @_;
        my $json = JSON::PP->new->allow_nonref(1)->encode($value);
        $json =~ s/^"|"$//g;
        $json =~ s/\\r/\\\\r/g;
        $json =~ s/\\n/\\\\n/g;
        $json =~ s/\\f/\\\\f/g;
        $json =~ s/\\t/\\\\t/g;
        return $json;
    }
}
$INC{"Koha/Template/Plugin/To.pm"} = __FILE__;
package main;

my $dir = "$FindBin::Bin/../../Koha/Plugin/Com/LightwaveLibrary/Sentinel";
my $tt  = Template->new( { ABSOLUTE => 1, ENCODING => 'UTF-8', PLUGIN_BASE => 'Koha::Template::Plugin',
        FILTERS => { raw => sub { $_[0] } } } ) or die Template->error;

sub render {
    my ($lang) = @_;
    my $out = '';
    $tt->process( "$dir/i18n.tt", { LANG => $lang, PLUGIN_DIR => $dir, raw => "raw" }, \$out ) or die $tt->error;
    my ($json) = $out =~ m{<script type="application/json" id="ks-i18n">(.*?)</script>}s or die "no JSON in output";
    return JSON::PP->new->decode($json);
}

my $en = render('en');
ok( keys %$en > 300, 'English catalogue loads (' . scalar( keys %$en ) . ' keys)' );
is( $en->{save}, 'Save changes', 'English string' );
is( $en->{f_path_re_help} =~ /\\\.pl\$/ ? 1 : 0, 1, 'backslashes survive To.json' );

my %expect = ( 'es-ES' => [ save => 'Guardar cambios' ], 'fr-FR' => [ save => 'Enregistrer les modifications' ],
    'fr-CA' => [ save => 'Enregistrer les modifications' ], 'cy-GB' => [ save => "Cadw'r newidiadau" ],
    gd => [ save => 'Sàbhail na h-atharraichean' ], ga => [ save => 'Sábháil na hathruithe' ] );
for my $lang ( sort keys %expect ) {
    my $t = render($lang);
    my ( $k, $v ) = @{ $expect{$lang} };
    is( $t->{$k}, $v, "$lang: translated" );
    is( scalar( keys %$t ), scalar( keys %$en ), "$lang: same keys as English" );
}

my $xx = render('xx-YY');
is( $xx->{save}, 'Save changes', 'unknown language falls back to English' );

# Every translation file: same keys and placeholders as English, no strings
# that To.json would mangle (\n \r \t \f) or that could close the script tag.
opendir my $dh, "$dir/i18n" or die $!;
for my $file ( sort grep { /^[a-z]{2,3}(?:-[A-Za-z]+)?\.inc$/ } readdir $dh ) {
    ( my $lang = $file ) =~ s/\.inc$//;
    my $only = '';
    $tt->process( \"[% PROCESS \"$dir/i18n/$file\" %]", { T => {} }, \$only ) or die $tt->error;
    my $t = render($lang);
    my @bad = grep { join( ',', sort $en->{$_} =~ /\{(\w+)\}/g ) ne join( ',', sort $t->{$_} =~ /\{(\w+)\}/g ) } keys %$en;
    is_deeply( \@bad, [], "$file: placeholders match English" );
}
my @mangle = grep { $en->{$_} =~ /\\[nrtf]|<\// } keys %$en;
is_deeply( \@mangle, [], 'no strings To.json would mangle' );

# Every key the Svelte source asks for exists in English.
my %used;
for my $src ( glob("$FindBin::Bin/../../ui/src/*.svelte $FindBin::Bin/../../ui/src/lib/*.svelte $FindBin::Bin/../../ui/src/lib/*.js") ) {
    open my $fh, '<:encoding(UTF-8)', $src or die $!;
    local $/;
    my $code = <$fh>;
    $used{$_} = 1 for $code =~ /\bT\("(\w+)"/g, $code =~ /\bkey: "(act_\w+)"/g, $code =~ /\? "(\w+)" : "(\w+)", \{/g;
}
delete $used{key};    # the example in lib/i18n.js
my @unknown = grep { !exists $en->{$_} } sort keys %used;
is_deeply( \@unknown, [], 'every key used by the dashboard is in default.inc (' . scalar( keys %used ) . ' used)' );

done_testing;
