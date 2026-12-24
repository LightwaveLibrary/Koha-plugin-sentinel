#!/usr/bin/env perl
# Exercises the plugin's Gatekeeper module against a real gatekeeper binary.
#   SENTINEL_BIN=target/debug/koha-sentinel prove tests/plugin/gatekeeper.t
use strict;
use warnings;
use Test::More;
use File::Temp qw( tempdir );
use File::Path qw( make_path );
use File::Copy qw( copy );
use FindBin;
use lib "$FindBin::Bin/../..";
use POSIX ();
use JSON::PP ();

use Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper;
my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper';

my $bin = $ENV{SENTINEL_BIN} // "$FindBin::Bin/../../target/debug/koha-sentinel";
plan skip_all => "no gatekeeper binary at $bin" unless -x $bin;

my $tmp    = tempdir( CLEANUP => 1 );
my $arch   = $class->arch;
my $bundle = "$tmp/bundle";
make_path("$bundle/bin/$arch");
copy( $bin, "$bundle/bin/$arch/koha-sentinel" ) or die $!;    # copy() drops the execute bit, like unzip may

eval { $class->new( instance => '../etc' ) };
like( $@, qr/Invalid Koha instance/, 'instance names are validated' );

my $site = "$tmp/site.conf";
my $gk = $class->new( instance => 'demo', state_dir => "$tmp/state", plack_sock => "$tmp/plack.sock", bundle_dir => $bundle );
$gk->{apache_site_file} = $site;

is( $gk->installed_version, undef, 'nothing installed at first' );
like( $gk->bundled_version, qr/^\d+\.\d+\.\d+/, 'bundled version is readable even without the execute bit' );
ok( !$gk->is_running, 'not running' );
is( $gk->apache_enabled, undef, 'unreadable Apache file reports unknown' );

my $version = $gk->install_binary;
is( $gk->installed_version, $version, "installed $version" );
ok( -l $gk->current_bin, 'bin/current is a symlink' );
is( readlink( $gk->current_bin ), "koha-sentinel-$version", 'pointing at the versioned binary' );
is( $gk->install_binary, $version, 'installing again is harmless' );
is( $gk->ensure_current_binary, undef, 'nothing to update when the installed gatekeeper matches the bundled one' );

my $config = $gk->default_config;
is( $config->{instance},       'demo',                        'default config is for this instance' );
is( $config->{server}{listen}, "unix:$tmp/state/gate.sock",   'socket path is forced into this instance folder' );
is( $config->{server}{mode},   'monitor',                     'starts in watch-only mode' );
ok( scalar @{ $config->{rules} } > 5, 'has rules' );
ok( !exists $config->{routes}, 'route table is left to the gatekeeper' );

is( $gk->validate_config($config), undef, 'default config validates' );
{
    my %bad = ( %$config, rules => [ { name => 'broken', action => 'deny', path_regex => '(' } ] );
    like( $gk->validate_config( \%bad ), qr/broken/, 'a broken rule is reported by name' );
    eval { $gk->apply_config( \%bad ) };
    like( $@, qr/broken/, 'and cannot be applied' );
}
{
    # An administrator's settings cannot redirect the gatekeeper elsewhere.
    my %evil = ( %$config, instance => 'other', server => { %{ $config->{server} }, listen => '0.0.0.0:80', upstream => 'http://evil:1' } );
    $gk->_force_server_section( \%evil );
    is( $evil{instance},         'demo',                     'instance cannot be overridden' );
    is( $evil{server}{listen},   "unix:$tmp/state/gate.sock", 'listen cannot be overridden' );
    is( $evil{server}{upstream}, "unix:$tmp/plack.sock",      'upstream cannot be overridden' );
}

is_deeply( $gk->apply_config($config), { live => 0 }, 'config written to disk while stopped' );
ok( $gk->has_config, 'config file exists' );

# Start it the way systemd would.
my $pid = fork();
if ( !$pid ) {
    open STDERR, '>', "$tmp/gate.log";
    exec $gk->current_bin, 'run', '--config', $gk->config_path;
    POSIX::_exit(1);
}
for ( 1 .. 100 ) { last if $gk->is_running; select undef, undef, undef, 0.05 }
ok( $gk->is_running, 'gatekeeper answers on its admin socket' );

my $status = $gk->status;
is( $status->{running_version}, $version, 'status reports the running version' );
is( $status->{live}{mode},      'monitor', 'and the mode' );
is( $status->{plack_socket},    0,         'and that Plack is missing here' );

$config->{server}{mode} = 'enforce';
$config->{challenge}{difficulty} = 18;
is_deeply( $gk->apply_config($config), { live => 1 }, 'settings pushed to the running service' );
is( $gk->admin( 'GET', '/api/v1/status' )->{json}{mode}, 'enforce', 'took effect at once' );

