<?php

/**
 * Plugin Name: CartRevive
 * Description: Sends cart and order events to CartRevive for abandoned cart recovery.
 * Version: 0.1.0
 * Requires Plugins: woocommerce
 * Requires PHP: 8.1
 */

defined('ABSPATH') || exit;

const CARTREVIVE_VERSION = '0.1.0';
const CARTREVIVE_FILE = __FILE__;

require_once __DIR__ . '/includes/class-settings.php';
require_once __DIR__ . '/includes/class-signer.php';
require_once __DIR__ . '/includes/class-sender.php';

add_action('plugins_loaded', function (): void {
    if (!class_exists('WooCommerce')) {
        return;
    }
    CartRevive_Settings::register();
    CartRevive_Sender::register();
});