#!/usr/bin/perl
# Koha's sign-in settings on the Staff activity tab, and when the optional
# mails about the staff interface are sent.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use JSON::PP;
use Test::More;

BEGIN { eval { require Modern::Perl; 1 } or plan skip_all => 'Modern::Perl is not installed' }
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts');
my $A = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts';
my $S = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff';
sub call { my $f = shift; return $A->can($f)->(@_) }
my $NOW = 1_798_200_000;

# --------------------------------------------------- Koha's own settings

sub sign_in { my ( $pref, %more ) = @_; return $S->can('sign_in')->( pref => sub { $pref->{ $_[0] } }, %more ) }
my $r = sign_in( { TwoFactorAuthentication => 'enforced', FailedLoginAttempts => '10', AuthFailureLog => 1 }, encryption_key => 'k' x 32, version => '25.05.17.000' );
is_deeply( $r, { version => '25.05.17', two_factor => 'enforced', two_factor_key => 1, staff_accounts => undef, staff_two_factor => undef, lock_after => 10, failure_log => 1 }, 'all on' );
is( sign_in( { TwoFactorAuthentication => $_->[0] } )->{two_factor}, $_->[1], 'TwoFactorAuthentication ' . ( $_->[0] // 'missing' ) )
    for [ 'enabled', 'enabled' ], [ 'disabled', 'disabled' ], [ '1', 'enabled' ], [ '0', 'disabled' ], [ '', 'disabled' ], [ undef, 'absent' ];
is( sign_in( { FailedLoginAttempts => $_ } )->{lock_after}, 0, 'no lock: ' . ( defined $_ ? "'$_'" : 'missing' ) ) for '', '0', undef, 'abc', '-1';
is( sign_in( {}, encryption_key => '__ENCRYPTION_KEY__' )->{two_factor_key}, 0, 'a key never filled in is no key' );

# -------------------------------------------------------- wrong passwords

SKIP: {
    eval { require DBI; require DBD::SQLite; 1 } or skip 'DBD::SQLite is not installed', 3;
    my $dbh = DBI->connect( 'dbi:SQLite:dbname=:memory:', '', '', { RaiseError => 1, PrintError => 0 } );
    $dbh->sqlite_create_function( 'FROM_UNIXTIME', 1, sub { $_[0] } );
    $dbh->do('CREATE TABLE action_logs (timestamp INT, module TEXT, action TEXT, object INT, info TEXT, interface TEXT)');
    my $add = $dbh->prepare('INSERT INTO action_logs VALUES (?, ?, ?, ?, ?, ?)');
    $add->execute( $NOW - 60,   'AUTH', 'FAILURE', $_, 'Wrong password for jane', 'intranet' ) for 5, 5, 6, 0;
    $add->execute( $NOW - 60,   'AUTH', 'FAILURE', 7,  'Wrong password for reader', 'opac' );
    $add->execute( $NOW - 60,   'AUTH', 'SUCCESS', 7,  'Valid password for joe', 'intranet' );
    $add->execute( $NOW - 9000, 'AUTH', 'FAILURE', 8,  'Wrong password for old', 'intranet' );
    is_deeply( call( 'failed_logins', $dbh, $NOW ), { n => 4, accounts => 2, unknown => 1 }, 'only wrong ones, only the staff site, only the last hour' );
    $dbh->do('CREATE TABLE borrowers (borrowernumber INT, flags INT, auth_method TEXT)');
    $dbh->do('CREATE TABLE user_permissions (borrowernumber INT)');
    $dbh->do($_) for q{INSERT INTO borrowers VALUES (1, 1, 'two-factor'), (2, 0, 'password'), (3, NULL, 'password'), (4, 4, 'password')}, 'INSERT INTO user_permissions VALUES (3), (3)';
    my $k = sign_in( {}, dbh => $dbh );
    is( "$k->{staff_two_factor}/$k->{staff_accounts}", '1/3', 'accounts with staff permissions, and those using two-factor sign-in' );
    is( call( 'failed_logins', undef, $NOW ), undef, 'no database, no answer' );
}
my $st = {};
ok( !call( 'check_logins', $st, { n => 9 }, $NOW ), 'a few mistakes are normal' );
ok( call( 'check_logins', $st, { n => 10 }, $NOW ), 'ten in an hour are not' );
ok( !call( 'check_logins', $st, { n => 50 }, $NOW + 3600 ), 'no second mail soon after' );
ok( call( 'check_logins', $st, { n => 50 }, $NOW + 7 * 3600 ), 'but later' );

# ---------------------------------------------------------- new addresses

is( call( '_place', $_->[0] ), $_->[1], "$_->[0]" ) for [ '203.0.113.9/32', '203.0.113.0/24' ], [ '2001:db8:1:2::/64', '2001:db8:1::/48' ];
$st = {};
my $own  = sub { $_[0] =~ /\A192\.0\.2\./ };
my $seen = sub { [ map { { net => "$_/32", last => $NOW, country => 'US' } } @_ ] };
my $new  = sub { my $f = call( 'check_addresses', $st, $seen->( @_[ 1 .. $#_ ] ), $own, $NOW + $_[0] ); return $f ? [ map { $_->{ip} } @{ $f->{addresses} } ] : [] };
is_deeply( $new->( 0, '203.0.113.9' ), [], 'the first look learns' );
is_deeply( $new->( 900, '203.0.113.9', '203.0.113.200', '192.0.2.7' ), [], 'known networks and the library itself are no news' );
is_deeply( $new->( 1800, '198.51.100.1', '198.51.100.2' ), ['198.51.100.2'], 'one line for a new network' ) or diag explain $st;
is_deeply( $new->( 2700, '198.18.0.1' ), [], 'the next waits' );
is_deeply( $new->( 90000, '198.18.0.1', '198.18.1.1' ), [ '198.18.0.1', '198.18.1.1' ], 'for the mail a day later, all together' );
is_deeply( $new->( 180000, '198.18.0.1' ), [], 'and is known then' );
ok( !call( 'check_addresses', $st, undef, $own, $NOW ), 'no gatekeeper, no news' );

# ---------------------------------------------------------------- bursts

sub logged { my ( $n, %c ) = @_; my $m = int( $NOW / 60 ); return { ok => 1, no_addresses => 0, clients => { a => { ip => '10.0.0.5', side => 'staff', ua => 'curl/8.5', pages => $n, api => 0, minutes => { map { ( $m + $_ => [ $n / 5, 0 ] ) } 0 .. 4 }, %c } } } }
is( call( '_busiest', { 1 => [5], 5 => [5], 11 => [20], 30 => [9] } ), 25, 'busiest ten minutes' );
my $no = sub { 0 };
$st = {};
ok( !call( 'check_burst', $st, logged(3000), $no, $NOW ), 'the first look learns what is usual here' );
ok( !call( 'check_burst', $st, logged(6000), $no, $NOW ), 'twice the usual is no news' );
my $b = call( 'check_burst', $st, logged(9500), $no, $NOW );
is( "$b->{count} $b->{usual} $b->{program}", '9500 3000 curl/8.5', 'three times is, also when it grew over several looks' );
ok( !call( 'check_burst', $st, logged(9900), $no, $NOW + 3600 ), 'one mail a day' );
ok( !call( 'check_burst', $st, logged(9900), $no, $NOW + 2 * 86400 ), 'an import that comes back is usual by then' );
$st = { days => {} };
ok( !call( 'check_burst', $st, logged(1500), $no, $NOW ), 'a quiet library: still nothing under 2,000' );
ok( !call( 'check_burst', $st, logged(5000), sub { 1 }, $NOW ), 'trusted addresses and catalog calls do not count' );
ok( call( 'check_burst', $st, logged(5000), $no, $NOW ), 'others do' );

# ---------------------------------------------------- what it needs, mails

is_deeply( call( 'ready', failure_log => 0, seen => undef, log => { ok => 1, no_addresses => 1 } ), { logins => 'no_failure_log', addresses => 'no_gatekeeper', burst => 'no_addresses' }, 'says what is missing' );
is_deeply( call( 'ready', failure_log => 1, seen => [], log => { ok => 1 } ), { logins => '', addresses => '', burst => '' }, 'or that nothing is' );
my %found = ( logins => { n => 12, accounts => 1, unknown => 3 }, addresses => { addresses => [ map { { ip => "198.18.$_.1", last => $NOW } } 1 .. 25 ] }, burst => $b );
for my $kind ( @Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts::KINDS ) {
    my ( $subject, $text ) = call( 'compose', $kind, $found{$kind}, instance => 'demo', link => 'https://staff.example.org/x' );
    like( $subject, qr/\A[^\n]*demo[^\n]*\z/, $subject );
    like( $text, qr/You get at most one.*staff\.example\.org/s, 'how often, and where to look' );
}
like( ( call( 'compose', 'logins', $found{logins}, instance => 'demo' ) )[1], qr/12 wrong passwords.*1 different account and usernames that do not exist/s, 'who, without names' );
like( ( call( 'compose', 'addresses', $found{addresses}, instance => 'demo' ) )[1], qr/and 5 more/, 'a long list is cut' );

# Every reason and alert has its text.
open my $fh, '<:encoding(UTF-8)', "$FindBin::Bin/../../Koha/Plugin/Com/LightwaveLibrary/Sentinel/i18n/default.inc" or die $!;
my $inc = do { local $/; <$fh> };
is_deeply( [ grep { $inc !~ /^\s*$_\s+=/m } ( map { ( "sn_$_", "sn_${_}_text" ) } qw( logins addresses burst ) ), ( map { "sn_$_" } qw( no_failure_log no_gatekeeper no_log no_addresses ) ), ( map { ( "si_2fa_$_", "si_2fa_${_}_text" ) } qw( enforced enabled disabled absent ) ) ], [], 'texts are there' );

done_testing;
