package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper;

# Everything the plugin does with the gatekeeper service of ONE Koha
# instance: install the bundled binary, write its settings, talk to its
# private admin socket, and produce the few root commands an administrator
# has to paste once.
#
# This module has no Koha dependencies so it can be tested on its own.

use strict;
use warnings;

use Cwd            qw( abs_path );
use File::Basename qw( dirname );
use File::Copy     qw( copy );
use File::Path     qw( make_path );
use IO::Socket::UNIX;
use JSON::PP ();
use POSIX    ();

my $JSON = JSON::PP->new->utf8->canonical;

# Lookup tables (countries, networks, regions) built monthly from DB-IP's free
# Lite databases (CC BY 4.0, https://db-ip.com) by this project's "geodata"
# workflow and published as fixed release assets.
our $GEODATA_URL    = 'https://github.com/LightwaveLibrary/Koha-plugin-sentinel/releases/download/geodata';
# github.com hands release downloads on to its file servers.
my $GEODATA_HOSTS = 'The server needs to reach github.com and *.githubusercontent.com over HTTPS.';
our $SHARED_GEO_DIR = '/var/lib/koha-sentinel/geo';

sub new {
    my ( $class, %args ) = @_;
    my $instance = $args{instance} // '';
    die "Invalid Koha instance name\n" unless $instance =~ /\A[A-Za-z0-9][A-Za-z0-9_-]*\z/;
    my $self = bless {
        instance   => $instance,
        state_dir  => $args{state_dir}  // "/var/lib/koha/$instance/sentinel",
        plack_sock => $args{plack_sock} // "/var/run/koha/$instance/plack.sock",
        bundle_dir => $args{bundle_dir},    # plugin folder holding bin/<arch>/koha-sentinel
        unix_user  => $args{unix_user} // "$instance-koha",
        sites_dir  => $args{sites_dir},
        shared_geo => $args{shared_geo} // $SHARED_GEO_DIR,
    }, $class;
    return $self;
}

sub instance    { $_[0]{instance} }
sub state_dir   { $_[0]{state_dir} }
sub config_path { "$_[0]{state_dir}/sentinel.json" }
sub gate_sock   { "$_[0]{state_dir}/gate.sock" }
sub admin_sock  { "$_[0]{state_dir}/admin.sock" }
sub token_path  { "$_[0]{state_dir}/admin.token" }
sub current_bin { "$_[0]{state_dir}/bin/current" }

# ---------------------------------------------------------------- binary --

sub arch {
    my $m = ( POSIX::uname() )[4] // '';
    return 'x86_64'  if $m =~ /\A(x86_64|amd64)\z/;
    return 'aarch64' if $m =~ /\A(aarch64|arm64)\z/;
    return undef;
}

sub bundled_bin {
    my ($self) = @_;
    my $arch = arch() or return undef;
    return undef unless $self->{bundle_dir};
    my $path = "$self->{bundle_dir}/bin/$arch/koha-sentinel";
    return -f $path ? $path : undef;
}

# Runs a command and returns (exit code, output). Written for life inside a
# Plack worker: STDOUT there may be tied or in memory and SIGCHLD may be
# ignored, so the child gets real file descriptors (output to a temp file)
# and the parent reaps it itself with SIGCHLD restored.
sub _run {
    my ( $self, @cmd ) = @_;
    make_path( $self->{state_dir} ) unless -d $self->{state_dir};
    my $capture = "$self->{state_dir}/.run.$$." . int( rand(1e9) );
    local $SIG{CHLD} = 'DEFAULT';
    my $pid = fork;
    return ( 255, "cannot start $cmd[0]: $!" ) unless defined $pid;
    if ( !$pid ) {
        my $fd = POSIX::open( $capture, POSIX::O_WRONLY() | POSIX::O_CREAT() | POSIX::O_TRUNC(), 0600 );
        my $null = POSIX::open( '/dev/null', POSIX::O_RDONLY() );
        if ( defined $fd ) {
            POSIX::dup2( $null, 0 ) if defined $null;
            POSIX::dup2( $fd, 1 );
            POSIX::dup2( $fd, 2 );
        }
        { no warnings 'exec'; exec {$cmd[0]} @cmd };
        my $msg = "cannot run $cmd[0]: $!\n";
        POSIX::write( 2, $msg, length $msg );
        POSIX::_exit(127);
    }
    my $rc = waitpid( $pid, 0 ) == $pid ? ( $? & 127 ? 128 + ( $? & 127 ) : $? >> 8 ) : 255;
    my $out = $self->_read_file($capture) // '';
    unlink $capture;
    return ( $rc, $out );
}

sub _version_of {
    my ( $self, $bin ) = @_;
    return undef unless $bin && -x $bin;
    my ( $rc, $out ) = $self->_run( $bin, '--version' );
    return ( $rc == 0 && $out =~ /(\d+\.\d+\.\d+\S*)/ ) ? $1 : undef;
}

sub installed_version { $_[0]->_version_of( $_[0]->current_bin ) }

# The bundled file may have lost its execute bit when the .kpz was unpacked,
# so ask a private executable copy for its version.
sub bundled_version {
    my ($self) = @_;
    my $src = $self->bundled_bin or return undef;
    return $self->_version_of($src) if -x $src;
    my $tmp = "$self->{state_dir}/bin/.probe.$$";
    make_path( dirname($tmp) );
    copy( $src, $tmp ) or return undef;
    chmod 0755, $tmp;
    my $v = $self->_version_of($tmp);
    unlink $tmp;
    return $v;
}

