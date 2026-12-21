package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps;

# Trusted applications: services such as uptime monitors that call the
# catalog from published addresses. The built-in services' lists are
# downloaded from the addresses each service publishes; only those fixed
# addresses are ever fetched, never one sent by the browser.

use Modern::Perl;
use HTTP::Tiny;
use POSIX qw( strftime );

# Each service: its name, the page where it publishes its addresses, and the
# plain lists to download. UptimeRobot also ships with a copy of its list,
# so it works before the first download.
our @SERVICES = (
    {
        id    => 'uptimerobot',
        name  => 'UptimeRobot',
        about => 'https://uptimerobot.com/help/locations/',
        urls  => ['https://cdn.uptimerobot.com/api/IPv4andIPv6.txt'],
    },
    {
        id    => 'pingdom',
        name  => 'Pingdom',
        about => 'https://documentation.solarwinds.com/en/success_center/pingdom/content/topics/pingdom-probe-servers-ip-addresses.htm',
        urls  => [ 'https://my.pingdom.com/probes/ipv4', 'https://my.pingdom.com/probes/ipv6' ],
    },
    {
        id    => 'statuscake',
        name  => 'StatusCake',
        about => 'https://www.statuscake.com/kb/?p=37',
        urls  => ['https://app.statuscake.com/Workfloor/Locations.php?format=txt'],
    },
    {
        id    => 'betterstack',
        name  => 'Better Stack',
        about => 'https://betterstack.com/docs/uptime/frequently-asked-questions',
        urls  => ['https://incidents.betterstack.com/ips-by-cluster.json'],
    },
);

# UptimeRobot's published IPv4 list, December 2026.
our @UPTIMEROBOT = qw(
    3.12.251.153 3.20.63.178 3.77.67.4 3.79.134.69 3.105.133.239 3.105.190.221 3.133.226.214 3.149.57.90
    3.212.128.62 5.161.61.238 5.161.73.160 5.161.75.7 5.161.113.195 5.161.117.52 5.161.177.47 5.161.194.92
    5.161.215.244 5.223.43.32 5.223.53.147 5.223.57.22 18.116.205.62 18.180.208.214 18.192.166.72 18.193.252.127
    24.144.78.39 24.144.78.185 34.198.201.66 45.55.123.175 45.55.127.146 49.13.24.81 49.13.130.29 49.13.134.145
    49.13.164.148 49.13.167.123 52.15.147.27 52.22.236.30 52.28.162.93 52.59.43.236 52.87.72.16 54.64.67.106
    54.79.28.129 54.87.112.51 54.167.223.174 54.249.170.27 63.178.84.147 64.225.81.248 64.225.82.147 78.46.190.63
    78.46.215.1 78.47.98.55 78.47.173.76 88.99.80.227 91.99.101.207 128.140.41.193 128.140.106.114 129.212.132.140
    134.199.240.137 138.197.53.117 138.197.53.138 138.197.54.143 138.197.54.247 138.197.63.92 139.59.50.44 142.132.180.39
    143.198.249.237 143.198.250.89 143.244.196.21 143.244.196.211 143.244.221.177 144.126.251.21 146.190.9.187 152.42.149.135
    157.90.155.240 157.90.156.63 159.69.158.189 159.223.243.219 161.35.247.201 167.99.18.52 167.235.143.113 168.119.53.160
    168.119.96.239 168.119.123.75 170.64.250.64 170.64.250.132 170.64.250.235 178.156.181.172 178.156.184.20 178.156.185.127
    178.156.185.231 178.156.187.238 178.156.189.113 178.156.189.249 188.166.201.79 206.189.241.133 209.38.49.1 209.38.49.206
    209.38.49.226 209.38.51.43 209.38.53.7 209.38.124.252 216.144.248.27 216.144.248.28 216.144.248.29
);

our %BUILT_IN = ( uptimerobot => \@UPTIMEROBOT );

# Most addresses taken from one download.
our $MAX = 2000;

sub services {
    return [
        map {
            my $s = $_;
            { id => $s->{id}, name => $s->{name}, about => $s->{about}, addresses => [ @{ $BUILT_IN{ $s->{id} } // [] } ] }
        } @SERVICES
    ];
}

sub service { my ($id) = @_; return ( grep { $_->{id} eq ( $id // '' ) } @SERVICES )[0] }

# Every IPv4 or IPv6 address or range in a text or JSON list, once each.
sub extract {
    my ($text) = @_;
    my ( %seen, @out );
    my $v4 = qr/(?<![\d.])(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}(?:\/(?:3[0-2]|[12]?\d))?(?![\d.])/;
    my $v6 = qr/(?<![0-9A-Fa-f:])(?=[0-9A-Fa-f:]*:[0-9A-Fa-f:]*:)[0-9A-Fa-f]{0,4}(?::[0-9A-Fa-f]{0,4}){2,7}(?:\/(?:12[0-8]|1[01]\d|[1-9]?\d))?(?![0-9A-Fa-f:])/;
    for my $m ( $text =~ /($v4|$v6)/g ) {
        next if $m =~ /^:+$/ || $m =~ /:::/;
        push @out, $m unless $seen{ lc $m }++;
    }
    return \@out;
}

# Downloads one service's current list. Dies with a readable reason.
sub fetch {
    my ( $id, %args ) = @_;
    my $s = service($id) or die "There is no built-in service called \"$id\".\n";
    my $http = $args{http} // HTTP::Tiny->new( timeout => 20, agent => 'koha-sentinel-apps' );
    my @all;
    for my $url ( @{ $s->{urls} } ) {
        my $res = $http->get($url);
        unless ( $res->{success} ) {
            my $why = $res->{status} == 599 ? ( $res->{content} // '' ) =~ s/\s+\z//r : "HTTP $res->{status}";
            die "Could not download $s->{name}'s address list ($why). The server needs to reach $url over HTTPS.\n";
        }
        push @all, @{ extract( $res->{content} // '' ) };
    }
    my %seen;
    @all = grep { !$seen{ lc $_ }++ } @all;
    die "$s->{name}'s address list was empty. Try again later.\n" unless @all;
    die "$s->{name}'s address list has more than $MAX entries, which doesn't look right. Nothing was changed.\n" if @all > $MAX;
    return { id => $s->{id}, name => $s->{name}, addresses => \@all, updated => strftime( '%Y-%m-%d', gmtime( $args{now} // time ) ) };
}

# Refreshes every built-in service the settings use (the nightly job).
# Returns the number of lists downloaded.
sub refresh_settings {
    my ( $settings, %args ) = @_;
    my $apps = ref $settings->{policy} eq 'HASH' && ref $settings->{policy}{apps} eq 'ARRAY' ? $settings->{policy}{apps} : [];
    my $changed = 0;
    for my $app (@$apps) {
        next unless ref $app eq 'HASH' && $app->{enabled} && service( $app->{preset} );
        my $got = eval { fetch( $app->{preset}, %args ) } or next;
        $app->{updated} = $got->{updated};
        $app->{cidrs}   = $got->{addresses};
        $changed++;
    }
    return $changed;
}

1;
