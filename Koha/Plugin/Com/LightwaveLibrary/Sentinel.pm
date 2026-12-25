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
    delete $INC{"Koha/Plugin/Com/LightwaveLibrary/Sentinel/$_.pm"} for qw( Gatekeeper Apps Prefs Ai Staff );
    local $SIG{__WARN__} = sub { warn @_ unless $_[0] =~ /\ASubroutine \S+ redefined/ };
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper;
}

# This plugin's own folder. Koha runs install() and upgrade() while it is
# still creating the plugin object, before bundle_path is set, so the folder
# is worked out from where this file is.
my $BUNDLE_DIR = File::Spec->rel2abs(__FILE__) =~ s/\.pm\z//r;

our $VERSION  = '0.1.39';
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
    my $version = $gk->install_binary;
    # Saved settings from an older version pick up this version's built-in rules.
    my $raw = $self->retrieve_data('settings');
    if ( $raw and my $old = eval { decode_json($raw) } ) {
        if ( my $new = $gk->upgrade_config($old) ) {
            # Kept for going back: the older gatekeeper can't read the new ones.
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
    my @want = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper::tables_wanted($settings);
    return unless @want;
    try { $self->gatekeeper->update_geodata( tables => \@want ) } catch { warn "Koha Sentinel: $_" };
    return;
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
        '/apps/services'     => { get  => $route->( 'app_services', 'configure' ) },
        '/koha-check'        => { get  => $route->( 'koha_check',   'configure' ) },
        '/staff-activity'    => { get  => $route->( 'staff_activity', 'configure', parameters => [ $query->( 'secs', 'integer' ) ] ) },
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

sub intranet_js {
    my ($self) = @_;
    my $instance = $self->instance_name or return '';
    return '' unless -S "/var/lib/koha/$instance/sentinel/gate.sock";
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
