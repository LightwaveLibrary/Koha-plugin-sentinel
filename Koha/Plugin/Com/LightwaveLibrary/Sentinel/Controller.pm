package Koha::Plugin::Com::LightwaveLibrary::Sentinel::Controller;

# REST endpoints behind the Sentinel pages. Each one is a thin, permission
# checked bridge between the staff interface and this instance's gatekeeper.

use Modern::Perl;

use Mojo::Base 'Mojolicious::Controller';

use Try::Tiny;
use JSON::PP ();
use C4::Context;

use Koha::Plugin::Com::LightwaveLibrary::Sentinel;

sub _plugin { Koha::Plugin::Com::LightwaveLibrary::Sentinel->new }

# A refusal is sent with HTTP 200 and the real status inside. A proxy in
# front of Koha (BunkerWeb, Cloudflare, many load balancers) can replace any
# error response with its own page, and the reason would never reach the
# Settings page; a 200 passes through untouched.
sub _fail {
    my ( $c, $status, $message ) = @_;
    $message =~ s/\s+\z//;
    return $c->render( status => 200, openapi => { error => $message, sentinel_failed => $status } );
}

# Runs $code->($plugin, $gatekeeper); anything it dies with becomes a
# readable error for the page instead of a stack trace.
sub _with {
    my ( $c, $code ) = @_;
    return try {
        my $plugin = _plugin();
        $code->( $plugin, $plugin->gatekeeper );
    } catch {
        _fail( $c, 500, "$_" );
    };
}

sub _relay {
    my ( $c, $res ) = @_;
    return $c->render( status => 200, openapi => $res->{json} // {} ) if $res->{ok};
    return _fail( $c, 503, 'The gatekeeper is not running.' ) unless $res->{status};
    return _fail( $c, $res->{status} == 400 ? 400 : 500, $res->{json}{error} // 'The gatekeeper refused the request.' );
}

sub dashboard {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $since  = ( $c->param('since')  // 0 )   =~ /\A(\d+)\z/ ? $1 : 0;
        my $window = ( $c->param('window') // 300 ) =~ /\A(\d+)\z/ ? $1 : 300;
        my $res    = $gk->admin( 'GET', "/api/v1/dashboard?since=$since&window=$window&limit=300&top=15" );
        return $c->render( status => 200, openapi => { running => 0 } ) unless $res->{ok};
        return $c->render( status => 200, openapi => { running => 1, %{ $res->{json} // {} } } );
    } );
}

# Searches the gatekeeper's stored event history (the Logs tab).
sub search_logs {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my @q;
        for my $name (qw( from to before limit )) {
            my $v = $c->param($name);
            push @q, "$name=$1" if defined $v && $v =~ /\A(\d{1,15})\z/;
        }
        for my $name (qw( ip action rule country region city page text )) {
            my $v = $c->param($name);
            next unless defined $v && length $v;
            $v = substr( $v, 0, 200 );
            utf8::encode($v) if utf8::is_utf8($v);
            $v =~ s/([^A-Za-z0-9\-._~,:\/])/sprintf('%%%02X', ord $1)/ge;
            push @q, "$name=$v";
        }
        return _relay( $c, $gk->admin( 'GET', '/api/v1/logs?' . join( '&', @q ), undef, 30 ) );
    } );
}

sub add_ban {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $body = $c->req->json // {};
        my $payload = {
            target   => "" . ( $body->{target} // '' ),
            ttl_secs => int( $body->{ttl_secs} // 0 ),
            reason   => "" . ( $body->{reason} // 'Blocked from the dashboard' ),
        };
        return _relay( $c, $gk->admin( 'POST', '/api/v1/bans', Mojo::JSON::encode_json($payload) ) );
    } );
}

sub remove_ban {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $target = $c->param('target') // '';
        return _fail( $c, 400, 'That is not an IP address or network.' ) unless $target =~ m{\A[0-9A-Fa-f:.]+(?:/\d{1,3})?\z};
        ( my $escaped = $target ) =~ s{([^A-Za-z0-9.])}{sprintf '%%%02X', ord $1}ge;
        return _relay( $c, $gk->admin( 'DELETE', "/api/v1/bans?target=$escaped" ) );
    } );
}

sub list_regions {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $cc = uc( $c->param('cc') // '' );
        return _fail( $c, 400, 'That is not a two-letter country code.' ) unless $cc =~ /\A[A-Z0-9]{2}\z/;
        return _relay( $c, $gk->admin( 'GET', "/api/v1/regions?cc=$cc" ) );
    } );
}

# Start over: lifts every blocked address and automatically blocked
# country. The recommended settings themselves are saved like any others.
sub start_over {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return _relay( $c, $gk->admin( 'POST', '/api/v1/start-over' ) );
    } );
}

