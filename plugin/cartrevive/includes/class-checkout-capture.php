<?php

defined('ABSPATH') || exit;

final class CartRevive_Checkout_Capture
{
    private const ACTION = 'cartrevive_capture';
    private const CONSENT_LABEL = 'Email me a reminder if I don’t finish my order';

    public static function register(): void
    {
        add_action('wp_enqueue_scripts', [self::class, 'enqueue']);
        add_action('wc_ajax_' . self::ACTION, [self::class, 'handle']);
        add_filter('woocommerce_checkout_fields', [self::class, 'add_classic_consent_field']);
        add_action('woocommerce_init', [self::class, 'add_block_consent_field']);
    }

    public static function enqueue()
    {
        if (!is_checkout() || is_order_received_page()) {
            return;
        }
        self::prepare_cart_id();
        wp_enqueue_script('cartrevive-capture', plugins_url('assets/capture.js',
         CARTREVIVE_FILE),
         [], CARTREVIVE_VERSION, true);

        wp_localize_script('cartrevive-capture', 'cartreviveCapture', [
            'endpoint' => WC_AJAX::get_endpoint(self::ACTION),
            'nonce' => wp_create_nonce(self::ACTION),
        ]);
    }

    private static function prepare_cart_id(): void
    {
        if (WC()->session && WC()->cart && !WC()->cart->is_empty()) {
            CartRevive_Cart_Session::cart_id();
        }
    }

    public static function handle()
    {
        check_ajax_referer(self::ACTION, 'nonce');
        $email = sanitize_email(self::posted('email'));
        if (!is_email($email) || WC()->cart->is_empty()) {
            wp_send_json_error(null, 400);
        }
        CartRevive_Cart_Session::set_contact($email, self::posted('consent') === '1');
        CartRevive_Cart_Tracker::send_if_changed();
        wp_send_json_success();
    }

    public static function posted(string $key): string
    {
        $value = $_POST[$key] ?? '';
        return is_string($value) ? wp_unslash($value) : '';
    }

    public static function add_classic_consent_field(array $fields): array
    {
        $fields['billing']['cartrevive_consent'] = [
            'type' => 'checkbox',
            'label' => self::CONSENT_LABEL,
            'required' => false,
            'priority' => 115,
        ];
        return $fields;
    }

    public static function add_block_consent_field(): void
    {
        if (!function_exists('woocommerce_register_additional_checkout_field')) {
            return;
        }
        woocommerce_register_additional_checkout_field([
            'id' => 'cartrevive/consent',
            'label' => self::CONSENT_LABEL,
            'location' => 'contact',
            'type' => 'checkbox',
        ]);
    }
}