# Copies the bundled binary into the state folder and points bin/current at
# it. The switch is an atomic rename, so a running service is never left
# without a binary; older versions stay for rollback.
sub install_binary {
    my ($self) = @_;
    my $src = $self->bundled_bin
        or die "This plugin package has no gatekeeper for this server's CPU (" . ( ( POSIX::uname() )[4] // '?' ) . ").\n";
    my $bin_dir = "$self->{state_dir}/bin";
    make_path( $bin_dir, { mode => 0750 } );
    chmod 0750, $self->{state_dir};

    my $staging = "$bin_dir/.incoming.$$";
    copy( $src, $staging ) or die "Could not copy the gatekeeper into $bin_dir: $!\n";
    chmod 0755, $staging;
    my $version = $self->_version_of($staging);
    if ( !$version ) {
        unlink $staging;
        die "The gatekeeper would not start on this server. If $self->{state_dir} is on a 'noexec' filesystem, it has to be moved.\n";
    }
    my $target = "$bin_dir/koha-sentinel-$version";
    rename( $staging, $target ) or die "Could not place $target: $!\n";

    my $previous = readlink( $self->current_bin );
    my $link     = "$bin_dir/.current.$$";
    unlink $link;
    symlink( "koha-sentinel-$version", $link ) or die "Could not create link in $bin_dir: $!\n";
    rename( $link, $self->current_bin ) or die "Could not switch to version $version: $!\n";

    if ( $previous && $previous ne "koha-sentinel-$version" ) {
        $self->_write_file( "$bin_dir/previous", "$previous\n" );
    }
    $self->_prune_old_binaries;
    return $version;
}

sub previous_version {
    my ($self) = @_;
    my $name = $self->_read_file("$self->{state_dir}/bin/previous") // return undef;
    chomp $name;
    return ( $name =~ /\Akoha-sentinel-(\d[\w.+-]*)\z/ && -x "$self->{state_dir}/bin/$name" ) ? $1 : undef;
}

# Goes back to the previous gatekeeper. An older gatekeeper refuses settings
# it does not know and would not start, and Apache would answer 503 for the
# whole catalog, so its own check comes first. $before: the settings from
# before the upgrade, used when it can't read the current ones. Returns the
# version, and the settings when $before was put back.
sub rollback {
    my ( $self, $before ) = @_;
    my $version = $self->previous_version or die "There is no earlier version to go back to.\n";
    my $bin_dir = "$self->{state_dir}/bin";
    my $bin     = "$bin_dir/koha-sentinel-$version";
    my $current = eval { $JSON->decode( $self->_read_file( $self->config_path ) // '' ) };
    my $restore;
    if ( ref $current eq 'HASH' && $self->validate_config( $current, $bin ) ) {
        $before->{server}{mode} = $current->{server}{mode} if ref $before eq 'HASH';
        die "Version $version can't read the current settings, so nothing was changed.\n"
            if ref $before ne 'HASH' || $self->validate_config( $before, $bin );
        $restore = $before;
    }
    my $now     = readlink( $self->current_bin );
    my $link    = "$bin_dir/.current.$$";
    unlink $link;
    symlink( "koha-sentinel-$version", $link ) or die "Could not create link: $!\n";
    rename( $link, $self->current_bin ) or die "Could not switch back: $!\n";
    $self->_write_file( "$bin_dir/previous", "$now\n" ) if $now;
    $self->_write_config( $JSON->encode($restore) ) if $restore;
    return ( $version, $restore );
}

sub _prune_old_binaries {
    my ($self) = @_;
    my $bin_dir = "$self->{state_dir}/bin";
    my %keep    = map { $_ => 1 } grep { defined } readlink( $self->current_bin ),
        map { chomp( my $n = $_ ); $n } grep { defined } $self->_read_file("$bin_dir/previous");
    opendir( my $dh, $bin_dir ) or return;
    for my $name ( readdir $dh ) {
        next unless $name =~ /\Akoha-sentinel-\d/;
        unlink "$bin_dir/$name" unless $keep{$name};
    }
    closedir $dh;
}

# ---------------------------------------------------------------- config --

# The plugin owns where things live; the administrator's settings never
# decide socket paths or which Koha instance is protected.
sub _force_server_section {
    my ( $self, $config ) = @_;
    $config->{instance} = $self->{instance};
    $config->{server} //= {};
    my $s = $config->{server};
    $s->{listen}           = 'unix:' . $self->gate_sock;
    $s->{admin_listen}     = 'unix:' . $self->admin_sock;
    $s->{admin_token_file} = 'admin.token';
    $s->{upstream}         = 'unix:' . $self->{plack_sock};
    $s->{socket_mode}      = '0660';
    $s->{mode} //= 'monitor';
    $config->{challenge} //= {};
    $config->{challenge}{secret_file} = 'secret.key';
    delete $config->{routes};
    return $config;
}

sub default_config {
    my ($self) = @_;
    my ( $rc, $out ) = $self->_run( $self->current_bin, 'default-config', '--instance', $self->{instance} );
    die "Could not read the recommended settings from the gatekeeper: $out\n" unless $rc == 0;
    return $self->_force_server_section( $JSON->decode($out) );
}

# Returns undef when the settings are valid, otherwise the reason. $bin: the
# gatekeeper to ask, when it isn't the installed one.
sub validate_config {
    my ( $self, $config, $bin ) = @_;
    my $tmp = "$self->{state_dir}/.check.$$.json";
    $self->_write_file( $tmp, $JSON->encode( $self->_force_server_section($config) ) );
    # The installed one also looks whether staff addresses would be shut out.
    my ( $rc, $out ) = $self->_run( $bin // $self->current_bin, 'check', '--config', $tmp, $bin ? () : ( '--state', $self->{state_dir} ) );
    unlink $tmp;
    return undef if $rc == 0;
    $out =~ s/\A\s*error:\s*//;
    $out =~ s/\s+\z//;
    return $out || 'The gatekeeper rejected these settings.';
}

# The safety check on settings, without saving them: { ok, error, checks }.
# The running gatekeeper knows the traffic, so it is asked first.
sub check_config {
    my ( $self, $config ) = @_;
    my $body = $JSON->encode( $self->_force_server_section($config) );
    my $res  = $self->admin( 'POST', '/api/v1/config/validate', $body, 30 );
    return $res->{json} if $res->{ok} && ref $res->{json} eq 'HASH' && ref $res->{json}{checks} eq 'ARRAY';
    my $tmp = "$self->{state_dir}/.check.$$.json";
    $self->_write_file( $tmp, $body );
    my ( $rc, $out ) = $self->_run( $self->current_bin, 'check', '--config', $tmp, '--state', $self->{state_dir}, '--json' );
    unlink $tmp;
    my $report = $rc == 0 ? eval { $JSON->decode($out) } : undef;
    die "The settings could not be checked: $out\n" unless ref $report eq 'HASH';
    return $report;
}

# True when version $a is older than version $b ("0.1.9" < "0.1.10").
sub version_older {
    my ( $a, $b ) = @_;
    return 0 unless defined $a && defined $b;
    my @a = ( $a =~ /(\d+)/g );
    my @b = ( $b =~ /(\d+)/g );
    while ( @a || @b ) {
        my ( $x, $y ) = ( shift(@a) // 0, shift(@b) // 0 );
        return $x < $y ? 1 : 0 if $x != $y;
    }
    return 0;
}

sub running_version {
    my ($self) = @_;
    my $res = $self->admin( 'GET', '/api/v1/status', undef, 3 );
    return $res->{ok} && ref $res->{json} eq 'HASH' ? $res->{json}{version} : undef;
}

# When this plugin package carries a newer gatekeeper than the one
# installed (an upgrade that stopped half way), install it now, so that
# settings written for this plugin version are checked by the matching
# gatekeeper. Returns the version installed, or undef when nothing changed.
sub ensure_current_binary {
    my ($self) = @_;
    my $bundled = $self->bundled_version or return undef;
    my $installed = $self->installed_version;
    return undef if $installed && !version_older( $installed, $bundled );
    return $self->install_binary;
}

# Validates, then hands the settings to the running service (which writes
# them and switches over at once). If the service is not running yet, the
# file is written directly so it is picked up at first start. If the
# running service is older than the installed gatekeeper, it would refuse
# settings it does not know yet: the file is written and the service is
# asked to restart into the new version, which reads it.
sub apply_config {
    my ( $self, $config ) = @_;
    $self->_force_server_section($config);
    my $updated = eval { $self->ensure_current_binary };
    warn "Koha Sentinel: $@" if $@;
    if ( my $problem = $self->validate_config($config) ) {
        die "$problem\n";
    }
    my $body = $JSON->encode($config);
    if ( $self->is_running ) {
        my $running = $self->running_version;
        my $installed = $self->installed_version;
        return $self->_restart_with( $body, $installed ) if version_older( $running, $installed );
        my $res = $self->admin( 'PUT', '/api/v1/config', $body, 30 );
        return { live => 1 } if $res->{ok};
        my $error = $res->{json}{error} // $res->{error} // 'The gatekeeper did not accept the settings.';
        # Settings this version knows and the running one does not.
        return $self->_restart_with( $body, $installed ) if $error =~ /unknown field/i && $installed && ( !defined $running || $running ne $installed );
        die "$error\n";
    }
    $self->_write_config($body);
    return { live => 0 };
}

sub _write_config {
    my ( $self, $body ) = @_;
    make_path( $self->{state_dir}, { mode => 0750 } );
    my $tmp = $self->config_path . ".tmp.$$";
    $self->_write_file( $tmp, $body );
    rename( $tmp, $self->config_path ) or die "Could not write " . $self->config_path . ": $!\n";
}

sub _restart_with {
    my ( $self, $body, $version ) = @_;
    $self->_write_config($body);
    $self->request_restart or die "The gatekeeper is older than this plugin and did not restart. Restart it from Setup & updates.\n";
    return { live => 1, restarted => 1, version => $version };
}

# True when the gatekeeper's own settings file says off, as it does after
# the emergency switch.
sub switched_off {
    my ($self) = @_;
    my $config = eval { $JSON->decode( $self->_read_file( $self->config_path ) // '' ) };
    return ref $config eq 'HASH' && ref $config->{server} eq 'HASH' && ( $config->{server}{mode} // '' ) eq 'off' ? 1 : 0;
}

sub has_config { -f $_[0]->config_path ? 1 : 0 }

# Runs the gatekeeper's settings upgrade on saved settings. Returns the new
# settings when something changed, otherwise undef.
sub upgrade_config {
    my ( $self, $config ) = @_;
    return undef unless ref $config eq 'HASH' && -x ( $self->current_bin // '' );
    my $in  = "$self->{state_dir}/.upgrade-in.$$.json";
    my $out = "$self->{state_dir}/.upgrade-out.$$.json";
    $self->_write_file( $in, $JSON->encode($config) );
    my ( $rc, $note ) = $self->_run( $self->current_bin, 'upgrade-config', '--config', $in, '--output', $out );
    my $text = $self->_read_file($out);
    unlink $in, $out;
    return undef unless $rc == 0 && defined $text && $note =~ /^updated:/m;
    return $JSON->decode($text);
}

# --------------------------------------------------------- country data --

# DB-IP's free "IP to Country Lite" database (CC BY 4.0, refreshed monthly).
# The file is fetched here, as the instance user, into the gatekeeper's own
# folder; the gatekeeper turns it into a compact table within half a minute
# and deletes the download, so it takes a few MB of disk at rest.
our $COUNTRY_DB_URL = 'https://download.db-ip.com/free/dbip-country-lite-%s.csv.gz';

sub country_db_dir { "$_[0]{state_dir}/geo" }
sub shared_geo_dir { $_[0]{shared_geo} }

# The tables the settings need: networks for the cloud check, countries and
# places (regions and cities) for the local database or any region list.
sub tables_wanted {
    my ($settings) = @_;
    my ( $ip, $p ) = ( $settings->{client_ip} // {}, $settings->{policy} // {} );
    my %want;
    $want{asn} = 1 if !$p->{cloud_check} || ( $p->{cloud_check}{enabled} // 1 );
    # Places (region and city) are always wanted: Live and Logs show them,
    # and Cloudflare sends a region only when its location headers are on.
    $want{city} = 1;
    $want{country} = 1 if $ip->{country_db};
    return sort keys %want;
}

# Where downloads go: the server-wide folder when this instance may write
# there (set up by the setup commands), otherwise this instance's own folder.
sub geo_write_dir {
    my ($self) = @_;
    my $shared = $self->shared_geo_dir;
    return ( $shared, 1 ) if $shared && -d $shared && -w $shared;
    my $dir = $self->country_db_dir;
    make_path( $dir, { mode => 0750 } );
    return ( $dir, 0 );
}

# Fetches the lookup tables from the project's geodata release. On a server
# with several instances one download serves them all: a lock keeps two from
# downloading at once, and tables already current are skipped. Returns
# { ok, month, shared, updated => [...] }, { ok, fresh } or { ok, busy }.
# If the release cannot be reached, falls back to DB-IP's country file.
sub update_geodata {
    my ( $self, %args ) = @_;
    my @tables = @{ $args{tables} // [qw( asn city country )] };
    my ( $dir, $shared ) = $self->geo_write_dir;
    my $manifest_path = "$dir/geodata.json";
    if ( !$args{force} && -f $manifest_path && time - ( stat $manifest_path )[9] < 25 * 86400 && !grep { !-f "$dir/$_.bin" } @tables ) {
        return { ok => 1, fresh => 1, shared => $shared };
    }
    require Fcntl;
    open( my $lock, '>>', "$dir/.lock" ) or die "Could not write in $dir: $!\n";
    return { ok => 1, busy => 1, shared => $shared } unless flock( $lock, Fcntl::LOCK_EX() | Fcntl::LOCK_NB() );

    require HTTP::Tiny;
    require Digest::SHA;
    my $http = HTTP::Tiny->new( timeout => 300, agent => 'koha-sentinel-geodata' );
    my $base = $args{url} // $GEODATA_URL;
    my $res  = $http->get("$base/geodata.json");
    my $manifest = $res->{success} ? eval { $JSON->decode( $res->{content} ) } : undef;
    if ( ref $manifest ne 'HASH' || ref $manifest->{files} ne 'HASH' ) {
        my $why = $res->{success} ? 'an unreadable list of files' : $res->{status} == 599 ? ( $res->{content} =~ s/\s+\z//r ) : "HTTP $res->{status}";
        close $lock;
        if ( grep { $_ eq 'country' } @tables ) {
            my $r = eval { $self->update_country_db( force => 1, %{ $args{country_url} ? { url => $args{country_url} } : {} }, now => $args{now} ) };
            return { %$r, fallback => 1, shared => 0 } if $r;
            ( my $also = $@ ) =~ s/\s+\z//;
            die "Could not download the lookup tables from github.com ($why). $GEODATA_HOSTS The fallback did not work either: $also\n";
        }
        die "Could not download the lookup tables from github.com ($why). $GEODATA_HOSTS\n";
    }
    my $old = -f $manifest_path ? eval { $JSON->decode( $self->_read_file($manifest_path) // '' ) } : undef;
    my @updated;
    for my $t (@tables) {
        my $file = "$t.bin";
        my $info = $manifest->{files}{$file} or next;
        next unless ( $info->{sha256} // '' ) =~ /\A[0-9a-f]{64}\z/;
        next if -f "$dir/$file" && ( ( $old // {} )->{files}{$file}{sha256} // '' ) eq $info->{sha256};
        my $part = "$dir/.$file.part.$$";
        my $sha  = Digest::SHA->new(256);
        open( my $fh, '>:raw', $part ) or die "Could not write in $dir: $!\n";
        my $r = $http->get( "$base/$file", { data_callback => sub { print {$fh} $_[0]; $sha->add( $_[0] ) } } );
        close $fh;
        if ( !$r->{success} || $sha->hexdigest ne $info->{sha256} ) {
            unlink $part;
            die "The $t table did not download correctly (" . ( $r->{success} ? 'checksum mismatch' : "HTTP $r->{status}" ) . "). Try again later.\n";
        }
        chmod 0644, $part;
        rename( $part, "$dir/$file" ) or die "Could not place $file in $dir: $!\n";
        push @updated, $t;
    }
    my $tmp = "$manifest_path.tmp.$$";
    $self->_write_file( $tmp, $JSON->encode($manifest) );
    chmod 0644, $tmp;
    rename( $tmp, $manifest_path );
    close $lock;
    return { ok => 1, month => $manifest->{month} // '', shared => $shared, updated => \@updated };
}

sub country_db_age_days {
    my ($self) = @_;
    my $bin = $self->country_db_dir . '/country.bin';
    return -f $bin ? ( time - ( stat $bin )[9] ) / 86400 : undef;
}

# Returns { ok => 1, month, bytes } once the file is in place, or
# { ok => 1, fresh => 1 } when the table is under 25 days old and force is
# not set. Dies with a reason the page can show.
sub update_country_db {
    my ( $self, %args ) = @_;
    my $age = $self->country_db_age_days;
    return { ok => 1, fresh => 1 } if !$args{force} && defined $age && $age < 25;

    my $dir = $self->country_db_dir;
    make_path( $dir, { mode => 0750 } );
    require HTTP::Tiny;
    my $http = HTTP::Tiny->new( timeout => 60, agent => 'koha-sentinel-country-db' );
    my $url_fmt = $args{url} // $COUNTRY_DB_URL;

    # This month's file appears a day or two into the month: fall back to the last one.
    my @t = gmtime( $args{now} // time );
    my ( $y, $m ) = ( $t[5] + 1900, $t[4] + 1 );
    my @months = ( sprintf( '%04d-%02d', $y, $m ), $m == 1 ? sprintf( '%04d-12', $y - 1 ) : sprintf( '%04d-%02d', $y, $m - 1 ) );

    my $part = "$dir/.incoming.part.$$";
    my @tried;
    for my $month (@months) {
        my $url = sprintf( $url_fmt, $month );
        open( my $fh, '>:raw', $part ) or die "Could not write in $dir: $!\n";
        my $res = $http->get( $url, { data_callback => sub { print {$fh} $_[0] } } );
        close $fh;
        my $bytes = -s $part // 0;
        if ( $res->{success} ) {
            open( my $in, '<:raw', $part ) or die "Could not read back the download: $!\n";
            read( $in, my $magic, 2 );
            close $in;
            if ( $magic eq "\x1f\x8b" && $bytes > 100_000 ) {
                rename( $part, "$dir/incoming.csv.gz" ) or die "Could not place the download in $dir: $!\n";
                return { ok => 1, month => $month, bytes => $bytes };
            }
            push @tried, "$month: not a country database";
        } else {
            push @tried, "$month: " . ( $res->{status} == 599 ? ( $res->{content} =~ s/\s+\z//r ) : "HTTP $res->{status}" );
        }
        unlink $part;
    }
    die "Could not download the country database (" . join( '; ', @tried ) . "). The server needs to reach download.db-ip.com over HTTPS.\n";
}

# ---------------------------------------------------- known-bad networks --

# Spamhaus DROP: networks taken over or run by criminals. Free to use for
# everyone, with credit to Spamhaus and their date and copyright kept with
# the data. One JSON object per line; the last one describes the list.
our $KNOWN_BAD_URL = 'https://www.spamhaus.org/drop';
my @KNOWN_BAD_FILES = qw( drop_v4.json drop_v6.json );

# Downloads the list, for all instances on the server when possible. Spamhaus
# asks not to fetch it more than once a day. The list in use stays when
# anything about the new one looks wrong. Returns { ok, entries } or
# { ok, fresh } or { ok, busy }.
sub update_known_bad {
    my ( $self, %args ) = @_;
    my ( $dir, $shared ) = $self->geo_write_dir;
    my $file = "$dir/known-bad.txt";
    my $age  = -f $file ? time - ( stat $file )[9] : undef;
    return { ok => 1, fresh => 1, shared => $shared } if defined $age && $age < ( $args{max_age} // 20 * 3600 );
    require Fcntl;
    open( my $lock, '>>', "$dir/.known-bad.lock" ) or die "Could not write in $dir: $!\n";
    return { ok => 1, busy => 1, shared => $shared } unless flock( $lock, Fcntl::LOCK_EX() | Fcntl::LOCK_NB() );

    require HTTP::Tiny;
    my $http = HTTP::Tiny->new( timeout => 30, agent => 'koha-sentinel', max_size => 20_000_000 );
    my $base = $args{url} // $KNOWN_BAD_URL;
    my ( @nets, @about );
    for my $name (@KNOWN_BAD_FILES) {
        my $res = $http->get("$base/$name");
        if ( !$res->{success} ) {
            my $why = $res->{status} == 599 ? ( $res->{content} =~ s/\s+\z//r ) : "HTTP $res->{status}";
            die "Could not download the list of known-bad networks from Spamhaus ($why). The server needs to reach www.spamhaus.org over HTTPS.\n";
        }
        my $found = 0;
        for my $line ( grep { /\S/ } split /\n/, $res->{content} ) {
            my $row = eval { $JSON->decode($line) };
            die "Spamhaus sent something that is not its list of networks. The list in use was kept.\n" unless ref $row eq 'HASH';
            if ( !defined $row->{cidr} ) {
                my ( $when, $copyright ) = map { ( $_ // '' ) =~ s/[^\x20-\x7e]+/ /gr } @{$row}{qw( timestamp copyright )};
                $when = POSIX::strftime( '%Y-%m-%d %H:%M UTC', gmtime $when ) if $when =~ /\A\d{9,11}\z/;
                push @about, "$name, $when, $copyright" if length "$when$copyright";
                next;
            }
            die "Spamhaus sent an entry that is not a network. The list in use was kept.\n" unless $row->{cidr} =~ m{\A[0-9A-Fa-f:.]{2,45}/\d{1,3}\z};
            push @nets, $row->{cidr};
            $found++;
        }
        die "Spamhaus sent an empty list. The list in use was kept.\n" unless $found;
    }
    my $tmp = "$file.tmp.$$";
    $self->_write_file( $tmp, join '', map { "$_\n" } '# Spamhaus DROP (https://www.spamhaus.org/drop/)', ( map { "# $_" } @about ), @nets );
    chmod 0644, $tmp;
    rename( $tmp, $file ) or die "Could not place the list in $dir: $!\n";
    close $lock;
    return { ok => 1, entries => scalar @nets, shared => $shared };
}

# ----------------------------------------------------------- admin socket --

sub is_running {
    my ($self) = @_;
    my $res = $self->admin( 'GET', '/healthz', undef, 2 );
    return $res->{ok} ? 1 : 0;
}

# Minimal HTTP/1.1 client over the unix socket. Returns
# { ok, status, json, body, error }.
sub admin {
    my ( $self, $method, $path, $body, $timeout ) = @_;
    $timeout //= 5;
    my $res = eval {
        my $sock = IO::Socket::UNIX->new( Peer => $self->admin_sock, Type => IO::Socket::UNIX::SOCK_STREAM() )
            or die "not running\n";
        my $token = $self->_read_file( $self->token_path ) // '';
        $token =~ s/\s+//g;
        my $req = "$method $path HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\nAuthorization: Bearer $token\r\n";
        if ( defined $body ) {
            $req .= "Content-Type: application/json\r\nContent-Length: " . length($body) . "\r\n";
        }
        $req .= "\r\n" . ( $body // '' );

        local $SIG{ALRM} = sub { die "timed out\n" };
        alarm $timeout;
        print {$sock} $req or die "write failed: $!\n";
        my $raw = '';
        while ( sysread( $sock, my $chunk, 65536 ) ) { $raw .= $chunk }
        alarm 0;
        close $sock;

        my ( $head, $payload ) = split /\r\n\r\n/, $raw, 2;
        die "empty answer\n" unless defined $head && $head =~ m{\AHTTP/1\.[01] (\d{3})};
        my $status = $1;
        $payload //= '';
        $payload = _dechunk($payload) if $head =~ /^transfer-encoding:\s*chunked/mi;
        my $json = eval { $JSON->decode($payload) };
        { ok => ( $status >= 200 && $status < 300 ) ? 1 : 0, status => $status + 0, body => $payload, json => $json };
    };
    alarm 0;
    return $res if $res;
    ( my $err = $@ || 'unknown error' ) =~ s/\s+\z//;
    return { ok => 0, status => 0, error => $err };
}

sub _dechunk {
    my ($data) = @_;
    my $out = '';
    while ( $data =~ s/\A([0-9a-fA-F]+)[^\r\n]*\r\n// ) {
        my $len = hex $1;
        last if $len == 0;
        $out .= substr( $data, 0, $len, '' );
        $data =~ s/\A\r\n//;
    }
    return $out;
}

sub request_restart {
    my ($self) = @_;
    return $self->admin( 'POST', '/api/v1/restart', '{}' )->{ok} ? 1 : 0;
}

# ----------------------------------------------------------------- status --

sub apache_site_file { "/etc/apache2/sites-enabled/$_[0]{instance}.conf" }
sub apache_snippet   { "/etc/koha/sites/$_[0]{instance}/koha-sentinel-opac.conf" }

# 1 = traffic is routed through the gatekeeper, 0 = it is not,
# undef = this account is not allowed to read Apache's files.
sub apache_enabled {
    my ($self) = @_;
    my $site = $self->_read_file( $self->{apache_site_file} // $self->apache_site_file );
    return undef unless defined $site;
    return $site =~ /^\s*Include\s+\S*koha-sentinel-opac\.conf/m ? 1 : 0;
}

sub instance_listed {
    my ($self) = @_;
    my $sites = $self->{sites_dir} // '/etc/koha/sites';
    return undef unless -d $sites;
    return -e "$sites/$self->{instance}/koha-conf.xml" ? 1 : 0;
}

sub status {
    my ($self) = @_;
    my $running = $self->is_running;
    my $live    = $running ? $self->admin( 'GET', '/api/v1/status' ) : undef;
    return {
        instance          => $self->{instance},
        # koha-list lists an instance when /etc/koha/sites/<name>/koha-conf.xml exists.
        instance_listed   => $self->instance_listed,
        state_dir         => $self->{state_dir},
        arch              => arch(),
        bundled_version   => $self->bundled_version,
        installed_version => $self->installed_version,
        previous_version  => $self->previous_version,
        running_version   => $live && $live->{json} ? $live->{json}{version} : undef,
        has_config        => $self->has_config,
        running           => $running,
        plack_socket      => ( -S $self->{plack_sock} ? 1 : 0 ),
        apache_enabled    => $self->apache_enabled,
        live              => $live ? $live->{json} : undef,
    };
}

# ---------------------------------------------------------- root commands --

sub systemd_unit {
    my ($self) = @_;
    return <<'UNIT';
[Unit]
Description=Koha Sentinel gatekeeper for Koha instance %i
After=network.target
Before=apache2.service

[Service]
Type=simple
User=%i-koha
Group=%i-koha
WorkingDirectory=/var/lib/koha/%i/sentinel
ExecStart=/var/lib/koha/%i/sentinel/bin/current run --config /var/lib/koha/%i/sentinel/sentinel.json
ExecReload=/bin/kill -HUP $MAINPID
Restart=always
RestartSec=1
LimitNOFILE=65536
NoNewPrivileges=true
ProtectSystem=strict
ProtectHome=true
PrivateTmp=true
PrivateDevices=true
ProtectKernelTunables=true
ProtectControlGroups=true
ReadWritePaths=/var/lib/koha/%i/sentinel

[Install]
WantedBy=multi-user.target
UNIT
}

sub apache_config {
    my ($self) = @_;
    my $i      = $self->{instance};
    my $target = "unix:" . $self->gate_sock . "|http://localhost";
    my $conf   = "# Koha Sentinel: OPAC traffic for the Koha instance \"$i\" goes through its gatekeeper.\n"
        . "# Written by the Koha Sentinel plugin's setup commands. Other instances are not affected.\n"
        . "<IfModule mod_proxy_http.c>\n"
        . "    ProxyPreserveHost On\n"
        . "    RequestHeader set X-FORWARDED-PROTO \"https\" env=HTTPS\n";
    # The request as sent. For a file that isn't there Apache asks for Koha's
    # error page, which would hide what a prober was after.
    $conf .= "    RequestHeader set X-Sentinel-Request \"expr=%{THE_REQUEST}\"\n";
    for my $path (qw( /koha-sentinel/ /cgi-bin/koha /index.html /search /opac-search.pl /api )) {
        $conf .= "    ProxyPass $path \"$target$path\" retry=0\n";
    }
    return $conf . "</IfModule>\n";
}

sub setup_commands {
    my ($self) = @_;
    my $i      = $self->{instance};
    my $unit   = $self->systemd_unit;
    my $apache = $self->apache_config;
    return <<"SH";
sudo bash <<'KOHA_SENTINEL_SETUP'
set -euo pipefail
SITE="/etc/apache2/sites-available/$i.conf"
SNIPPET="/etc/koha/sites/$i/koha-sentinel-opac.conf"

test -x "/var/lib/koha/$i/sentinel/bin/current" || { echo "Install the gatekeeper from the plugin first."; exit 1; }
grep -Eq '^[[:space:]]*Include /etc/koha/apache-shared-opac-plack.conf' "\$SITE" || { echo "Plack is not enabled for $i. Run: koha-plack --enable $i && koha-plack --start $i"; exit 1; }

# 1. The service (one shared unit file; only this instance is started)
cat > /etc/systemd/system/koha-sentinel\@.service <<'UNIT'
${unit}UNIT
systemctl daemon-reload
systemctl enable --now "koha-sentinel\@$i"

# 2. One shared copy of the lookup tables for every instance on this server
getent group koha-sentinel >/dev/null || groupadd --system koha-sentinel
install -d -o root -g koha-sentinel -m 2775 /var/lib/koha-sentinel /var/lib/koha-sentinel/geo
if ! id -nG "$i-koha" | grep -qw koha-sentinel; then
  usermod -aG koha-sentinel "$i-koha"
  koha-plack --restart "$i"
fi

# 3. Before Apache sends anyone there: does the gatekeeper answer, with Koha
#    behind it? If not, stop here. The OPAC is untouched up to this point.
export SENTINEL_SOCK="/var/lib/koha/$i/sentinel"/gate.sock
perl <<'CHECK' || { echo "The gatekeeper does not answer for $i, or can't reach Koha, so Apache was not changed."; echo "Look at: journalctl -u koha-sentinel\@$i -n 50"; exit 1; }
use strict; use IO::Socket::UNIX;
for my \$try (1 .. 30) {
    sleep 1 if \$try > 1;
    my \$s = IO::Socket::UNIX->new( Peer => \$ENV{SENTINEL_SOCK} ) or next;
    local \$SIG{ALRM} = sub { shutdown \$s, 2 };
    alarm 30;
    print {\$s} "GET /cgi-bin/koha/opac-main.pl HTTP/1.1\\r\\nHost: localhost\\r\\nUser-Agent: Mozilla/5.0 (koha-sentinel setup)\\r\\nConnection: close\\r\\n\\r\\n";
    my \$line = <\$s> // '';
    alarm 0;
    exit 0 if \$line =~ m{^HTTP/1.1 (\\d+)} && \$1 !~ /^50[234]/;
}
exit 1;
CHECK

# 4. Apache: route this instance's OPAC through the gatekeeper
a2enmod -q proxy proxy_http headers rewrite
cp -p "\$SITE" "\$SITE.before-sentinel"
rm -f "\$SNIPPET.before"
if [ -e "\$SNIPPET" ]; then cp -p "\$SNIPPET" "\$SNIPPET.before"; fi
undo() {
  cp -p "\$SITE.before-sentinel" "\$SITE"
  if [ -e "\$SNIPPET.before" ]; then mv -f "\$SNIPPET.before" "\$SNIPPET"; else rm -f "\$SNIPPET"; fi
  echo "\$1 The change was undone. Nothing was reloaded."
  exit 1
}
cat > "\$SNIPPET" <<'CONF'
${apache}CONF
if ! grep -q 'koha-sentinel-opac.conf' "\$SITE"; then
  sed -i "0,\\|^[[:space:]]*Include /etc/koha/apache-shared-opac-plack.conf|s||   Include \$SNIPPET\\n&|" "\$SITE"
fi
# Only the OPAC may go through the gatekeeper, never the staff interface.
awk 'tolower(\$1) ~ /^<virtualhost/ { opac = staff = 0 }
     /^[[:space:]]*Include[[:space:]].*koha-sentinel-opac.conf/ { opac = 1 }
     /^[[:space:]]*Include[[:space:]].*apache-shared-intranet/ { staff = 1 }
     tolower(\$1) ~ /^<\\/virtualhost/ { if (opac && staff) bad = 1 }
     END { exit bad }' "\$SITE" || undo "The site file has the OPAC and the staff interface in one VirtualHost, and Sentinel must not stand in front of the staff interface."
apachectl configtest || undo "Apache rejected the change."
systemctl reload apache2
rm -f "\$SNIPPET.before"
echo "Koha Sentinel is active for $i."
KOHA_SENTINEL_SETUP
SH
}

# Break-glass, for when the OPAC is unreachable because of Sentinel's own
# settings. Level 1 keeps everything installed but lets every request
# through; level 2 takes the gatekeeper out of Apache entirely.
sub emergency_commands {
    my ($self) = @_;
    my $i = $self->{instance};
    return <<"SH";
# Level 1: switch protection OFF (everything passes through, manual blocks cleared)
sudo -u $i-koha /var/lib/koha/$i/sentinel/bin/current emergency-off --config /var/lib/koha/$i/sentinel/sentinel.json

# Level 2: only if the OPAC is still unreachable. Takes Sentinel out of Apache completely.
sudo sed -i '/koha-sentinel-opac\\.conf/d' /etc/apache2/sites-available/$i.conf && sudo apachectl configtest && sudo systemctl reload apache2
SH
}

# A clean removal for this instance: Apache first, so the OPAC goes
# straight to Koha, then the service and this instance's files. The shared
# pieces (service file, lookup tables, group) go only when no other
# instance on the server still runs Sentinel.
sub removal_commands {
    my ($self) = @_;
    my $i = $self->{instance};
    return <<"SH";
sudo bash <<'KOHA_SENTINEL_REMOVE'
set -euo pipefail
SITE="/etc/apache2/sites-available/$i.conf"

# 1. Take Sentinel out of Apache (a copy of the site file is kept first)
mkdir -p /var/backups/koha-sentinel
cp -a "\$SITE" "/var/backups/koha-sentinel/$i.conf.\$(date +%Y%m%d%H%M%S)"
sed -i '/koha-sentinel-opac\\.conf/d' "\$SITE"
rm -f "/etc/koha/sites/$i/koha-sentinel-opac.conf" "/etc/koha/sites/$i/koha-sentinel-opac.conf.before"
apachectl configtest && systemctl reload apache2

# 2. Stop and remove this instance's gatekeeper
systemctl disable --now "koha-sentinel\@$i" || true
systemctl reset-failed "koha-sentinel\@$i" 2>/dev/null || true

# 3. This instance's settings copy, logs, binaries and tables
rm -rf "/var/lib/koha/$i/sentinel"

# 4. Shared pieces, only when no other instance still uses Sentinel
OTHERS=\$(systemctl list-units --all --plain --no-legend 'koha-sentinel\@*' | awk '{print \$1}' | grep -vx "koha-sentinel\@$i.service" || true)
gpasswd -d "$i-koha" koha-sentinel >/dev/null 2>&1 || true
if [ -z "\$OTHERS" ]; then
  rm -f /etc/systemd/system/koha-sentinel\@.service
  systemctl daemon-reload
  rm -rf /var/lib/koha-sentinel
  ! getent group koha-sentinel >/dev/null || groupdel koha-sentinel
  echo "No other instance uses Sentinel, so its service file, shared lookup tables and group were removed too."
else
  echo "Kept the shared service file and lookup tables, still used by: \$OTHERS"
fi
koha-plack --restart "$i"
echo "Done. The $i OPAC goes straight to Koha again. Now uninstall the plugin on Koha's Plugins page."
KOHA_SENTINEL_REMOVE
SH
}

# ---------------------------------------------------------------- helpers --

sub _read_file {
    my ( $self, $path ) = @_;
    open( my $fh, '<', $path ) or return undef;
    local $/;
    my $text = <$fh>;
    close $fh;
    return $text;
}

sub _write_file {
    my ( $self, $path, $text ) = @_;
    make_path( dirname($path) );
    open( my $fh, '>', $path ) or die "Could not write $path: $!\n";
    print {$fh} $text;
    close $fh or die "Could not write $path: $!\n";
    return 1;
}

1;
