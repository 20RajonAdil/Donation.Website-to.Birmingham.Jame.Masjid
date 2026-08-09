/*!
 * site-chrome.js — mobile nav, nav scroll state, back-to-top,
 * scroll-reveal animation, footer year.
 *
 * Exposes window.BJM.revealObserver so other modules (the prayer
 * time engine builds its cards after this file runs) can observe
 * elements they create later, using the exact same observer
 * instance — this avoids re-triggering the reveal animation.
 */
window.BJM = window.BJM || {};

(function(){
  "use strict";

  /* ---------- Mobile nav ---------- */
  const navToggle = document.getElementById('navToggle');
  const navLinks = document.getElementById('navLinks');
  navToggle.addEventListener('click', ()=>{
    navLinks.classList.toggle('open');
    navToggle.classList.toggle('active');
  });
  navLinks.querySelectorAll('a').forEach(a=>a.addEventListener('click', ()=>navLinks.classList.remove('open')));

  /* ---------- Nav scroll state ---------- */
  const nav = document.getElementById('siteNav');
  const toTop = document.getElementById('toTop');
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    nav.classList.toggle('scrolled', y > 40);
    toTop.classList.toggle('show', y > 800);
  }, {passive:true});
  toTop.addEventListener('click', ()=>window.scrollTo({top:0, behavior:'smooth'}));

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
  }, {threshold:0.15, rootMargin:'0px 0px -60px 0px'});
  document.querySelectorAll('.reveal, .reveal-scale').forEach(el=>io.observe(el));
  window.BJM.revealObserver = io;

  /* ---------- Footer year ---------- */
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

})();
