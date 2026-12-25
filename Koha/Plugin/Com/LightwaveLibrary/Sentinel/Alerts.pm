package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts;

# E-mail when an attack starts or the gatekeeper stops. Koha's own message
# queue job looks every few minutes (before_send_messages in Sentinel.pm), so
# no service or root step is needed, and it still works when the gatekeeper
# itself is what stopped.

use Modern::Perl;

use POSIX ();

# At most one mail about attacks in this time: they often come in waves.
our $ATTACK_QUIET = 6 * 3600;

# An attack older than this is no news.
our $ATTACK_FRESH = 3600;

sub valid_address {
    my ($to) = @_;
    return defined $to && length $to <= 254 && $to =~ /\A[A-Za-z0-9.!#\$%&'*+\/=?^_`{|}~-]+\@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+\z/ ? 1 : 0;
}

# What to write about, from what is true now and what was true last time.
# $live: the gatekeeper's status, or undef when it does not answer. Returns
# the kinds of mail to send and the state to remember once they are sent.
sub decide {
    my ( $state, $live, $now ) = @_;
    my %next = %{ $state // {} };
    my @send;
    if ( !$live ) {
        # Only a gatekeeper that was seen running can have stopped.
        if ( $next{was_running} && !$next{down} ) {
            push @send, 'stopped';
            $next{down} = $now;
        }
        return ( \@send, \%next );
    }
    push @send, 'running' if $next{down};
    delete $next{down};
    $next{was_running} = 1;

    my $problem = $live->{problem} // '';
    push @send, 'problem' if length $problem && $problem ne ( $next{problem} // '' );
    $next{problem} = $problem;

    my $began = $live->{attack_began} // 0;
    if ( $began > ( $next{attack} // 0 ) ) {
        $next{attack} = $began;
        if ( $now - $began < $ATTACK_FRESH && $now - ( $next{attack_mail} // 0 ) >= $ATTACK_QUIET ) {
            push @send, 'attack';
            $next{attack_mail} = $now;
        }
    }
    return ( \@send, \%next );
}

# Subject and text of one mail. %about: instance, live, link, mode.
sub compose {
    my ( $kind, %about ) = @_;
    my ( $i, $live ) = ( $about{instance}, $about{live} // {} );
    my $watching = ( $live->{mode} // '' ) eq 'monitor';
    my ( $subject, @text );
    if ( $kind eq 'attack' ) {
        my $when = $live->{attack_began} ? POSIX::strftime( '%Y-%m-%d %H:%M', localtime $live->{attack_began} ) : 'just now';
        $subject = "Heavy crawler traffic on the $i catalog";
        @text    = (
            "Koha Sentinel noticed far more searches than usual on the $i catalog at $when (server time).",
            $watching
            ? 'Sentinel is set to Watch only, so nothing is being held back. Choose Protect under Settings if the catalog slows down.'
            : 'It has switched to its under-attack rules by itself: everyone gets the browser check on search pages until it calms down. Nothing needs to be done unless readers report trouble.',
            'The Live tab shows where the traffic comes from. You get at most one of these mails every 6 hours.',
        );
    } elsif ( $kind eq 'stopped' ) {
        $subject = "The $i catalog's gatekeeper has stopped";
        @text    = (
            "Koha Sentinel's gatekeeper for $i does not answer. If the catalog goes through it, readers now see an error page (Service Unavailable). The staff interface is not affected.",
            "To start it again, run this on the server:\n\n    sudo systemctl restart koha-sentinel\@$i\n    sudo journalctl -u koha-sentinel\@$i -n 50",
            "If that does not help, this takes Sentinel out of Apache, so the catalog goes straight to Koha:\n\n"
                . "    sudo sed -i '/koha-sentinel-opac\\.conf/d' /etc/apache2/sites-available/$i.conf && sudo apachectl configtest && sudo systemctl reload apache2",
        );
    } elsif ( $kind eq 'running' ) {
        $subject = "The $i catalog's gatekeeper is running again";
        @text    = ("Koha Sentinel's gatekeeper for $i answers again. Nothing needs to be done.");
    } elsif ( $kind eq 'problem' ) {
        $subject = "Koha Sentinel can't use its settings for $i";
        @text    = ( $live->{problem} // '', 'The catalog keeps working. Open Settings, check them and save them again.' );
    } else {
        $subject = "Test of Koha Sentinel's alerts for $i";
        @text    = ("This is a test. Alerts from Koha Sentinel for $i will arrive at this address.");
    }
    push @text, $about{link} if $about{link};
    return ( $subject, join( "\n\n", @text ) . "\n" );
}

# Sends through Koha's own mail server settings, one mail per address.
# Returns how many went out; dies when none did.
sub deliver {
    my ( $to, $subject, $text ) = @_;
    require Koha::Email;
    require Koha::SMTP::Servers;
    my $transport = Koha::SMTP::Servers->get_default->transport;
    my ( $sent, $error ) = ( 0, '' );
    for my $address ( grep { valid_address($_) } @$to ) {
        eval {
            Koha::Email->create( { to => $address, subject => $subject, text_body => $text } )->send_or_die( { transport => $transport } );
            $sent++;
            1;
        } or $error = "$@";
    }
    die( ( $error =~ s/\s+\z//r || 'There is no valid address to send to.' ) . "\n" ) unless $sent;
    return $sent;
}

1;
