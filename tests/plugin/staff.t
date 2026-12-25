#!/usr/bin/perl
# Staff activity: reading Plack's log, Koha's tables and the process list, and
# what must never leave the module.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use File::Temp qw( tempdir );
use JSON::PP;
use POSIX qw( strftime );
use Test::More;

BEGIN { eval { require Modern::Perl; 1 } or plan skip_all => 'Modern::Perl is not installed' }
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff');
my $S = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff';
sub call { my $f = shift; return $S->can($f)->(@_) }

my $NOW = 1_798_200_000;
my $dir = tempdir( CLEANUP => 1 );
my $CHROME = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/143.0 Safari/537.36';
my $STAFF  = 'https://staff.example.org/cgi-bin/koha/circ/circulation.pl?borrowernumber=42';
my $OPAC   = 'https://catalog.example.org/cgi-bin/koha/opac-detail.pl?biblionumber=7';

# One access log line, $ago seconds before now, written in a zone 6 hours behind.
sub line {
    my ( $ago, $ip, $path, $referer, $ua ) = @_;
    my $t = strftime( '%d/%b/%Y:%H:%M:%S', gmtime( $NOW - $ago - 6 * 3600 ) );
    return sprintf qq{%s - - [%s -0600] "GET %s HTTP/1.1" 200 512 "%s" "%s"\n}, $ip, $t, $path, $referer // '-', $ua // $CHROME;
}
sub write_log { my ( $name, @lines ) = @_; open my $fh, '>', "$dir/$name" or die $!; print {$fh} @lines; close $fh; return "$dir/$name" }

is( call( '_minute', '25/Dec/2026:08:16', '-0600' ) * 60, 1798208160, 'a time in another zone' );
is( call( '_minute', '25/Foo/2026:08:16', '-0600' ), undef, 'nonsense is not a time' );

my @new = (
    ( map { line( 600, '10.0.0.5', '/intranet/circ/circulation.pl?borrowernumber=42' ) } 1 .. 3 ),
    line( 500, '10.0.0.5', '/intranet/catalogue/search.pl?q=secret+words' ),
    line( 500, '10.0.0.5', '/intranet/mainpage.pl' ),
    line( 500, '10.0.0.5', '/api/v1/app.pl/api/v1/patrons?q=smith', $STAFF ),
    line( 500, '10.0.0.6', '/intranet/svc/new_bib', '-', 'MarcEdit 7.6' ),
    ( map { line( 400, '10.0.0.9', "/api/v1/biblios/$_", '-', 'python-requests/2.32' ) } 1 .. 200 ),
    ( map { line( 300, '10.0.0.8', "/api/v1/items/$_", '-', 'libwww-perl/6.72' ) } 1 .. 150 ),
    line( 300, '10.0.0.7', '/api/v1/items/1', '-', 'curl/8.5' ),
    line( 200, '198.51.100.4', '/opac/opac-main.pl' ),
    line( 200, '198.51.100.4', '/api/v1/public/libraries', $OPAC ),
    line( 100, '10.0.0.5', '/api/v1/contrib/sentinel/dashboard', $STAFF ),
    qq{not a log line\n},
);
my $log  = write_log( 'plack.log',   @new );
my $log1 = write_log( 'plack.log.1', line( 9000, '10.0.0.5', '/intranet/reports/guided_reports.pl' ), line( 1200, '10.0.0.5', '/intranet/reports/guided_reports.pl' ) );

my $r = call( 'read_log', [ $log, $log1 ], $NOW - 3600, {} );
is( $r->{pages}, 7, 'staff pages, also from the log before' );
is( $r->{api}, 352, 'staff and program API calls' );
is( $r->{catalog}, 2, "readers' requests, their API calls included, are kept apart" );
is_deeply( $r->{areas}, { circulation => 3, catalog => 1, other => 1, services => 1, reports => 1 }, 'by area; the hour-old report page is out of range' );
is( $r->{staff_peak}, 200, 'busiest minute' );
is( $r->{no_addresses}, 0, 'addresses are there' );
is( call( 'read_log', [ write_log( 'local.log', line( 60, '127.0.0.1', '/intranet/mainpage.pl' ) ) ], $NOW - 3600, {} )->{no_addresses}, 1, 'noticed when every address is the server itself' );
is( call( 'read_log', ["$dir/none.log"], 0, {} )->{ok}, 0, 'no log' );
{
    no warnings 'once';
    local $Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::MAX_BYTES = 1000;
    my $small = call( 'read_log', [ $log, $log1 ], $NOW - 3600, {} );
    ok( $small->{capped} && $small->{catalog} == 2 && $small->{api} < 10, 'a huge log is read from its end only' );
}

