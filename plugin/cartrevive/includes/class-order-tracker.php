<?php

defined('ABSPATH') || exit;

final class CartRevive_Order_Tracker
{
    private const CART_META = '_cartrevive_cart_id';
    private const REPORTED_META = '_cartrevive_reported';
    private const PLACED_STATUSES = ['processing', 'completed'];
    private const REMINDER_META = '_cartrevive_reminder_id';

    public static function register(): void
    {
        add_action('woocommerce_checkout_order_created', [self::class, 'link_cart']);
        add_action('woocommerce_store_api_checkout_order_processed', [self::class, 'link_cart']);
        add_action('woocommerce_order_status_changed', [self::class, 'report'], 10, 4);
        add_action('woocommerce_thankyou', [self::class, 'forget_cart']);
    }

    public static function link_cart(WC_Order $order)
    {
        $cart_id = WC()->session ? CartRevive_Cart_Session::existing_cart_id() : null;
        if ($cart_id === null || CartRevive_Cart_Session::email() === null) {
            return;
        }
        $order->update_meta_data(self::CART_META, $cart_id);
        $reminder_id = CartRevive_Cart_Session::reminder_id();
        if ($reminder_id !== null) {
            $order->update_meta_data(self::REMINDER_META, $reminder_id);
        }
        $order->save();
    }

    public static function report(int $order_id, string $from, string $to, WC_Order $order): void
    {
        $cart_id = $order->get_meta(self::CART_META);

        if ($cart_id === '' || !in_array($to, self::PLACED_STATUSES, true) || $order->get_meta(self::REPORTED_META)) {
            return;
        }
        $order->update_meta_data(self::REPORTED_META, '1');
        $order->save();

        CartRevive_Sender::queue('order.placed', [
            'order' => [
                'id' => (string) $order->get_id(),
                'cart_id' => $cart_id,
                'total' => (float) $order->get_total(),
                'reminder_id' => $order->get_meta(self::REMINDER_META) ?: null,
            ]
        ]);
    }

    public static function forget_cart(): void
    {
        if (WC()->session) {
            CartRevive_Cart_Session::forget_cart();
        }
    }
}