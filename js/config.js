/*!
 * config.js — Birmingham Jame Masjid website
 * ============================================================
 * Small, non-secret values that staff may need to update from
 * time to time, gathered in one place. Every value here matches
 * what the site already used — nothing about how the site behaves
 * has changed, only where the number lives.
 *
 * This file must be loaded before prayer-engine.js,
 * timetable-monthly.js and donation-progress.js.
 * ============================================================
 */
window.BJM_CONFIG = {

  /* -----------------------------------------------------------
     FUNDRAISING — Expansion Appeal progress bar (Donate section)
     Update "raised" as donations come in. The progress bar and
     the "£X raised / of £Y goal" text update together from these
     two numbers, so they can never go out of sync with each other.
     ----------------------------------------------------------- */
  appeal: {
    raised: 1981, // amount raised so far, in whole pounds
    goal: 55000   // total appeal target, in whole pounds
  },

  /* -----------------------------------------------------------
     PRAYER TIME ENGINE — tuning constants
     These control how the published Salah times (in
     prayer-timetable-data.js) are turned into Jamaat times and
     into the "current prayer" highlight. Do not change these
     unless the Masjid's own published timetable rules change —
     see prayer-engine.js for the full explanation of each one.
     ----------------------------------------------------------- */
  prayerEngine: {
    // Zohr & Jumu'ah Jamaat is a fixed daily notice, not a per-day column.
    zohrJamaat: '14:00',
    // Maghrib Jamaat is always this many minutes after Maghrib begins.
    maghribJamaatOffsetMinutes: 3,
    // A prayer is highlighted as "current" this many minutes after
    // the previous prayer's Jamaat (gives the congregation time to
    // finish praying before the highlight moves on).
    jamaatHighlightBufferMinutes: 15,
    // Shifts the calculated Hijri date to match the Masjid's own
    // published calendar (see prayer-engine.js for calibration notes).
    hijriCalibrationDays: 1
  },

  /* -----------------------------------------------------------
     CONTACT — used by the contact form's mailto: fallback only.
     The form's primary destination (FormSubmit) is set on the
     <form action="..."> in index.html and is not duplicated here.
     ----------------------------------------------------------- */
  contact: {
    email: 'enquiry@birminghamjamemasjid.org.uk',
    phone: '0121 554 9157'
  }
};