is( call( '_referer_side', 'https://staff.example.org/', { 'staff.example.org' => 'staff' } ), 'staff', 'a bare address is told by its host' );
is( call( '_referer_side', 'https://elsewhere.example/', {} ), '', 'or not at all' );

# ------------------------------------------------------------ the report --
package FakeGate { sub admin { my ( $s, $m, $path ) = @_; push @{ $s->{asked} }, $path; return { ok => 1, json => { result => { events => $path =~ /ip=10\.0\.0\.9&/ ? [ { user_agent => 'python-requests/2.32' } ] : [] } } } } }
package main;

my $dbh;
if ( eval { require DBI; require DBD::SQLite; 1 } ) {
    $dbh = DBI->connect( 'dbi:SQLite:dbname=:memory:', '', '', { RaiseError => 1, PrintError => 0 } );
    $dbh->sqlite_create_function( $_, 1, sub { $_[0] } ) for qw( UNIX_TIMESTAMP FROM_UNIXTIME );
    $dbh->do('CREATE TABLE action_logs (action_id INTEGER PRIMARY KEY, timestamp INT, module TEXT, action TEXT, info TEXT, script TEXT)');
    $dbh->do('CREATE TABLE background_jobs (type TEXT, status TEXT, size INT, enqueued_on INT, started_on INT, ended_on INT)');
    my $cron = $dbh->prepare(q{INSERT INTO action_logs (timestamp, module, action, info, script) VALUES (?, ?, ?, ?, ?)});
    $cron->execute( $NOW - 500, 'CRONJOBS', 'Run', '/usr/share/koha/bin/cronjobs/fines.pl --log', 'fines.pl' );
    $cron->execute( $NOW - 480, 'CRONJOBS', 'End', '/usr/share/koha/bin/cronjobs/fines.pl', 'fines.pl' );
    $cron->execute( $NOW - 300, 'CRONJOBS', 'Run', '/opt/our_sync.pl --password=hunter2', undef );
    $cron->execute( $NOW - 9000, 'CRONJOBS', 'Run', 'overdue_notices.pl', undef );
    $cron->execute( $NOW - 10, 'MEMBERS', 'MODIFY', 'secret.pl', undef );
    my $job = $dbh->prepare('INSERT INTO background_jobs VALUES (?, ?, ?, ?, ?, ?)');
    $job->execute( 'marc_import_commit_batch', 'finished', 500, $NOW - 900, $NOW - 890, $NOW - 700 );
    $job->execute( 'marc_import_commit_batch', 'failed', 20, $NOW - 600, $NOW - 590, $NOW - 580 );
    $job->execute( 'batch_item_record_modification', 'new', 9, $NOW - 100, undef, undef );
}

my $settings = {
    server      => { mode => 'enforce' },
    rate_limits => [ { name => 'everything', requests => 300, per_secs => 60 }, { name => 'api', requests => 360, per_secs => 120 } ],
    policy      => { allow_cidrs => [], apps => [ { name => 'Off', enabled => JSON::PP::false, cidrs => ['10.0.0.0/8'] } ] },
};
my $gate = bless {}, 'FakeGate';
my %args = ( now => $NOW, secs => 3600, log_files => [ $log, $log1 ], settings => $settings, gatekeeper => $gate, dbh => $dbh, cron_log => 1, proc => "$dir/proc" );

mkdir "$dir/proc"; mkdir "$dir/proc/$_" for 11, 12, 13;
my %cmd = ( 11 => "/usr/bin/perl\0/usr/share/koha/bin/workers/background_jobs_worker.pl\0--queue\0default\0", 12 => "perl\0/usr/share/koha/bin/export_ours.pl\0--password\0hunter2.pl\0", 13 => "perl\0/home/x/private.pl\0" );
for ( keys %cmd ) { open my $fh, '>', "$dir/proc/$_/cmdline" or die $!; print {$fh} $cmd{$_}; close $fh }

