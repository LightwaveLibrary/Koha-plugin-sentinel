#!/usr/bin/env perl
# The list of known-bad networks, the safety check before saving, staff
# addresses and e-mail alerts, against a real gatekeeper binary.
#   SENTINEL_BIN=target/debug/koha-sentinel prove tests/plugin/protections.t
use strict;
use warnings;
use Test::More;
use File::Copy qw( copy );
use File::Path qw( make_path );
use File::Temp qw( tempdir );
use FindBin;
use IO::Socket::INET;
use JSON::PP qw( decode_json encode_json );
use POSIX ();
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";

my $bin = $ENV{SENTINEL_BIN} // "$FindBin::Bin/../../target/debug/koha-sentinel";
plan skip_all => "no gatekeeper binary at $bin" unless -x $bin;
for my $m (qw( Try::Tiny Modern::Perl HTTP::Tiny )) { eval "require $m; 1" or plan skip_all => "$m is not installed" }

my $tmp = tempdir( CLEANUP => 1 );
my ( %data, @mail, $mail_down );
$INC{'Koha/Email.pm'} = $INC{'Koha/SMTP/Servers.pm'} = 1;
{
    no warnings 'once';
    *Koha::SMTP::Servers::get_default = sub { bless {}, 'Koha::SMTP::Server' };
    *Koha::SMTP::Server::transport    = sub { 'the mail server' };
    *Koha::Email::create      = sub { my ( $c, $p ) = @_; bless {%$p}, $c };
    *Koha::Email::send_or_die = sub { die "Connection refused\n" if $mail_down; push @mail, { %{ $_[0] }, via => $_[1]{transport} } };
}
require Koha::Plugin::Com::LightwaveLibrary::Sentinel;
my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel';
my $gate  = "${class}::Gatekeeper";
my $new   = $gate->can('new');
{
    no warnings qw( redefine once );
    no strict 'refs';
    *Koha::Plugins::Base::bundle_path   = sub { "$tmp/bundle" };
    *Koha::Plugins::Base::retrieve_data = sub { $data{ $_[1] } };
    *Koha::Plugins::Base::store_data    = sub { %data = ( %data, %{ $_[1] } ); 1 };
    *{"${gate}::new"} = sub { my $c = shift; $new->( $c, @_, state_dir => "$tmp/state", plack_sock => "$tmp/plack.sock", shared_geo => "$tmp/none" ) };
}
make_path( "$tmp/bundle/bin/" . $gate->arch );
copy( $bin, "$tmp/bundle/bin/" . $gate->arch . '/koha-sentinel' ) or die $!;
$ENV{KOHA_CONF}           = '/etc/koha/sites/demo/koha-conf.xml';
$ENV{SENTINEL_ALERT_WAIT} = 0;
my $plugin = $class->new( {} );
$plugin->deploy_gatekeeper;
my $gk = $plugin->gatekeeper;
my ( $pid, $web );
END { kill 'TERM', $_ for grep { $_ } $pid, $web }

sub slurp { my ($f) = @_; open my $fh, '<', $f or return ''; local $/; return scalar <$fh> }

sub start {
    $pid = fork // die;
    if ( !$pid ) { open STDERR, '>', "$tmp/gate.log"; exec $gk->current_bin, 'run', '--config', $gk->config_path or POSIX::_exit(1) }
    for ( 1 .. 100 ) { last if $gk->is_running; select undef, undef, undef, 0.05 }
}
sub stop { kill 'TERM', $pid; waitpid $pid, 0; undef $pid }

# ------------------------------------------------- list of known-bad networks

