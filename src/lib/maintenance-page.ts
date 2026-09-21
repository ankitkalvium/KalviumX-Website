// Standalone HTML for the maintenance page, served by src/app/maintenance/route.ts
// with a 503 so crawlers treat the pause as temporary and keep existing rankings.
export const MAINTENANCE_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>The magic is in the works | KalviumX</title>
<meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">
<style>
  :root {
    --red: #f53333;
    --red-dark: #d91f27;
    --black: #0e0e0e;
    --charcoal: #1f1f1f;
    --muted: #b7b7b7;
    --line: #2a2a2a;
  }

  * { box-sizing: border-box; }

  html, body {
    margin: 0;
    padding: 0;
    height: 100%;
    background: var(--black);
    color: #fff;
    font-family: "Inter", system-ui, -apple-system, "Segoe UI", sans-serif;
    -webkit-font-smoothing: antialiased;
    overflow-x: hidden;
  }

  /* real cursor is hidden only where the trail is drawn, so keyboard/touch
     users and anyone with reduced motion keep the normal system cursor */
  body.kx-custom-cursor { cursor: none; }

  a { color: var(--red); }
  a:hover { color: var(--red-dark); }

  .kx-pill {
    display: inline-block;
    background: var(--red);
    color: #fff;
    border-radius: 8px;
    padding: 0.08em 0.24em 0.16em;
    line-height: 1.05;
  }

  .kx-page {
    position: relative;
    min-height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background:
      radial-gradient(ellipse 900px 500px at 50% 100%, rgba(245, 51, 51, 0.16), transparent 70%),
      var(--black);
    overflow: hidden;
    padding: 120px 24px 80px;
  }

  /* ---- ambient rising sparks (unchanged from the canvas concept) ---- */
  .kx-sparks { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
  .kx-spark {
    position: absolute;
    bottom: 0;
    border-radius: 50%;
    background: var(--red);
    animation: kxRise linear infinite;
  }
  @keyframes kxRise {
    0%   { transform: translateY(0) scale(1); opacity: 0; }
    10%  { opacity: .9; }
    85%  { opacity: .5; }
    100% { transform: translateY(-640px) scale(.3); opacity: 0; }
  }

  /* ---- flight path: a real SVG motion path, not a hand-tuned keyframe
     chain. The plane genuinely follows the drawn curve via animateMotion,
     so path and motion can never drift apart when either is edited. ---- */
  .kx-flightpath { position: absolute; top: 90px; left: 0; width: 100%; pointer-events: none; opacity: .55; }
  .kx-flightpath path.kx-track {
    fill: none;
    stroke: var(--red);
    stroke-opacity: .28;
    stroke-width: 2;
    stroke-dasharray: 2 10;
    stroke-linecap: round;
  }

  /* ---- logo, exact asset from public/images/logo-reverse.svg ---- */
  .kx-logo { position: absolute; top: 40px; left: 48px; height: 34px; width: auto; display: block; }

  .kx-content {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    max-width: 720px;
  }

  .kx-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    background: rgba(245, 51, 51, 0.12);
    border: 1px solid rgba(245, 51, 51, 0.4);
    color: #ff6b6b;
    border-radius: 999px;
    padding: 8px 16px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 28px;
  }
  .kx-dot {
    width: 7px; height: 7px; border-radius: 50%; background: var(--red);
    animation: kxPing 1.6s ease-out infinite;
  }
  @keyframes kxPing {
    0%   { box-shadow: 0 0 0 0 rgba(245, 51, 51, .6); }
    100% { box-shadow: 0 0 0 8px rgba(245, 51, 51, 0); }
  }

  h1 {
    color: #fff;
    font-size: clamp(40px, 6vw, 72px);
    font-weight: 900;
    line-height: 1.22;
    letter-spacing: -0.045em;
    margin: 0 0 28px;
  }

  .kx-sub {
    color: var(--muted);
    font-size: 17px;
    line-height: 1.65;
    font-weight: 500;
    max-width: 560px;
    margin: 0 0 40px;
  }

  form.kx-notify {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: center;
  }

  .kx-sr {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0, 0, 0, 0); white-space: nowrap;
  }

  .kx-input {
    background: #1a1a1a;
    border: 1px solid #333;
    border-radius: 10px;
    padding: 16px 18px;
    color: #fff;
    font-family: inherit;
    font-size: 15px;
    font-weight: 500;
    width: 300px;
    max-width: 80vw;
  }
  .kx-input::placeholder { color: #8a8a8a; }
  .kx-input:focus { outline: 2px solid var(--red); outline-offset: 2px; }

  .kx-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: var(--red);
    color: #fff;
    border: none;
    border-radius: 10px;
    padding: 16px 28px;
    font-family: inherit;
    font-weight: 800;
    font-size: 15px;
    letter-spacing: -0.01em;
    cursor: pointer;
  }
  .kx-status {
    margin: 16px 0 0;
    min-height: 20px;
    font-size: 14px;
    font-weight: 600;
    color: var(--muted);
  }
  .kx-status.kx-status--error { color: #ff8a8a; }

  .kx-btn:hover { background: var(--red-dark); }
  .kx-btn:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }

  /* ---- cursor trail canvas, sits above everything, ignores clicks ---- */
  #kx-trail {
    position: fixed;
    inset: 0;
    z-index: 50;
    pointer-events: none;
  }

  @media (prefers-reduced-motion: reduce) {
    .kx-spark, .kx-dot { animation: none; opacity: 0; }
    .kx-flightpath { display: none; }
  }
