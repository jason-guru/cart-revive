(() => {
    const { endpoint, nonce } = window.cartreviveCapture;
    const EMAIL = '#billing_email, .wc-block-checkout #email';
    const CONSENT = 'input[type="checkbox"][id*="cartrevive"]';
    const PLACE_ORDER = '.wc-block-components-checkout-place-order-button, #place_order';
    const SETTLE_MS = 300;
    let lastSent = '';
    let pending = null;

    function readContact() {
        const email = document.querySelector(EMAIL)?.value.trim() ?? '';
        const consent = document.querySelector(CONSENT)?.checked ?? false;
        return {email, consent};
    }

    function send() {
        const { email, consent } = readContact();
        const key = `${email}|${consent}`;
        if (!email.includes('@') || key === lastSent) return;
        lastSent = key;
        navigator.sendBeacon(endpoint, 
            new URLSearchParams({
                nonce,
                email,
                consent: consent ? '1' : '0'
            }
        ));
    }

    function schedule() {
        clearTimeout(pending);
        pending = setTimeout(flush, SETTLE_MS);
    }

    function flush() {
        if (pending === null) return;
        clearTimeout(pending);
        pending = null;
        send();
    }

    document.addEventListener('change', (event) => {
        if (event.target instanceof Element && event.target.matches(`${EMAIL}, ${CONSENT}`)) {
            schedule();
        }
    });

    document.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest(PLACE_ORDER)) {
            flush();
        }
    }, true);

    window.addEventListener('pagehide', flush);
})();