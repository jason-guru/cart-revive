<?php

defined('ABSPATH') || exit;

final class CartRevive_Signer
{
    public static function headers(string $store_id, string $secret, string $body): array
    {
        $timestamp = (string) time();
        return [
            'Content-Type' => 'application/json',
            'X-CartRevive-Store' => $store_id,
            'X-CartRevive-Timestamp' => $timestamp,
            'X-CartRevive-Signature' => hash_hmac('sha256', $timestamp . '.' . $body, $secret),
        ];
    }

    public static function restore_signature(string $cart_id, string $secret): string
    {
        return hash_hmac('sha256', 'restore.' . $cart_id, $secret);
    }
}