my $listen = IO::Socket::INET->new( LocalAddr => '127.0.0.1', Listen => 5, ReuseAddr => 1 ) or die $!;
my $url    = 'http://127.0.0.1:' . $listen->sockport;
$web = fork // die;
if ( !$web ) {
    while ( my $c = $listen->accept ) {
        my $req = <$c>;
        while (<$c>) { last if /^\r?\n/ }
        my ($path) = $req =~ m{ (/\S+)};
        my $body = -e "$tmp/web$path" ? slurp("$tmp/web$path") : undef;
        print {$c} defined $body
            ? "HTTP/1.1 200 OK\r\nConnection: close\r\nContent-Length: " . length($body) . "\r\n\r\n$body"
            : "HTTP/1.1 404 No\r\nConnection: close\r\nContent-Length: 0\r\n\r\n";
        close $c;
    }
    POSIX::_exit(0);
}
make_path("$tmp/web");
my $put = sub { my ( $name, $text ) = @_; open my $fh, '>', "$tmp/web/$name" or die $!; print {$fh} $text; close $fh };
my $v4  = qq({"cidr":"198.18.5.0/24","sblid":"SBL1","rir":"arin"}\n{"cidr":"198.18.6.0/23","sblid":"SBL2","rir":"arin"}\n{"type":"metadata","timestamp":1766600000,"size":99,"records":2,"copyright":"(c) 2026 The Spamhaus Project SLU","terms":"x"}\n);
my $v6  = qq({"cidr":"2a0f:1:2::/48","sblid":"SBL3","rir":"ripencc"}\n{"type":"metadata","timestamp":1766600000,"copyright":"(c) 2026 The Spamhaus Project SLU"}\n);
$put->( 'drop_v4.json', $v4 );
my $file = "$tmp/state/geo/known-bad.txt";
eval { $gk->update_known_bad( url => $url ) };
like( $@, qr/HTTP 404.*www\.spamhaus\.org/s, 'a download that fails half way says so' );
ok( !-e $file, 'and leaves nothing behind' );
$put->( 'drop_v6.json', $v6 );
is( $gk->update_known_bad( url => $url )->{entries}, 3, 'the lists are downloaded' );
my $text = slurp($file);
like( $text, qr/^198\.18\.6\.0\/23$/m,                 'one network per line' );
like( $text, qr/\(c\) 2026 The Spamhaus Project SLU/,  'with the copyright kept beside them' );
like( $text, qr/2025-12-24/,                           'and the date' );
ok( $gk->update_known_bad( url => $url )->{fresh},     'not fetched twice within a day' );
for ( [ '<html>Blocked</html>', 'a web page' ], [ '', 'nothing' ], [ qq({"cidr":"everyone"}\n), 'nonsense' ], [ qq({"type":"metadata"}\n), 'no entries' ] ) {
    $put->( 'drop_v4.json', $_->[0] );
    eval { $gk->update_known_bad( url => $url, max_age => -1 ) };
    like( $@, qr/kept/, "$_->[1] instead of the list is refused" );
    is( slurp($file), $text, 'and the list in use stays' );
}

# --------------------------------------- safety check, and staff addresses

my $settings = $plugin->settings;
my $codes    = sub { join ' ', sort map { "$_->{code}:$_->{level}" } @{ $_[0]{checks} } };
my $report   = $gk->check_config($settings);
ok( $report->{ok}, 'the starting settings pass the check, before the gatekeeper runs' );
start();
ok( $gk->is_running, 'the gatekeeper runs' ) or diag( slurp("$tmp/gate.log") );
my %signed_in;
{
    no warnings qw( redefine once );
    *C4::Context::dbh             = sub { bless {}, 'FakeDbh' };
    *C4::Context::userenv         = sub { $signed_in{number} ? \%signed_in : undef };
    *FakeDbh::selectcol_arrayref = sub { [ '198.18.21.0/28', '192.0.2.*', 'garbage', '10.1.' ] };
}
my $known = sub { $gk->admin( 'GET', '/api/v1/status' )->{json}{staff_addresses} };
is_deeply( $plugin->branch_addresses, [ '198.18.21.0/28', '192.0.2.0/24', '10.1.0.0/16' ], "the libraries' addresses are read the way Koha writes them" );
ok( $plugin->note_staff( '198.18.20.5', undef, branches => 1 ), 'a staff address is passed on' );
is( $known->(), 4, 'and remembered, with the libraries' );
$ENV{HTTP_X_FORWARDED_FOR} = '198.18.20.77';
$plugin->note_staff_page;
is( $known->(), 4, 'nobody signed in: not a staff address' );
$signed_in{number} = 7;
$plugin->note_staff_page;
is( $known->(), 5, 'any staff page remembers the address of who is signed in' );
$settings->{server}{mode} = 'enforce';
$report = $gk->check_config($settings);
ok( $report->{ok}, 'Protect passes: ' . $codes->($report) );
$plugin->save_settings($settings);
my $good = $data{settings};

