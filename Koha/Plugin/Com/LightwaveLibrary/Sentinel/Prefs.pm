package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs;

# Koha's own settings that matter once Sentinel stands in front of the
# catalog: services other programs call (they can't pass a browser check) and
# preferences that depend on the visitor's address. Read only; nothing in
# Koha is ever changed from here.

use Modern::Perl;
use C4::Context;
use Socket qw( inet_pton AF_INET AF_INET6 );

# Preferences by which Koha decides something from the visitor's address.
our @BY_ADDRESS = qw( ILS-DI:AuthorizedIPs SelfCheckAllowByIPRanges RestrictedPageLocalIPs OpacSuppressionByIPRange );

# The same, for preferences that are a yes or no rather than a list of addresses.
our @BY_ADDRESS_SWITCH = qw( SessionRestrictionByIP );

sub _pref { my ($name) = @_; return eval { C4::Context->preference($name) } // '' }

# An address or range as bits, or nothing when it isn't one.
sub _bits {
    my ($text) = @_;
    my ( $ip, $len ) = split m{/}, $text, 2;
    my $raw = inet_pton( $ip =~ /:/ ? AF_INET6 : AF_INET, $ip ) // return;
    my $max = 8 * length $raw;
    $len //= $max;
    return unless $len =~ /\A\d{1,3}\z/ && $len <= $max;
    return ( unpack( 'B*', $raw ), $len );
}

# True when $outer (an address or range) contains $inner.
sub covers {
    my ( $outer, $inner ) = @_;
    my ( $o, $ol ) = _bits($outer) or return 0;
    my ( $i, $il ) = _bits($inner) or return 0;
    return length $o == length $i && $il >= $ol && substr( $o, 0, $ol ) eq substr( $i, 0, $ol ) ? 1 : 0;
}

# A preference's address list, sorted into what Trusted applications accepts
# and what it doesn't (from-to ranges, very wide ranges, typing mistakes).
# Koha also accepts the start of an address: "192.0.2." is 192.0.2.0/24.
sub addresses {
    my ($text) = @_;
    my ( @good, @other, %seen );
    for my $entry ( grep { length } split /[\s,|;]+/, $text // '' ) {
        my $a = $entry;
        $a = "$1.0/24"   if $a =~ /\A(\d{1,3}\.\d{1,3}\.\d{1,3})\.?\z/;
        $a = "$1.0.0/16" if $a =~ /\A(\d{1,3}\.\d{1,3})\.?\z/;
        next if $seen{ lc $a }++;
        my ( $bits, $len ) = _bits($a);
        if ( !defined $bits ) { push @other, $entry; next }
        next if covers( '127.0.0.0/8', $a ) || $a =~ /\A::1(?:\/128)?\z/;    # this server itself
        push @{ $len >= ( length $bits == 32 ? 16 : 32 ) ? \@good : \@other }, $a;
    }
    return ( \@good, \@other );
}

# The relays in @$relays that Koha hasn't been told about. Koha then takes
# the relay's address for the visitor's. A notation we can't read counts as
# "told", so there is never a false alarm.
sub unknown_relays {
    my ( $relays, $trusted ) = @_;
    my @told = grep { length } split /[\s,]+/, $trusted // '';
    return [] if grep { !defined( ( _bits($_) )[0] ) } @told;
    return [ grep { my $r = $_; !grep { covers( $_, $r ) } '127.0.0.0/8', '::1', @told } @$relays ];
}

# Everything worth showing, as { id, level (todo or info), prefs, ... }.
#   relays: addresses of the relays Sentinel trusts
#   public_reports: how many saved reports are public
sub check {
    my (%args) = @_;
    my @items;
    my $add = sub { my ( $id, $level, $prefs, %more ) = @_; push @items, { id => $id, level => $level, prefs => $prefs, addresses => [], other => [], %more } };

    if ( my @used = ( ( grep { _pref($_) =~ /\S/ } @BY_ADDRESS ), ( grep { _pref($_) } @BY_ADDRESS_SWITCH ) ) ) {
        my $unknown = unknown_relays( $args{relays} // [], $args{koha_trusted_proxies} );
        $add->( 'relay', 'todo', \@used, relays => $unknown ) if @$unknown;
    }
    if ( _pref('ILS-DI') ) {
        my ( $good, $other ) = addresses( _pref('ILS-DI:AuthorizedIPs') );
        my $listed = _pref('ILS-DI:AuthorizedIPs') =~ /\S/;
        $add->( $listed ? 'ilsdi' : 'ilsdi_open', 'todo', [ 'ILS-DI', 'ILS-DI:AuthorizedIPs' ], addresses => $good, other => $other );
    }
    if ( _pref('WebBasedSelfCheck') || _pref('SelfCheckInModule') ) {
        my ( $good, $other ) = addresses( _pref('SelfCheckAllowByIPRanges') );
        $add->( 'selfcheck', 'info', [qw( WebBasedSelfCheck SelfCheckInModule SelfCheckAllowByIPRanges )], addresses => $good, other => $other );
    }
    $add->( 'oai', 'info', ['OAI-PMH'] ) if _pref('OAI-PMH');
    $add->( 'reports', 'info', [], count => $args{public_reports} ) if $args{public_reports};
    $add->( 'rest', 'info', [qw( RESTBasicAuth RESTOAuth2ClientCredentials )] ) if _pref('RESTBasicAuth') || _pref('RESTOAuth2ClientCredentials');
    $add->( 'rss', 'info', [] );
    return \@items;
}

1;
