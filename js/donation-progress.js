/*!
 * donation-progress.js — Expansion Appeal progress bar
 * To update the amount raised, edit BJM_CONFIG.appeal in config.js —
 * the bar width and the "£X raised / of £Y goal" text both read
 * from the same two numbers.
 *
 * Must load after: config.js
 */
(function(){
  "use strict";

  const appeal = window.BJM_CONFIG.appeal;

  function formatPounds(n){
    return '£' + n.toLocaleString('en-GB');
  }

  const raisedEl = document.getElementById('appealRaised');
  const goalEl = document.getElementById('appealGoal');
  if(raisedEl) raisedEl.textContent = formatPounds(appeal.raised);
  if(goalEl) goalEl.textContent = formatPounds(appeal.goal);

  const bar = document.getElementById('appealBar');
  if(!bar) return;

  const appealIO = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(e.isIntersecting){
        const pct = (appeal.raised / appeal.goal * 100).toFixed(1);
        e.target.style.width = pct + '%';
        appealIO.unobserve(e.target);
      }
    });
  }, {threshold:0.4});
  appealIO.observe(bar);

})();
