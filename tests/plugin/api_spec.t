#!/usr/bin/perl
# Loads the plugin and validates its REST routes the way Koha does when Plack
# starts (Koha::REST::Plugin::PluginRoutes): merged into an OpenAPI 2.0
# document and checked by JSON::Validator. An invalid route spec here is what
# takes a Koha instance's API down, so this must always pass.
use strict;
use warnings;
use FindBin;
use lib "$FindBin::Bin/stubs", "$FindBin::Bin/../..";
use Test::More;

BEGIN {
    for my $m (qw( JSON::Validator::Schema::OpenAPIv2 Mojolicious Try::Tiny Modern::Perl )) {
        eval "require $m; 1" or plan skip_all => "$m is not installed";
    }
}

use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel');
use_ok('Koha::Plugin::Com::LightwaveLibrary::Sentinel::Controller');

my $plugin = Koha::Plugin::Com::LightwaveLibrary::Sentinel->new( {} );
my $ns     = $plugin->api_namespace;
is( $ns, 'sentinel', 'namespace' );

for my $kind (qw( api_routes static_routes )) {
    my $routes = $plugin->$kind;
    my $base   = $kind eq 'api_routes' ? "/contrib/$ns" : "/contrib/$ns/static";
    my $spec   = {
        swagger  => '2.0',
        info     => { title => 'Koha REST API', version => '1' },
        basePath => '/api/v1',
        paths    => { map { ( "$base$_" => $routes->{$_} ) } keys %$routes },
    };
    my @errors = JSON::Validator::Schema::OpenAPIv2->new($spec)->errors->@*;
    is_deeply( [ map {"$_"} @errors ], [], "$kind: valid OpenAPI 2.0" );

    my %ops;
    for my $path ( sort keys %$routes ) {
        for my $method ( sort keys %{ $routes->{$path} } ) {
            my $op = $routes->{$path}{$method};
            ok( $op->{'x-mojo-to'}, "$method $path: has a controller" );
            if ( $kind eq 'api_routes' ) {
                my ($action) = $op->{'x-mojo-to'} =~ /#(\w+)\z/;
                ok( Koha::Plugin::Com::LightwaveLibrary::Sentinel::Controller->can($action), "$method $path: controller has $action" );
                ok( !$ops{ $op->{operationId} }++, "$method $path: unique operationId" );
            }
        }
    }
}

done_testing;
