#!/usr/bin/perl
# "Ai Log Analysis": what leaves the server, how OpenAI's answers are read,
# and how the key is kept.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use JSON::PP qw( decode_json encode_json );
use Test::More;

BEGIN { for my $m (qw( Modern::Perl Try::Tiny JSON )) { eval "require $m; 1" or plan skip_all => "$m is not installed" } }
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai');
my $A = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai';
sub ai { my $f = shift; return $A->can($f)->(@_) }

# -- cleaning ------------------------------------------------------------
is( ai( clean_path => '/cgi-bin/koha/opac-detail.pl' ), '/cgi-bin/koha/opac-detail.pl', 'a page stays readable' );
is( ai( clean_path => '/api/v1/public/biblios/1234/items?q=dune' ), '/api/v1/public/biblios/#/items', 'without numbers or a query' );
is( ai( clean_path => '/cgi-bin/koha/errors/404.pl' ), '/cgi-bin/koha/errors/404.pl', 'the not-found page keeps its name' );
is( ai( clean_path => '/u/jo%40example.org/Mary Smith/' . 'a' x 41 ), '/u/*/*/*', 'nor anything a person typed or a token' );
is( ai( clean_text => 'Mozilla/5.0 Chrome/143.0.0.0 (jo@example.org) 192.0.2.7 2001:db8::7 12:30:45x' ), 'Mozilla/5.0 Chrome/143.0.0.0 ([email]) [address] [address] 12:30:45x', 'e-mail and IP addresses leave browser strings, versions stay' );

# -- a report from start to finish ---------------------------------------
my $now = 1_797_811_200;
my $settings = {
    server => { mode => 'monitor' }, instance => 'secretlib', challenge => { brand => 'Secret Library' }, adaptive => {}, events => { allow_sample => 20 },
    policy => { allow_cidrs => ['192.0.2.99'], check_countries => ['BR'], block_countries => [] },
    rules  => [ { name => 'ai-crawlers' }, { name => 'secretlib-website' }, { name => 'deep-paging', enabled => JSON::PP::false } ],
    rate_limits => [ { name => 'search', requests => 20, per_secs => 60 } ],
};
my $result = sub {
    my ( $from, $n ) = @_;
    return { usage => { oldest_day => 20_000 }, result => {
        total => $n, timeline_from_ms => $from * 1000, timeline => [ map { [ 1, 2 ] } 1 .. 60 ],
        top_ips => [ { key => '203.0.113.14', count => $n, country => 'CN' }, { key => '203.0.113.15', count => 5 }, { key => '2001:db8:1:2::3', count => 1 } ],
        top_rules => [ { key => 'catalog-check', count => $n }, { key => 'secretlib-website', count => 1 }, { key => 'app: Secretlib kiosk', count => 1 } ], actions => [ { key => 'challenge', count => $n } ],
        top_countries => [ { key => 'CN', count => $n } ], top_regions => [ { key => 'US:Texas', count => 1 } ], top_cities => [ { key => 'US:Texas:Smallville', count => 1 } ],
        pages => [ { key => 'search', count => $n } ], top_paths => [ { key => '/api/v1/public/biblios/12', count => 2 }, { key => '/api/v1/public/biblios/13', count => 3 } ],
        top_agents => [ { key => 'Bot 198.51.100.8', count => $n } ],
        events => [ map { { ip => '198.51.100.77', path => '/cgi-bin/koha/opac-search.pl', query => 'q=private+illness', micros => $_ * 100_000, status => $_ == 10 ? 503 : 200 } } 1 .. 10 ],
    } };
};
package FakeGate { sub new { bless { get => $_[1] }, $_[0] } sub admin { my $j = $_[0]{get}->( $_[2] ); return $j ? { ok => 1, status => 200, json => $j } : { ok => 0, status => 0 } } }
package FakeHTTP { sub new { bless { get => $_[1] }, $_[0] } sub request { my ( $s, @a ) = @_; my ( $st, $c ) = $s->{get}->(@a); return { success => $st == 200, status => $st, content => ref $c ? JSON::PP::encode_json($c) : $c } } }

