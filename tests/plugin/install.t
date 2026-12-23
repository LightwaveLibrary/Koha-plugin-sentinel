#!/usr/bin/perl
# Uploading the plugin installs and updates the gatekeeper. Koha calls
# install() and upgrade() from inside new(), before bundle_path is set, so
# this runs the real plugin over a base class that does the same. Also: the
# settings follow the command-line emergency switch.
#   SENTINEL_BIN=target/debug/koha-sentinel prove tests/plugin/install.t
use strict;
use warnings;
use File::Copy qw( copy );
use File::Path qw( make_path );
use File::Temp qw( tempdir );
use FindBin;
use JSON::PP qw( decode_json encode_json );
use Test::More;

my ( $repo, $bin, $tmp );

BEGIN {
    $repo = "$FindBin::Bin/../..";
    $bin  = $ENV{SENTINEL_BIN} // "$repo/target/debug/koha-sentinel";
    plan skip_all => "no gatekeeper binary at $bin" unless -x $bin;
    for my $m (qw( Try::Tiny Modern::Perl )) { eval "require $m; 1" or plan skip_all => "$m is not installed" }

    # The plugin as Koha unpacks it: the binary beside the modules.
    $tmp = tempdir( CLEANUP => 1 );
    my $dir = 'Koha/Plugin/Com/LightwaveLibrary';
    my $machine = ( POSIX::uname() )[4] =~ /arm64|aarch64/ ? 'aarch64' : 'x86_64';
    make_path("$tmp/plugins/$dir/Sentinel/bin/$machine");
    copy( "$repo/$dir/Sentinel.pm", "$tmp/plugins/$dir/" ) or die $!;
    copy( $_, "$tmp/plugins/$dir/Sentinel/" ) or die $! for glob "$repo/$dir/Sentinel/*.pm";
    copy( $bin, "$tmp/plugins/$dir/Sentinel/bin/$machine/koha-sentinel" ) or die $!;
}
use POSIX ();
use lib "$FindBin::Bin/stubs";
use lib "$tmp/plugins";

my ( %data, $hook );
{
    require Koha::Plugins::Base;
    no warnings 'redefine';
    *Koha::Plugins::Base::new = sub {
        my ( $class, $args ) = @_;
        my $self = bless {%$args}, $class;
        if ( my $h = $hook ) { undef $hook; $self->$h }
        $self->{_bundle_path} = "$tmp/plugins/Koha/Plugin/Com/LightwaveLibrary/Sentinel";
        return $self;
    };
    *Koha::Plugins::Base::bundle_path   = sub { $_[0]{_bundle_path} };
    *Koha::Plugins::Base::retrieve_data = sub { $data{ $_[1] } };
    *Koha::Plugins::Base::store_data    = sub { %data = ( %data, %{ $_[1] } ); 1 };
}
require Koha::Plugin::Com::LightwaveLibrary::Sentinel;
my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel';
my $gate  = "${class}::Gatekeeper";
{
    no strict 'refs';
    no warnings 'redefine';
    my $new = $gate->can('new');
    *{"${gate}::new"} = sub { my $c = shift; $new->( $c, @_, state_dir => "$tmp/state", plack_sock => "$tmp/plack.sock" ) };
}
$ENV{KOHA_CONF} = '/etc/koha/sites/demo/koha-conf.xml';
my @warned;
local $SIG{__WARN__} = sub { push @warned, @_ };

$hook = 'install';
my $plugin  = $class->new( {} );
my $version = $plugin->gatekeeper->installed_version;
is_deeply( \@warned, [], 'installing the plugin warns of nothing' );
ok( $version, 'and installs the gatekeeper: ' . ( $version // 'none' ) );
ok( $plugin->gatekeeper->has_config, 'with settings in place' );

# An older gatekeeper is installed; the new plugin is uploaded over it.
unlink "$tmp/state/bin/current";
open my $fh, '>', "$tmp/state/bin/koha-sentinel-0.1.27" or die $!;
print {$fh} "#!/bin/sh\necho koha-sentinel 0.1.27\n";
close $fh;
chmod 0755, "$tmp/state/bin/koha-sentinel-0.1.27";
symlink 'koha-sentinel-0.1.27', "$tmp/state/bin/current";
is( $plugin->gatekeeper->installed_version, '0.1.27', 'an older gatekeeper is installed' );
$hook   = 'upgrade';
$plugin = $class->new( {} );
is( $plugin->gatekeeper->installed_version, $version, "upgrading the plugin updates it to $version" );
is_deeply( \@warned, [], 'without warnings' );

# Emergency switch, then back on from the Settings page.
my $settings = $plugin->settings;
$settings->{server}{mode} = 'enforce';
$plugin->save_settings($settings);
is( $plugin->settings->{server}{mode}, 'enforce', 'protecting' );
my $config = $plugin->gatekeeper->config_path;
is( system( "$bin emergency-off --config $config >/dev/null" ), 0, 'emergency switch used' );
is( decode_json( $data{settings} )->{server}{mode}, 'enforce', "Koha's own copy does not know" );
is( $plugin->settings->{server}{mode}, 'off', 'but the Settings page is told Off' );
$plugin->deploy_gatekeeper;
is( $plugin->settings->{server}{mode}, 'off', 'an update leaves it off' );
$settings = $plugin->settings;
$settings->{server}{mode} = 'enforce';
$plugin->save_settings($settings);
is( $plugin->settings->{server}{mode}, 'enforce', 'choosing Protect and saving switches it on again' );
is( decode_json( do { local ( @ARGV, $/ ) = ($config); <> } )->{server}{mode}, 'enforce', "in the gatekeeper's file too" );

# An update that stopped half way is finished when the Setup page is opened.
unlink "$tmp/state/bin/current";
open $fh, '>', "$tmp/state/bin/koha-sentinel-0.1.27" or die $!;
print {$fh} "#!/bin/sh\necho koha-sentinel 0.1.27\n";
close $fh;
chmod 0755, "$tmp/state/bin/koha-sentinel-0.1.27";
symlink 'koha-sentinel-0.1.27', "$tmp/state/bin/current";
$data{rolled_back} = $version;
$plugin->keep_gatekeeper_current;
is( $plugin->gatekeeper->installed_version, '0.1.27', 'a gatekeeper that was rolled back by hand is left alone' );
$data{rolled_back} = '0.1.28';
$plugin->keep_gatekeeper_current;
is( $plugin->gatekeeper->installed_version, $version, 'but not once a newer plugin is uploaded' );
is_deeply( \@warned, [], 'still no warnings' );

# Koha re-reads only Sentinel.pm on an upload, in a process that still holds
# the previous version's Gatekeeper.pm.
{
    no strict 'refs';
    no warnings;
    undef &{"${gate}::switched_off"};
    delete ${"${gate}::"}{switched_off};
    ok( !$gate->can('switched_off'), 'an older helper module is in memory' );
    delete $INC{'Koha/Plugin/Com/LightwaveLibrary/Sentinel.pm'};
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel;
    ok( $gate->can('switched_off'), 'reading the plugin again brings in its own helper' );
}

done_testing;