my $ban = $gk->admin( 'POST', '/api/v1/bans', '{"target":"203.0.113.9","ttl_secs":60}' );
ok( $ban->{ok}, 'ban through the admin socket' );
my $dash = $gk->admin( 'GET', '/api/v1/dashboard?since=0' );
is( scalar @{ $dash->{json}{bans} }, 1, 'dashboard lists it' );
is( $gk->admin( 'POST', '/api/v1/bans', '{"target":"nonsense"}' )->{status}, 400, 'bad input is a 400' );

{
    # Token file gone: the service must refuse us.
    rename "$tmp/state/admin.token", "$tmp/state/admin.token.bak";
    is( $gk->admin( 'GET', '/api/v1/status' )->{status}, 401, 'no token, no access' );
    rename "$tmp/state/admin.token.bak", "$tmp/state/admin.token";
}

ok( $class->can('version_older')->( '0.1.9', '0.1.10' ), '0.1.9 is older than 0.1.10' );
ok( !$class->can('version_older')->( '0.1.27', '0.1.27' ), 'same version is not older' );
ok( !$class->can('version_older')->( undef, '0.1.27' ), 'unknown version is not older' );
{
    # The running service is older than the installed gatekeeper (updated
    # without a restart): settings go to the file and it restarts into the new one.
    no warnings 'redefine';
    local *Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper::running_version = sub { '0.0.1' };
    $config->{challenge}{difficulty} = 17;
    is_deeply( $gk->apply_config($config), { live => 1, restarted => 1, version => $version }, 'an older running gatekeeper is restarted into the installed one' );
    my $saved = JSON::PP::decode_json( $gk->_read_file( $gk->config_path ) );
    is( $saved->{challenge}{difficulty}, 17, 'with the new settings in its file' );
}
waitpid( $pid, 0 );
is( $? >> 8, 75, 'service exits with the restart code for systemd' );
ok( !$gk->is_running, 'stopped' );

# Apache detection.
open my $fh, '>', $site or die $!;
print {$fh} "<VirtualHost *:80>\n   Include /etc/koha/apache-shared-opac-plack.conf\n</VirtualHost>\n";
close $fh;
is( $gk->apache_enabled, 0, 'Apache not routed yet' );
open $fh, '>', $site or die $!;
print {$fh} "<VirtualHost *:80>\n   Include /etc/koha/sites/demo/koha-sentinel-opac.conf\n   Include /etc/koha/apache-shared-opac-plack.conf\n</VirtualHost>\n";
close $fh;
is( $gk->apache_enabled, 1, 'Apache routed' );

# Generated root commands.
my $cmds = $gk->setup_commands;
unlike( $cmds, qr/INSTANCE/, 'no placeholder left to edit' );
like( $cmds, qr{sites-available/demo\.conf}, 'setup commands name this instance' );
unlike( $gk->emergency_commands . $gk->removal_commands, qr/INSTANCE/, 'emergency and removal commands are filled in too' );
like( $cmds, qr/koha-sentinel\@\.service/,                         'install the unit' );
like( $cmds, qr/ExecReload=\/bin\/kill -HUP \$MAINPID/,            'unit text survives quoting' );
like( $cmds, qr/apachectl configtest/,                             'test Apache before reloading' );
like( $gk->apache_config, qr{ProxyPass /cgi-bin/koha "unix:\Q$tmp\E/state/gate\.sock\|http://localhost/cgi-bin/koha"}, 'Apache snippet targets this instance socket' );
unlike( $gk->apache_config, qr/sip|:6001/i, 'nothing but HTTP paths are touched' );

# koha-list check: an instance is listed when its koha-conf.xml exists.
{
    my $sites = "$tmp/sites";
    mkdir $sites; mkdir "$sites/demo";
    my $g = $class->new( instance => 'demo', state_dir => "$tmp/state", sites_dir => $sites );
    is( $g->instance_listed, 0, 'not listed without koha-conf.xml' );
    open my $fh, '>', "$sites/demo/koha-conf.xml"; close $fh;
    is( $g->instance_listed, 1, 'listed with koha-conf.xml' );
    is( $class->new( instance => 'demo', sites_dir => "$tmp/none" )->instance_listed, undef, 'unknown when the sites folder cannot be read' );
}