my @asked;
my $gate = sub {
    my ($history) = @_;
    return FakeGate->new( sub {
        push @asked, $_[0];
        return { status => { country_main => ['US'] }, stats => { crawler_groups => [ { user_agent => 'X', addresses => 9, networks => 8, countries => [], requests => 90, stopped => 90, solved => 0 } ] } } if $_[0] =~ /dashboard/;
        my ($from) = $_[0] =~ /from=(\d+)/;
        return $result->( $from, $from < $now - 86_400 ? $history : 400 );
    } );
};
my $sent;
my $openai = FakeHTTP->new( sub { my ( $m, $url, $o ) = @_; $sent = { method => $m, url => $url, %$o }; return ( 200, { id => 'resp_0123456789', status => 'queued' } ) } );
my $job = ai( start => gatekeeper => $gate->(100), settings => $settings, key => 'sk-test', secs => 86_400, lang => 'es-ES', http => $openai, now => $now );
is_deeply( $job->{labels}, { 'ADDR-1' => '203.0.113.14', 'ADDR-2' => '203.0.113.15', 'ADDR-3' => '2001:db8:1:2::3', 'NET-1' => '203.0.113.0/24' }, 'addresses get labels, and shared networks too' );
is( "$sent->{method} $sent->{url}", 'POST https://api.openai.com/v1/responses', 'sent to OpenAI' );
is( $sent->{headers}{Authorization}, 'Bearer sk-test', 'with the key' );
my $body = decode_json( $sent->{content} );
ok( $body->{background} && !$body->{store}, 'made in the background and not stored' );
unlike( $sent->{content}, qr/203\.0\.113|2001:db8|198\.51\.100|192\.0\.2/, 'no IP address leaves the server' );
unlike( $sent->{content}, qr/illness|Smallville|secretlib|Secret Library/i, 'nor search words, cities or the library' );
like( $body->{instructions}, qr/tag "es-ES"/, 'asked in the reader\'s language' );
my $s = decode_json( $body->{input} );
is_deeply( $s->{requests_logged}, { now => 400, before => 100 }, 'compared with the day before' );
is_deeply( $s->{pages}, [ { name => '/api/v1/public/biblios/#', count => 5, before => 5 } ], 'pages that differ by a number are one' );
is( $s->{koha_response_time}{now}{server_errors}, 1, 'server errors are counted' );
is( $s->{koha_response_time}{now}{slowest_pages}[0]{p95_ms}, 1000, 'and slow pages timed' );
is( $s->{settings}{'rule:deep-paging'}, 'off', 'current settings go along' );

ai( start => gatekeeper => $gate->(0), settings => $settings, key => 'k', secs => 86_400, http => $openai, now => $now );
is( decode_json( decode_json( $sent->{content} )->{input} )->{compared_with}, undef, 'no comparison when the log does not go back' );
eval { ai( start => gatekeeper => FakeGate->new( sub { } ), settings => $settings, key => 'k', secs => 3600, http => $openai ) };
like( $@, qr/gatekeeper is not running/, 'says so when the gatekeeper is down' );

