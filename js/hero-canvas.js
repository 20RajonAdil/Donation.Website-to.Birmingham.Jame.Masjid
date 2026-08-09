/*!
 * hero-canvas.js — cinematic hero sky (canvas 2D)
 * Sunset gradient behind mosque silhouette, drifting clouds,
 * twinkling stars, crescent moon, occasional birds.
 * Lightweight, GPU-friendly, respects reduced motion.
 * Logic and visuals unchanged from the original inline script.
 */
(function(){
  "use strict";

  const canvas = document.getElementById('heroSky');
  const ctx = canvas.getContext('2d');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let W, H, DPR;

  function resize(){
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.parentElement.offsetWidth;
    H = canvas.parentElement.offsetHeight;
    canvas.width = W*DPR; canvas.height = H*DPR;
    canvas.style.width = W+'px'; canvas.style.height = H+'px';
    ctx.setTransform(DPR,0,0,DPR,0,0);
    buildScene();
  }

  let stars = [], clouds = [], birds = [], domes = [];

  function buildScene(){
    stars = Array.from({length: 90}, ()=>({
      x: Math.random()*W, y: Math.random()*H*0.55,
      r: Math.random()*1.3+0.3, tw: Math.random()*Math.PI*2, sp: 0.4+Math.random()*0.8
    }));
    clouds = Array.from({length: 4}, (_,i)=>({
      x: Math.random()*W, y: H*0.18 + i*30 + Math.random()*40,
      s: 0.6+Math.random()*0.8, sp: 0.02+Math.random()*0.03, op: 0.10+Math.random()*0.08
    }));
    birds = Array.from({length: 3}, (_,i)=>({
      x: -50 - i*220, y: H*0.28 + i*22, sp: 0.35+Math.random()*0.25, flap:0
    }));
    // silhouette skyline: central dome + minaret + flanking smaller domes, procedurally placed
    domes = true;
  }

  function drawSky(t){
    ctx.clearRect(0,0,W,H);
    // sunset gradient
    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#0c2e24');
    g.addColorStop(0.42,'#123f30');
    g.addColorStop(0.72,'#2c4f3a');
    g.addColorStop(1,'#3f5940');
    ctx.fillStyle = g;
    ctx.fillRect(0,0,W,H);

    // sun/moon glow
    const glowX = W*0.5, glowY = H*0.58;
    const glow = ctx.createRadialGradient(glowX,glowY,0, glowX,glowY, H*0.65);
    glow.addColorStop(0,'rgba(230,190,120,0.30)');
    glow.addColorStop(0.5,'rgba(198,161,91,0.10)');
    glow.addColorStop(1,'rgba(198,161,91,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0,0,W,H);

    // stars (upper sky only)
    stars.forEach(s=>{
      const alpha = 0.35 + Math.sin(t*0.001*s.sp + s.tw)*0.35;
      ctx.fillStyle = `rgba(228,201,137,${Math.max(0,alpha)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI*2);
      ctx.fill();
    });

    // crescent moon
    const mx = W*0.78, my = H*0.16, mr = Math.min(30, W*0.03);
    ctx.save();
    ctx.fillStyle = '#f3e6c3';
    ctx.beginPath(); ctx.arc(mx,my,mr,0,Math.PI*2); ctx.fill();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath(); ctx.arc(mx+mr*0.42,my-mr*0.15,mr*0.92,0,Math.PI*2); ctx.fill();
    ctx.restore();

    // drifting clouds
    if(!reduceMotion){ clouds.forEach(c=>{ c.x += c.sp; if(c.x - 140*c.s > W+140) c.x = -140*c.s; }); }
    clouds.forEach(c=>{
      ctx.fillStyle = `rgba(250,246,236,${c.op})`;
      ctx.beginPath();
      for(let i=0;i<5;i++){
        ctx.ellipse(c.x + i*26*c.s, c.y + Math.sin(i)*6*c.s, 30*c.s, 14*c.s, 0, 0, Math.PI*2);
      }
      ctx.fill();
    });

    // birds
    if(!reduceMotion){
      birds.forEach(b=>{
        b.x += b.sp; b.flap += 0.12;
        if(b.x > W+60) b.x = -60;
        const wing = Math.sin(b.flap)*6;
        ctx.strokeStyle = 'rgba(20,20,15,0.35)';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(b.x-8, b.y+wing); ctx.quadraticCurveTo(b.x, b.y-wing, b.x+8, b.y+wing);
        ctx.stroke();
      });
    }

    // ---- mosque silhouette skyline ----
    const baseY = H*0.86;
    ctx.fillStyle = '#08201a';

    function dome(cx, topY, radius){
      ctx.beginPath();
      ctx.moveTo(cx-radius, baseY);
      ctx.lineTo(cx-radius, topY+radius*0.9);
      ctx.bezierCurveTo(cx-radius, topY-radius*0.4, cx+radius, topY-radius*0.4, cx+radius, topY+radius*0.9);
      ctx.lineTo(cx+radius, baseY);
      ctx.closePath();
      ctx.fill();
      // finial
      ctx.beginPath();
      ctx.moveTo(cx-1.5, topY-radius*0.55);
      ctx.lineTo(cx+1.5, topY-radius*0.55);
      ctx.lineTo(cx, topY-radius*0.9);
      ctx.closePath();
      ctx.fill();
    }
    function minaret(cx, topY, w){
      ctx.beginPath();
      ctx.rect(cx-w/2, topY+w*2, w, baseY-(topY+w*2));
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx-w*0.9, topY+w*2);
      ctx.lineTo(cx+w*0.9, topY+w*2);
      ctx.lineTo(cx+w*0.55, topY+w*1.1);
      ctx.lineTo(cx-w*0.55, topY+w*1.1);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx-w*0.5, topY+w*1.1);
      ctx.lineTo(cx, topY-w*0.6);
      ctx.lineTo(cx+w*0.5, topY+w*1.1);
      ctx.closePath(); ctx.fill();
    }

    // base platform
    ctx.fillRect(0, baseY, W, H-baseY);
    // central great dome
    dome(W*0.5, H*0.55, Math.min(70, W*0.075));
    // flanking small domes
    dome(W*0.5 - W*0.11, H*0.66, Math.min(30, W*0.032));
    dome(W*0.5 + W*0.11, H*0.66, Math.min(30, W*0.032));
    // minarets
    minaret(W*0.5 - W*0.22, H*0.40, Math.min(16, W*0.017));
    minaret(W*0.5 + W*0.22, H*0.40, Math.min(16, W*0.017));
    // low arcade connecting building
    ctx.fillRect(W*0.5 - W*0.30, H*0.72, W*0.60, baseY-H*0.72);
    // arches cut into the arcade
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    const archCount = 9;
    const archW = (W*0.60)/archCount;
    for(let i=0;i<archCount;i++){
      const ax = W*0.5 - W*0.30 + archW*i + archW/2;
      const ay = baseY;
      const ar = archW*0.32;
      ctx.beginPath();
      ctx.moveTo(ax-ar, ay);
      ctx.lineTo(ax-ar, ay-ar*1.1);
      ctx.arc(ax, ay-ar*1.1, ar, Math.PI, 0);
      ctx.lineTo(ax+ar, ay);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  function loop(t){
    drawSky(t||0);
    if(!reduceMotion) requestAnimationFrame(loop);
  }
  window.addEventListener('resize', resize);
  resize();
  if(reduceMotion){ drawSky(0); } else { requestAnimationFrame(loop); }

})();
