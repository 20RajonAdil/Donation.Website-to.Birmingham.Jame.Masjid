/*!
 * theme.js — dark/light theme toggle
 */
(function(){
  "use strict";

  const root = document.documentElement;
  const themeToggle = document.getElementById('themeToggle');
  const saved = localStorage.getItem('bjm-theme');
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if(saved ? saved === 'dark' : prefersDark){ root.classList.add('dark'); }
  themeToggle.addEventListener('click', ()=>{
    root.classList.toggle('dark');
    localStorage.setItem('bjm-theme', root.classList.contains('dark') ? 'dark' : 'light');
  });

})();