# -- reading the answer --------------------------------------------------
sub report { my ( $status, $answer ) = @_; my $r = eval { ai( report => id => 'resp_0123456789', key => 'k', settings => $settings, home => ['US'], http => FakeHTTP->new( sub { ( $status, $answer ) } ) ) }; return $r // $@ }
sub done { my ($j) = @_; return { status => 'completed', output => [ { type => 'reasoning' }, { type => 'message', content => [ { type => 'output_text', text => encode_json($j) } ] } ] } }
is( report( 200, { status => 'in_progress' } )->{status}, 'working', 'still working' );
my $rec = sub { return { setting => $_[0], value => $_[1], reason => 'because' } };
my $r = report( 200, done( { verdict => 'act', headline => 'H', summary => 'S', findings => [ { kind => 'odd', severity => 'high', title => 'T', detail => 'D', addresses => [ 'ADDR-1', '<b>' ] } ],
    recommendations => [
        $rec->( mode => 'enforce' ), $rec->( mode => 'off' ), $rec->( strictness => 9 ), $rec->( strictness => 3 ), $rec->( strictness => 4 ), $rec->( 'rule:deep-paging' => 'on' ), $rec->( 'rule:ai-crawlers' => 'on' ),
        $rec->( 'rule:no-user-agent' => 'off' ), $rec->( block_country => 'US' ), $rec->( block_country => 'cn' ), $rec->( check_country => 'BR' ), $rec->( 'limit:search' => '12' ), $rec->( allow_cidrs => '0.0.0.0/0' ), $rec->( public_api => 'on' ), $rec->( public_api => 'off' ), $rec->( injection => 'off' ), $rec->( injection => 'block' ),
    ] } ) );
is_deeply( [ map { "$_->{setting}=$_->{value}" } @{ $r->{report}{recommendations} } ], [qw( mode=enforce strictness=4 rule:deep-paging=on block_country=CN limit:search=12 public_api=on injection=block )],
    'only known settings, sensible values and real changes are suggested, and never blocking the home country' );
is_deeply( $r->{report}{findings}[0], { kind => 'normal', severity => 'high', title => 'T', detail => 'D', addresses => ['ADDR-1'] }, 'findings are checked too' );
eval { ai( report => id => '../files', key => 'k' ) };
like( $@, qr/not a report/, 'only reports can be asked for' );

like( report( 401, { error => { message => 'Incorrect API key provided: sk-abc' } } ), qr/did not accept the API key/, 'a wrong key' );
like( report( 429, { error => { code => 'insufficient_quota' } } ), qr/no credit left/, 'no credit' );
like( report( 429, { error => {} } ), qr/too many requests/, 'too many requests' );
like( report( 404, { error => { code => 'model_not_found' } } ), qr/may not use the model/, 'no access to the model' );
like( report( 599, "timed out\n" ), qr/Could not reach OpenAI \(timed out\)\. The server needs to reach api\.openai\.com/, 'no connection' );
like( report( 500, { error => { message => 'broken for sk-abcDEF123' } } ), qr/HTTP 500\): broken for \[key\]/, 'other reasons are passed on without the key' );
like( report( 200, { status => 'incomplete' } ), qr/did not finish/, 'an unfinished report' );
like( report( 200, { status => 'completed', output => [ { type => 'message', content => [ { type => 'refusal', refusal => 'no' } ] } ] } ), qr/declined/, 'a refusal' );
like( report( 200, { status => 'completed', output => [] } ), qr/could not be read/, 'an empty answer' );
is( ai( key_rejected => 'k', http => FakeHTTP->new( sub { ( 401, '' ) } ) ), 1, 'a key OpenAI refuses is noticed' );
is( ai( key_rejected => 'k', http => FakeHTTP->new( sub { ( 599, '' ) } ) ), 0, 'one that can\'t be checked is accepted' );

# -- keeping the key -----------------------------------------------------
require Koha::Plugin::Com::LightwaveLibrary::Sentinel;
my %data;
{ no warnings qw( redefine once ); *Koha::Plugins::Base::retrieve_data = sub { $data{ $_[1] } }; *Koha::Plugins::Base::store_data = sub { %data = ( %data, %{ $_[1] } ); 1 } }
my $plugin = Koha::Plugin::Com::LightwaveLibrary::Sentinel->new( {} );
is( $plugin->has_ai_key, 0, 'no key at first' );
eval { $plugin->ai_key };
like( $@, qr/Add an OpenAI API key/, 'and it says what to do' );
$plugin->store_ai_key('sk-one');
is( $plugin->ai_key, 'sk-one', 'kept without Koha\'s encryption' );
{ package Koha::Encryption; $INC{'Koha/Encryption.pm'} = __FILE__; sub new { bless {}, shift } sub encrypt_hex { unpack 'H*', reverse $_[1] } sub decrypt_hex { scalar reverse pack 'H*', $_[1] } }
$plugin->store_ai_key('sk-two');
unlike( $data{ai_key}, qr/sk-two/, 'encrypted when Koha can' );
is( $plugin->ai_key, 'sk-two', 'and read back' );
{ no warnings 'redefine'; *Koha::Encryption::decrypt_hex = sub { die "bad key\n" } }
eval { $plugin->ai_key };
like( $@, qr/Enter it again/, 'a changed encryption_key is explained' );
$plugin->store_ai_key('');
is( $plugin->has_ai_key, 0, 'removed' );

done_testing;
