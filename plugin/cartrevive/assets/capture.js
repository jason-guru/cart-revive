(() => {
    const { endpoint, nonce } = window.cartreviveCapture;
    const EMAIL = '#billing_email, .wc-block-checkout #email';
    const CONSENT = 'input[type="checkbox"][id*="cartrevive"]';
    let lastSent = '';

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

    document.addEventListener('change', (event) => {
        console.log('changed')
        if (event.target instanceof Element && event.target.matches(`${EMAIL}, ${CONSENT}`)) {
            send();
        }
    });
})();