</style>
</head>
<body>

<canvas id="kx-trail" aria-hidden="true"></canvas>

<div class="kx-page">

  <div class="kx-sparks" aria-hidden="true">
    <span class="kx-spark" style="left:6%;  width:5px; height:5px; animation-duration:5.2s; animation-delay:0s;"></span>
    <span class="kx-spark" style="left:12%; width:3px; height:3px; animation-duration:4.1s; animation-delay:.8s;"></span>
    <span class="kx-spark" style="left:19%; width:4px; height:4px; animation-duration:6.0s; animation-delay:1.6s;"></span>
    <span class="kx-spark" style="left:27%; width:3px; height:3px; animation-duration:4.8s; animation-delay:.3s;"></span>
    <span class="kx-spark" style="left:36%; width:5px; height:5px; animation-duration:5.6s; animation-delay:2.1s;"></span>
    <span class="kx-spark" style="left:44%; width:3px; height:3px; animation-duration:4.4s; animation-delay:1.1s;"></span>
    <span class="kx-spark" style="left:56%; width:4px; height:4px; animation-duration:5.9s; animation-delay:.5s;"></span>
    <span class="kx-spark" style="left:63%; width:3px; height:3px; animation-duration:4.6s; animation-delay:1.9s;"></span>
    <span class="kx-spark" style="left:71%; width:5px; height:5px; animation-duration:5.3s; animation-delay:.2s;"></span>
    <span class="kx-spark" style="left:79%; width:4px; height:4px; animation-duration:4.9s; animation-delay:1.4s;"></span>
    <span class="kx-spark" style="left:86%; width:3px; height:3px; animation-duration:6.2s; animation-delay:.9s;"></span>
    <span class="kx-spark" style="left:93%; width:5px; height:5px; animation-duration:5.0s; animation-delay:1.7s;"></span>
  </div>

  <svg class="kx-flightpath" viewBox="0 0 1440 200" preserveAspectRatio="none" aria-hidden="true">
    <path class="kx-track" id="kx-track-path"
      d="M -80 150 C 220 40, 480 190, 760 90 C 980 20, 1180 110, 1560 30" />
    <g>
      <path d="M -6 -6 L 10 0 L -6 6 L -2 0 Z" fill="var(--red)"></path>
      <animateMotion dur="9s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1">
        <mpath href="#kx-track-path"></mpath>
      </animateMotion>
      <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.08;0.92;1" dur="9s" repeatCount="indefinite"></animate>
    </g>
  </svg>

  <img class="kx-logo" src="/images/brand/logo-reverse.png" alt="KalviumX" width="184" height="34">

  <div class="kx-content">
    <div class="kx-badge">
      <span class="kx-dot" aria-hidden="true"></span>
      Release in flight
    </div>

    <h1>The magic is<br><span class="kx-pill">in the works.</span></h1>

    <p class="kx-sub">
      KalviumX is offline for a short revamp, with new capabilities and the
      same standards for who we put in front of your team. Leave your email
      and we'll ping you the moment we're live.
    </p>

    <form class="kx-notify" id="kx-form" novalidate>
      <label class="kx-sr" for="kx-email">Email address</label>
      <input class="kx-input" id="kx-email" type="email" placeholder="you@company.com" autocomplete="email" required>
      <button class="kx-btn" id="kx-submit" type="submit">Notify me</button>
    </form>
    <p class="kx-status" id="kx-status" role="status"></p>
  </div>

