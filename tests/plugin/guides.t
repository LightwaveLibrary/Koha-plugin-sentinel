#!/usr/bin/perl
# The owner's manual and quick start guide: built, opened through the plugin's
# own page, and showing the same emergency commands as the Setup tab.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use Test::More;

BEGIN {
    for my $m (qw( Modern::Perl JSON Try::Tiny )) {
        eval "require $m; 1" or plan skip_all => "$m is not installed";
    }
    plan skip_all => 'node is not installed' if system('node --version >/dev/null 2>&1');
}

my $root = "$FindBin::Bin/../..";
is( system( 'node', "$root/scripts/build-guides.mjs" ), 0, 'guides build' ) or BAIL_OUT('no guides');

my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel';
use_ok($class);
$ENV{KOHA_CONF} = '/etc/koha/sites/riverside/koha-conf.xml';

package Test::CGI { sub new { bless { guide => $_[1] }, $_[0] } sub param { $_[0]{ $_[1] } } }
my ( $sent, $template );
{
    no warnings qw( once redefine );
    *Koha::Plugins::Base::bundle_path  = sub { "$root/Koha/Plugin/Com/LightwaveLibrary/Sentinel" };
    *Koha::Plugins::Base::output_html  = sub { $sent = $_[1] };
    *Koha::Plugins::Base::get_template = sub { $template = bless {}, 'Test::Template' };
    *Test::Template::param  = sub { my $self = shift; %$self = ( %$self, @_ ) };
    *Test::Template::output = sub { 'dashboard' };
}
sub open_page {
    my ( $method, $guide ) = @_;
    $class->new( { cgi => Test::CGI->new($guide) } )->$method;
    return $sent;
}

my %title = ( 'quick-start' => 'Koha Sentinel quick start', 'owners-manual' => "Koha Sentinel owner's manual" );
for my $method (qw( tool configure )) {
    for my $guide ( sort keys %title ) {
        my $html = open_page( $method, $guide );
        like( $html, qr/<title>\Q$title{$guide}\E</, "$method: $guide opens" );
        like( $html, qr/For version \Q$Koha::Plugin::Com::LightwaveLibrary::Sentinel::VERSION\E\./, "$method: $guide names this version" );
        like( $html, qr/<input id="inst" value="riverside"/, "$method: $guide has the instance name" );
        my ($other) = grep { $_ ne $guide } keys %title;
        like( $html, qr{href="/cgi-bin/koha/plugins/run\.pl\?class=\Q$class\E&amp;method=$method&amp;guide=$other"}, "$method: $guide links to the other one" );
        unlike( $html, qr/href="koha-sentinel-/, "$method: $guide has no link by file name" );
    }
}
for my $guide ( undef, '', 'nope', '../page.tt' ) {
    is( open_page( 'configure', $guide ), 'dashboard', 'guide=' . ( $guide // '(none)' ) . ' shows the dashboard' );
}
is( $template->{sentinel_guides}, "/cgi-bin/koha/plugins/run.pl?class=$class&method=configure&guide=", 'the dashboard gets the address of the guides' );

my $commands = $class->new( {} )->gatekeeper->emergency_commands;
for my $guide ( sort keys %title ) {
    my $text = open_page( 'configure', $guide );
    $text =~ s/<span class="inst">INSTANCE<\/span>/riverside/g;
    $text =~ s/&lt;/</g; $text =~ s/&gt;/>/g; $text =~ s/&amp;/&/g;
    ok( index( $text, $_ ) >= 0, "$guide: has the emergency command " . substr( $_, 0, 40 ) ) for grep { /^sudo/ } split /\n/, $commands;
}

done_testing;
