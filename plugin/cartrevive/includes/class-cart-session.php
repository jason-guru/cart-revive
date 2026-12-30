<?php

defined('ABSPATH') || exit;

final class CartRevive_Cart_Session
{
    private const CART_ID = 'cartrevive_cart_id';
    private const EMAIL = 'cartrevive_email';
    private const CONSENT = 'cartrevive_consent';
    private const LAST_HASH = 'cartrevive_last_hash';
    private const REMINDER = 'cartrevive_reminder_id';

    public static function cart_id(): string
    {
        $id = self::existing_cart_id();
        if ($id === NULL) {
            $id = bin2hex(random_bytes(16));
            WC()->session->set(self::CART_ID, $id);
        }
        return $id;
    }

    public static function existing_cart_id(): ?string
    {
        $id = (string) WC()->session->get(self::CART_ID, '');
        return preg_match('/^[a-f0-9]{32}$/', $id) === 1 ? $id : null;
    }

    public static function email(): ?string
    {
        $email = WC()->session->get(self::EMAIL, '');
        return $email !== '' ? $email : null;
    }

    public static function consent(): bool
    {
        return (bool) WC()->session->get(self::CONSENT, false);
    }

    public static function set_contact(string $email, bool $consent)
    {
        WC()->session->set(self::EMAIL,$email);
        WC()->session->set(self::CONSENT, $consent);
    }

    public static function adopt(string $cart_id, ?string $email, bool $consent): void
    {
        WC()->session->set(self::CART_ID, $cart_id);
        WC()->session->set(self::LAST_HASH, null);
        if ($email !== null) {
            self::set_contact($email, $consent);
        }
    }

    public static function last_hash(): string
    {
        return (string) WC()->session->get(self::LAST_HASH, '');
    }

    public static function remember_hash(string $hash): void
    {
        WC()->session->set(self::LAST_HASH, $hash);
    }

    public static function forget_cart(): void
    {
        WC()->session->set(self::CART_ID, null);
        WC()->session->set(self::LAST_HASH, null);
        WC()->session->set(self::REMINDER, null);
    }

    public static function remember_reminder(?string $reminder_id): void
    {
        WC()->session->set(self::REMINDER, $reminder_id);
    }

    public static function reminder_id(): ?string
    {
        $id = (string) WC()->session->get(self::REMINDER, '');
        return $id === ''? null : $id;
    }
}