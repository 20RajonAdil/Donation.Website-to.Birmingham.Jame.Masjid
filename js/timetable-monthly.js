/*!
 * timetable-monthly.js — Birmingham Jame Masjid
 * Renders TIMETABLE rows for a chosen month, with prev/next
 * navigation and a "not published yet" state for months outside
 * the data in prayer-timetable-data.js. Also drives the
 * "Print Timetable" button for the official printed images.
 *
 * Must load after: prayer-timetable-data.js, prayer-engine.js
 */
(function(){
  "use strict";

  const TIMETABLE = window.BJM.TIMETABLE;
  const dateKey = window.BJM.dateKey;
  const gregorianToHijri = window.BJM.gregorianToHijri;
  const addMinutes = window.BJM.addMinutes;
  const MAGHRIB_JAMAAT_OFFSET_MIN = window.BJM.MAGHRIB_JAMAAT_OFFSET_MIN;

  /* ---------- Monthly digital timetable ---------- */
  (function(){
    const body = document.getElementById('ttBody');
    const monthLabel = document.getElementById('ttMonthLabel');
    const scrollWrap = document.getElementById('ttScroll');
    const unavailable = document.getElementById('ttUnavailable');
    const prevBtn = document.getElementById('ttPrev');
    const nextBtn = document.getElementById('ttNext');
    if(!body) return;

    const MONTH_NAMES = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    const todayNow = new Date();

    function daysInMonth(y, m){ return new Date(y, m+1, 0).getDate(); }
    // Salah times are solar, so the same calendar month/day repeats (near
    // enough) every year — exactly how the mosque republishes this same
    // table each year. So look up any year's row for a given month/day
    // rather than requiring the exact viewYear to be in the data.
    function findRowForMonthDay(month, day){
      return TIMETABLE.find(r=>{
        const d = new Date(r.g+'T00:00:00');
        return d.getMonth()+1 === month && d.getDate() === day;
      });
    }
    function monthHasCoverage(y, m){
      return findRowForMonthDay(m+1, 1) !== undefined || findRowForMonthDay(m+1, 15) !== undefined;
    }

    let viewYear = todayNow.getFullYear();
    let viewMonth = todayNow.getMonth(); // 0-indexed
    // Default to the current month if we have coverage for it (any year),
    // otherwise fall back to the last published month in the data.
    if(!monthHasCoverage(viewYear, viewMonth)){
      const lastRow = TIMETABLE[TIMETABLE.length-1];
      const d = new Date(lastRow.g+'T00:00:00');
      viewYear = d.getFullYear(); viewMonth = d.getMonth();
    }

    function fmtTime(t){ return t; }

    function renderMonth(){
      const totalDays = daysInMonth(viewYear, viewMonth);
      const dayRows = [];
      let sourceYear = null;
      for(let day=1; day<=totalDays; day++){
        const srcRow = findRowForMonthDay(viewMonth+1, day);
        if(srcRow){
          dayRows.push({ day, srcRow });
          sourceYear = new Date(srcRow.g+'T00:00:00').getFullYear();
        }
      }

      monthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

      if(dayRows.length === 0){
        scrollWrap.hidden = true;
        unavailable.hidden = false;
        return;
      }
      scrollWrap.hidden = false;
      unavailable.hidden = true;

      body.innerHTML = dayRows.map(({day, srcRow})=>{
        const r = srcRow;
        const d = new Date(viewYear, viewMonth, day); // the REAL target date (weekday & Hijri follow this, not the source row's year)
        const isToday = dateKey(d) === dateKey(todayNow);
        const isFriday = d.getDay() === 5;
        const dayLabel = d.toLocaleDateString('en-GB',{weekday:'short'});
        const rowClasses = ['tt-row'];
        if(isToday) rowClasses.push('tt-today');
        if(isFriday) rowClasses.push('tt-friday');
        const hijri = gregorianToHijri(d);
        return `<tr class="${rowClasses.join(' ')}">
          <td class="tt-sticky tt-datecell"><span class="g">${dayLabel} ${d.getDate()}${isFriday?' · Jumu\u2019ah':''}</span><span class="h">${hijri.day} ${hijri.monthName}</span></td>
          <td>${fmtTime(r.fb)}</td><td>${fmtTime(r.fj)}</td>
          <td>${fmtTime(r.sr)}</td>
          <td>${fmtTime(r.zb)}</td>
          <td>${fmtTime(r.ab)}</td><td>${fmtTime(r.aj)}</td>
          <td>${fmtTime(r.mg)}</td><td>${fmtTime(addMinutes(r.mg, MAGHRIB_JAMAAT_OFFSET_MIN))}</td>
          <td>${fmtTime(r.ib)}</td><td>${fmtTime(r.ij)}</td>
        </tr>`;
      }).join('');
    }

    prevBtn.addEventListener('click', ()=>{
      viewMonth--; if(viewMonth < 0){ viewMonth = 11; viewYear--; }
      renderMonth();
    });
    nextBtn.addEventListener('click', ()=>{
      viewMonth++; if(viewMonth > 11){ viewMonth = 0; viewYear++; }
      renderMonth();
    });

    renderMonth();
  })();

  /* ---------- Print just the timetable images ----------
     Prints both months as separate pages in one job (so a
     duplex/double-sided printer puts July on one side, August
     on the other) without printing the rest of the page. ---------- */
  (function(){
    const printBtn = document.getElementById('ttImagePrint');
    if(!printBtn) return;
    printBtn.addEventListener('click', ()=>{
      document.body.classList.add('print-tt');
      window.print();
    });
    window.addEventListener('afterprint', ()=>{
      document.body.classList.remove('print-tt');
    });
  })();

})();
