<?php

defined('ABSPATH') || exit;

final class CartRevive_Sender
{
    public const HOOK = 'cartrevive_send_event';
    public const GROUP = 'cartrevive';
    private const MAX_ATTEMPTS = 5;

    public static function register()
    {
        add_action(self::HOOK, [self::class, 'deliver'], 10, 2);
    }

    public static function queue(string $type, array $data)
    {
        if(!CartRevive_Settings::is_connected()) {
            return;
        }

        $event = [
            'id' => wp_generate_uuid4(),
            'type' => $type,
            'occurred_at_ms' => (int) floor(microtime(true) * 1000)
        ] + $data;

        as_enqueue_async_action(self::HOOK, ['event' => $event, 'attempt' => 1], self::GROUP);
    }

    public static function deliver(array $event, int $attempt)
    {
        $status = self::post($event);
        if ($status >= 200 && $status < 300) {
            return;
        }
        wc_get_logger()->warning(
            sprintf('Event %s (%s) got status %d on attempt %d', $event['id'], $event['type'], $status, $attempt),
            ['source' => 'cartrevive']
        );
        if (self::is_retryable($status) && $attempt < self::MAX_ATTEMPTS) {
            $next = ['event' => $event, 'attempt' => $attempt + 1];
            as_schedule_single_action(time() + 60 * (2 ** $attempt), self::HOOK, $next, self::GROUP);
        }
    }

    private static function post(array $event): int
    {
        $body = (string) wp_json_encode($event);
        $headers = CartRevive_Signer::headers(
            CartRevive_Settings::get('store_id'),
            CartRevive_Settings::get('webhook_secret'),
            $body
        );
        $response = wp_remote_post(CartRevive_Settings::get('api_url') . '/api/webhooks/woocommerce', [
            'timeout' => 10,
            'headers' => $headers,
            'body' => $body,
        ]);
        return is_wp_error($response) ? 0 : (int) wp_remote_retrieve_response_code($response);
    }

    private static function is_retryable(int $status): bool
    {
        return $status === 0 || $status === 429 || $status >= 500;
    }
}