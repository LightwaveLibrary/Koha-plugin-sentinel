package Koha::Plugin::Com::LightwaveLibrary::Sentinel;

# Koha Sentinel: bot protection for this Koha instance's OPAC.
#
# The plugin is the control panel. The actual filtering is done by a small
# gatekeeper service (bundled with the plugin) that runs for this instance
# only and sits between Apache and Koha.

use Modern::Perl;
use utf8;

use base qw(Koha::Plugins::Base);

use C4::Context;
use File::Spec;
use JSON qw( decode_json encode_json );
use JSON::PP ();    # real true/false: Koha's OpenAPI validator rejects 1 and 0
use MIME::Base64 qw( encode_base64 );
use Try::Tiny;

# On an upload Koha reads this file again in a process that still has the
# previous version's helper modules in memory. Read those again too, or this
# version's code would call the old ones.
BEGIN {
    delete $INC{"Koha/Plugin/Com/LightwaveLibrary/Sentinel/$_.pm"} for qw( Gatekeeper Apps Prefs Ai Alerts Staff StaffAlerts StaffAi );
    local $SIG{__WARN__} = sub { warn @_ unless $_[0] =~ /\ASubroutine \S+ redefined/ };
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper;
}

# This plugin's own folder. Koha runs install() and upgrade() while it is
# still creating the plugin object, before bundle_path is set, so the folder
# is worked out from where this file is.
my $BUNDLE_DIR = File::Spec->rel2abs(__FILE__) =~ s/\.pm\z//r;

our $VERSION  = '0.1.44';
our $metadata = {
    name            => 'Koha Sentinel',
    author          => 'Lightwave Library',
    description     => 'Protects the OPAC from crawlers with rate limits and a one-time browser check, and shows blocked and allowed traffic live.',
    date_authored   => '2026-12-18',
    date_updated    => '2026-12-25',
    minimum_version => '24.11.00.000',
    maximum_version => undef,
    version         => $VERSION,
    namespace       => 'sentinel',
};

sub new {
    my ( $class, $args ) = @_;
    $args->{metadata} = $metadata;
    $args->{metadata}{class} = $class;
    return $class->SUPER::new($args);
}

# ---------------------------------------------------------------- helpers --

# The Koha instance this plugin copy belongs to. Plugins are installed per
# instance, and everything Sentinel does is confined to this one.
sub instance_name {
    my ($self) = @_;
    my $conf = $ENV{KOHA_CONF} // '';
    return $1 if $conf =~ m{/etc/koha/sites/([A-Za-z0-9][A-Za-z0-9_-]*)/koha-conf\.xml\z};
    my $db = C4::Context->config('database') // '';
    return $1 if $db =~ /\Akoha_([A-Za-z0-9][A-Za-z0-9_-]*)\z/;
    return undef;
}

sub gatekeeper {
    my ($self) = @_;
    my $instance = $self->instance_name
        or die "Koha Sentinel could not work out which Koha instance this is.\n";
    return Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper->new(
        instance   => $instance,
        bundle_dir => $self->bundle_path || $BUNDLE_DIR,
    );
}

# Settings live in Koha's database (plugin_data), never in a file shipped
# with the plugin. The gatekeeper's own file is generated from them.
sub settings {
    my ($self) = @_;
    my $raw = $self->retrieve_data('settings');
    my $settings = $raw ? eval { decode_json($raw) } : undef;
    my $gk = $self->gatekeeper;
    $settings = $gk->default_config unless ref $settings eq 'HASH';
    # The emergency switch is used from the command line and only changes the
    # gatekeeper's own file. Follow it, so the Settings page shows Off and can
    # switch protection on again, and so nothing that saves by itself (an
    # update, the nightly job) switches it on unasked.
    $settings->{server}{mode} = 'off' if $gk->switched_off;
    return $settings;
}

# The settings as they were before the last upgrade changed them, or undef.
sub settings_before_upgrade {
    my ($self) = @_;
    my $raw = $self->retrieve_data('settings_before') or return undef;
    return eval { decode_json($raw) };
}

