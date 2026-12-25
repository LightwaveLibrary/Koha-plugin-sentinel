package Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts;

# Optional mails about the staff interface: many wrong passwords, a sign-in
# from an address staff have not used before, and one address asking for far
# more than usual. They only ever warn. Nothing here blocks, slows or signs
# anyone out, and staff requests still never pass through Sentinel.
#
# The switches and what is remembered live in the plugin's own data, not in
# the gatekeeper's settings, so an older version can still read those.

use Modern::Perl;

use Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs;
use Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff;

our @KINDS = qw( logins addresses burst );

# Wrong passwords at the staff login page within an hour.
our $LOGINS       = 10;
our $LOGINS_QUIET = 6 * 3600;

# New addresses are gathered into one mail a day at most.
our $ADDRESS_QUIET = 86400;
our $ADDRESS_KEEP  = 90 * 86400;

# Requests from one address within ten minutes: at least this many, and this
# many times the most any single address made in the weeks before.
our $BURST       = 2000;
our $BURST_TIMES = 3;
our $BURST_QUIET = 86400;
our $BURST_KEEP  = 28;    # days

# What each mail needs and whether it is there: { kind => '' or the reason
# it can't work }.
sub ready {
    my (%has) = @_;
    return {
        logins    => $has{failure_log} ? '' : 'no_failure_log',
        addresses => $has{seen} ? '' : 'no_gatekeeper',
        burst     => $has{log} && $has{log}{ok} ? ( $has{log}{no_addresses} ? 'no_addresses' : '' ) : 'no_log',
    };
}

