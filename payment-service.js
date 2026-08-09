/*!
 * payment-service.js — Birmingham Jame Masjid donation system
 * ============================================================
 * Provider-agnostic donation logic. payment.js (the page/UI layer)
 * only ever talks to the small API below — it never needs to know
 * which payment provider is active. To add a new provider:
 *   1. Add its config block to payment-config.js
 *   2. Add one adapter to PROVIDER_ADAPTERS below, matching the
 *      `resolve({cause, amountPence, frequency, giftAid, donor})
 *      -> { type:'redirect', url } | { type:'backend', endpoint, payload } | { type:'unavailable', reason }`
 *      shape used by the existing adapters.
 * Nothing else in the app needs to change.
 * ============================================================
 */
(function (global) {
  'use strict';

  const CONFIG = global.MASJID_PAYMENT_CONFIG;
  if (!CONFIG) {
    console.error('payment-service.js: MASJID_PAYMENT_CONFIG not found — check payment-config.js is loaded first.');
  }

  /* ---------------------------------------------------------
     Helpers
     --------------------------------------------------------- */
  function poundsFromPence(p) {
    const v = p / 100;
    return '£' + (v % 1 === 0 ? v.toFixed(0) : v.toFixed(2));
  }

  function getCause(causeId) {
    return CONFIG.causes.find(c => c.id === causeId) || null;
  }

  /* ---------------------------------------------------------
     Provider adapters
     Each adapter resolves a donation intent into ONE of:
       { type:'redirect', url }                — send the browser to a hosted checkout
       { type:'backend', endpoint, payload }    — POST to your own server (mode:'backend')
       { type:'unavailable', reason }           — nothing configured yet; UI shows a fallback
     --------------------------------------------------------- */
  const PROVIDER_ADAPTERS = {

    stripe(intent) {
      const cfg = CONFIG.providers.stripe;
      const link = (cfg.paymentLinks[intent.causeId] || {})[intent.frequency];
      if (!link) return { type: 'unavailable', reason: 'no-link' };
      const url = new URL(link);
      url.searchParams.set('prefilled_amount', String(intent.amountPence));
      if (intent.giftAid) url.searchParams.set('client_reference_id', 'giftaid');
      return { type: 'redirect', url: url.toString() };
    },

    paypal(intent) {
      const cfg = CONFIG.providers.paypal;
      if (cfg.hostedLink) {
        const url = new URL(cfg.hostedLink);
        url.searchParams.set('amount', String(intent.amountPence / 100));
        return { type: 'redirect', url: url.toString() };
      }
      return { type: 'unavailable', reason: 'no-link' };
    },

    gocardless(intent) {
      const cfg = CONFIG.providers.gocardless;
      if (!cfg.hostedLink) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url: cfg.hostedLink };
    },

    donorbox(intent) {
      const url = CONFIG.providers.donorbox.campaignLinks[intent.causeId];
      if (!url) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url };
    },

    enthuse(intent) {
      const url = CONFIG.providers.enthuse.campaignLinks[intent.causeId];
      if (!url) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url };
    },

    cafdonate(intent) {
      const url = CONFIG.providers.cafdonate.campaignLinks[intent.causeId];
      if (!url) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url };
    },

    squarePaymentLink(intent) {
      const url = CONFIG.providers.squarePaymentLink.paymentLinks[intent.causeId];
      if (!url) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url };
    },

    sumup(intent) {
      const url = CONFIG.providers.sumup.payLinks[intent.causeId];
      if (!url) return { type: 'unavailable', reason: 'no-link' };
      return { type: 'redirect', url };
    },

    worldpay(intent) {
      const cfg = CONFIG.providers.worldpay;
      if (!CONFIG.PAYMENT_BACKEND_URL) return { type: 'unavailable', reason: 'no-backend' };
      return {
        type: 'backend',
        endpoint: CONFIG.PAYMENT_BACKEND_URL.replace(/\/$/, '') + '/create-worldpay-order',
        payload: intent
      };
    }
  };

  /* ---------------------------------------------------------
     Public API
     --------------------------------------------------------- */
  const PaymentService = {

    getCauses() {
      return CONFIG.causes;
    },

    getCause,

    amountsForCause(causeId) {
      const cause = getCause(causeId);
      return (cause && cause.amounts && cause.amounts.length) ? cause.amounts : CONFIG.defaultAmounts;
    },

    frequenciesForCause(causeId) {
      const cause = getCause(causeId);
      return (cause && cause.frequencies) ? cause.frequencies : ['once'];
    },

    isGiftAidEligible(causeId) {
      const cause = getCause(causeId);
      return !!(cause && cause.giftAidEligible);
    },

    formatAmount: poundsFromPence,

    frequencyLabel(freq) {
      return { once: 'One-Time', week: 'Weekly', month: 'Monthly' }[freq] || freq;
    },

    donateButtonText(amountPence, frequency) {
      return `Donate ${poundsFromPence(amountPence)} ${PaymentService.frequencyLabel(frequency)}`;
    },

    activeProviderKey() {
      return CONFIG.activeProvider;
    },

    activeProviderLabel() {
      const p = CONFIG.providers[CONFIG.activeProvider];
      return p ? p.label : CONFIG.activeProvider;
    },

    /**
     * Resolve a donation intent through the active provider's adapter.
     * intent: { causeId, amountPence, frequency, giftAid, donor }
     * Returns a Promise resolving to the adapter's result shape.
     */
    async submitDonation(intent) {
      const providerKey = CONFIG.activeProvider;
      const adapter = PROVIDER_ADAPTERS[providerKey];
      if (!adapter) return { type: 'unavailable', reason: 'no-adapter' };

      const result = adapter(intent);

      if (result.type === 'backend') {
        try {
          const res = await fetch(result.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(result.payload)
          });
          if (!res.ok) throw new Error('Backend responded with ' + res.status);
          const data = await res.json();
          if (data && data.redirectUrl) return { type: 'redirect', url: data.redirectUrl };
          return { type: 'unavailable', reason: 'backend-error' };
        } catch (err) {
          console.error('payment-service: backend request failed', err);
          return { type: 'unavailable', reason: 'backend-error' };
        }
      }

      return result;
    }
  };

  global.PaymentService = PaymentService;
})(window);
