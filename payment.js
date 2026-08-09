/*!
 * payment.js — Birmingham Jame Masjid donation system (page controller)
 * Talks only to window.PaymentService — never touches provider details
 * directly, so switching providers never requires changing this file.
 */
(function () {
  'use strict';

  const STEPS = ['cause', 'amount', 'giftaid', 'details', 'checkout'];

  const state = {
    causeId: null,
    amountPence: null,
    frequency: null,
    giftAid: null, // null = not yet chosen
    donor: {}
  };

  const stepsNav = document.getElementById('payStepsNav');
  const stepEls = Array.from(document.querySelectorAll('.pay-step'));

  function currentStepIndex() {
    return STEPS.indexOf(document.querySelector('.pay-step:not([hidden])').dataset.step);
  }

  function goToStep(name) {
    stepEls.forEach(el => { el.hidden = el.dataset.step !== name; });
    Array.from(stepsNav.children).forEach(li => {
      const idx = STEPS.indexOf(li.dataset.step);
      const targetIdx = STEPS.indexOf(name);
      li.classList.toggle('active', li.dataset.step === name);
      li.classList.toggle('done', idx < targetIdx);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function nextStepFrom(name) {
    if (name === 'amount') {
      return PaymentService.isGiftAidEligible(state.causeId) ? 'giftaid' : 'details';
    }
    const idx = STEPS.indexOf(name);
    return STEPS[idx + 1];
  }
  function prevStepFrom(name) {
    if (name === 'details' && !PaymentService.isGiftAidEligible(state.causeId)) return 'amount';
    const idx = STEPS.indexOf(name);
    return STEPS[Math.max(0, idx - 1)];
  }

  document.querySelectorAll('[data-back]').forEach(btn => {
    btn.addEventListener('click', () => {
      const current = btn.closest('.pay-step').dataset.step;
      goToStep(prevStepFrom(current));
    });
  });

  /* ============ STEP 1: CAUSE ============ */
  function renderCauses() {
    const grid = document.getElementById('causeGrid');
    grid.innerHTML = PaymentService.getCauses().map(c => `
      <button type="button" class="cause-card" data-cause="${c.id}">
        ${c.image ? `<div class="cc-img"><img src="${c.image}" alt="" loading="lazy" decoding="async"></div>` : ''}
        <div class="cc-body">
          <h3>${c.title}</h3>
          <p>${c.subtitle || c.description}</p>
          <span class="cc-cta">Select this cause →</span>
        </div>
      </button>
    `).join('');

    grid.querySelectorAll('.cause-card').forEach(card => {
      card.addEventListener('click', () => {
        state.causeId = card.dataset.cause;
        renderAmountStep();
        goToStep('amount');
      });
    });
  }

  /* ============ STEP 2: AMOUNT & FREQUENCY ============ */
  function renderAmountStep() {
    const cause = PaymentService.getCause(state.causeId);
    document.getElementById('amountCauseTitle').textContent = 'Donate to: ' + cause.title;
    document.getElementById('amountCauseDesc').textContent = cause.description;

    const amounts = PaymentService.amountsForCause(state.causeId);
    const freqs = PaymentService.frequenciesForCause(state.causeId);

    state.amountPence = amounts[Math.floor(amounts.length / 2)];
    state.frequency = freqs[0];

    const amtGrid = document.getElementById('amtGrid');
    amtGrid.innerHTML = amounts.map(a => `<button type="button" class="amt-tile" data-amt="${a}">${PaymentService.formatAmount(a)}</button>`).join('');

    const freqWrap = document.getElementById('freqToggle');
    const freqLabel = document.getElementById('freqLabel');
    if (freqs.length > 1) {
      freqLabel.hidden = false;
      freqWrap.hidden = false;
      freqWrap.innerHTML = freqs.map(f => `<button type="button" class="freq-btn" data-freq="${f}">${PaymentService.frequencyLabel(f)}</button>`).join('');
    } else {
      freqLabel.hidden = true;
      freqWrap.hidden = true;
      freqWrap.innerHTML = '';
    }

    const customInput = document.getElementById('customAmount');
    customInput.value = '';

    function refresh() {
      amtGrid.querySelectorAll('.amt-tile').forEach(t => t.classList.toggle('active', Number(t.dataset.amt) === state.amountPence));
      freqWrap.querySelectorAll('.freq-btn').forEach(b => b.classList.toggle('active', b.dataset.freq === state.frequency));
      document.getElementById('amountNextBtn').textContent = PaymentService.donateButtonText(state.amountPence, state.frequency);
    }

    amtGrid.querySelectorAll('.amt-tile').forEach(t => {
      t.addEventListener('click', () => {
        state.amountPence = Number(t.dataset.amt);
        customInput.value = '';
        refresh();
      });
    });
    customInput.addEventListener('input', () => {
      const v = parseFloat(customInput.value);
      if (v > 0) { state.amountPence = Math.round(v * 100); refresh(); }
    });
    freqWrap.querySelectorAll('.freq-btn').forEach(b => {
      b.addEventListener('click', () => { state.frequency = b.dataset.freq; refresh(); });
    });

    refresh();
  }

  document.getElementById('amountNextBtn').addEventListener('click', () => {
    const next = nextStepFrom('amount');
    if (next === 'giftaid') renderGiftAidStep();
    else renderDetailsStep();
    goToStep(next);
  });

  /* ============ STEP 3: GIFT AID ============ */
  function renderGiftAidStep() {
    const yesBtn = document.getElementById('gaYes');
    const noBtn = document.getElementById('gaNo');
    const decl = document.getElementById('gaDeclaration');
    const nextBtn = document.getElementById('giftaidNextBtn');
    yesBtn.classList.remove('selected'); noBtn.classList.remove('selected');
    decl.hidden = true;
    nextBtn.disabled = true;
    state.giftAid = null;

    yesBtn.onclick = () => {
      state.giftAid = true;
      yesBtn.classList.add('selected'); noBtn.classList.remove('selected');
      decl.hidden = false;
      nextBtn.disabled = false;
    };
    noBtn.onclick = () => {
      state.giftAid = false;
      noBtn.classList.add('selected'); yesBtn.classList.remove('selected');
      decl.hidden = true;
      nextBtn.disabled = false;
    };
  }

  document.getElementById('giftaidNextBtn').addEventListener('click', () => {
    renderDetailsStep();
    goToStep('details');
  });

  /* ============ STEP 4: DONOR DETAILS ============ */
  function renderDetailsStep() {
    const isGA = state.giftAid === true;
    document.querySelectorAll('.ga-only').forEach(el => { el.hidden = !isGA; });
    document.getElementById('detailsTitle').textContent = isGA ? 'Your details for Gift Aid' : 'Your details';
    document.getElementById('detailsSub').textContent = isGA
      ? "UK law requires your name and home address to claim Gift Aid on your donation."
      : 'Just enough to send you a receipt.';

    ['dPhone', 'dAddress', 'dHouseNo', 'dPostcode'].forEach(id => {
      document.getElementById(id).required = isGA;
    });
  }

  document.getElementById('detailsNextBtn').addEventListener('click', () => {
    const form = document.getElementById('donorForm');
    if (!form.reportValidity()) return;
    state.donor = {
      title: document.getElementById('dTitle').value,
      firstName: document.getElementById('dFirst').value.trim(),
      lastName: document.getElementById('dLast').value.trim(),
      email: document.getElementById('dEmail').value.trim(),
      phone: document.getElementById('dPhone').value.trim(),
      address: document.getElementById('dAddress').value.trim(),
      houseNumber: document.getElementById('dHouseNo').value.trim(),
      postcode: document.getElementById('dPostcode').value.trim()
    };
    renderCheckoutStep();
    goToStep('checkout');
  });

  /* ============ STEP 5: CHECKOUT ============ */
  function renderCheckoutStep() {
    const cause = PaymentService.getCause(state.causeId);
    const rows = [
      ['Cause', cause.title],
      ['Frequency', PaymentService.frequencyLabel(state.frequency)],
      ['Gift Aid', state.giftAid ? 'Yes (+25p per £1)' : 'No'],
      ['Donor', [state.donor.firstName, state.donor.lastName].filter(Boolean).join(' ') || '—'],
      ['Email', state.donor.email || '—']
    ];
    document.getElementById('checkoutSummary').innerHTML =
      rows.map(([k, v]) => `<div class="cs-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('') +
      `<div class="cs-total"><span>Total</span><span class="amt">${PaymentService.formatAmount(state.amountPence)}</span></div>`;

    document.getElementById('providerNameNote').textContent = PaymentService.activeProviderLabel();
    document.getElementById('checkoutFallback').hidden = true;
    document.getElementById('checkoutFallback').innerHTML = '';
  }

  document.getElementById('checkoutSubmitBtn').addEventListener('click', async (e) => {
    const btn = e.currentTarget;
    btn.disabled = true;
    const originalText = btn.textContent;
    btn.textContent = 'Redirecting…';

    const result = await PaymentService.submitDonation({
      causeId: state.causeId,
      amountPence: state.amountPence,
      frequency: state.frequency,
      giftAid: state.giftAid,
      donor: state.donor
    });

    if (result.type === 'redirect') {
      window.location.href = result.url;
      return;
    }

    btn.disabled = false;
    btn.textContent = originalText;
    const fallback = document.getElementById('checkoutFallback');
    fallback.hidden = false;
    fallback.innerHTML = `Online payment for this option is still being set up. In the meantime please call
      <a href="tel:01215549157">0121 554 9157</a> or email
      <a href="mailto:enquiry@birminghamjamemasjid.org.uk">enquiry@birminghamjamemasjid.org.uk</a>
      and we'll take your ${PaymentService.formatAmount(state.amountPence)} donation
      ${state.giftAid ? '(with Gift Aid) ' : ''}directly.`;
  });

  /* ============ INIT ============ */
  function init() {
    renderCauses();
    const params = new URLSearchParams(window.location.search);
    const preselect = params.get('cause');
    if (preselect && PaymentService.getCause(preselect)) {
      state.causeId = preselect;
      renderAmountStep();
      goToStep('amount');
    }
  }
  init();
})();
