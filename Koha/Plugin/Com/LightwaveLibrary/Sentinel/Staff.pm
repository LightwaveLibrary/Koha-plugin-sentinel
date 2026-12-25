package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff;

# The "Staff activity" tab: what staff, their tools and Koha's own programs
# do behind the catalog. Read only, and never in the path of a request: it
# reads Plack's access log, Koha's job and cron tables and the process list
# when someone opens the tab, and stores nothing.
#
# Only counts, client addresses, program names and times leave this module.
# Patron and staff names, searches, record numbers and command-line options
# (which can hold passwords) never do.

use Modern::Perl;

use Time::Local qw( timegm );

# How much of the access log one look may read, newest first.
our $MAX_BYTES = 24 * 1024 * 1024;

# Koha's own programs by file name, and the group each is listed under. What
# each one does is in the language files, as sp_<name>.
our %PROGRAMS = (
    services => [qw( background_jobs_worker.pl es_indexer_daemon.pl rebuild_zebra.pl SIPServer.pm connexion_import_daemon.pl )],
    imports  => [
        qw( bulkmarcimport.pl stage_file.pl commit_file.pl import_webservice_batch.pl harvest_oai.pl import_patrons.pl export_records.pl
            merge_authorities.pl link_bibs_to_authorities.pl delete_items.pl update_totalissues.pl sitemap.pl )
    ],
    notices     => [qw( process_message_queue.pl advance_notices.pl overdue_notices.pl holds_reminder.pl gather_print_notices.pl membership_expiry.pl )],
    circulation => [
        qw( fines.pl staticfines.pl longoverdue.pl automatic_renewals.pl automatic_checkin.pl build_holds_queue.pl cancel_expired_holds.pl
            auto_unsuspend_holds.pl cart_to_shelf.pl stockrotation.pl )
    ],
    patrons => [qw( delete_patrons.pl batch_anonymise.pl update_patrons_category.pl )],
    system  => [qw( cleanup_database.pl plugins_nightly.pl runreport.pl edi_cron.pl serialsUpdate.pl erm_run_harvester.pl share_usage_with_koha_community.pl )],
);
our @GROUPS = qw( services imports notices circulation patrons system );

# Staff pages by the first folder of their address; everything else is "other".
my %AREA = (
    circ       => 'circulation', reserve => 'circulation', offline_circ => 'circulation', course_reserves => 'circulation', recalls => 'circulation',
    catalogue  => 'catalog', cataloguing => 'catalog', authorities => 'catalog', virtualshelves => 'catalog', labels => 'catalog',
    members    => 'patrons', patroncards => 'patrons', patron_lists => 'patrons', clubs => 'patrons',
    tools      => 'tools', reports => 'reports', plugins => 'plugins', svc => 'services',
    acqui      => 'acquisitions', acquisition => 'acquisitions', suggestion => 'acquisitions', serials => 'acquisitions', erm => 'acquisitions',
    admin      => 'admin',
);

sub is_area { return exists $AREA{ $_[0] } ? 1 : 0 }

my %MONTH;
@MONTH{qw( Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec )} = 0 .. 11;

# "25/Dec/2026:08:16" and "-0600" as the number of the minute since 1970.
sub _minute {
    my ( $stamp, $zone ) = @_;
    my ( $d, $mon, $y, $h, $m ) = $stamp =~ m{\A(\d\d)/(\w{3})/(\d{4}):(\d\d):(\d\d)\z} or return undef;
    return undef unless defined $MONTH{$mon};
    my $t = eval { timegm( 0, $m, $h, $d, $MONTH{$mon}, $y ) } // return undef;
    my ( $sign, $zh, $zm ) = $zone =~ /\A([+-])(\d\d)(\d\d)\z/ or return undef;
    return ( $t - ( $sign eq '-' ? -1 : 1 ) * ( $zh * 3600 + $zm * 60 ) ) / 60;
}

