/*!
 * payment-config.js — Birmingham Jame Masjid donation system
 * ============================================================
 * ADMINISTRATOR: this is the ONLY file you should need to edit
 * to turn donations on, switch providers, or update causes.
 *
 * ⚠️  SECURITY — READ THIS FIRST
 * ------------------------------------------------------------
 * Anything in this file is downloaded by every visitor's browser
 * and is fully visible to anyone who views the page source. That
 * makes it the right place for PUBLIC identifiers (the ones each
 * provider explicitly designs to be embedded in a website) — and
 * the WRONG place for anything secret.
 *
 *   ✅ Safe to put here:  Stripe publishable key, PayPal Client ID,
 *      a Donorbox/Enthuse/CAF Donate campaign URL, a GoCardless
 *      "Billing Request Flow" public link, a Square "Payment Link".
 *
 *   ❌ NEVER put here: any Secret Key, Access Token, Client Secret,
 *      Webhook Signing Secret, or API password. If a provider's
 *      dashboard calls something a "secret", "private", or "server"
 *      key, it belongs on a SERVER (a backend endpoint or the
 *      provider's own hosted checkout/dashboard settings) — never
 *      inside a .js file that ships to the browser. Pasting a
 *      secret key here would let anyone reading the page source
 *      take money from your account. This file will not stop you
 *      from doing it, so please don't.
 *
 * Most UK charities avoid needing a backend at all by using each
 * provider's own HOSTED checkout / payment link / donate button —
 * that's what every provider marked "mode: 'hosted'" below uses.
 * Providers marked "mode: 'backend'" genuinely need a small server
 * (even a single serverless function) to create a charge securely;
 * until PAYMENT_BACKEND_URL is set for them, the donation form will
 * show a friendly "please contact the office" message instead of a
 * dead or broken button — it will never pretend a payment worked.
 * ============================================================
 */

