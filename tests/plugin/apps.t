#!/usr/bin/perl
# Trusted applications: reading the services' published address lists.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use Test::More;

BEGIN { eval { require Modern::Perl; 1 } or plan skip_all => 'Modern::Perl is not installed' }
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps');
my $A = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps';

my $s = $A->can('services')->();
is_deeply( [ map { $_->{id} } @$s ], [qw( uptimerobot pingdom statuscake betterstack uptimekuma oclc exlibris summon )], 'the built-in services' );
is( scalar @{ $s->[0]{addresses} }, 103, 'UptimeRobot comes with its published list' );
ok( !grep( { !/^https:\/\// } map { $_->{about}, @{ $A->can('service')->( $_->{id} )->{urls} // [] } } @$s ), 'every address is HTTPS' );

is_deeply(
    $A->can('extract')->(qq({"us-east":["1.2.3.4","2001:db8::1"],"note":"10.0.0.0/24; 999.1.1.1; at 12:30; 1.2.3.4"})),
    [ '1.2.3.4', '2001:db8::1', '10.0.0.0/24' ],
    'addresses are read from text or JSON, once each, and nonsense is skipped'
);

package FakeHTTP { sub new { bless { map => $_[1] }, $_[0] } sub get { my $r = $_[0]{map}{ $_[1] }; ref $r ? $r : { success => 1, status => 200, content => $r // '' } } }

my $http = FakeHTTP->new( { 'https://my.pingdom.com/probes/ipv4' => "5.172.196.188\n13.232.220.164\n", 'https://my.pingdom.com/probes/ipv6' => "2a02:6ea0:c305::4041\n" } );
my $got = $A->can('fetch')->( 'pingdom', http => $http, now => 1797811200 );
is_deeply( $got->{addresses}, [ '5.172.196.188', '13.232.220.164', '2a02:6ea0:c305::4041' ], 'both of Pingdom\'s lists are read' );
is( $got->{updated}, '2026-12-21', 'with the date' );

my $down = FakeHTTP->new( { 'https://app.statuscake.com/Workfloor/Locations.php?format=txt' => { success => 0, status => 503, content => '' } } );
eval { $A->can('fetch')->( 'statuscake', http => $down ) };
like( $@, qr/Could not download StatusCake's address list \(HTTP 503\)/, 'a failed download says so' );
eval { $A->can('fetch')->( 'statuscake', http => FakeHTTP->new( {} ) ) };
like( $@, qr/was empty/, 'an empty list is refused' );
eval { $A->can('fetch')->('uptimekuma') };
like( $@, qr/runs on your own server/, 'Uptime Kuma has no list to download' );
eval { $A->can('fetch')->( 'http://evil.example/' ) };
like( $@, qr/no built-in service/, 'only built-in services are fetched' );

my $settings = { policy => { apps => [
    { name => 'Pingdom', preset => 'pingdom', enabled => 1, cidrs => ['192.0.2.1'] },
    { name => 'Off',     preset => 'pingdom', enabled => 0, cidrs => ['192.0.2.2'] },
    { name => 'Kuma',    preset => 'uptimekuma', enabled => 1, cidrs => ['192.0.2.4'] },
    { name => 'Mine',    preset => '',        enabled => 1, cidrs => ['192.0.2.3'] },
] } };
is( $A->can('refresh_settings')->( $settings, http => $http, now => 1797811200 ), 1, 'the nightly refresh downloads the services switched on' );
is( scalar @{ $settings->{policy}{apps}[0]{cidrs} }, 3, 'and replaces their lists' );
is_deeply( $settings->{policy}{apps}[1]{cidrs}, ['192.0.2.2'], 'switched-off services are left alone' );
is_deeply( [ map { $_->{cidrs}[0] } @{ $settings->{policy}{apps} }[ 2, 3 ] ], [ '192.0.2.4', '192.0.2.3' ], 'and so are Uptime Kuma and your own applications' );

for my $h ( grep { $_->{kind} eq 'harvester' } @$s ) {
    is_deeply( $A->can('extract')->( join ' ', @{ $h->{addresses} } ), $h->{addresses}, "$h->{name}: every address is valid, none twice" );
    is_deeply( $A->can('fetch')->( $h->{id}, http => 'none' )->{addresses}, $h->{addresses}, 'and nothing is downloaded' );
}
my $old = { policy => { apps => [ { name => 'OCLC', preset => 'oclc', enabled => 1, cidrs => ['192.0.2.1'], updated => '' } ] } };
is( $A->can('refresh_settings')->($old), 1, 'a list that came with an older plugin is brought up to date' );
is_deeply( $old->{policy}{apps}[0]{cidrs}, ['132.174.0.0/16'], 'with the current one' );
is( $A->can('refresh_settings')->($old), 0, 'once' );

done_testing;
