<?php

defined('ABSPATH') || exit;

final class CartRevive_Cart_Restore
{
    private const TTL = 30 * DAY_IN_SECONDS;
    private const PREFIX = 'cartrevive_restore_';
    private const UUID = '/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/';
    private const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content'];

    public static function register(): void
    {
        add_action('wp_loaded', [self::class, 'maybe_restore'], 20);
    }

    public static function remember(string $cart_id, WC_Cart $cart, ?string $email, bool $consent): void
    {
        $lines = array_map(fn(array $line): array => [
            'product_id' => (int) $line['product_id'],
            'variation_id' => (int) $line['variation_id'],
            'variation' => (array) $line['variation'],
            'quantity' => (int) $line['quantity'],
        ], array_values($cart->get_cart()));
        set_transient(self::PREFIX . $cart_id, ['lines' => $lines, 'email' => $email, 'consent' => $consent], self::TTL);
    }

    public static function maybe_restore(): void
    {
        $cart_id = self::query('cartrevive_restore');
        if ($cart_id === '' || !WC()->cart || !self::is_signed($cart_id, self::query('cartrevive_sig'))) {
            return;
        }
        $saved = get_transient(self::PREFIX . $cart_id);
        if (is_array($saved)) {
            self::rebuild($cart_id, $saved);
        }
        CartRevive_Cart_Session::remember_reminder(self::reminder_id());
        wp_safe_redirect(is_array($saved) ? self::checkout_url() : wc_get_cart_url());
        exit;
    }

    private static function is_signed(string $cart_id, string $signature): bool
    {
        if (!CartRevive_Settings::is_connected() || preg_match('/^[a-f0-9]{32}$/', $cart_id) !== 1) {
            return false;
        }
        $expected = CartRevive_Signer::restore_signature($cart_id, CartRevive_Settings::get('webhook_secret'));
        return hash_equals($expected, $signature);
    }

    private static function rebuild(string $cart_id, array $saved): void
    {
        WC()->session->set_customer_session_cookie(true);
        WC()->cart->empty_cart();
        foreach ($saved['lines'] as $line) {
            WC()->cart->add_to_cart($line['product_id'], $line['quantity'], $line['variation_id'], $line['variation']);
        }
        CartRevive_Cart_Session::adopt($cart_id, $saved['email'], (bool) $saved['consent']);
        if ($saved['email'] !== null) {
            WC()->customer->set_billing_email($saved['email']);
        }
    }

    private static function query(string $key): string
    {
        $value = $_GET[$key] ?? '';
        return is_string($value) ? sanitize_text_field(wp_unslash($value)) : '';
    }

    private static function reminder_id(): ?string
    {
        $id = self::query('utm_content');
        return preg_match(self::UUID, $id) === 1 ? $id : null;
    }

    private static function checkout_url(): string
    {
        $utm = [];
        foreach (self::UTM_KEYS as $key) {
            $value = self::query($key);
            if ($value !== '') {
                $utm[$key] = rawurlencode($value);
            }
        }
        return add_query_arg($utm, wc_get_checkout_url());
    }
}