# Wrong passwords noted by Koha in the last hour. Names are never read.
sub failed_logins {
    my ( $dbh, $now ) = @_;
    my $rows = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::_rows(
        $dbh,
        q{SELECT COUNT(*) AS n, COUNT(DISTINCT NULLIF(object, 0)) AS accounts, SUM(CASE WHEN COALESCE(object, 0) = 0 THEN 1 ELSE 0 END) AS unknown}
            . q{ FROM action_logs WHERE module = 'AUTH' AND action = 'FAILURE' AND interface = 'intranet' AND timestamp >= FROM_UNIXTIME(?)},
        $now - 3600
    ) // return undef;
    return { map { $_ => ( $rows->[0]{$_} // 0 ) + 0 } qw( n accounts unknown ) };
}

# Home connections and phones change address inside a network, so a network
# counts as one place: 203.0.113.0/24, 2001:db8:1::/48.
sub _place {
    my ($net) = @_;
    my ($ip) = split m{/}, $net;
    return "$1.0/24" if $ip =~ /\A(\d+\.\d+\.\d+)\.\d+\z/;
    my ($bits) = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs::_bits($ip) or return $net;
    return sprintf '%x:%x:%x::/48', map { oct( '0b' . substr( $bits, 16 * $_, 16 ) ) } 0 .. 2;
}

# Each _check_* gets what is remembered for its kind and returns what to write
# about, or nothing. It changes $state, which is only kept once mail is out.

sub check_logins {
    my ( $state, $found, $now ) = @_;
    return if !$found || $found->{n} < $LOGINS || $now - ( $state->{mail} // 0 ) < $LOGINS_QUIET;
    $state->{mail} = $now;
    return $found;
}

# $seen: [ { net, last, country } ], addresses staff signed in from.
# $familiar->(address): the library's own, or trusted in the settings.
sub check_addresses {
    my ( $state, $seen, $familiar, $now ) = @_;
    return unless $seen;
    my $first = !$state->{known};
    my $known = $state->{known} //= {};
    my $quiet = $now - ( $state->{mail} // 0 ) < $ADDRESS_QUIET;
    my %new;
    for my $s ( sort { $a->{last} <=> $b->{last} } @$seen ) {
        my $place = _place( $s->{net} );
        if ( $first || defined $known->{$place} && !$new{$place} || $familiar->( $s->{net} ) ) {
            $known->{$place} = $s->{last} if $s->{last} > ( $known->{$place} // 0 );
            next;
        }
        next if $quiet;    # not known yet, so it is in the next mail
        $new{$place} = { ip => $s->{net} =~ s{/(?:32|128)\z}{}r, last => $s->{last}, country => $s->{country} };
        $known->{$place} = $s->{last};
    }
    delete @$known{ grep { $now - $known->{$_} > $ADDRESS_KEEP } keys %$known };
    return unless %new;
    $state->{mail} = $now;
    return { addresses => [ sort { $b->{last} <=> $a->{last} || $a->{ip} cmp $b->{ip} } values %new ] };
}

# The most requests of one client within ten minutes.
sub _busiest {
    my ($minutes) = @_;
    my ( $best, $sum, @window ) = ( 0, 0 );
    for my $m ( sort { $a <=> $b } keys %$minutes ) {
        push @window, $m;
        $sum += $minutes->{$m}[0];
        $sum -= $minutes->{ shift @window }[0] while $window[0] <= $m - 10;
        $best = $sum if $sum > $best;
    }
    return $best;
}

# $log: from Staff::read_log. $skip->(client) is asked about busy ones only.
sub check_burst {
    my ( $state, $log, $skip, $now ) = @_;
    return if !$log || !$log->{ok} || $log->{no_addresses};
    my $first = !$state->{days};
    my $days  = $state->{days} //= {};
    my $today = int( $now / 86400 );
    delete @$days{ grep { $_ < $today - $BURST_KEEP } keys %$days };
    # Today's own numbers don't count as usual: a burst is seen growing.
    my ($usual) = sort { $b <=> $a } 0, map { $days->{$_} } grep { $_ < $today } keys %$days;
    my %by;
    for my $c ( values %{ $log->{clients} } ) {
        my $program = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::_program( $c->{ua} );
        my $row     = $by{"$c->{ip}\t$c->{side}\t$program"} //= { ip => $c->{ip}, side => $c->{side}, program => $program, pages => 0, api => 0, minutes => {}, uas => {} };
        $row->{$_} += $c->{$_} for qw( pages api );
        $row->{uas}{ $c->{ua} } = 1;
        $row->{minutes}{$_}[0] += $c->{minutes}{$_}[0] for keys %{ $c->{minutes} };
    }
    my $found;
    for my $row ( values %by ) {
        my $n = _busiest( $row->{minutes} );
        next if $n <= ( $found ? $found->{count} : 0 ) || $n >= $BURST && $skip->($row);
        $found = { ip => $row->{ip}, program => $row->{program}, count => $n, usual => $usual };
    }
    return unless $found;
    my $day = $first ? $today - 1 : $today;    # the first look is what was usual before
    $days->{$day} = $found->{count} if $found->{count} > ( $days->{$day} // 0 );
    return if $first || $found->{count} < $BURST || $found->{count} < $BURST_TIMES * $usual || $now - ( $state->{mail} // 0 ) < $BURST_QUIET;
    $state->{mail} = $now;
    return $found;
}

# Subject and text of one mail. %about: instance, link.
sub compose {
    my ( $kind, $found, %about ) = @_;
    my $i = $about{instance};
    my ( $subject, @text );
    if ( $kind eq 'logins' ) {
        $subject = "Many wrong passwords on the $i staff site";
        my $who = join ' and ', ( $found->{accounts} ? "$found->{accounts} different account" . ( $found->{accounts} == 1 ? '' : 's' ) : () ),
            ( $found->{unknown} ? 'usernames that do not exist' : () );
        @text = (
            "Koha noted $found->{n} wrong passwords at the $i staff login page in the last hour, for $who.",
            'Someone may be guessing passwords. It can also be a colleague, or a program with an old password saved.',
            q{To see which accounts, open Koha's log viewer (Tools > Log viewer) and choose the authentication module. If you don't recognise it, change the passwords of the accounts named there.},
            'You get at most one of these mails every 6 hours.',
        );
    } elsif ( $kind eq 'addresses' ) {
        my @all  = @{ $found->{addresses} };
        my @list = map { "    $_->{ip}" . ( $_->{country} ? " ($_->{country})" : '' ) . ', ' . _time( $_->{last} ) } @all > 20 ? @all[ 0 .. 19 ] : @all;
        push @list, '    and ' . ( @all - 20 ) . ' more' if @all > 20;
        $subject = "The $i staff site was used from a new address";
        @text    = (
            "Someone entered a correct password on the $i staff site from an address Sentinel hasn't seen staff use before:\n\n" . join( "\n", @list ),
            'This is normal when a colleague works from home, travels or gets a new connection. Then there is nothing to do, and the address is remembered.',
            q{If nobody can explain it, change the passwords of the accounts in use and look at Koha's log viewer (Tools > Log viewer).},
            'Times are server time. You get at most one of these mails a day.',
        );
    } else {
        my $what = $found->{program} eq 'browser' ? 'with a web browser' : $found->{program} ? "with $found->{program}" : 'with a program that gives no name';
        $subject = "Unusually heavy use of the $i staff site";
        @text    = (
            "One address made $found->{count} requests to the $i staff site or its API within ten minutes, $what: $found->{ip}. "
                . ( $found->{usual} ? "The most from one address in the weeks before was $found->{usual}." : 'Nothing like it was seen in the weeks before.' ),
            'A new import or script can do this. If nobody can explain it, someone may be copying data.',
            'Sentinel has not slowed or blocked anything. The Staff activity tab shows who is busiest. You get at most one of these mails a day.',
        );
    }
    push @text, $about{link} if $about{link};
    return ( $subject, join( "\n\n", @text ) . "\n" );
}

sub _time { require POSIX; return POSIX::strftime( '%Y-%m-%d %H:%M', localtime $_[0] ) }

1;
