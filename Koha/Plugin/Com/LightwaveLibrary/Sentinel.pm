package Koha::Plugin::Com::LightwaveLibrary::Sentinel;

# Koha Sentinel: bot protection for this Koha instance's OPAC.
#
# The plugin is the control panel. The actual filtering is done by a small
# gatekeeper service (bundled with the plugin) that runs for this instance
# only and sits between Apache and Koha.

use Modern::Perl;

use base qw(Koha::Plugins::Base);

use C4::Context;
use JSON qw( decode_json encode_json );
use JSON::PP ();    # real true/false: Koha's OpenAPI validator rejects 1 and 0
use Try::Tiny;

use Koha::Plugin::Com::LightwaveLibrary::Sentinel::Gatekeeper;

our $VERSION  = '0.1.3';
our $metadata = {
    name            => 'Koha Sentinel',
    author          => 'Lightwave Library',
    description     => 'Protects the OPAC from crawlers with rate limits and a one-time browser check, and shows blocked and allowed traffic live.',
    date_authored   => '2026-12-18',
    date_updated    => '2026-12-18',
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
        bundle_dir => $self->bundle_path,
    );
}

# Settings live in Koha's database (plugin_data), never in a file shipped
# with the plugin. The gatekeeper's own file is generated from them.
sub settings {
    my ($self) = @_;
    my $raw = $self->retrieve_data('settings');
    my $settings = $raw ? eval { decode_json($raw) } : undef;
    return $settings if ref $settings eq 'HASH';
    return $self->gatekeeper->default_config;
}

sub save_settings {
    my ( $self, $settings ) = @_;
    my $result = $self->gatekeeper->apply_config($settings);    # dies with the reason if invalid
    $self->store_data( { settings => encode_json($settings) } );
    return $result;
}

# Installs (or updates to) the gatekeeper bundled with this plugin version
# and makes sure it has settings. Needs no root access.
sub deploy_gatekeeper {
    my ($self) = @_;
    my $gk      = $self->gatekeeper;
    my $version = $gk->install_binary;
    $gk->apply_config( $self->settings );
    my $restarted = $gk->is_running ? $gk->request_restart : 0;
    return { version => $version, restarted => $restarted };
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

sub uninstall {
    my ($self) = @_;
    return 1;
}

sub tool      { $_[0]->_page('live') }
sub configure { $_[0]->_page('settings') }

sub _page {
    my ( $self, $view ) = @_;
    my $template = $self->get_template( { file => 'page.tt' } );
    $template->param(
        sentinel_view     => $view,
        sentinel_version  => $VERSION,
        sentinel_instance => $self->instance_name // '',
        sentinel_api      => '/api/v1/contrib/sentinel',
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
        '/attack'   => { post => $route->( 'set_attack', 'tool', parameters => [$body] ) },
        '/settings' => {
            get => $route->( 'get_settings', 'configure' ),
            put => $route->( 'put_settings', 'configure', parameters => [$body] ),
        },
        '/settings/defaults' => { get  => $route->( 'get_defaults', 'configure' ) },
        '/setup'             => { get  => $route->( 'get_setup',    'configure' ) },
        '/setup/deploy'      => { post => $route->( 'deploy',       'configure' ) },
        '/setup/rollback'    => { post => $route->( 'rollback',     'configure' ) },
        '/setup/restart'     => { post => $route->( 'restart',      'configure' ) },
    };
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
