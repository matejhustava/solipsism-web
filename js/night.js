// Shared pieces of the "night" pages (404, head). Pair with css/night.css.
//   Night.strings(STR)      pick EN/SK the same way the main site does
//   Night.ink(el, text, o)  letters ink themselves in; returns the delay after the last one
//   Night.lamp(button, o)   the street lamp: light, flicker, moths and dust
//   Night.pen(seed)         ink drawing helpers for SVG scenes (attic, mirror)
//   Night.fogFollow()       page fog leans slightly with the pointer
(function () {
  "use strict";
  var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function rnd(a, b) { return a + Math.random() * (b - a); }

  function strings(STR) {
    var lang = "";
    try { lang = localStorage.getItem("lang") || ""; } catch (e) {}
    if (!STR[lang]) lang = /^(sk|cs)/i.test(navigator.language || "") ? "sk" : "en";
    document.documentElement.lang = lang;
    return STR[lang];
  }

  // Words stay unbreakable, so lines only wrap between them
  function ink(el, text, o) {
    o = o || {};
    var delay = o.delay || 0, step = o.step || .05;
    el.classList.add("ink");
    text.split(" ").forEach(function (word, wi) {
      if (wi) { el.appendChild(document.createTextNode(" ")); delay += step; }
      var w = document.createElement("span"); w.className = "w";
      word.split("").forEach(function (c) {
        var s = document.createElement("span");
        s.className = "ch"; s.textContent = c;
        s.style.animationDelay = delay.toFixed(2) + "s";
        delay += step;
        w.appendChild(s);
      });
      el.appendChild(w);
    });
    return delay;
  }

  // One value, --lit (0–1, set on o.scope), drives every glow, the motes and anything
  // else a page wants to light. Options:
  //   labels: { on, off }   accessible names for the lamp button in each state
  //   onToggle(isOn)        called after a click switches it
  //   stutter: [min, max]   ms between spontaneous flickers (default 5–14 s)
  // Returns { disturb(level 0–1), isOn(), lit(), lantern() }.
  function lamp(btn, o) {
    o = o || {};
    var scope = o.scope || document.body;
    var gap = o.stutter || [5000, 14000];
    if (!btn.children.length) {
      btn.innerHTML = '<span class="lamp__halo"></span><span class="lamp__cone"></span><span class="lamp__pool"></span>' +
        '<span class="lamp__ink"></span><span class="lamp__ink lamp__ink--lit"></span><span class="lamp__core"></span>';
    }
    var lit = reduced ? 1 : 0, target = 1, on = true, flick = 0, agitation = 0;
    var nextStutter = performance.now() + rnd(6000, 9000);
    scope.style.setProperty("--lit", lit);

    function label() {
      btn.setAttribute("aria-pressed", on);
      if (o.labels) btn.setAttribute("aria-label", on ? o.labels.on : o.labels.off);
    }
    label();
    btn.addEventListener("click", function () {
      on = !on; label();
      flick = on ? 900 : 700;
      if (reduced) scope.style.setProperty("--lit", on ? 1 : 0);
      if (o.onToggle) o.onToggle(on);
    });

    // Moths circle the lantern; dust drifts down through the cone
    var cv = document.createElement("canvas");
    cv.className = "motes"; cv.setAttribute("aria-hidden", "true");
    document.body.appendChild(cv);
    var ctx = cv.getContext("2d"), W, H, lx, ly, lh;
    function measure() {
      var dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var r = btn.getBoundingClientRect();
      lx = r.left + r.width / 2; ly = r.top + r.height * .3; lh = r.height;
    }
    measure();
    addEventListener("resize", measure);
    addEventListener("scroll", measure, { passive: true });

    var moths = [], dust = [], i;
    for (i = 0; i < 7; i++) moths.push({ a: rnd(0, 6.28), r: rnd(18, 70), rv: rnd(-.3, .3), w: rnd(1.2, 3) * (Math.random() < .5 ? -1 : 1), ph: rnd(0, 6.28), s: rnd(1.6, 3), x: 0, y: 0, scatter: 0 });
    for (i = 0; i < 70; i++) dust.push({ x: rnd(-1, 1), y: rnd(0, 1), v: rnd(.008, .03), sw: rnd(0, 6.28), s: rnd(.4, 1.5) });

    var last = performance.now();
    function frame(now) {
      var dt = Math.min((now - last) / 1000, .05); last = now;

      // Light level: ease towards target, with failing-bulb stutters.
      // Agitation (from disturb) makes short stutters far more likely.
      agitation = Math.max(0, agitation - dt * 1.2);
      if (flick > 0) {
        flick -= dt * 1000;
        target = Math.random() < .5 ? rnd(0, .5) : rnd(.6, 1);
        if (flick <= 0) target = on ? 1 : 0;
      } else if (on && now > nextStutter) {
        flick = rnd(150, 600);
        nextStutter = now + rnd(gap[0], gap[1]);
      } else if (on && Math.random() < agitation * agitation * dt * 9) {
        flick = rnd(60, 120 + agitation * 380);
      } else {
        target = on ? .94 + Math.sin(now / 700) * .03 + Math.sin(now / 173) * .02 - agitation * .15 : 0;
      }
      lit += (target - lit) * Math.min(1, dt * (flick > 0 ? 40 : 6));
      scope.style.setProperty("--lit", lit.toFixed(3));

      ctx.clearRect(0, 0, W, H);

      // Dust, only visible where the cone of light falls
      var coneH = lh * .72, j;
      for (j = 0; j < dust.length; j++) {
        var d = dust[j];
        d.y += d.v * dt; d.sw += dt * .7;
        if (d.y > 1) { d.y = 0; d.x = rnd(-1, 1); }
        var py = ly + d.y * coneH, half = 12 + d.y * coneH * .42;
        var px = lx + d.x * half + Math.sin(d.sw) * 6;
        var a = (1 - Math.abs(d.x)) * (1 - d.y * .8) * lit * .55;
        if (a < .01) continue;
        ctx.fillStyle = "rgba(220,232,242," + a.toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(px, py, d.s, 0, 6.283); ctx.fill();
      }

      // Moths: drawn to the light, scattered by darkness and by agitation
      for (j = 0; j < moths.length; j++) {
        var m = moths[j];
        m.scatter += ((1 - lit) + agitation * .5 - m.scatter) * dt * 1.5;
        m.a += m.w * dt * (1 + Math.sin(now / 400 + m.ph) * .6 + agitation * 1.5);
        m.r += m.rv; if (m.r < 14 || m.r > 80) m.rv *= -1;
        var rr = m.r * (1 + m.scatter * 4);
        var tx = lx + Math.cos(m.a) * rr + Math.sin(now / 90 + m.ph) * 3;
        var ty = ly + Math.sin(m.a * 1.3) * rr * .7 + Math.cos(now / 110 + m.ph) * 3;
        m.x = m.x ? m.x + (tx - m.x) * Math.min(1, dt * 8) : tx;
        m.y = m.y ? m.y + (ty - m.y) * Math.min(1, dt * 8) : ty;
        var dist = Math.hypot(m.x - lx, m.y - ly);
        var ma = Math.max(0, 1 - dist / 220) * (.25 + lit * .75);
        if (ma < .02) continue;
        var flap = Math.abs(Math.sin(now / 35 + m.ph * 10));
        ctx.save(); ctx.translate(m.x, m.y); ctx.rotate(Math.atan2(ty - m.y, tx - m.x));
        ctx.fillStyle = "rgba(232,228,220," + ma.toFixed(3) + ")";
        ctx.beginPath(); ctx.ellipse(0, -m.s * flap * .9, m.s * .7, m.s * flap + .3, 0, 0, 6.283); ctx.fill();
        ctx.beginPath(); ctx.ellipse(0, m.s * flap * .9, m.s * .7, m.s * flap + .3, 0, 0, 6.283); ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(frame);
    }

    if (!reduced) {
      flick = 1400; // bulb warms up: a few hesitant sparks, then holds
      setTimeout(function () { measure(); requestAnimationFrame(function (t) { last = t; frame(t); }); }, 500);
    }

    return {
      disturb: function (level) { if (!reduced) agitation = Math.min(1, Math.max(agitation, level)); },
      isOn: function () { return on; },
      lit: function () { return lit; },
      lantern: function () { return { x: lx, y: ly, h: lh }; }
    };
  }

  // Drawing in ink, in the same hand as the lamp. A fixed seed keeps a drawing the same
  // on every visit. Shapes are SVG path strings; paths() adds them to an SVG element.
  function pen(seed) {
    var NS = "http://www.w3.org/2000/svg";
    function rnd(a, b) { seed = (seed * 16807) % 2147483647; return a + (seed / 2147483647) * (b - a); }
    // One stroke: a ribbon with ragged edges
    function stroke(x1, y1, x2, y2, w) {
      var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), n = Math.max(2, Math.round(len / 14));
      var nx = -dy / len, ny = dx / len, L = [], R = [];
      for (var i = 0; i <= n; i++) {
        var t = i / n, along = rnd(-.6, .6), hw = w / 2 * rnd(.75, 1.2);
        var px = x1 + dx * t + rnd(-.5, .5), py = y1 + dy * t + along;
        L.push((px + nx * hw).toFixed(1) + " " + (py + ny * hw).toFixed(1));
        R.unshift((px - nx * hw).toFixed(1) + " " + (py - ny * hw).toFixed(1));
      }
      return "M" + L.join(" L") + " L" + R.join(" L") + " Z";
    }
    // Two passes, slightly apart, like a brush going over a line twice
    function line(d, x1, y1, x2, y2, w) {
      d.push(stroke(x1, y1, x2, y2, w));
      d.push(stroke(x1 + rnd(-1.5, 1.5), y1 + rnd(-1.5, 1.5), x2 + rnd(-1.5, 1.5), y2 + rnd(-1.5, 1.5), w * .8));
    }
    // A stroke through a list of [x, y] points; the segments overlap a little so the joins don't show
    function trace(d, pts, w) {
      for (var i = 0; i < pts.length - 1; i++) {
        var a = pts[i], b = pts[i + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        var k = Math.min(w * .5, len * .15) / len, ex = (b[0] - a[0]) * k, ey = (b[1] - a[1]) * k;
        d.push(stroke(a[0] - ex, a[1] - ey, b[0] + ex, b[1] + ey, w));
      }
    }
    // A ragged filled ellipse
    function blob(cx, cy, rx, ry) {
      var d = [];
      for (var i = 0; i < 28; i++) {
        var a = i / 28 * 6.283, j = rnd(.97, 1.03);
        d.push((cx + Math.cos(a) * rx * j).toFixed(1) + " " + (cy + Math.sin(a) * ry * j).toFixed(1));
      }
      return "M" + d.join(" L") + " Z";
    }
    function paths(parent, d, fill) {
      d.forEach(function (p) {
        var el = document.createElementNS(NS, "path");
        el.setAttribute("d", p); if (fill) el.setAttribute("fill", fill);
        parent.appendChild(el);
      });
    }
    return { rnd: rnd, stroke: stroke, line: line, trace: trace, blob: blob, paths: paths };
  }

  function fogFollow() {
    if (reduced) return;
    var fogs = document.querySelectorAll(".fog__layer");
    if (fogs.length < 2) return;
    addEventListener("pointermove", function (e) {
      var dx = e.clientX / innerWidth - .5, dy = e.clientY / innerHeight - .5;
      fogs[0].style.transform = "translate(" + (dx * -20) + "px," + (dy * -12) + "px)";
      fogs[1].style.transform = "translate(" + (dx * 40) + "px," + (dy * 20) + "px)";
    }, { passive: true });
  }

  window.Night = { reduced: reduced, strings: strings, ink: ink, lamp: lamp, pen: pen, fogFollow: fogFollow };
})();
