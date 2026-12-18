#!/usr/bin/perl
# The staff login banner: shown only while the gatekeeper socket exists,
# carries the mascot, and keeps accented text intact.
use Modern::Perl;
use Test::More;
use File::Temp qw( tempdir );
use FindBin;
use IO::Socket::UNIX;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use Koha::Plugin::Com::LightwaveLibrary::Sentinel;

my $root = tempdir( CLEANUP => 1 );
mkdir "$root/ui";
system 'cp', "$FindBin::Bin/../../ui/src/assets/mascot.svg", "$root/ui/";

my $sock_dir = "/var/lib/koha/ks-banner-test-$$/sentinel";
my $P = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel';
{
    no strict 'refs'; no warnings 'redefine', 'once';
    *{"${P}::instance_name"} = sub { "ks-banner-test-$$" };
    *{"${P}::bundle_path"}   = sub { $root };
}
my $p = bless {}, $P;

is $p->intranet_js, '', 'nothing while the gatekeeper is not running';

SKIP: {
    system( 'mkdir', '-p', $sock_dir ) == 0 or skip 'cannot create /var/lib/koha', 5;
    my $s = IO::Socket::UNIX->new( Local => "$sock_dir/gate.sock", Listen => 1 )
      or skip 'cannot create socket', 5;
    my $js = $p->intranet_js;
    like $js,   qr/main_auth/,                    'only acts on the login page';
    like $js,   qr{data:image/svg\+xml;base64,},  'mascot is embedded';
    like $js,   qr/cat\\u00e1logo/,               'Spanish accents encoded once, not twice';
    unlike $js, qr/\\u00c3/,                      'no double-encoded UTF-8';
    like $js,   qr/textContent/,                  'text set safely';
    close $s;
    system 'rm', '-rf', "/var/lib/koha/ks-banner-test-$$";
}
done_testing;
