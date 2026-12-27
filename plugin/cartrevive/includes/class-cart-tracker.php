<?php

defined('ABSPATH') || exit;

final class CartRevive_Cart_Tracker
{
    private static bool $changed = false;

    public static function register(): void
    {
        add_action('woocommerce_cart_updated', [self::class, 'mark_changed']);
        add_action('shutdown', [self::class, 'flush'], 10);
    }

    public static function mark_changed(): void
    {
        self::$changed = true;
    }

    public static function flush(): void
    {
        if (self::$changed && WC()->session && WC()->cart) {
            self::send_if_changed();
        }
    }

    public static function send_if_changed(): void
    {
        $cart = WC()->cart;
        if (CartRevive_Cart_Session::email() === null) {
            return;
        }
        if ($cart->is_empty() && CartRevive_Cart_Session::last_hash() === '') {
            return;
        }
        $snapshot = CartRevive_Cart_Snapshot::build($cart);
        $hash = md5((string) wp_json_encode($snapshot));
        if ($hash === CartRevive_Cart_Session::last_hash()) {
            return;
        }
        CartRevive_Cart_Session::remember_hash($hash);
        CartRevive_Cart_Restore::remember($snapshot['id'], $cart, $snapshot['email'], $snapshot['consent']);
        CartRevive_Sender::queue('cart.updated', ['cart' => $snapshot]);
    }
}