# The site a Referer belongs to: 'staff', 'catalog' or '' when it can't be
# told. %$hosts maps a lower-case host name to its site.
sub _referer_side {
    my ( $referer, $hosts ) = @_;
    my ( $host, $path ) = $referer =~ m{\Ahttps?://([^/]+)([^?#]*)}i or return '';
    return 'catalog' if $path =~ m{\A/cgi-bin/koha/(?:opac-|sco/|sci/|ilsdi|oai)|\A/(?:search|opac-search\.pl|index\.html)\z|\A/bib/};
    return 'staff'   if $path =~ m{\A/cgi-bin/koha/.};
    return $hosts->{ lc $host } // '';
}

# A short name for the program behind a browser string.
sub _program {
    my ($ua) = @_;
    return '' if $ua eq '-' || $ua eq '';
    return 'browser' if $ua =~ m{\AMozilla/} && $ua !~ /bot|crawl|spider|compatible;/i;
    my ($name) = $ua =~ m{\A([\w.:+-]+(?:/[\w.+-]+)?(?: [A-Za-z][\w.-]*)?)};
    return substr( $name // 'unknown', 0, 60 );
}

# Reads @$files (newest first) back to $from and adds everything up. $each,
# when given, also gets every request that isn't the catalog's.
sub read_log {
    my ( $files, $from, $hosts, $each ) = @_;
    local $/ = "\n";
    my %r = ( ok => 0, from => undef, capped => 0, pages => 0, api => 0, catalog => 0, areas => {}, clients => {}, svc => { count => 0, last => 0 } );
    my $from_minute = int( $from / 60 );
    my $budget      = $MAX_BYTES;
    my ( %minutes, %staff_minute, %catalog_minute, $oldest, $no_address, $lines );
    $no_address = $lines = 0;

    for my $file (@$files) {
        next unless -e $file;
        my $fh;
        if ( !open $fh, '<:raw', $file ) { $r{unreadable} = 1 unless $r{ok}; next }
        $r{ok} = 1;
        my $size = -s $fh;
        if ( $size > $budget ) {
            seek $fh, $size - $budget, 0;
            <$fh>;    # the rest of a line that began earlier
            $r{capped} = 1;
        }
        my $first;
        while ( my $line = <$fh> ) {
            my ( $ip, $stamp, $zone, $method, $path, $query, $status, $size, $referer, $ua ) =
                $line =~ m{\A(\S+) \S+ .*?\[([^\]]{17}):\d\d ([+-]\d{4})\] "(\S+) ([^\s"?]*)([^"]*)" (\d+) (\S+)(?: "((?:[^"\\]|\\.)*)" "((?:[^"\\]|\\.)*)")?}
                or next;
            my $minute = $minutes{"$stamp $zone"} //= _minute( $stamp, $zone ) // next;
            $first //= $minute;
            next if $minute < $from_minute;

            $path =~ s{\A/api/v1/app\.pl(?=/)}{};
            my $is_api = $path =~ m{\A/api/} ? 1 : 0;
            if ( $path =~ m{\A/opac(?:/|\z)} ) { $r{catalog}++; $catalog_minute{$minute}++; next }
            next unless $is_api || $path =~ m{\A/intranet(?:/|\z)};
            next if $path =~ m{\A/api/v1/contrib/sentinel/};    # this dashboard itself
            $referer //= '-';
            $ua = substr( $ua // '-', 0, 200 );    # as long as the gatekeeper keeps them
            my $side = $is_api ? _referer_side( $referer, $hosts // {} ) : 'staff';
            if ( $side eq 'catalog' ) { $r{catalog}++; $catalog_minute{$minute}++; next }

            $lines++;
            $each->( { ip => $ip, minute => $minute, method => $method, path => $path, query => $query, status => $status, size => $size, side => $side, ua => $ua, api => $is_api } ) if $each;
            $no_address++ if $ip eq '-' || $ip =~ /\A(?:127\.|::1\z)/;
            if ($is_api) { $r{api}++ }
            else {
                $r{pages}++;
                my ($folder) = $path =~ m{\A/intranet/([^/]+)/};
                $r{areas}{ $AREA{ $folder // '' } // 'other' }++;
                if ( ( $folder // '' ) eq 'svc' ) { $r{svc}{count}++; $r{svc}{last} = $minute * 60 if $minute * 60 > $r{svc}{last} }
            }
            $staff_minute{$minute}++;
            my $c = $r{clients}{"$ip\t$side\t$ua"} //= { ip => $ip, side => $side, ua => $ua, pages => 0, api => 0, last => 0, minutes => {} };
            $c->{ $is_api ? 'api' : 'pages' }++;
            $c->{last} = $minute * 60 if $minute * 60 > $c->{last};
            my $m = $c->{minutes}{$minute} //= [ 0, 0 ];
            $m->[0]++;
            $m->[1]++ if $is_api;
        }
        close $fh;
        $oldest = $first if defined $first && ( !defined $oldest || $first < $oldest );
        $budget -= $size;
        last if $budget <= 0 || ( defined $first && $first < $from_minute );
    }
    $r{from}         = defined $oldest ? ( $oldest > $from_minute ? $oldest : $from_minute ) * 60 : undef;
    $r{no_addresses} = $lines && $no_address / $lines > 0.9 ? 1 : 0;
    $r{staff_peak}   = _most( values %staff_minute );
    $r{catalog_peak} = _most( values %catalog_minute );
    return \%r;
}

sub _most { my $max = 0; for (@_) { $max = $_ if $_ > $max } return $max }

# One row per address, site and program, with its busiest minute.
sub _clients {
    my ($log) = @_;
    my %row;
    for my $c ( values %{ $log->{clients} } ) {
        my $program = _program( $c->{ua} );
        my $row = $row{"$c->{ip}\t$c->{side}\t$program"} //= { ip => $c->{ip}, side => $c->{side}, program => $program, pages => 0, api => 0, last => 0, minutes => {}, uas => {} };
        $row->{$_} += $c->{$_} for qw( pages api );
        $row->{last} = $c->{last} if $c->{last} > $row->{last};
        $row->{uas}{ $c->{ua} } = 1;
        for my $m ( keys %{ $c->{minutes} } ) { $row->{minutes}{$m}[$_] += $c->{minutes}{$m}[$_] for 0, 1 }
    }
    for my $row ( values %row ) {
        my $minutes = delete $row->{minutes};
        $row->{peak}     = _most( map { $_->[0] } values %$minutes );
        $row->{peak_api} = _most( map { $_->[1] } values %$minutes );
    }
    return [ sort { $b->{peak} <=> $a->{peak} || $b->{pages} + $b->{api} <=> $a->{pages} + $a->{api} || $a->{ip} cmp $b->{ip} } values %row ];
}

# A speed limit from the settings as requests a minute, or undef.
sub _limit {
    my ( $settings, $name ) = @_;
    my ($l) = grep { ( $_->{name} // '' ) eq $name } @{ $settings->{rate_limits} // [] };
    return $l && $l->{per_secs} ? int( $l->{requests} * 60 / $l->{per_secs} ) : undef;
}

# Where a program's API calls came in. The access log doesn't say, but the
# gatekeeper only sees the catalog's address. It keeps one allowed request in
# twenty, so its silence means something only for a busy program.
sub _place {
    my ( $row, $gk, $from ) = @_;
    return $row->{side} if $row->{side};
    return 'unknown' unless $gk && $row->{ip} =~ /\A[0-9A-Fa-f:.]+\z/;
    my $res = $gk->admin( 'GET', "/api/v1/logs?ip=$row->{ip}&page=api&limit=200&from=" . int($from) );
    return 'unknown' unless $res->{ok};
    return 'catalog' if grep { $row->{uas}{ length( $_->{user_agent} // '' ) ? $_->{user_agent} : '-' } } @{ $res->{json}{result}{events} // [] };
    return $row->{api} >= 100 ? 'staff' : 'unknown';
}

# A test for addresses the settings trust: always allowed, or an application's.
sub trusted {
    my ($settings) = @_;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs;
    my @free = ( @{ $settings->{policy}{allow_cidrs} // [] }, map { @{ $_->{cidrs} // [] } } grep { $_->{enabled} // 1 } @{ $settings->{policy}{apps} // [] } );
    return sub { my ($ip) = @_; return scalar grep { Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs::covers( $_, $ip ) } @free };
}

# How a client stands against the catalog's speed limits.
sub _standing {
    my ( $row, $limits, $trusted ) = @_;
    return 'none' if $row->{via} eq 'staff';
    return 'trusted' if $trusted->( $row->{ip} );
    my $share = _most( map { $limits->{ $_->[0] } ? $row->{ $_->[1] } / $limits->{ $_->[0] } : 0 } [qw( api peak_api )], [qw( all peak )] );
    return $share > 1 ? 'over' : $share >= 0.5 ? 'near' : 'under';
}

# ------------------------------------------------------- Koha's programs --

sub _known { my %k = map { $_ => 1 } map { @$_ } values %PROGRAMS; return \%k }

# Koha programs running now under this instance's account, as { name => how many }.
sub running {
    my ($proc) = @_;
    $proc //= '/proc';
    my ( %n, $known );
    $known = _known();
    opendir my $dh, $proc or return \%n;
    for my $pid ( grep { /\A\d+\z/ } readdir $dh ) {
        next unless ( ( stat "$proc/$pid" )[4] // -1 ) == $>;
        open my $fh, '<:raw', "$proc/$pid/cmdline" or next;
        local $/;
        my @args = split /\0/, <$fh> // '';
        close $fh;
        # "/usr/bin/perl /usr/share/koha/bin/cronjobs/fines.pl --log": the first
        # program named is the one running. Its options are never looked at.
        for my $arg ( @args > 6 ? @args[ 0 .. 5 ] : @args ) {
            my ($name) = $arg =~ m{([\w.-]+\.p[lm])\z} or next;
            $n{$name}++ if $known->{$name} || $arg =~ /koha/;
            last;
        }
    }
    closedir $dh;
    return \%n;
}

# Runs a query and returns its rows, or undef when this Koha can't answer it.
sub _rows {
    my ( $dbh, $sql, @bind ) = @_;
    return undef unless $dbh;
    return eval {
        local $dbh->{RaiseError} = 1;
        local $dbh->{PrintError} = 0;
        $dbh->selectall_arrayref( $sql, { Slice => {} }, @bind );
    };
}

# Cron runs that Koha noted in its own log (the CronjobLog preference).
# { name => { runs, last } }
sub cron_runs {
    my ( $dbh, $from ) = @_;
    my $sql  = "SELECT %s info, action, UNIX_TIMESTAMP(timestamp) AS at FROM action_logs WHERE module = 'CRONJOBS' AND timestamp >= FROM_UNIXTIME(?) ORDER BY action_id DESC LIMIT 20000";
    my $rows = _rows( $dbh, sprintf( $sql, 'script,' ), $from ) // _rows( $dbh, sprintf( $sql, '' ), $from ) // return {};
    my %runs;
    for my $row (@$rows) {
        # Only the program's name: "info" can hold the whole command line.
        my ($name) = map { ( $_ // '' ) =~ m{([\w.-]+\.pl)\b} ? $1 : () } @{$row}{qw( script info )};
        next unless defined $name;
        my $r = $runs{$name} //= { runs => 0, last => 0 };
        $r->{last} = $row->{at} + 0 if $row->{at} > $r->{last};
        $r->{runs}++ unless ( $row->{action} // '' ) =~ /\AEnd\z/i;
    }
    return \%runs;
}

# Background jobs by type: imports, batch changes, indexing.
sub jobs {
    my ( $dbh, $from ) = @_;
    my $rows = _rows(
        $dbh,
        'SELECT type, status, COUNT(*) AS n, SUM(COALESCE(size, 0)) AS records, UNIX_TIMESTAMP(MAX(COALESCE(ended_on, started_on, enqueued_on))) AS last'
            . ' FROM background_jobs WHERE enqueued_on >= FROM_UNIXTIME(?) GROUP BY type, status',
        $from
    ) // return undef;
    my %type;
    for my $row (@$rows) {
        my $t = $type{ $row->{type} // '' } //= { type => $row->{type} // '', jobs => 0, records => 0, waiting => 0, running => 0, failed => 0, last => 0 };
        $t->{jobs}    += $row->{n};
        $t->{records} += $row->{records} // 0;
        $t->{last} = $row->{last} + 0 if ( $row->{last} // 0 ) > $t->{last};
        my $state = { new => 'waiting', started => 'running', failed => 'failed' }->{ $row->{status} // '' };
        $t->{$state} += $row->{n} if $state;
    }
    return [ sort { $b->{jobs} <=> $a->{jobs} || $a->{type} cmp $b->{type} } values %type ];
}

sub programs {
    my ( $running, $runs ) = @_;
    my $row = sub {
        my ( $name, $group ) = @_;
        return { name => $name, group => $group, running => $running->{$name} // 0, runs => $runs->{$name}{runs} // 0, last => $runs->{$name}{last} // 0 };
    };
    my $known = _known();
    my %other = map { $_ => 1 } grep { !$known->{$_} } keys %$running, keys %$runs;
    return [ ( map { my $g = $_; map { $row->( $_, $g ) } @{ $PROGRAMS{$g} } } @GROUPS ), map { $row->( $_, 'other' ) } sort keys %other ];
}

# ------------------------------------------------------- Koha's sign-in --

# How Koha itself guards the staff login: two-factor sign-in, the lock after
# wrong passwords, whether those are noted, and the version. Counts only.
#   pref: sub, a preference's value     encryption_key: from koha-conf.xml
sub sign_in {
    my (%args) = @_;
    my $pref = sub { my $v = eval { $args{pref}->( $_[0] ) }; return $v };
    # Koha 22.05 had a plain 0 or 1; older ones don't have it at all.
    my $two = $pref->('TwoFactorAuthentication');
    $two = !defined $two ? 'absent' : $two =~ /\Aenforced\z/i ? 'enforced' : $two =~ /\A(?:enabled|1)\z/i ? 'enabled' : 'disabled';
    my $key = $args{encryption_key} // '';
    my ($tries) = ( $pref->('FailedLoginAttempts') // '' ) =~ /\A\s*(\d{1,6})\s*\z/;
    my $staff = _rows(
        $args{dbh},
        q{SELECT COUNT(*) AS n, SUM(CASE WHEN auth_method = 'two-factor' THEN 1 ELSE 0 END) AS two FROM borrowers}
            . q{ WHERE flags > 0 OR borrowernumber IN (SELECT borrowernumber FROM user_permissions)}
    );
    return {
        version          => ( $args{version} // '' ) =~ /\A(\d+\.\d+\.\d+)/ ? $1 : '',
        two_factor       => $two,
        two_factor_key   => length $key && $key ne '__ENCRYPTION_KEY__' ? 1 : 0,
        staff_accounts   => $staff ? ( $staff->[0]{n} // 0 ) + 0 : undef,
        staff_two_factor => $staff ? ( $staff->[0]{two} // 0 ) + 0 : undef,
        lock_after       => ( $tries // 0 ) + 0,
        failure_log      => $pref->('AuthFailureLog') ? 1 : 0,
    };
}

# ---------------------------------------------------------------- report --

#   log_files: newest first     secs: how far back
#   dbh, settings, gatekeeper   hosts: { host name => 'staff' or 'catalog' }
#   cron_log: whether CronjobLog is on
sub report {
    my (%args) = @_;
    my $now      = $args{now} // time;
    my $from     = $now - $args{secs};
    my $settings = $args{settings} // {};
    my $log      = read_log( $args{log_files} // [], $from, $args{hosts} );
    my %limits   = ( api => _limit( $settings, 'api' ), all => _limit( $settings, 'everything' ) );

    my $trusted = trusted($settings);

    my $clients = _clients($log);
    my $total   = @$clients;
    splice @$clients, 50 if $total > 50;
    # With protection off the gatekeeper keeps no log to compare with.
    my $gk = ( $settings->{server}{mode} // 'off' ) eq 'off' || $log->{no_addresses} ? undef : $args{gatekeeper};
    for my $row (@$clients) {
        $row->{via}      = _place( $row, $gk, $from );
        $row->{standing} = _standing( $row, \%limits, $trusted );
        delete @{$row}{qw( side uas )};
    }

    my $areas = $log->{areas};
    return {
        now  => $now,
        from => $from,
        log  => {
            state        => $log->{ok} ? 'ok' : $log->{unreadable} ? 'unreadable' : 'missing',
            from         => $log->{from},
            capped       => $log->{capped},
            no_addresses => $log->{no_addresses},
        },
        staff   => { pages => $log->{pages}, api => $log->{api}, peak => $log->{staff_peak} },
        catalog => { requests => $log->{catalog}, peak => $log->{catalog_peak} },
        limits  => \%limits,
        areas   => [ map { { id => $_, count => $areas->{$_} } } sort { $areas->{$b} <=> $areas->{$a} || $a cmp $b } keys %$areas ],
        clients => $clients,
        clients_total => $total,
        svc      => $log->{svc},
        jobs     => jobs( $args{dbh}, $from ),
        cron_log => $args{cron_log} ? 1 : 0,
        programs => programs( running( $args{proc} ), cron_runs( $args{dbh}, $from ) ),
    };
}

1;
