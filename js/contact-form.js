/*!
 * contact-form.js — Birmingham Jame Masjid contact form
 * ============================================================
 * Destination is UNCHANGED from the original site: this still
 * POSTs to FormSubmit's AJAX endpoint (https://formsubmit.co/ajax/<email>)
 * — the same address the <form action> already used — and falls
 * back to opening a mailto: draft to the same masjid inbox if
 * that request fails. Only the validation, spam protection and
 * error messaging around that submission are new.
 *
 * Must load after: config.js
 * ============================================================
 */
(function(){
  "use strict";

  const form = document.getElementById('contactForm');
  if(!form) return;

  const CONTACT_EMAIL = window.BJM_CONFIG.contact.email;

  // Loaded-at timestamp for a simple spam heuristic: a genuine visitor
  // needs at least a couple of seconds to read the form and type a
  // message; a script that fills and submits the form instantly does not.
  const formLoadedAt = Date.now();
  const MIN_FILL_TIME_MS = 2500;

  const fields = {
    name:  { input: document.getElementById('cname'),  error: document.getElementById('cname-error') },
    email: { input: document.getElementById('cemail'), error: document.getElementById('cemail-error') },
    phone: { input: document.getElementById('cphone'), error: document.getElementById('cphone-error') },
    message: { input: document.getElementById('cmsg'), error: document.getElementById('cmsg-error') }
  };
  const honeypot = document.getElementById('cwebsite');
  const submitBtn = form.querySelector('button[type="submit"]');
  const successEl = document.getElementById('formSuccess');
  const noticeEl = document.getElementById('formNotice');
  const errorSummary = document.getElementById('formErrorSummary');

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  // Loose UK-friendly phone check: digits, spaces, +, -, () — only
  // applied when the (optional) phone field has been filled in.
  const PHONE_PATTERN = /^[0-9+()\-\s]{7,20}$/;

  function setFieldError(key, message){
    const f = fields[key];
    if(!f || !f.input) return;
    const wrapper = f.input.closest('.form-field');
    if(message){
      if(wrapper) wrapper.classList.add('has-error');
      f.input.setAttribute('aria-invalid', 'true');
      if(f.error) f.error.textContent = message;
    } else {
      if(wrapper) wrapper.classList.remove('has-error');
      f.input.removeAttribute('aria-invalid');
      if(f.error) f.error.textContent = '';
    }
  }

  function clearAllErrors(){
    Object.keys(fields).forEach(key => setFieldError(key, ''));
    if(errorSummary){ errorSummary.classList.remove('show'); errorSummary.textContent = ''; }
  }

  // Validate on blur too, so a mistake is flagged before the visitor
  // even reaches the submit button — not just after a failed submit.
  Object.entries(fields).forEach(([key, f]) => {
    if(!f.input) return;
    f.input.addEventListener('blur', () => validateField(key));
    f.input.addEventListener('input', () => {
      if(f.input.closest('.form-field').classList.contains('has-error')) validateField(key);
    });
  });

  function validateField(key){
    const value = fields[key].input.value.trim();
    switch(key){
      case 'name':
        if(!value){ setFieldError('name', 'Please enter your name.'); return false; }
        break;
      case 'email':
        if(!value){ setFieldError('email', 'Please enter your email address.'); return false; }
        if(!EMAIL_PATTERN.test(value)){ setFieldError('email', 'Please enter a valid email address.'); return false; }
        break;
      case 'phone':
        if(value && !PHONE_PATTERN.test(value)){ setFieldError('phone', 'Please enter a valid phone number, or leave this blank.'); return false; }
        break;
      case 'message':
        if(!value){ setFieldError('message', 'Please enter a message.'); return false; }
        break;
    }
    setFieldError(key, '');
    return true;
  }

  function validateAll(){
    const results = Object.keys(fields).map(validateField);
    return results.every(Boolean);
  }

  form.addEventListener('submit', function(e){
    e.preventDefault();

    if(successEl) successEl.classList.remove('show');
    if(noticeEl){ noticeEl.classList.remove('show'); noticeEl.textContent = ''; }

    // ---------- Spam protection ----------
    // 1) Honeypot: a hidden field real visitors never see or fill in.
    //    Bots that auto-fill every field trip this. We quietly stop
    //    without showing an error, so we don't tip off the bot.
    if(honeypot && honeypot.value.trim() !== ''){
      form.reset();
      return;
    }
    // 2) Minimum time-on-page: instant submissions are almost always
    //    automated. Fail quietly rather than accusing a genuine visitor.
    if(Date.now() - formLoadedAt < MIN_FILL_TIME_MS){
      return;
    }

    // ---------- Validation ----------
    clearAllErrors();
    if(!validateAll()){
      if(errorSummary){
        errorSummary.textContent = 'Please check the highlighted fields below and try again.';
        errorSummary.classList.add('show');
      }
      const firstInvalid = form.querySelector('.form-field.has-error input, .form-field.has-error textarea');
      if(firstInvalid) firstInvalid.focus();
      return;
    }

    const name = fields.name.input.value.trim();
    const email = fields.email.input.value.trim();
    const phone = fields.phone.input.value.trim();
    const msg = fields.message.input.value.trim();
    const originalBtnText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    function showSuccess(){
      if(successEl) successEl.classList.add('show');
      form.reset();
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }
    function fallbackToMailto(){
      const body = `Name: ${name}%0AEmail: ${email}%0APhone: ${phone || 'N/A'}%0A%0AMessage:%0A${encodeURIComponent(msg)}`;
      const subject = encodeURIComponent('Website enquiry from ' + name);
      if(noticeEl){
        noticeEl.textContent = "We couldn't reach our server just now, so we've opened your email app instead — please hit send there to complete your message.";
        noticeEl.classList.add('show');
      }
      window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
      submitBtn.disabled = false;
      submitBtn.textContent = originalBtnText;
    }

    fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({
        name, email, phone: phone || 'N/A', message: msg,
        _subject: 'Website enquiry from ' + name
      })
    })
      .then(res => { if(!res.ok) throw new Error('FormSubmit request failed'); return res.json(); })
      .then(() => showSuccess())
      .catch(() => fallbackToMailto());
  });

})();