</div>

<script>
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduceMotion) return;

  // Only turn on the custom red-spark cursor trail for a real mouse. It
  // stays off for touch so nothing gets in the way of tapping the form.
  var isFinePointer = window.matchMedia("(pointer: fine)").matches;
  if (!isFinePointer) return;

  var canvas = document.getElementById("kx-trail");
  var ctx = canvas.getContext("2d");
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var particles = [];
  var lastX = null;
  var lastY = null;

  function resize() {
    canvas.width = window.innerWidth * dpr;
    canvas.height = window.innerHeight * dpr;
    canvas.style.width = window.innerWidth + "px";
    canvas.style.height = window.innerHeight + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  function spawn(x, y) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6 - 0.2,
      r: 1.5 + Math.random() * 2.2,
      life: 1,
      decay: 0.018 + Math.random() * 0.014,
    });
    if (particles.length > 140) particles.splice(0, particles.length - 140);
  }

  window.addEventListener("pointermove", function (e) {
    document.body.classList.add("kx-custom-cursor");
    var x = e.clientX;
    var y = e.clientY;
    if (lastX !== null) {
      var dx = x - lastX;
      var dy = y - lastY;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var steps = Math.min(Math.max(Math.floor(dist / 6), 1), 6);
      for (var i = 0; i < steps; i++) {
        spawn(lastX + (dx * i) / steps, lastY + (dy * i) / steps);
      }
    } else {
      spawn(x, y);
    }
    lastX = x;
    lastY = y;
  }, { passive: true });

  window.addEventListener("pointerleave", function () {
    lastX = null;
    lastY = null;
  });

  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var i = particles.length - 1; i >= 0; i--) {
      var p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.life -= p.decay;
      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(245, 51, 51, " + (p.life * 0.75).toFixed(3) + ")";
      ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
</script>

<script>
(function () {
  "use strict";
  var form = document.getElementById("kx-form");
  var input = document.getElementById("kx-email");
  var button = document.getElementById("kx-submit");
  var status = document.getElementById("kx-status");

  function setStatus(message, isError) {
    status.textContent = message;
    status.className = isError ? "kx-status kx-status--error" : "kx-status";
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    var email = input.value.trim();
    if (!email || email.indexOf("@") < 1 || email.indexOf(".") < 0) {
      setStatus("That email doesn't look right.", true);
      input.focus();
      return;
    }

    button.disabled = true;
    button.textContent = "Saving";
    setStatus("", false);

    fetch("/api/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, source: "maintenance" })
    })
      .then(function (response) {
        if (!response.ok) throw new Error(String(response.status));
        form.hidden = true;
        setStatus("Done. We'll email you the moment we're back.", false);
      })
      .catch(function () {
        button.disabled = false;
        button.textContent = "Notify me";
        setStatus("That didn't save. Try again in a moment.", true);
      });
  });
})();
</script>

</body>
</html>
`;