for my $how (qw( running stopped )) {
    stop() if $how eq 'stopped';
    for my $case (
        [ 'a staff address',    sub { push @{ $_[0]{policy}{deny_cidrs} }, '198.18.20.0/24' }, qr/198\.18\.20\.\d+.*staff/ ],
        [ "a library's address", sub { push @{ $_[0]{policy}{deny_cidrs} }, '198.18.21.0/24' }, qr/198\.18\.21\.\d+.*staff/ ],
        [ 'half the internet',  sub { push @{ $_[0]{policy}{deny_cidrs} }, '0.0.0.0/1' }, qr/./ ],
        [ 'every browser',      sub { unshift @{ $_[0]{rules} }, { name => 'oops', action => 'deny', user_agent_regex => 'Mozilla' } }, qr/./ ],
        [ 'an unknown setting', sub { $_[0]{policy}{surprise} = 1 }, qr/surprise/ ],
        [ 'alerts to nobody',   sub { $_[0]{alerts} = { enabled => JSON::PP::true, to => [] } }, qr/address/ ],
    ) {
        my ( $name, $change, $why ) = @$case;
        my $bad = decode_json($good);
        $change->($bad);
        my $r = $gk->check_config( decode_json( encode_json($bad) ) );
        ok( !$r->{ok} && $r->{error} =~ $why, "$how: the check finds $name" ) or diag( encode_json($r) );
        eval { $plugin->save_settings($bad) };
        like( $@, $why, "$how: and it can't be saved" );
        is( $data{settings}, $good, "$how: the saved settings are as they were" );
        is_deeply( decode_json( slurp( $gk->config_path ) )->{policy}{deny_cidrs}, decode_json($good)->{policy}{deny_cidrs}, "$how: and the gatekeeper's file too" );
    }
}
start();

# ---------------------------------------------------------------- alerts

require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts;
my $alerts = "${class}::Alerts";
my $now    = 1_800_000_000;
my $state  = {};
my $decide = sub { my ( $live, $at ) = @_; ( my $send, $state ) = $alerts->can('decide')->( $state, $live, $now + $at ); return $send };
is_deeply( $decide->( undef, 0 ), [], 'a gatekeeper that never ran has not stopped' );
is_deeply( $decide->( { attack_began => 0 }, 0 ), [], 'running: nothing to say' );
is_deeply( $decide->( undef, 0 ),   ['stopped'], 'stopped' );
is_deeply( $decide->( undef, 900 ), [],          'said once' );
is_deeply( $decide->( { attack_began => 0 }, 1800 ), ['running'], 'and again when it is back' );
is_deeply( $decide->( { attack_began => $now + 2000 }, 2100 ), ['attack'], 'an attack' );
is_deeply( $decide->( { attack_began => $now + 2000 }, 3000 ), [], 'the same attack is not news twice' );
is_deeply( $decide->( { attack_began => $now + 9000 }, 9100 ), [], 'nor is another within six hours' );
is_deeply( $decide->( { attack_began => $now + 30000 }, 30100 ), ['attack'], 'but later it is' );
is_deeply( $decide->( { problem => "The settings file can't be used" }, 30200 ), ['problem'], 'settings that could not be used' );
is_deeply( [ map { $alerts->can('valid_address')->($_) } 'it@library.example.org', 'a@b', "a\@b.org\nBcc: x\@y.org", 'a@b.org, c@d.org', undef ], [ 1, 0, 0, 0, 0 ], 'only plain addresses are written to' );