# Find the relay again: the gatekeeper forgets its automatic choice and
# decides anew from the private addresses it has seen.
sub recheck_relay {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return _relay( $c, $gk->admin( 'POST', '/api/v1/relays/recheck' ) );
    } );
}

sub remove_country_block {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $cc = uc( $c->param('cc') // '' );
        return _fail( $c, 400, 'That is not a two-letter country code.' ) unless $cc =~ /\A[A-Z0-9]{2}\z/;
        return _relay( $c, $gk->admin( 'DELETE', "/api/v1/country-blocks?cc=$cc" ) );
    } );
}

sub set_attack {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $body = $c->req->json // {};
        my $payload = { on => $body->{on} ? Mojo::JSON->true : Mojo::JSON->false, secs => int( $body->{secs} // 0 ) };
        return _relay( $c, $gk->admin( 'POST', '/api/v1/attack', Mojo::JSON::encode_json($payload) ) );
    } );
}

sub get_settings {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return $c->render( status => 200, openapi => { settings => $plugin->settings } );
    } );
}

sub get_defaults {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return $c->render( status => 200, openapi => { settings => $gk->default_config } );
    } );
}

sub put_settings {
    my $c = shift->openapi->valid_input or return;
    my $settings = $c->req->json;
    # The page sends the settings packed in one base64 field, so a web
    # firewall in front of Koha doesn't count each value as a field.
    if ( ref $settings eq 'HASH' && defined $settings->{packed} && keys %$settings == 1 ) {
        require MIME::Base64;
        require JSON::PP;
        $settings = eval { JSON::PP->new->utf8->decode( MIME::Base64::decode_base64( $settings->{packed} ) ) };
    }
    return _fail( $c, 400, 'Settings must be sent as a JSON object.' ) unless ref $settings eq 'HASH';
    return try {
        my $plugin = _plugin();
        my $result = $plugin->save_settings($settings);
        $c->render( status => 200, openapi => { ok => 1, live => $result->{live} ? 1 : 0, settings => $plugin->settings } );
    } catch {
        # Invalid settings are the administrator's to fix: say why.
        _fail( $c, 400, "$_" );
    };
}

# The built-in trusted services (uptime monitors) and the addresses shipped
# with them.
sub app_services {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps;
    return $c->render( status => 200, openapi => { services => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps::services() } );
}

