<?php

defined('ABSPATH') || exit;

final class CartRevive_Settings
{
    public const OPTION = 'cartrevive_settings';

    public static function register(): void
    {
        add_action('admin_menu', [self::class, 'add_page']);
        add_action('admin_init', [self::class, 'register_setting']);
        add_filter('option_page_capability_cartrevive', fn() => 'manage_woocommerce');
    }

    public static function get(string $key): string
    {
        $settings = get_option(self::OPTION, []);
        return is_array($settings) ? (string) ($settings[$key] ?? '') : '';
    }

    public static function is_connected(): bool
    {
        return self::get('api_url') !== '' && self::get('store_id') !== '' && self::get('webhook_secret') !== '';
    }

    public static function add_page(): void
    {
        add_submenu_page('woocommerce', 'CartRevive', 'CartRevive', 'manage_woocommerce', 'cartrevive', [self::class, 'render_page']);
    }

    public static function register_setting(): void
    {
        register_setting('cartrevive', self::OPTION, [
            'type' => 'array',
            'sanitize_callback' => [self::class, 'sanitize'],
        ]);
    }

    public static function sanitize(mixed $input): array
    {
        $input = is_array($input) ? $input : [];
        $secret = strtolower(trim((string) ($input['webhook_secret'] ?? '')));
        $store_id = strtolower(trim((string) ($input['store_id'] ?? '')));
        return [
            'api_url' => esc_url_raw(untrailingslashit(trim((string) ($input['api_url'] ?? '')))),
            'store_id' => wp_is_uuid($store_id) ? $store_id : self::get('store_id'),
            'webhook_secret' => preg_match('/^[a-f0-9]{64}$/', $secret) === 1 ? $secret : self::get('webhook_secret'),
        ];
    }

    public static function render_page(): void
    {
        $name = self::OPTION;
        $secret_hint = self::get('webhook_secret') !== '' ? 'Saved. Paste a new key to replace it.' : '';
        ?>
        <div class="wrap">
            <h1>CartRevive</h1>
            <form method="post" action="options.php">
                <?php settings_fields('cartrevive'); ?>
                <table class="form-table">
                    <tr>
                        <th><label for="cartrevive-api-url">CartRevive URL</label></th>
                        <td><input id="cartrevive-api-url" class="regular-text" name="<?php echo esc_attr($name); ?>[api_url]" value="<?php echo esc_attr(self::get('api_url')); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="cartrevive-store-id">Store ID</label></th>
                        <td><input id="cartrevive-store-id" class="regular-text" name="<?php echo esc_attr($name); ?>[store_id]" value="<?php echo esc_attr(self::get('store_id')); ?>"></td>
                    </tr>
                    <tr>
                        <th><label for="cartrevive-secret">Secret key</label></th>
                        <td><input id="cartrevive-secret" type="password" class="regular-text" autocomplete="off" name="<?php echo esc_attr($name); ?>[webhook_secret]" placeholder="<?php echo esc_attr($secret_hint); ?>"></td>
                    </tr>
                </table>
                <?php submit_button(); ?>
            </form>
        </div>
        <?php
    }
}
