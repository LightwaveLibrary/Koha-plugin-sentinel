#!/usr/bin/perl
# Koha settings to check: what is pointed out for which preferences.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use Test::More;

BEGIN { eval { require Modern::Perl; 1 } or plan skip_all => 'Modern::Perl is not installed' }
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs');
my $P = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs';

my %pref;
{ no warnings 'once'; *C4::Context::preference = sub { $pref{ $_[1] } } }
sub check { return $P->can('check')->(@_) }
sub ids { return join ',', map { "$_->{id}:$_->{level}" } @{ check(@_) } }

is( ids(), 'rss:info', 'nothing on: only the RSS note' );

%pref = ( 'ILS-DI' => 1, 'OAI-PMH' => 1, RESTBasicAuth => 1 );
is( ids( public_reports => 2 ), 'ilsdi_open:todo,oai:info,reports:info,rest:info,rss:info', 'ILS-DI without addresses is open to all' );

$pref{'ILS-DI:AuthorizedIPs'} = '192.0.2.4,192.0.2.4, 198.51.100. 127.0.0.1 10.0.0.0/8 192.0.2.7-192.0.2.9 2001:db8::5|203.0 300.1.1.1';
my ($i) = grep { $_->{id} eq 'ilsdi' } @{ check() };
is_deeply( $i->{addresses}, [ '192.0.2.4', '198.51.100.0/24', '2001:db8::5', '203.0.0.0/16' ], 'its addresses, ready for a trusted application' );
is_deeply( $i->{other}, [ '10.0.0.0/8', '192.0.2.7-192.0.2.9', '300.1.1.1' ], 'and those that need a person' );

my @r = ( relays => [ '127.0.0.1/32', '::1/128', '10.1.2.3', '172.64.0.0/13' ] );
sub relays { my ($r) = grep { $_->{id} eq 'relay' } @{ check( @r, koha_trusted_proxies => $_[0] ) }; return $r ? join ',', @{ $r->{relays} } : '' }
is( relays(''), '10.1.2.3,172.64.0.0/13', 'relays Koha does not trust' );
is( relays('10.1.0.0/16 172.64.0.0/13'), '', 'none when they are listed' );
is( relays('10.1.0.0:255.255.0.0'), '', 'no alarm for a notation we do not read' );
%pref = ( WebBasedSelfCheck => 1 );
is( ids(@r), 'selfcheck:info,rss:info', 'and none when Koha decides nothing by address' );

%pref = ( SessionRestrictionByIP => 1 );
is( ids(@r), 'relay:todo,rss:info', 'sessions tied to an address need the relays listed' );
is_deeply( ( check(@r) )->[0]{prefs}, ['SessionRestrictionByIP'], 'and the preference is named' );
is( ids( relays => [ '127.0.0.1/32', '::1/128' ] ), 'rss:info', 'no alarm without a relay: the gatekeeper itself has no address' );
%pref = ( SessionRestrictionByIP => 0 );
is( ids(@r), 'rss:info', 'nor when sessions are not tied to an address' );

done_testing;
