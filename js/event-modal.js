/*!
 * event-modal.js — shared modal for event details
 * Handles focus trapping, Escape-to-close, and the event
 * content shown when a "View details" button is clicked.
 * Logic unchanged from the original inline script.
 */
/* =========================================================
   SHARED MODAL — donation campaigns + event details
   ========================================================= */
(function(){
  "use strict";
  const overlay = document.getElementById('modalOverlay');
  const panel = document.getElementById('modalPanel');
  const body = document.getElementById('modalBody');
  const closeBtn = document.getElementById('modalClose');
  let lastFocused = null;

  function openModal(html){
    lastFocused = document.activeElement;
    body.innerHTML = html;
    overlay.hidden = false;
    requestAnimationFrame(()=>overlay.classList.add('show'));
    document.body.style.overflow = 'hidden';
    closeBtn.focus();
    document.addEventListener('keydown', onKeydown);
  }
  function closeModal(){
    overlay.classList.remove('show');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKeydown);
    setTimeout(()=>{ overlay.hidden = true; body.innerHTML=''; panel.classList.remove('modal-wide'); }, 250);
    if(lastFocused) lastFocused.focus();
  }
  function onKeydown(e){
    if(e.key === 'Escape'){ closeModal(); return; }
    if(e.key === 'Tab'){
      const focusables = panel.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
      if(!focusables.length) return;
      const first = focusables[0], last = focusables[focusables.length-1];
      if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
      else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
    }
  }
  closeBtn.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e)=>{ if(e.target === overlay) closeModal(); });

  /* ---------- EVENT DETAILS ----------
     Full descriptions transcribed from each event's own page/poster,
     shown here so nobody ever has to leave the site for details. */
  const EVENTS = {
    'quranic-sciences': {
      title: "Approaching the Qur'anic Sciences",
      img: "https://cdn.masjidbox.com/content/pictures/qsl8zltuvxrh1bha0d9dii31.webp",
      dates: "20 July – 28 August 2026",
      time: "Mondays & Fridays, after Asr Salah",
      teacher: "Maulana Muhammad Delair Sb",
      location: "Birmingham Jame Masjid, Handsworth",
      desc: ["Join us this summer for an inspiring journey into the sciences of the Noble Qur'an. Whether you are a student of knowledge or simply wish to deepen your connection with the Qur'an, all are welcome."],
      topics: [
        "The history of revelation",
        "Preservation of the Qur'an",
        "The Seven Modes of Recitation (Ahruf)",
        "Abrogation in the Qur'an",
        "Principles of Tafsir and exegesis",
        "The great scholars of Qur'anic interpretation"
      ],
      quote: "\u201cThe best of you are those who learn the Qur\u2019an and teach it.\u201d \u2014 Bukhari"
    },
    'khulafa': {
      title: "Approaches to Islamic History (Tareekh): The Four Khulafa Rashidoon",
      img: "https://cdn.masjidbox.com/content/pictures/dtbd9b_c9ifn950e0q7oog8r.webp",
      dates: "26 July – 30 August 2026",
      time: "Sundays, after Asr Salah",
      teacher: "Maulana Muhammad Delair Sb",
      location: "Birmingham Jame Masjid, Handsworth",
      desc: ["A researched and structured study exploring the principles of Islamic history and the era of the Four Rightly Guided Caliphs, including their achievements, leadership and the lessons that can be drawn from authentic historical sources."],
      topics: [
        "The foundations and principles of Tareekh",
        "The major works of Islamic history",
        "Balanced and verifiable methodologies for studying history",
        "Common errors and deficiencies that lead to misunderstandings",
        "Balancing historical reports in light of authentic Ahadeeth",
        "Special focus: Abu Bakr, Umar, Uthman &amp; Ali (may Allah be pleased with them)"
      ],
      quote: null
    },
    'quran-hadeeth': {
      title: "Qur'an & Hadeeth Lessons",
      img: "https://cdn.masjidbox.com/content/pictures/pftwdbjizf6sg0cyel78ul8u.webp",
      dates: "Every Sunday",
      time: "Sundays, after Asr Salah",
      teacher: "Maulana Muhammad Delair Sb",
      location: "Birmingham Jame Masjid, Handsworth",
      desc: ["Weekly Qur'an Tafseer &amp; Riyadhus Saliheen lessons, open to brothers and sisters of all ages."],
      topics: [],
      quote: null
    }
  };

  function openEvent(key){
    const ev = EVENTS[key];
    if(!ev) return;
    panel.classList.add('modal-wide');
    const topicsHtml = ev.topics.length ? `<ul>${ev.topics.map(t=>`<li>${t}</li>`).join('')}</ul>` : '';
    const quoteHtml = ev.quote ? `<p><em>${ev.quote}</em></p>` : '';
    openModal(`
      <div class="modal-event-layout">
        <div class="modal-poster">
          <img src="${ev.img}" alt="${ev.title}" loading="lazy">
          <a class="modal-poster-zoom" href="${ev.img}" target="_blank" rel="noopener">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>
            Open full image
          </a>
        </div>
        <div class="modal-content">
          <span class="modal-eyebrow">Event</span>
          <h3 id="modalTitle">${ev.title}</h3>
          <div class="modal-meta">
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="5" width="18" height="16" rx="1"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>${ev.dates}</span>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M12 8v5l3 2"/></svg>${ev.time}</span>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 21s7-6.3 7-11.5A7 7 0 0 0 5 9.5C5 14.7 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.3"/></svg>${ev.location}</span>
          </div>
          <div class="modal-desc">
            ${ev.desc.map(p=>`<p>${p}</p>`).join('')}
            ${topicsHtml}
            ${quoteHtml}
            <p><strong>Taught by:</strong> ${ev.teacher}</p>
          </div>
        </div>
      </div>
    `);
  }

  document.querySelectorAll('[data-event]').forEach(btn=>{
    btn.addEventListener('click', ()=>openEvent(btn.dataset.event));
  });

})();