my $rep = call( 'report', %args );
my %by  = map { ( "$_->{ip} $_->{program}" => $_ ) } @{ $rep->{clients} };
is_deeply( $rep->{limits}, { api => 180, all => 300 }, 'the catalog limits, per minute' );
is( join( ' ', @{ $by{'10.0.0.9 python-requests/2.32'} }{qw( via standing peak_api )} ), 'catalog over 200', 'a program at the catalog address, over its limit' );
is( join( ' ', @{ $by{'10.0.0.8 libwww-perl/6.72'} }{qw( via standing )} ), 'staff none', 'a busy one the gatekeeper never saw uses the staff address: no limit' );
is( $by{'10.0.0.7 curl/8.5'}{via}, 'unknown', 'too few calls to tell' );
is( join( ' ', @{ $by{'10.0.0.5 browser'} }{qw( via pages api standing )} ), 'staff 6 1 none', 'a staff member at work' );
ok( !grep( { /10\.0\.0\.5/ } @{ $gate->{asked} } ), 'nothing is looked up for known staff traffic' );
$settings->{policy}{allow_cidrs} = ['10.0.0.9/32'];
is( ( grep { $_->{ip} eq '10.0.0.9' } @{ call( 'report', %args )->{clients} } )[0]{standing}, 'trusted', 'an allowed address has no limit' );
$settings->{server}{mode} = 'off';
is( ( grep { $_->{ip} eq '10.0.0.8' } @{ call( 'report', %args )->{clients} } )[0]{via}, 'unknown', 'with protection off there is nothing to compare with' );

my %prog = map { ( $_->{name} => $_ ) } @{ $rep->{programs} };
is( $prog{'background_jobs_worker.pl'}{running}, 1, 'a known program that runs now' );
is( $prog{'export_ours.pl'}{group}, 'other', "a local script in Koha's folder is listed as other" );
ok( !$prog{'private.pl'}, 'programs that are not from Koha are left out' );

SKIP: {
    skip 'DBD::SQLite is not installed', 5 unless $dbh;
    is( "$prog{'fines.pl'}{runs} $prog{'fines.pl'}{last}", '1 ' . ( $NOW - 480 ), 'a cron run counts once, with its end' );
    is( $prog{'our_sync.pl'}{runs}, 1, 'found by the command line when there is no script name' );
    is( $prog{'overdue_notices.pl'}{runs}, 0, 'older runs are out of range' );
    is_deeply( $rep->{jobs}[0], { type => 'marc_import_commit_batch', jobs => 2, records => 520, waiting => 0, running => 0, failed => 1, last => $NOW - 580 }, 'jobs added up by type' );
    is( $rep->{jobs}[1]{waiting}, 1, 'and those waiting' );
}
my $quiet = call( 'report', %args, dbh => undef, log_files => ["$dir/none.log"] );
is( $quiet->{log}{state}, 'missing', 'says when there is no log' );
is( $quiet->{jobs}, undef, 'and works without a database' );

my $json = JSON::PP->new->encode($rep);
unlike( $json, qr/hunter2|secret|smith|borrowernumber|\b42\b|biblionumber/, 'no options, searches, patrons or records in the answer' );

# Every program has its explanation, and every group its heading.
open my $fh, '<:encoding(UTF-8)', "$FindBin::Bin/../../Koha/Plugin/Com/LightwaveLibrary/Sentinel/i18n/default.inc" or die $!;
my $inc = do { local $/; <$fh> };
is_deeply( [ grep { my $k = $_; $inc !~ /^\s*$k\s+=/m } ( map { "sg_$_" } @Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::GROUPS, 'other' ), ( map { "sa_$_" } qw( circulation catalog patrons tools reports acquisitions admin plugins services other ) ) ], [], 'every group and area has a name' );
no warnings 'once';
my @missing = grep { my $k = 'sp_' . lc( s/\.p[lm]\z//r =~ s/-/_/gr ); $inc !~ /^\s*$k\s+=/m } map { @$_ } values %Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::PROGRAMS;
is_deeply( \@missing, [], 'every program is explained' );
is_deeply( [ sort keys %Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::PROGRAMS ], [ sort @Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::GROUPS ], 'every group is shown' );

done_testing;