# Koha's own settings that need attention with Sentinel in front.
sub koha_check {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $live   = $gk->is_running ? $gk->admin( 'GET', '/api/v1/status' )->{json} // {} : {};
        my @relays = ( @{ $plugin->settings->{client_ip}{trusted_proxies} // [] }, @{ $live->{auto_trusted} // [] } );
        push @relays, '172.64.0.0/13' if $live->{country}{cloudflare_seen};    # Cloudflare's own
        my ($public) = eval { C4::Context->dbh->selectrow_array('SELECT COUNT(*) FROM saved_sql WHERE public = 1') };
        my $items = Koha::Plugin::Com::LightwaveLibrary::Sentinel::Prefs::check(
            relays               => \@relays,
            koha_trusted_proxies => C4::Context->config('koha_trusted_proxies') // '',
            public_reports       => int( $public // 0 ),
        );
        return $c->render( status => 200, openapi => { items => $items } );
    } );
}

# Downloads one built-in service's current address list. Only the fixed
# addresses in Apps.pm are fetched; the browser just names the service.
sub app_fetch {
    my $c = shift->openapi->valid_input or return;
    my $id = ( $c->req->json // {} )->{id} // '';
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps;
    return try {
        $c->render( status => 200, openapi => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Apps::fetch($id) );
    } catch {
        _fail( $c, 400, "$_" );
    };
}

# The Staff activity tab. Read only, and only when someone asks: staff
# requests never pass through Sentinel.
sub staff_activity {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff;
    my $secs = ( $c->param('secs') // '' ) =~ /\A(\d{4,6})\z/ && $1 >= 3600 && $1 <= 7 * 86400 ? $1 + 0 : 86400;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $dir = C4::Context->config('logdir') || '/var/log/koha/' . $gk->instance;
        my %hosts;
        for ( [ staffClientBaseURL => 'staff' ], [ OPACBaseURL => 'catalog' ] ) {
            my ( $pref, $side ) = @$_;
            my ($host) = ( C4::Context->preference($pref) // '' ) =~ m{\A(?:https?://)?([^/]+)}i or next;
            $hosts{ lc $host } = $side;
        }
        return $c->render( status => 200, openapi => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Staff::report(
            secs       => $secs,
            log_files  => [ "$dir/plack.log", "$dir/plack.log.1" ],
            hosts      => \%hosts,
            settings   => $plugin->settings,
            gatekeeper => $gk,
            dbh        => C4::Context->dbh,
            cron_log   => C4::Context->preference('CronjobLog'),
        ) );
    } );
}

# "Ai Log Analysis". The key itself is never sent back, only whether there is one.
sub ai_status {
    my $c = shift->openapi->valid_input or return;
    return $c->render( status => 200, openapi => { key_set => _plugin()->has_ai_key } );
}

# Saves the OpenAI key; an empty one removes it.
sub ai_key {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai;
    my $key = ( $c->req->json // {} )->{key} // '';
    $key =~ s/\A\s+|\s+\z//g;
    return _fail( $c, 400, 'That does not look like an OpenAI API key.' ) if ref $key || $key !~ /\A(?:[\x21-\x7e]{20,400})?\z/;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return _fail( $c, 400, 'OpenAI did not accept this key, so it was not saved.' )
            if length $key && Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai::key_rejected($key);
        $plugin->store_ai_key($key);
        return $c->render( status => 200, openapi => { key_set => $plugin->has_ai_key } );
    } );
}

sub ai_start {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai;
    my $b = $c->req->json // {};
    my $secs = ( $b->{secs} // '' ) =~ /\A(\d{4,7})\z/ && $1 >= 3600 && $1 <= 30 * 86400 ? $1 + 0 : 86400;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return $c->render( status => 200, openapi => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai::start(
            gatekeeper => $gk, settings => $plugin->settings, key => $plugin->ai_key, secs => $secs, lang => $b->{lang},
        ) );
    } );
}

sub ai_report {
    my $c = shift->openapi->valid_input or return;
    require Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return $c->render( status => 200, openapi => Koha::Plugin::Com::LightwaveLibrary::Sentinel::Ai::report(
            id => $c->param('id'), key => $plugin->ai_key, settings => $plugin->settings,
            home => ( $gk->admin( 'GET', '/api/v1/status' )->{json} // {} )->{country_main},
        ) );
    } );
}

# Settings arrive in small pieces: compressed, base64, split into parts of
# a couple of kilobytes, each sent as its own POST. A web firewall in front
# of Koha (BunkerWeb, ModSecurity, Cloudflare) can refuse one large request
# for its size, its number of fields or its method; small ordinary posts get
# through. The last part puts them together and saves.
our $MAX_PARTS = 400;