# Country database download: this month missing (404), last month served.
{
    require IO::Socket::INET;
    require IO::Compress::Gzip;
    srand 7;    # varied rows, so the gzip is big enough to look like the real file
    my $csv = join '', map { my $n = int rand 2**31; sprintf "%d,%d,%s\n", $n, $n + int rand 4096, ( 'FR', 'US', 'BR', 'DE' )[ rand 4 ] } 1 .. 30000;
    IO::Compress::Gzip::gzip( \$csv => \my $gz ) or die;
    my $srv = IO::Socket::INET->new( LocalAddr => '127.0.0.1', LocalPort => 0, Listen => 5, ReuseAddr => 1 ) or die $!;
    my $port = $srv->sockport;
    my $pid = fork // die;
    if ( !$pid ) {
        for ( 1 .. 2 ) {
            my $cl = $srv->accept or next;
            my $line = <$cl>;
            1 while ( my $h = <$cl> ) !~ /^\r?\n$/;
            if ( $line =~ m{-2026-11\.csv\.gz} ) {
                print $cl "HTTP/1.1 200 OK\r\nContent-Length: " . length($gz) . "\r\nConnection: close\r\n\r\n" . $gz;
            } else {
                print $cl "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
            }
            close $cl;
        }
        POSIX::_exit(0);
    }
    local $ENV{no_proxy} = "127.0.0.1";
    my $g = $class->new( instance => 'demo', state_dir => "$tmp/geo-state" );
    my $now = 1797724800;    # 2026-12-19 UTC
    my $r = $g->update_country_db( url => "http://127.0.0.1:$port/dbip-country-lite-%s.csv.gz", now => $now );
    waitpid $pid, 0;
    is( $r->{month}, '2026-11', 'falls back to last month when this one is not out yet' );
    ok( -s "$tmp/geo-state/geo/incoming.csv.gz" == length $gz, 'download is placed for the gatekeeper' );
    my @left = glob "$tmp/geo-state/geo/.incoming.part.*";
    is( scalar @left, 0, 'no partial files left behind' );
    open my $fh, '>', "$tmp/geo-state/geo/country.bin"; close $fh;
    is_deeply( $g->update_country_db( url => 'http://127.0.0.1:1/%s', now => $now ), { ok => 1, fresh => 1 }, 'a fresh table is not downloaded again' );
    eval { $g->update_country_db( url => 'http://127.0.0.1:1/%s', now => $now, force => 1 ) };
    like( $@, qr/Could not download the country database.*download\.db-ip\.com/s, 'a failed download says why' );
}

