const REMINDER_UTM = {
    utm_source: 'cartrevive',
    utm_medium: 'email',
    utm_campaign: 'cart_reminder'
};

export function addReminderUtm(url: URL, reminderId: string)
{
    const tagged = new URL(url);
    for (const [key, value] of Object.entries(REMINDER_UTM)) {
        tagged.searchParams.set(key, value);
    }
    tagged.searchParams.set('utm_content', reminderId);
    return tagged;
}