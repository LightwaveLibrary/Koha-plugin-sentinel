package Koha::Plugins::Base;
# Test stand-in: just enough of Koha's plugin base class to load the plugin.
use strict;
use warnings;
sub new { my ( $class, $args ) = @_; return bless {%$args}, $class }
sub bundle_path { '/nonexistent' }
sub retrieve_data { undef }
sub store_data { 1 }
1;