sub save_settings {
    my ( $self, $settings ) = @_;
    my $result = $self->gatekeeper->apply_config($settings);    # dies with the reason if invalid
    $self->store_data( { settings => encode_json($settings) } );
    return $result;
}

# Tells the gatekeeper which addresses the library itself uses, so nothing
# automatic blocks them and settings that would are refused: where this
# request to the staff interface came from, and the branches' addresses. Only
# addresses are passed on, never who used them. Best effort.
sub note_staff {
    my ( $self, $forwarded, $cloudflare, %args ) = @_;
    return eval {
        my %body;
        $body{forwarded}  = substr( $forwarded,  0, 2000 ) if length( $forwarded  // '' );
        $body{cloudflare} = substr( $cloudflare, 0, 100 )  if length( $cloudflare // '' );
        $body{library} = $self->branch_addresses if $args{branches};
        return 0 unless %body;
        $self->gatekeeper->admin( 'POST', '/api/v1/staff', JSON::PP->new->ascii->encode( \%body ), 1 )->{ok};
    } ? 1 : 0;
}

# The addresses set for the libraries (branches) in Koha.
sub branch_addresses {
    my ($self) = @_;
    my $list = eval { C4::Context->dbh->selectcol_arrayref(q{SELECT branchip FROM branches WHERE branchip IS NOT NULL AND branchip <> ''}) } // [];
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs;
    my ($good) = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs::addresses( join ' ', map { s/\.?\*.*\z//r } @$list );
    return $good;
}

# The OpenAI key for "Ai Log Analysis". It is kept apart from the settings, so
# it is never sent to a browser, written to the gatekeeper's file or included
# in a settings export. Koha's own encryption is used when koha-conf.xml has an
# encryption_key; without one the key is stored as it is, like Koha's own
# mail server passwords.
sub store_ai_key {
    my ( $self, $key ) = @_;
    my $stored = '';
    if ( length $key ) {
        my $hex = eval { require Koha::Encryption; Koha::Encryption->new->encrypt_hex($key) };
        $stored = $hex ? "enc:$hex" : "plain:$key";
    }
    $self->store_data( { ai_key => $stored } );
    return;
}

sub has_ai_key { return length( $_[0]->retrieve_data('ai_key') // '' ) ? 1 : 0 }

sub ai_key {
    my ($self) = @_;
    my ( $how, $value ) = split /:/, $self->retrieve_data('ai_key') // '', 2;
    die "Add an OpenAI API key under Settings first.\n" unless length( $value // '' );
    return $value if $how eq 'plain';
    my $key = eval { require Koha::Encryption; Koha::Encryption->new->decrypt_hex($value) };
    die "The saved OpenAI key can't be read, probably because this Koha's encryption_key changed. Enter it again under Settings.\n" unless length( $key // '' );
    return $key;
}

# Installs (or updates to) the gatekeeper bundled with this plugin version
# and makes sure it has settings. Needs no root access.
sub deploy_gatekeeper {
    my ($self) = @_;
    my $gk      = $self->gatekeeper;
    my $before  = $gk->installed_version;
    my $version = $gk->install_binary;
    # Saved settings from an older version pick up this version's built-in rules.
    my $raw = $self->retrieve_data('settings');
    if ( $raw and my $old = eval { decode_json($raw) } ) {
        # Kept for going back: an older gatekeeper refuses settings it does
        # not know, which may be saved at any time after this update.
        $self->store_data( { settings_before => $raw } ) if $before && $gk->can('version_older')->( $before, $version );
        if ( my $new = $gk->upgrade_config($old) ) {
            $self->store_data( { settings => encode_json($new), settings_before => $raw } );
        }
    }
    my $applied = $gk->apply_config( $self->settings );
    $self->store_data( { rolled_back => '' } );
    my $restarted = $applied->{restarted} ? 1 : $gk->is_running ? $gk->request_restart : 0;
    return { version => $version, restarted => $restarted };
}

# Finishes an update that stopped half way: installs the gatekeeper this
# plugin carries when an older one is installed, and restarts a service that
# still runs another version than the installed one. Leaves a gatekeeper the
# administrator rolled back alone. True while a switch is under way.
sub keep_gatekeeper_current {
    my ($self) = @_;
    return try {
        my $gk        = $self->gatekeeper;
        my $installed = $gk->installed_version or return 0;
        my $bundled   = $gk->bundled_version // '';
        if ( $bundled && $gk->can('version_older')->( $installed, $bundled ) && ( $self->retrieve_data('rolled_back') // '' ) ne $bundled ) {
            return $self->deploy_gatekeeper->{restarted} ? 1 : 0;
        }
        my $running = $gk->running_version;
        return defined $running && $running ne $installed ? $gk->request_restart : 0;
    } catch {
        warn "Koha Sentinel: $_";
        0;
    };
}

# ------------------------------------------------------------ Koha hooks --

sub install {
    my ($self) = @_;
    # Best effort: an unsupported CPU or a read-only folder must not stop
    # the plugin from installing; the Setup page explains what is missing.
    try { $self->deploy_gatekeeper } catch { warn "Koha Sentinel: $_" };
    return 1;
}

sub upgrade {
    my ($self) = @_;
    try { $self->deploy_gatekeeper } catch { warn "Koha Sentinel: $_" };
    return 1;
}

# Koha runs this every night (misc/cronjobs/plugins_nightly.pl, part of
# koha-common's daily cron). It refreshes the lookup tables about once a
# month, and only those the settings use. On a server with several
# instances, the first one to run fetches them for all.
sub cronjob_nightly {
    my ($self) = @_;
    $self->keep_gatekeeper_current;
    my $settings = $self->settings;
    return unless ref $settings eq 'HASH';
    # Trusted services' address lists change now and then: fetch them again.
    try {
        require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps;
        $self->save_settings($settings) if Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps::refresh_settings($settings);
    } catch { warn "Koha Sentinel: $_" };
    if ( ( $settings->{policy}{known_bad}{mode} // 'off' ) ne 'off' ) {
        try { $self->gatekeeper->update_known_bad } catch { warn "Koha Sentinel: $_" };
    }
    my @want = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper::tables_wanted($settings);
    return unless @want;
    try { $self->gatekeeper->update_geodata( tables => \@want ) } catch { warn "Koha Sentinel: $_" };
    return;
}

# Koha calls this each time it sends its queued notices, every few minutes on
# a server set up by the Debian packages. It must never hold those up or stop
# them, whatever goes wrong here.
sub before_send_messages {
    my ( $self, $params ) = @_;
    # One notice sent straight from a page, not the regular job.
    return if ref $params eq 'HASH' && $params->{message_id};
    eval { $self->check_alerts; 1 }       or warn "Koha Sentinel: $@";
    eval { $self->check_staff_alerts; 1 } or warn "Koha Sentinel: $@";
    return;
}

sub check_alerts {
    my ($self) = @_;
    my $settings = $self->settings;
    my $alerts   = $settings->{alerts} // {};
    return unless $alerts->{enabled} && @{ $alerts->{to} // [] };
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts;
    my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts';
    my $gk    = $self->gatekeeper;
    my $state = eval { decode_json( $self->retrieve_data('alert_state') // '' ) } // {};
    my $look  = sub { my $r = $gk->admin( 'GET', '/api/v1/status', undef, 3 ); $r->{ok} ? $r->{json} : undef };
    my $live  = $look->();
    # A restart takes a second or two: look again before calling it stopped.
    for ( 1 .. 3 ) {
        last if $live || !$state->{was_running} || $state->{down};
        sleep( $ENV{SENTINEL_ALERT_WAIT} // 4 );
        $live = $look->();
    }
    my ( $send, $next ) = $class->can('decide')->( $state, $live, time );
    for my $kind (@$send) {
        my ( $subject, $text ) = $class->can('compose')->( $kind, instance => $self->instance_name, live => $live, link => $self->page_link );
        $class->can('deliver')->( $alerts->{to}, $subject, $text );    # dies: tried again next time
    }
    $self->store_data( { alert_state => encode_json($next) } );
    return scalar @$send;
}

# Mails about the staff interface (StaffAlerts.pm): which are switched on.
sub staff_alerts {
    my ($self) = @_;
    my $on = eval { decode_json( $self->retrieve_data('staff_alerts') // '' ) } // {};
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts;
    return { map { $_ => $on->{$_} ? 1 : 0 } @Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts::KINDS };
}

# Koha's own log folder for this instance: Plack's access log, newest first.
sub staff_logs {
    my ($self) = @_;
    my $dir = C4::Context->config('logdir') || '/var/log/koha/' . $self->instance_name;
    return [ "$dir/plack.log", "$dir/plack.log.1" ];
}

# Addresses staff signed in from, as the gatekeeper remembers them, or undef.
sub staff_seen {
    my ($self) = @_;
    my $r = $self->gatekeeper->admin( 'GET', '/api/v1/staff', undef, 3 );
    return $r->{ok} && ref $r->{json}{seen} eq 'ARRAY' ? $r->{json}{seen} : undef;
}

sub check_staff_alerts {
    my ($self) = @_;
    my $on = $self->staff_alerts;
    # Without one on and nothing to forget there is nothing to do.
    return 0 unless ( grep { $_ } values %$on ) || length( $self->retrieve_data('staff_alert_state') // '' ) > 2;
    my $settings = $self->settings;
    my $alerts   = $settings->{alerts} // {};
    my $state    = eval { decode_json( $self->retrieve_data('staff_alert_state') // '' ) } // {};
    # What is remembered goes when a switch does.
    delete @$state{ grep { !$on->{$_} } keys %$state };
    my $keep = sub { $self->store_data( { staff_alert_state => encode_json($state) } ) };
    if ( !$alerts->{enabled} || !@{ $alerts->{to} // [] } || !grep { $_ } values %$on ) {
        $keep->() if !%$state;
        return 0;
    }

    my $staff = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff';
    my $class = 'Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts';
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts;
    my $now     = time;
    my $trusted = $staff->can('trusted')->($settings);
    my %check   = (
        logins    => sub { $class->can('check_logins')->( $_[0], $class->can('failed_logins')->( C4::Context->dbh, $now ), $now ) },
        addresses => sub { $class->can('check_addresses')->( $_[0], $self->staff_seen, $trusted, $now ) },
        burst     => sub {
            my ($mine) = @_;
            # The first look learns from a day; later ones overlap a little.
            my $from = $mine->{days} ? $mine->{looked} - 900 : 0;
            $from = $now - 86400 if $from < $now - 86400;
            $mine->{looked} = $now;
            my $gk   = ( $settings->{server}{mode} // 'off' ) eq 'off' ? undef : $self->gatekeeper;
            # Import tools staff have trusted, and calls at the catalog's address
            # (or perhaps there), are not the staff site's.
            my $skip = sub { $trusted->( $_[0]{ip} ) || $staff->can('_place')->( $_[0], $gk, $from ) ne 'staff' };
            $class->can('check_burst')->( $mine, $staff->can('read_log')->( $self->staff_logs, $from, $self->staff_hosts ), $skip, $now );
        },
    );
    my ( $sent, @errors ) = (0);
    for my $kind ( grep { $on->{$_} } @Koha::Plugin::Com::LightwaveLibrary::Sentinel::StaffAlerts::KINDS ) {
        # One that fails is tried again next time and doesn't stop the others.
        eval {
            my $mine  = decode_json( encode_json( $state->{$kind} // {} ) );
            my $found = $check{$kind}->($mine);
            if ($found) {
                my ( $subject, $text ) = $class->can('compose')->( $kind, $found, instance => $self->instance_name, link => $self->page_link );
                Koha::Plugin::Com::LightwaveLibrary::Sentinel::Alerts::deliver( $alerts->{to}, $subject, $text );
                $sent++;
            }
            $state->{$kind} = $mine;
            $keep->();
            1;
        } or push @errors, "$@";
    }
    die join( '', @errors ) if @errors;
    return $sent;
}

# Which site a host name belongs to, from Koha's own address preferences.
sub staff_hosts {
    my ($self) = @_;
    my %hosts;
    for ( [ staffClientBaseURL => 'staff' ], [ OPACBaseURL => 'catalog' ] ) {
        my ( $pref, $side ) = @$_;
        my ($host) = ( eval { C4::Context->preference($pref) } // '' ) =~ m{\A(?:https?://)?([^/]+)}i or next;
        $hosts{ lc $host } = $side;
    }
    return \%hosts;
}

# This plugin's page in the staff interface, for mails.
sub page_link {
    my ($self) = @_;
    my $base = eval { C4::Context->preference('staffClientBaseURL') } // '';
    $base =~ s{/+\z}{};
    return '' unless $base =~ m{\Ahttps?://};
    return "$base/cgi-bin/koha/plugins/run.pl?class=" . ref($self) . '&method=tool';
}

sub uninstall {
    my ($self) = @_;
    return 1;
}

sub tool      { $_[0]->_page('live') }
sub configure { $_[0]->_page('settings') }

# The guides the build puts in the plugin's guides/ folder. They open through
# the plugin's own page address (&guide=...), so they need no API route, work
# before setup and follow the same permission as the page that links to them.
my %GUIDES = (
    'quick-start'   => 'koha-sentinel-quick-start.html',
    'owners-manual' => 'koha-sentinel-owners-manual.html',
);

# A guide's page, or undef when there is no such guide.
sub guide_html {
    my ( $self, $name, $base_url ) = @_;
    my $file = $GUIDES{ $name // '' } or return undef;
    my $path = ( $self->bundle_path || $BUNDLE_DIR ) . "/guides/$file";
    my $html;
    if ( open my $fh, '<:encoding(UTF-8)', $path ) {
        local $/;
        $html = <$fh>;
        close $fh;
    } else {
        warn "Koha Sentinel: can't read $path: $!\n";
        return undef;
    }
    # The guides link to each other by file name, which only works for the
    # downloaded files.
    for my $other ( keys %GUIDES ) {
        my $url = "$base_url$other" =~ s/&/&amp;/gr;
        $html =~ s/href="\Q$GUIDES{$other}\E"/href="$url"/g;
    }
    # Fill in this instance's name, so the commands can be copied as they are.
    if ( my $instance = $self->instance_name ) {
        $html =~ s/(<input id="inst" value=")"/$1$instance"/;
    }
    return $html;
}

sub _page {
    my ( $self, $view ) = @_;
    my $method = $view eq 'live' ? 'tool' : 'configure';
    my $guides = '/cgi-bin/koha/plugins/run.pl?class=' . ref($self) . "&method=$method&guide=";
    my $wanted = $self->{cgi} ? scalar $self->{cgi}->param('guide') : undef;
    my $guide  = $self->guide_html( $wanted, $guides );
    return $self->output_html($guide) if defined $guide;

    my $template = $self->get_template( { file => 'page.tt' } );
    $template->param(
        sentinel_view     => $view,
        sentinel_version  => $VERSION,
        sentinel_instance => $self->instance_name // '',
        sentinel_api      => '/api/v1/contrib/sentinel',
        sentinel_guides   => $guides,
    );
    $self->output_html( $template->output );
}

# -------------------------------------------------------------- REST API --

sub api_namespace { 'sentinel' }

sub api_routes {
    my ($self) = @_;
    my $controller = 'Com::LightwaveLibrary::Sentinel::Controller#';
    my $route = sub {
        my ( $action, $permission, %extra ) = @_;
        return {
            'x-mojo-to'            => $controller . $action,
            operationId            => "sentinel_$action",
            tags                   => ['sentinel'],
            produces               => ['application/json'],
            parameters             => $extra{parameters} // [],
            responses              => {
                map { $_ => { description => 'Result', schema => { type => 'object' } } } qw( 200 400 403 500 503 )
            },
            'x-koha-authorization' => { permissions => { plugins => $permission } },
        };
    };
    my $body  = { name => 'body', in => 'body', required => JSON::PP::true, schema => { type => 'object' } };
    my $query = sub { { name => $_[0], in => 'query', required => JSON::PP::false, type => $_[1] // 'string' } };

    return {
        '/dashboard' => { get => $route->( 'dashboard', 'tool', parameters => [ $query->( 'since', 'integer' ), $query->( 'window', 'integer' ) ] ) },
        '/bans'      => {
            post   => $route->( 'add_ban', 'tool', parameters => [$body] ),
            delete => $route->( 'remove_ban', 'tool', parameters => [ $query->('target') ] ),
        },
        '/regions'        => { get => $route->( 'list_regions', 'configure', parameters => [ $query->('cc') ] ) },
        '/country-blocks' => { delete => $route->( 'remove_country_block', 'configure', parameters => [ $query->('cc') ] ) },
        '/start-over'     => { post => $route->( 'start_over', 'configure' ) },
        '/relays/recheck' => { post => $route->( 'recheck_relay', 'configure' ) },
        '/attack'   => { post => $route->( 'set_attack', 'tool', parameters => [$body] ) },
        '/logs'     => {
            get => $route->(
                'search_logs', 'tool',
                parameters => [
                    ( map { $query->( $_, 'integer' ) } qw( from to before limit ) ),
                    ( map { $query->($_) } qw( ip action rule country region city page text ) ),
                ]
            )
        },
        '/settings' => {
            get => $route->( 'get_settings', 'configure' ),
            put => $route->( 'put_settings', 'configure', parameters => [$body] ),
        },
        '/settings/part'     => { post => $route->( 'settings_part', 'configure', parameters => [$body] ) },
        '/settings/defaults' => { get  => $route->( 'get_defaults', 'configure' ) },
        '/setup'             => { get  => $route->( 'get_setup',    'configure' ) },
        '/setup/deploy'      => { post => $route->( 'deploy',       'configure' ) },
        '/setup/rollback'    => { post => $route->( 'rollback',     'configure' ) },
        '/setup/restart'     => { post => $route->( 'restart',      'configure' ) },
        '/country-db'        => { post => $route->( 'country_db',   'configure' ) },
        '/known-bad'         => { post => $route->( 'known_bad',    'configure' ) },
        '/alerts/test'       => { post => $route->( 'test_alert',   'configure', parameters => [$body] ) },
        '/apps/services'     => { get  => $route->( 'app_services', 'configure' ) },
        '/koha-check'        => { get  => $route->( 'koha_check',   'configure' ) },
        '/staff-activity'    => { get  => $route->( 'staff_activity', 'configure', parameters => [ $query->( 'secs', 'integer' ) ] ) },
        '/staff-alerts'      => { post => $route->( 'staff_alerts', 'configure', parameters => [$body] ) },
        '/staff-ai'          => {
            post => $route->( 'staff_ai_start',  'configure', parameters => [$body] ),
            get  => $route->( 'staff_ai_report', 'configure', parameters => [ $query->('id') ] ),
        },
        '/ai'                => { get  => $route->( 'ai_status',    'tool' ) },
        '/ai/key'            => { post => $route->( 'ai_key',       'configure', parameters => [$body] ) },
        '/ai/report'         => {
            post => $route->( 'ai_start',  'tool', parameters => [$body] ),
            get  => $route->( 'ai_report', 'tool', parameters => [ $query->('id') ] ),
        },
        '/apps/fetch'        => { post => $route->( 'app_fetch',    'configure', parameters => [$body] ) },
    };
}

# ------------------------------------------------------- login banner --

# Koha adds this to every staff page; the script only acts on the login
# page, where it shows a small "protected by Koha Sentinel" badge with the
# mascot. It appears only while this instance's gatekeeper is running, so it
# never claims protection that is not there.
my %BANNER = (
    en => [ 'This catalog is protected by Koha Sentinel', 'Crawlers are checked and slowed before they reach Koha.' ],
    es => [ 'Este catálogo está protegido por Koha Sentinel', 'Los rastreadores se comprueban y frenan antes de llegar a Koha.' ],
    fr => [ 'Ce catalogue est protégé par Koha Sentinel', 'Les robots sont vérifiés et ralentis avant d’atteindre Koha.' ],
    cy => [ 'Mae’r catalog hwn wedi’i ddiogelu gan Koha Sentinel', 'Mae cropwyr yn cael eu gwirio a’u harafu cyn cyrraedd Koha.' ],
    gd => [ 'Tha an catalog seo fo dhìon Koha Sentinel', 'Thèid snàigeadairean a dhearbhadh is a mhaillachadh mus ruig iad Koha.' ],
    ga => [ 'Tá an catalóg seo cosanta ag Koha Sentinel', 'Seiceáiltear agus moilltear crúbóirí sula sroicheann siad Koha.' ],
);

# Staff at every branch, not only those who open Sentinel: each address is
# passed on at most once an hour by each of Koha's worker processes.
my %STAFF_NOTED;

sub note_staff_page {
    my ($self) = @_;
    my $user = eval { C4::Context->userenv };
    return unless ref $user eq 'HASH' && $user->{number};    # nobody signed in: the login page
    my $forwarded = $ENV{HTTP_X_FORWARDED_FOR} or return;
    my $key = $forwarded . '|' . ( $ENV{HTTP_CF_CONNECTING_IP} // '' );
    return if time - ( $STAFF_NOTED{$key} // 0 ) < 3600;
    %STAFF_NOTED = () if keys %STAFF_NOTED > 1000;
    $STAFF_NOTED{$key} = time;
    return $self->note_staff( $forwarded, $ENV{HTTP_CF_CONNECTING_IP} );
}

sub intranet_js {
    my ($self) = @_;
    my $instance = $self->instance_name or return '';
    return '' unless -S "/var/lib/koha/$instance/sentinel/gate.sock";
    $self->note_staff_page;
    my $svg = '';
    if ( open my $fh, '<:raw', $self->bundle_path . '/ui/mascot.svg' ) {
        local $/;
        $svg = <$fh>;
        close $fh;
    }
    my $img  = $svg ? 'data:image/svg+xml;base64,' . encode_base64( $svg, '' ) : '';
    my $text = JSON::PP->new->ascii->encode( \%BANNER );
    return <<"JS";
<script>
(function () {
  if (document.body.id !== "main_auth") return;
  var T = $text;
  var lang = (document.documentElement.lang || "en").toLowerCase().split("-")[0];
  var t = T[lang] || T.en;
  var box = document.createElement("div");
  box.className = "koha-sentinel-banner";
  box.setAttribute("role", "note");
  box.style.cssText = "display:flex;align-items:center;gap:12px;max-width:380px;margin:18px auto 0;padding:10px 14px;border:1px solid #cfe5dc;border-radius:12px;background:#f3faf7;color:#16352d;font:13px/1.35 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 1px 3px rgba(20,60,50,.08)";
  if ("$img") {
    var pic = document.createElement("img");
    pic.src = "$img"; pic.alt = ""; pic.width = 34; pic.height = 42;
    pic.style.cssText = "flex:none";
    box.appendChild(pic);
  }
  var words = document.createElement("div");
  var a = document.createElement("strong");
  a.textContent = t[0];
  a.style.cssText = "display:block;font-size:13.5px";
  var b = document.createElement("span");
  b.textContent = t[1];
  b.style.cssText = "color:#4b6660;font-size:12.5px";
  words.appendChild(a); words.appendChild(b);
  var dot = document.createElement("span");
  dot.setAttribute("aria-hidden", "true");
  dot.style.cssText = "flex:none;width:9px;height:9px;border-radius:50%;background:#1f9d6b;box-shadow:0 0 0 3px rgba(31,157,107,.18);margin-left:auto";
  box.appendChild(words); box.appendChild(dot);
  var place = document.getElementById("login") || document.querySelector("main, #main, .main") || document.body;
  place.appendChild(box);
})();
</script>
JS
}

sub static_routes {
    my ($self) = @_;
    my $file = sub {
        my ($type) = @_;
        return {
            get => {
                'x-mojo-to' => 'Static#get',
                tags        => ['sentinel'],
                produces    => [$type],
                responses   => { 200 => { description => 'File', schema => { type => 'file' } } },
            }
        };
    };
    return {
        '/ui/sentinel.js'  => $file->('text/javascript'),
        '/ui/sentinel.css' => $file->('text/css'),
    };
}

1;
