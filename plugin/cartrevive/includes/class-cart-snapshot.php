<?php

defined('ABSPATH') || exit;

final class CartRevive_Cart_Snapshot
{
    private const MAX_ITEMS = 50;

    public static function build(WC_Cart $cart): array
    {
        $items = array_map([self::class, 'item'], array_values($cart->get_cart()));
        return [
            'id' => CartRevive_Cart_Session::cart_id(),
            'email' => CartRevive_Cart_Session::email(),
            'consent' => CartRevive_Cart_Session::consent(),
            'items' => array_slice($items, 0, self::MAX_ITEMS),
            'total' => (float) $cart->get_total('edit'),
            'utm' => null,
        ];
    }

    private static function item(array $line): array
    {
        $product = $line['data'];
        $image_id = $product->get_image_id();
        $image = $image_id ? wp_get_attachment_image_url($image_id, 'woocommerce_thumbnail') : false;
        return [
            'product_id' => (int) $line['product_id'],
            'variation_id' => (int) $line['variation_id'],
            'name' => mb_substr(self::plain_name($product), 0, 200),
            'quantity' => (int) $line['quantity'],
            'price' => (float) wc_get_price_to_display($product),
            'image' => $image ?: null,
        ];
    }

    private static function plain_name(WC_Product $product): string
    {
        return html_entity_decode($product->get_name(), ENT_QUOTES | ENT_HTML5, 'UTF-8');
    }
}