sub settings_part {
    my $c = shift->openapi->valid_input or return;
    my $b = $c->req->json // {};
    my ( $id, $index, $count, $data, $format ) = @{$b}{qw( upload index count data format )};
    return _fail( $c, 400, 'That upload is not valid.' )
        unless ( $id // '' ) =~ /\A[0-9a-f]{8,32}\z/
        && ( $index // '' ) =~ /\A\d+\z/
        && ( $count // '' ) =~ /\A\d+\z/
        && $count >= 1 && $count <= $MAX_PARTS && $index < $count
        && ( $data // '' ) =~ /\A[A-Za-z0-9+\/=]{0,4096}\z/;
    return try {
        my $plugin = _plugin();
        my $up = eval { JSON::PP->new->decode( $plugin->retrieve_data('upload') // '' ) };
        $up = { id => $id, count => $count, parts => {} } unless ref $up eq 'HASH' && ( $up->{id} // '' ) eq $id;
        $up->{parts}{$index} = $data;
        if ( keys %{ $up->{parts} } < $count ) {
            $plugin->store_data( { upload => JSON::PP->new->encode($up) } );
            return $c->render( status => 200, openapi => { received => scalar keys %{ $up->{parts} }, count => $count } );
        }
        $plugin->store_data( { upload => '' } );
        require MIME::Base64;
        my $bytes = MIME::Base64::decode_base64( join '', map { $up->{parts}{$_} // die "A part of the settings is missing. Try again.\n" } 0 .. $count - 1 );
        if ( ( $format // '' ) eq 'gzip' ) {
            require IO::Uncompress::Gunzip;
            my $out;
            IO::Uncompress::Gunzip::gunzip( \$bytes => \$out ) or die "The settings could not be unpacked. Try again.\n";
            $bytes = $out;
        }
        my $settings = eval { JSON::PP->new->utf8->decode($bytes) };
        die "The settings could not be read. Try again.\n" unless ref $settings eq 'HASH';
        my $result = $plugin->save_settings($settings);
        $c->render( status => 200, openapi => { ok => 1, live => $result->{live} ? 1 : 0, settings => $plugin->settings } );
    } catch {
        _fail( $c, 400, "$_" );
    };
}

# Downloads the lookup tables now (the Settings page's buttons). The
# gatekeeper picks them up within 30 s.
sub country_db {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $result = $gk->update_geodata( force => 1, tables => [qw( asn city country )] );
        return $c->render( status => 200, openapi => $result );
    } );
}

sub get_setup {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $updating = $plugin->keep_gatekeeper_current;
        return $c->render(
            status  => 200,
            openapi => {
                updating         => $updating ? 1 : 0,
                status           => $gk->status,
                plugin_version   => $Koha::Plugin::Com::LightwaveLibrary::Sentinel::VERSION,
                setup_commands   => $gk->setup_commands,
                removal_commands => $gk->removal_commands,
                emergency_commands => $gk->emergency_commands,
            }
        );
    } );
}

sub deploy {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my $result = $plugin->deploy_gatekeeper;
        return $c->render( status => 200, openapi => { ok => 1, %$result, status => $gk->status } );
    } );
}

sub rollback {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        my ( $version, $restored ) = $gk->rollback( $plugin->settings_before_upgrade );
        $plugin->store_data( { rolled_back => $gk->bundled_version // '', $restored ? ( settings => JSON::PP::encode_json($restored) ) : () } );
        my $restarted = $gk->is_running ? $gk->request_restart : 0;
        return $c->render( status => 200, openapi => { ok => 1, version => $version, restarted => $restarted } );
    } );
}

sub restart {
    my $c = shift->openapi->valid_input or return;
    return _with( $c, sub {
        my ( $plugin, $gk ) = @_;
        return _fail( $c, 503, 'The gatekeeper is not running, so there is nothing to restart.' ) unless $gk->is_running;
        return $c->render( status => 200, openapi => { ok => $gk->request_restart } );
    } );
}

1;
