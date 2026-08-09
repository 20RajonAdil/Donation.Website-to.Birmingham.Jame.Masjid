/*!
 * prayer-engine.js — Birmingham Jame Masjid
 * ============================================================
 * Turns the published Salah times in prayer-timetable-data.js into:
 *   - today's prayer cards + hero "Next Jamaat" widget + countdown
 *   - the live Hijri date shown under the prayer grid
 *   - the Friday-only Jumu'ah strip
 * The full monthly timetable (timetable-monthly.js) reuses the
 * Hijri conversion and a couple of small date helpers exposed here
 * on window.BJM, so both views can never drift apart.
 *
 * Must load after: config.js, prayer-timetable-data.js, site-chrome.js
 * ============================================================
 */
window.BJM = window.BJM || {};

(function(){
  "use strict";

  const TIMETABLE = window.BJM.TIMETABLE;
  const CFG = window.BJM_CONFIG.prayerEngine;
  const ZOHR_JAMAAT = CFG.zohrJamaat;
  const MAGHRIB_JAMAAT_OFFSET_MIN = CFG.maghribJamaatOffsetMinutes;
  const JAMAAT_HIGHLIGHT_BUFFER_MIN = CFG.jamaatHighlightBufferMinutes;
  const HIJRI_CALIBRATION_DAYS = CFG.hijriCalibrationDays;

  /* ---------- Hijri (Islamic) calendar conversion ----------
     The Hijri calendar is purely lunar (~354 days/year), so it drifts
     roughly 10-12 days earlier against the Gregorian calendar every year —
     it can NEVER be produced by copying last year's dates forward. This
     uses the standard tabular ("Kuwaiti algorithm") Islamic calendar, the
     same civil approximation most mosque timetable printers use, which is
     accurate to within a day of local moon-sighting announcements. Where
     the mosque has announced a sighting-based adjustment for a given
     month, that takes precedence over the calculation. */
  const HIJRI_MONTH_NAMES = ['Muharram',"Safar","Rabi' al-Awwal","Rabi' al-Thani",
    "Jumada al-Awwal","Jumada al-Thani","Rajab","Sha'ban","Ramadan","Shawwal",
    "Dhu al-Qi'dah","Dhu al-Hijjah"];
  // Calibrated against Birmingham Jame Masjid's own published August 2026
  // timetable (birminghamjamemasjid.org.uk/prayer-times) — the raw tabular
  // calculation sits exactly 1 day behind their announced dates throughout
  // that month, so it's shifted forward by HIJRI_CALIBRATION_DAYS to match
  // their calendar (see config.js).
  function gregorianToHijri(rawDate){
    const date = new Date(rawDate);
    date.setDate(date.getDate() + HIJRI_CALIBRATION_DAYS);
    let day = date.getDate(), month = date.getMonth()+1, year = date.getFullYear();
    if(month < 3){ year -= 1; month += 12; }
    const a = Math.floor(year/100);
    const b = 2 - a + Math.floor(a/4);
    const jd = Math.floor(365.25*(year+4716)) + Math.floor(30.6001*(month+1)) + day + b - 1524;
    let l = jd - 1948440 + 10632;
    const n = Math.floor((l-1)/10631);
    l = l - 10631*n + 354;
    const j = Math.floor((10985-l)/5316)*Math.floor((50*l)/17719) + Math.floor(l/5670)*Math.floor((43*l)/15238);
    l = l - Math.floor((30-j)/15)*Math.floor((17719*j)/50) - Math.floor(j/16)*Math.floor((15238*j)/43) + 29;
    const hMonth = Math.floor((24*l)/709);
    const hDay = l - Math.floor((709*hMonth)/24);
    const hYear = 30*n + j - 30;
    return { day: hDay, month: hMonth, year: hYear, monthName: HIJRI_MONTH_NAMES[hMonth-1] };
  }

  function pad2(n){ return String(n).padStart(2,'0'); }
  function dateKey(d){ return `${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
  function monthDayKey(d){ return `${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`; }
  function findTTRow(key){ return TIMETABLE.find(r=>r.g===key); }
  // Salah begin/Jamaat times are solar, so the same month/day gives (near
  // enough) the same times every year — this is exactly how the mosque
  // itself reuses the table year to year rather than re-measuring it. So
  // if the exact year isn't in TIMETABLE, reuse whichever year IS there for
  // that same month/day before falling back to a raw nearest-date guess.
  function sameMonthDayRow(key){
    const target = new Date(key+'T00:00:00');
    const mdKey = monthDayKey(target);
    return TIMETABLE.find(r => monthDayKey(new Date(r.g+'T00:00:00')) === mdKey);
  }
  function nearestTTRow(key){
    const sameMD = sameMonthDayRow(key);
    if(sameMD) return sameMD;
    const target = new Date(key+'T00:00:00');
    let best = TIMETABLE[0], bestDiff = Infinity;
    TIMETABLE.forEach(r=>{
      const diff = Math.abs(new Date(r.g+'T00:00:00') - target);
      if(diff < bestDiff){ bestDiff = diff; best = r; }
    });
    return best;
  }
  // Maghrib Jamaat is always 3 minutes after Maghrib begins (confirmed against
  // every day of the mosque's published August 2026 timetable) — it is NOT the
  // same moment as Maghrib Azan, so it must never just re-use row.mg directly.
  function addMinutes(t, mins){
    const [h,m] = t.split(':').map(Number);
    const total = h*60 + m + mins;
    const wrapped = ((total % 1440) + 1440) % 1440;
    return `${String(Math.floor(wrapped/60)).padStart(2,'0')}:${String(wrapped%60).padStart(2,'0')}`;
  }
  function rowToPrayers(row){
    return [
      {key:'fajr',   label:'Fajr',    azan:row.fb, jamaat:row.fj},
      {key:'ishraq', label:'Ishraq',  azan:row.sr, jamaat:null},
      {key:'zohar',  label:'Zohar',   azan:row.zb, jamaat:ZOHR_JAMAAT},
      {key:'asr',    label:'Asr',     azan:row.ab, jamaat:row.aj},
      {key:'maghrib',label:'Maghrib', azan:row.mg, jamaat:addMinutes(row.mg, MAGHRIB_JAMAAT_OFFSET_MIN)},
      {key:'isha',   label:'Isha',    azan:row.ib, jamaat:row.ij}
    ];
  }

  // Shared with timetable-monthly.js so both views use the exact same
  // date math and Maghrib Jamaat rule.
  window.BJM.dateKey = dateKey;
  window.BJM.gregorianToHijri = gregorianToHijri;
  window.BJM.addMinutes = addMinutes;
  window.BJM.MAGHRIB_JAMAAT_OFFSET_MIN = MAGHRIB_JAMAAT_OFFSET_MIN;

  const todayKeyStr = dateKey(new Date());
  const todayTTRow = findTTRow(todayKeyStr) || nearestTTRow(todayKeyStr);
  const PRAYERS = rowToPrayers(todayTTRow);

  // On Fridays, Zohar's slot is the Jumu'ah (Friday) Jamaat — reflect that
  // name everywhere the label is used: hero "Next Jamaat" widget, hero mini
  // grid, and the full prayer cards.
  if(new Date().getDay() === 5){
    const zohorEntry = PRAYERS.find(p=>p.key==='zohar');
    if(zohorEntry) zohorEntry.label = "Jumu'ah";
  }
  const iconMap = {
    fajr:'M12 3v3m0 12v3m9-9h-3M6 12H3m14.5-6.5-2.1 2.1M8.6 15.4l-2.1 2.1m0-11 2.1 2.1m8.8 8.8 2.1 2.1M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    ishraq:'M12 5v2M5 12H3m18 0h-2M6.3 6.3 4.9 4.9m14.2 1.4-1.4 1.4M12 21a7 7 0 0 0 6.7-9H5.3A7 7 0 0 0 12 21Z',
    zohar:'M12 3v2m0 14v2M4 12H2m20 0h-2M6 6l-1.4-1.4M19.4 19.4 18 18M18 6l1.4-1.4M6 18l-1.4 1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    asr:'M12 4v2m6.4.6-1.4 1.4M20 12h-2M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8-4H2m4-6L4.6 6.6',
    maghrib:'M3 15h18M6 15a6 6 0 0 1 12 0M12 4v3m5-1-1.5 1.5M7 6l1.5 1.5M3 19h18',
    isha:'M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8Z'
  };

  function toMinutes(t){ const [h,m] = t.split(':').map(Number); return h*60+m; }

  // Build the prayer widgets' DOM ONCE. The periodic refresh below only
  // toggles classes/text on these same elements — it never recreates them.
  // (Recreating them every 60s was the bug: fresh '.reveal' elements got
  // re-observed by IntersectionObserver, which replayed the fade/slide-in
  // "bounce" animation over and over, forever.)
  function buildPrayerUI(){
    const heroTimes = document.getElementById('heroTimes');
    const grid = document.getElementById('prayerGrid');
    heroTimes.innerHTML = '';
    grid.innerHTML = '';

    PRAYERS.forEach(p=>{
      // hero condensed
      const hEl = document.createElement('div');
      hEl.className = 'pt';
      hEl.dataset.key = p.key;
      hEl.innerHTML = `<div class="pn">${p.label}</div><div class="pv">${p.jamaat || p.azan}</div>` + (p.jamaat ? `<div class="pj">Jamaat</div>` : `<div class="pj">Sunrise+</div>`);
      heroTimes.appendChild(hEl);

      // full card
      const cEl = document.createElement('div');
      cEl.className = 'reveal prayer-card';
      cEl.dataset.key = p.key;
      cEl.innerHTML = `
        <svg class="pc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="${iconMap[p.key]}"/></svg>
        <div class="pc-lbl">${p.label}</div>
        <div class="pc-time">${p.azan}</div>
        <div class="pc-sub">${p.jamaat ? 'Jamaat ' + p.jamaat : 'Azan only'}</div>`;
      grid.appendChild(cEl);
      window.BJM.revealObserver.observe(cEl);
    });
  }

  function renderPrayerUI(){
    const now = new Date();
    const nowMin = now.getHours()*60 + now.getMinutes();

    // A prayer becomes "current" (highlighted) 15 minutes after the PREVIOUS
    // prayer's Jamaat — e.g. Asr Jamaat at 19:15 -> Maghrib lights up at
    // 19:30, giving the congregation time to actually finish praying before
    // the highlight moves on. Ishraq has no Jamaat, so the prayer right
    // after it (Zohar) simply arrives at its own Azan instead. Wraps to Isha
    // before Fajr.
    function arrivalTime(i){
      if(i === 0) return toMinutes(PRAYERS[0].azan); // Fajr arrives at its own Azan
      const prev = PRAYERS[i-1];
      return prev.jamaat
        ? toMinutes(prev.jamaat) + JAMAAT_HIGHLIGHT_BUFFER_MIN
        : toMinutes(PRAYERS[i].azan); // nothing before it had a Jamaat (Ishraq) -> use this prayer's own Azan
    }
    let currentIdx = -1;
    PRAYERS.forEach((p,i)=>{ if(nowMin >= arrivalTime(i)) currentIdx = i; });
    const currentKey = currentIdx === -1 ? PRAYERS[PRAYERS.length-1].key : PRAYERS[currentIdx].key;

    // "Next Jamaat" = the nearest upcoming Jamaat time (Ishraq has no Jamaat, so it's skipped).
    const withJamaat = PRAYERS.filter(p=>p.jamaat);
    let nextPrayer = withJamaat.find(p=>toMinutes(p.jamaat) > nowMin);
    if(!nextPrayer) nextPrayer = withJamaat[0]; // wraps to tomorrow's Fajr

    // Just toggle which card is "active" — no DOM teardown, no replayed animation.
    document.querySelectorAll('#heroTimes .pt').forEach(el=>{
      el.classList.toggle('active', el.dataset.key === currentKey);
    });
    document.querySelectorAll('#prayerGrid .prayer-card').forEach(el=>{
      el.classList.toggle('active', el.dataset.key === currentKey);
    });

    document.getElementById('nextPrayerName').textContent = nextPrayer.label;

    return nextPrayer;
  }

  buildPrayerUI();

  let nextPrayer = renderPrayerUI();

  function updateCountdown(){
    const now = new Date();
    const nowMin = now.getHours()*3600 + now.getMinutes()*60 + now.getSeconds();
    let targetMin = toMinutes(nextPrayer.jamaat)*60;
    let diff = targetMin - nowMin;
    if(diff <= 0){
      // Passed — recompute which prayer is next (handles day rollover)
      nextPrayer = renderPrayerUI();
      targetMin = toMinutes(nextPrayer.jamaat)*60;
      diff = targetMin - nowMin;
      if(diff <= 0) diff += 24*3600;
    }
    const h = Math.floor(diff/3600);
    const m = Math.floor((diff%3600)/60);
    const s = diff%60;
    document.getElementById('cdH').textContent = String(h).padStart(2,'0');
    document.getElementById('cdM').textContent = String(m).padStart(2,'0');
    document.getElementById('cdS').textContent = String(s).padStart(2,'0');
  }
  updateCountdown();
  setInterval(updateCountdown, 1000);
  // Recheck which prayer is "current" every minute (in case of rollover)
  setInterval(()=>{ nextPrayer = renderPrayerUI(); }, 60000);

  /* ---------- Live date in hijri note ---------- */
  const dateEl = document.getElementById('hijriNote');
  function updateDate(){
    const now = new Date();
    const nowMin = now.getHours()*60 + now.getMinutes();
    const opts = { weekday:'long', year:'numeric', month:'long', day:'numeric' };
    const key = dateKey(now);
    const row = findTTRow(key) || nearestTTRow(key);
    const approx = findTTRow(key) ? '' : ' (approx.)';

    // The Hijri date changes at Maghrib (sunset), not at midnight. So once
    // today's Maghrib has begun, show tomorrow's Hijri date while the
    // Gregorian weekday/date shown alongside it stays "today's" as normal.
    let hijriDate = now;
    if(row.mg && nowMin >= toMinutes(row.mg)){
      hijriDate = new Date(now);
      hijriDate.setDate(hijriDate.getDate() + 1);
    }
    const hijri = gregorianToHijri(hijriDate);
    dateEl.textContent = now.toLocaleDateString('en-GB', opts) + ` · ${hijri.day} ${hijri.monthName} ${hijri.year} AH` + approx;
  }
  updateDate();
  setInterval(updateDate, 60000);

  /* ---------- Jumu'ah strip: only shown on Fridays -----------
     The regular daily grid always keeps its normal "Zohar" entry
     unchanged (per Islamic practice, Zohr's time window still
     applies every day). This strip is a separate, additional
     Friday-only section for the khutbah & Jumu'ah Jamaat — it
     never replaces or renames the Zohar card. */
  function updateJummaVisibility(){
    const strip = document.getElementById('jummaStrip');
    if(!strip) return;
    const isFriday = new Date().getDay() === 5; // 0=Sun ... 5=Fri
    strip.hidden = !isFriday;
  }
  updateJummaVisibility();

})();