$plugin->before_send_messages( {} );
is( scalar @mail, 0, 'off: nothing is sent' );
$settings = decode_json($good);
$settings->{alerts} = { enabled => JSON::PP::true, to => [ 'it@library.example.org', 'lib@library.example.org' ] };
$plugin->save_settings($settings);
$plugin->before_send_messages( {} );
is( scalar @mail, 0, 'on, and all is well: nothing is sent' );
stop();
my @warned;
{
    local $SIG{__WARN__} = sub { push @warned, @_ };
    $mail_down = 1;
    $plugin->before_send_messages( {} );
    $mail_down = 0;
}
like( "@warned", qr/Connection refused/, "a mail server that is down doesn't stop Koha's own notices" );
$plugin->before_send_messages( { message_id => 5 } );
is( scalar @mail, 0, 'a single notice sent from a page is not held up' );
$plugin->before_send_messages( {} );
is( scalar @mail, 2, 'the next run tries again: one mail for each address' );
like( $mail[0]{subject},   qr/demo.*stopped/, 'it says what happened: ' . ( $mail[0]{subject} // '' ) );
like( $mail[0]{text_body}, qr/systemctl restart koha-sentinel\@demo/, 'and what to do' );
is( $mail[0]{via}, 'the mail server', "through Koha's mail server" );
$plugin->before_send_messages();
is( scalar @mail, 2, 'and only once' );
start();
$plugin->before_send_messages( {} );
like( $mail[-1]{subject}, qr/running again/, 'back again' );

# ------------------------------------------------------ staff alerts

{
    no warnings qw( redefine once );
    my %pref = ( staffClientBaseURL => 'https://staff.example.org' );
    local *C4::Context::preference = sub { $pref{ $_[1] } };
    local *C4::Context::config     = sub { $_[1] eq 'logdir' ? "$tmp/log" : undef };
    local *C4::Context::dbh        = sub { undef };
    mkdir "$tmp/log";
    open my $empty, '>', "$tmp/log/plack.log" or die $!;
    close $empty;
    my $sign_in = sub { $gk->admin( 'POST', '/api/v1/staff', encode_json( { forwarded => $_[0] } ) ) };
    @mail = ();
    $sign_in->('203.0.113.80');
    $plugin->store_data( { staff_alerts => encode_json( { addresses => 1, logins => 1, burst => 1 } ) } );
    $plugin->before_send_messages( {} );
    is( scalar @mail, 0, 'the first look only learns' );
    $sign_in->('203.0.113.99');
    $plugin->before_send_messages( {} );
    is( scalar @mail, 0, 'the same network is not new' );
    $sign_in->('198.18.200.44');
    {
        local $SIG{__WARN__} = sub { };
        $mail_down = 1;
        $plugin->before_send_messages( {} );
        $mail_down = 0;
    }
    $plugin->before_send_messages( {} );
    is( scalar @mail, 2, 'a new one is, and a mail that failed is sent next time' );
    like( $mail[0]{text_body}, qr/198\.18\.200\.44/, 'with the address' );
    unlike( $mail[0]{text_body}, qr/203\.0\.113/, 'and only the new one' );
    like( $mail[0]{text_body}, qr{https://staff\.example\.org/}, 'and a link' );
    $plugin->before_send_messages( {} );
    is( scalar @mail, 2, 'once' );
    ok( !$gk->admin( 'GET', '/api/v1/bans' )->{json}{bans}[0], 'nobody is blocked' );

    # One address reading far more than ever before.
    my @stamp = localtime( time - 120 );
    my $line  = POSIX::strftime( '198.51.100.77 - - [%d/%b/%Y:%H:%M:%S %z] "GET /intranet/members/moremember.pl?borrowernumber=5 HTTP/1.1" 200 1 "-" "python-requests/2.32"', @stamp ) . "\n";
    open my $log, '>', "$tmp/log/plack.log" or die $!;
    print {$log} $line x 2500;
    close $log;
    $plugin->before_send_messages( {} );
    is( scalar @mail, 4, 'an unusual burst is written about' );
    like( $mail[-1]{text_body}, qr{2500 requests.*python-requests/2\.32: 198\.51\.100\.77}s, 'with who and how much' );
    unlike( $mail[-1]{text_body}, qr/borrowernumber|moremember/, 'and not what was read' );
    $plugin->store_data( { staff_alerts => encode_json( {} ) } );
    $plugin->before_send_messages( {} );
    is( $data{staff_alert_state}, '{}', 'switched off, what was remembered is gone' );
    is( decode_json( $data{settings} )->{alerts}{staff}, undef, "nothing is added to the gatekeeper's settings, so an older version can read them" );
}

# ------------------------------------------- going back to an older version

my $raw = $data{settings};
unlink "$tmp/state/bin/current";
open my $fh, '>', "$tmp/state/bin/koha-sentinel-0.1.27" or die $!;
print {$fh} "#!/bin/sh\necho koha-sentinel 0.1.27\n";
close $fh;
chmod 0755, "$tmp/state/bin/koha-sentinel-0.1.27";
symlink 'koha-sentinel-0.1.27', "$tmp/state/bin/current";
delete $data{settings_before};
$plugin->deploy_gatekeeper;
is( $data{settings_before}, $raw, 'every update keeps the settings from before it, for going back' );

done_testing;