window.MASJID_PAYMENT_CONFIG = {

  /* -----------------------------------------------------------
     1. WHICH PROVIDER IS LIVE
     Set this to the key of whichever provider block below you've
     filled in. Only one provider needs to be active at a time —
     the architecture supports switching or adding more later
     without touching any other file.
     ----------------------------------------------------------- */
  activeProvider: 'stripe', // e.g. 'stripe' | 'paypal' | 'gocardless' | 'donorbox' | 'enthuse' | 'cafdonate' | 'squarePaymentLink' | 'sumup' | 'worldpay'

  /* Optional: your own backend, only needed by providers whose
     adapter is marked mode:'backend' below (e.g. a fully embedded
     Stripe/Worldpay/Square card form instead of their hosted page,
     or to record Gift Aid declarations in your own database). Leave
     blank if you're only using hosted checkout / payment links. */
  PAYMENT_BACKEND_URL: '', // e.g. 'https://your-backend.example.org/api'

  /* -----------------------------------------------------------
     2. DONATION CAUSES
     Add, remove, or edit causes freely — the amounts are in
     PENCE (300 = £3.00). "frequencies" controls which buttons
     the donor sees: 'once' | 'week' | 'month'.
     ----------------------------------------------------------- */
  causes: [
    {
      id: 'guardians',
      title: 'The Masjid Guardians',
      subtitle: 'A small weekly sadaqah. A lasting reward.',
      description: "Help keep your Masjid open, welcoming, and serving the community every day — daily prayers & facilities, staff & running costs, Qur'an classes & youth programmes, community events & education.",
      image: 'https://cdn.masjidbox.com/content/pictures/r5q_txsbakva_391_a0hj_7e.webp',
      amounts: [300, 500, 1000, 2000, 5000],
      frequencies: ['week'],
      giftAidEligible: true
    },
    {
      id: 'building',
      title: 'Expansion Appeal — Building Works',
      subtitle: '£55,000 remains to complete Phase 1.',
      description: "Alhamdulillah, Birmingham Jame Masjid purchased the building next door. This project will establish a Maktab for our children, a future women's area, and rental income for the Masjid.",
      image: 'https://cdn.masjidbox.com/content/pictures/eg4mnayw9adf6bv_oaf8v76g.webp',
      amounts: [1000, 2000, 5000, 10000, 50000],
      frequencies: ['once', 'week'],
      giftAidEligible: true
    },
    {
      id: 'general',
      title: 'General Donations — Lillah',
      subtitle: '',
      description: 'Please donate your Lillah generously to help with the day-to-day running of your Masjid: utilities, staff, maintenance and community programmes.',
      image: '',
      amounts: [100, 500, 1000, 1500, 2000],
      frequencies: ['once', 'month'],
      giftAidEligible: true
    }
  ],

  /* Amounts (pence) offered whenever a cause doesn't set its own */
  defaultAmounts: [500, 1000, 2000, 5000, 10000],

  /* -----------------------------------------------------------
     3. PROVIDERS
     Fill in ONE (or more) of these blocks, then set
     activeProvider above to match. Every field here is a public
     identifier or a hosted-page URL — see the security note at
     the top of this file for what does / doesn't belong here.
     ----------------------------------------------------------- */
  providers: {

    stripe: {
      label: 'Stripe',
      mode: 'hosted', // uses Stripe Payment Links (no backend needed)
      // Publishable key — safe to expose. Find it in Stripe Dashboard → Developers → API keys.
      publishableKey: 'pk_test_REPLACE_WITH_YOUR_STRIPE_PUBLISHABLE_KEY',
      // Create a Payment Link per cause+frequency in Stripe Dashboard → Payment Links
      // (tick "let customers adjust the amount" so one link covers every preset).
      // The Secret Key and Webhook Signing Secret are used ONLY on Stripe's own
      // dashboard / your backend — they must never appear in this file.
      paymentLinks: {
        guardians: { week: '' },
        building:  { once: '', week: '' },
        general:   { once: '', month: '' }
      }
    },

    paypal: {
      label: 'PayPal',
      mode: 'hosted', // PayPal Donate / Smart Buttons via their public Client ID
      // Client ID — safe to expose. Find it in the PayPal Developer Dashboard.
      // The Client SECRET is used only on a backend and must never appear here.
      clientId: 'REPLACE_WITH_YOUR_PAYPAL_CLIENT_ID',
      // Optional: a PayPal.me / hosted donate link as a no-JS-SDK fallback
      hostedLink: '' // e.g. 'https://www.paypal.com/donate/?hosted_button_id=XXXXXXXX'
    },

    gocardless: {
      label: 'GoCardless (Direct Debit)',
      mode: 'hosted',
      // Public "Billing Request Flow" link created in the GoCardless dashboard.
      // The Access Token is a SECRET used only on a backend — never put it here.
      environment: 'sandbox', // 'sandbox' | 'live' — cosmetic label only, does not hold a secret
      hostedLink: ''
    },

    donorbox: {
      label: 'Donorbox',
      mode: 'hosted',
      // Your Donorbox campaign URL (Donorbox itself is the hosted checkout).
      campaignLinks: { guardians: '', building: '', general: '' }
    },

    enthuse: {
      label: 'Enthuse (formerly JustGiving-powered CAF donation pages)',
      mode: 'hosted',
      campaignLinks: { guardians: '', building: '', general: '' }
    },

    cafdonate: {
      label: 'CAF Donate',
      mode: 'hosted',
      campaignLinks: { guardians: '', building: '', general: '' }
    },

    squarePaymentLink: {
      label: 'Square (Payment Links)',
      mode: 'hosted',
      paymentLinks: { guardians: '', building: '', general: '' }
    },

    sumup: {
      label: 'SumUp (Pay Links)',
      mode: 'hosted',
      payLinks: { guardians: '', building: '', general: '' }
    },

    /* -------- Providers below normally require a small backend -------- */

    googlePay: {
      label: 'Google Pay',
      mode: 'stripe-embedded', // enabled automatically inside Stripe Payment Links / Checkout —
      note: 'No separate setup needed: turn this on from inside your Stripe Payment Link settings.'
    },

    applePay: {
      label: 'Apple Pay',
      mode: 'stripe-embedded',
      note: 'No separate setup needed: turn this on from inside your Stripe Payment Link settings (requires domain verification in Stripe, done from the Stripe Dashboard).'
    },

    worldpay: {
      label: 'Worldpay',
      mode: 'backend', // Worldpay does not offer a no-code hosted link; a backend is required
      merchantId: 'REPLACE_WITH_YOUR_WORLDPAY_MERCHANT_ID', // public identifier
      // API credentials are SECRET and belong on your backend only.
      note: 'Requires PAYMENT_BACKEND_URL above to be set to an endpoint that creates the Worldpay order server-side.'
    }
  }
};
