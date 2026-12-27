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
require_once __DIR__ . '/includes/class-cart-session.php';
require_once __DIR__ . '/includes/class-cart-snapshot.php';
require_once __DIR__ . '/includes/class-cart-tracker.php';
require_once __DIR__ . '/includes/class-checkout-capture.php';
require_once __DIR__ . '/includes/class-order-tracker.php';
require_once __DIR__ . '/includes/class-cart-restore.php';

add_action('before_woocommerce_init', function (): void {
    if (class_exists(\Automattic\WooCommerce\Utilities\FeaturesUtil::class)) {
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('custom_order_tables', CARTREVIVE_FILE, true);
        \Automattic\WooCommerce\Utilities\FeaturesUtil::declare_compatibility('cart_checkout_blocks', CARTREVIVE_FILE, true);
    }
});

add_action('plugins_loaded', function (): void {
    if (!class_exists('WooCommerce')) {
        return;
    }
    CartRevive_Settings::register();
    CartRevive_Sender::register();
    CartRevive_Cart_Tracker::register();
    CartRevive_Checkout_Capture::register();
    CartRevive_Order_Tracker::register();
    CartRevive_Cart_Restore::register();
});