# Lookup tables from the geodata release, into the server-wide folder.
{
    require IO::Socket::INET;
    require Digest::SHA;
    my %files = ( 'country.bin' => "KSCTY02\n" . ( 'c' x 5000 ), 'asn.bin' => "KSASN02\n" . ( 'a' x 7000 ), 'city.bin' => "KSCIT02\n" . ( 'r' x 9000 ) );
    my $manifest = JSON::PP->new->canonical->encode( {
        month => '2026-12',
        files => { map { $_ => { sha256 => Digest::SHA::sha256_hex( $files{$_} ), bytes => length $files{$_} } } keys %files },
    } );
    my $serve = sub {
        my ( $n, %override ) = @_;
        my $srv = IO::Socket::INET->new( LocalAddr => '127.0.0.1', LocalPort => 0, Listen => 10, ReuseAddr => 1 ) or die $!;
        my $pid = fork // die;
        if ( !$pid ) {
            my $deadline = time + 20;
            for ( 1 .. $n ) {
                my $cl = $srv->accept or last;
                my $line = <$cl> // '';
                1 while ( my $h = <$cl> ) !~ /^\r?\n$/;
                my ($name) = $line =~ m{GET /geodata/(\S+) };
                my $body = $override{ $name // '' } // ( $name && $name eq 'geodata.json' ? $manifest : $files{ $name // '' } );
                print $cl defined $body
                    ? "HTTP/1.1 200 OK\r\nContent-Length: " . length($body) . "\r\nConnection: close\r\n\r\n$body"
                    : "HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n";
                close $cl;
                last if time > $deadline;
            }
            POSIX::_exit(0);
        }
        return ( "http://127.0.0.1:" . $srv->sockport . "/geodata", $pid );
    };
    local $ENV{no_proxy} = "127.0.0.1";
    make_path("$tmp/shared");
    my $g = $class->new( instance => 'demo', state_dir => "$tmp/geo2", shared_geo => "$tmp/shared" );

    is_deeply( [ $class->can('tables_wanted')->( {} ) ], [ 'asn', 'city' ], 'networks and places are wanted by default' );
    is_deeply( [ $class->can('tables_wanted')->( { client_ip => { country_db => 1 }, policy => { cloud_check => { enabled => 0 } } } ) ], [ 'city', 'country' ], 'the local database wants countries and places' );
    is_deeply( [ $class->can('tables_wanted')->( { policy => { cloud_check => { enabled => 0 } } } ) ], ['city'], 'places are wanted with the cloud check off' );

    my ( $url, $pid ) = $serve->(4);
    my $r = $g->update_geodata( url => $url );
    waitpid $pid, 0;
    is( $r->{month}, '2026-12', 'the release list is read' );
    ok( $r->{shared}, 'and the tables go to the shared folder' );
    is_deeply( [ sort @{ $r->{updated} } ], [qw( asn city country )], 'all three tables are downloaded' );
    is( -s "$tmp/shared/city.bin", length $files{'city.bin'}, 'city table in place' );
    is( ( stat "$tmp/shared/asn.bin" )[2] & 07777, 0644, 'readable by the other instances' );
    is( scalar( () = glob "$tmp/shared/.*.part.*" ), 0, 'no partial files left' );

    my $other = $class->new( instance => 'other', state_dir => "$tmp/geo3", shared_geo => "$tmp/shared" );
    is_deeply( $other->update_geodata( url => 'http://127.0.0.1:1/geodata' ), { ok => 1, fresh => 1, shared => 1 }, 'a second instance on the server downloads nothing' );

    ( $url, $pid ) = $serve->(1);
    $r = $other->update_geodata( url => $url, force => 1 );
    waitpid $pid, 0;
    is_deeply( $r->{updated}, [], 'unchanged tables are skipped even when forced' );

    open my $lk, '>>', "$tmp/shared/.lock"; require Fcntl; flock( $lk, Fcntl::LOCK_EX() );
    is( $other->update_geodata( url => 'http://127.0.0.1:1/geodata', force => 1 )->{busy}, 1, 'a download already running elsewhere is not repeated' );
    close $lk;

    unlink "$tmp/shared/asn.bin";
    ( $url, $pid ) = $serve->( 2, 'asn.bin' => 'tampered' );
    eval { $other->update_geodata( url => $url, tables => ['asn'] ) };
    waitpid $pid, 0;
    like( $@, qr/did not download correctly.*checksum/, 'a damaged download is refused' );
    ok( !-e "$tmp/shared/asn.bin", 'and not put in place' );

    my $alone = $class->new( instance => 'alone', state_dir => "$tmp/geo4", shared_geo => "$tmp/missing" );
    eval { $alone->update_geodata( url => 'http://127.0.0.1:1/geodata', tables => ['asn'] ) };
    like( $@, qr/Could not download the lookup tables.*github\.com/s, 'an unreachable release says why' );
    is( ( $alone->geo_write_dir )[0], "$tmp/geo4/geo", 'without the shared folder, the instance folder is used' );
}

# Saved settings from an older version are brought up to date.
{
    $gk->install_binary;
    my $cfg = $gk->default_config;
    is( $gk->upgrade_config($cfg), undef, 'current settings need no upgrade' );
    $cfg->{rules} = [ grep { $_->{name} ne 'browser-headers' } @{ $cfg->{rules} } ];
    my $up = $gk->upgrade_config($cfg);
    ok( $up && grep( { $_->{name} eq 'browser-headers' } @{ $up->{rules} } ), 'a missing built-in rule is added back' );
}

# Going back to a gatekeeper that does not know every current setting.
{
    my $old = "$tmp/state/bin/koha-sentinel-0.0.1";
    open my $fh, '>', $old or die $!;
    print $fh qq{#!/bin/sh\nif grep -q login_attempt "\$3"; then echo "error: unknown field"; exit 1; fi\n};
    close $fh;
    chmod 0755, $old;
    my $previous = sub { $gk->_write_file( "$tmp/state/bin/previous", "koha-sentinel-0.0.1\n" ) };
    my $now      = $gk->default_config;
    $gk->_write_config( JSON::PP->new->utf8->encode($now) );

    $previous->();
    eval { $gk->rollback };
    like( $@, qr/nothing was changed/, 'refused when the older one can not read the settings' );
    is( readlink( $gk->current_bin ), "koha-sentinel-$version", 'and the working gatekeeper stays' );

    my $before = $gk->default_config;
    $before->{rules} = [ grep { !$_->{login_attempt} } @{ $before->{rules} } ];
    delete $_->{login_attempt} for @{ $before->{rules} };
    $now->{server}{mode} = 'enforce';
    $gk->_write_config( JSON::PP->new->utf8->encode($now) );
    my ( $to, $restored ) = $gk->rollback($before);
    is( $to, '0.0.1', 'goes back with the settings from before the upgrade' );
    my $file = JSON::PP->new->utf8->decode( $gk->_read_file( $gk->config_path ) );
    ok( !grep( { $_->{login_attempt} } @{ $file->{rules} } ), 'which are written for it to start with' );
    is( $file->{server}{mode}, 'enforce', 'keeping the mode chosen since' );
    is( $restored->{server}{mode}, 'enforce', 'and handed back to be saved' );
}

done_testing;
