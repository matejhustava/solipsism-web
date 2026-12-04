(() => {
  const S = window.SITE;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Language ---------- */
  const browserLang = (navigator.language || "en").toLowerCase();
  let lang = localStorage.getItem("lang") || (/^(sk|cs)/.test(browserLang) ? "sk" : "en");
  const t = (k) => window.I18N[lang][k] ?? window.I18N.en[k] ?? k;
  const fmtDate = (iso, opts) => new Intl.DateTimeFormat(lang === "sk" ? "sk-SK" : "en-GB", opts).format(new Date(iso + "T12:00:00"));

  function applyLang() {
    document.documentElement.lang = lang;
    $$("[data-i18n]").forEach((el) => (el.textContent = t(el.dataset.i18n)));
    $$("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", b.dataset.lang === lang));
    renderAll();
  }
  $$("[data-lang]").forEach((b) =>
    b.addEventListener("click", () => {
      lang = b.dataset.lang;
      localStorage.setItem("lang", lang);
      applyLang();
    })
  );

  /* ---------- Renderers ---------- */
  function renderDisco() {
    $("#disco-grid").innerHTML = S.releases
      .map(
        (r, i) => `<li class="disco__item reveal is-in">
        <button data-release="${i}" aria-haspopup="dialog">
          <div class="disco__cover"><img src="${r.cover}" alt="" width="600" height="600" loading="lazy"></div>
          <div class="disco__meta"><span class="label">${esc(r.type[lang])}</span><span class="label">${r.date.slice(0, 4)}</span></div>
          <span class="disco__name">${esc(r.title)}</span>
        </button></li>`
      )
      .join("");
  }

  function renderShows() {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = S.shows.filter((s) => s.date >= today).sort((a, b) => a.date.localeCompare(b.date));
    $("#shows").innerHTML = upcoming.length
      ? upcoming
          .map(
            (s) => `<li class="show">
          <div class="show__date">${fmtDate(s.date, { day: "2-digit", month: "short" })}<small class="label">${s.date.slice(0, 4)}</small></div>
          <div class="show__place"><strong>${esc(s.city)}</strong><span class="label">${esc(s.venue)}</span></div>
          ${s.ticket ? `<a class="btn" href="${esc(s.ticket)}" target="_blank" rel="noopener">${t("live.tickets")}</a>` : "<span></span>"}
        </li>`
          )
          .join("")
      : `<li class="shows__empty"><span>${t("live.empty")}</span><a class="btn" href="#contact">${t("live.book")}</a></li>`;
  }

  function renderGallery() {
    const sec = $("#gallery");
    sec.hidden = S.gallery.length < 3; // shown once there are enough photos
    $("#gallery-grid").innerHTML = S.gallery
      .map((g, i) => `<li><img src="${g.src}" alt="${esc(g.alt[lang])}" width="${g.w}" height="${g.h}" loading="lazy" data-lightbox="${i}"${g.credit ? ` title="${t("gallery.photo")}: ${esc(g.credit)}"` : ""}></li>`)
      .join("");
    collapseGallery();
  }

  /* Gallery starts at half its height, faded out, with a "More photos" button */
  let galleryOpen = false;
  function collapseGallery() {
    const frame = $("#gallery-frame"), more = $("#gallery-more");
    const half = $("#gallery-grid").offsetHeight / 2;
    const collapse = !galleryOpen && half > 250;
    frame.classList.toggle("is-collapsed", collapse);
    frame.style.maxHeight = collapse ? half + "px" : "";
    more.parentElement.hidden = !collapse;
  }
  $("#gallery-more").addEventListener("click", () => {
    const frame = $("#gallery-frame");
    galleryOpen = true;
    frame.style.maxHeight = frame.scrollHeight + "px";
    frame.classList.remove("is-collapsed");
    $("#gallery-more").parentElement.hidden = true;
    const done = (e) => {
      if (e.target !== frame || e.propertyName !== "max-height") return;
      frame.style.maxHeight = "";
      frame.removeEventListener("transitionend", done);
    };
    frame.addEventListener("transitionend", done);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) frame.style.maxHeight = "";
  });
  window.addEventListener("resize", () => !galleryOpen && collapseGallery());

  let currentVideo = 0;
  function renderVideos() {
    const v = S.videos[currentVideo];
    $("#video-main").innerHTML = `<button class="yt" style="background-image:url(https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg)" aria-label="${t("video.play")}: ${esc(v.title)}"><span class="yt__play"></span></button>`;
    $("#video-main .yt").addEventListener("click", (e) => {
      e.currentTarget.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
    $("#video-list").innerHTML = S.videos
      .map((x, i) => `<li><button data-video="${i}" aria-pressed="${i === currentVideo}">${esc(x.title)}</button></li>`)
      .join("");
  }

  function renderMerch() {
    $("#merch-grid").innerHTML = S.merch
      .map(
        (m) => `<li class="reveal is-in"><a href="${m.url}" target="_blank" rel="noopener">
        <div class="merch__img"><img src="${m.img}" alt="" loading="lazy" width="800" height="800"></div>
        <span>${esc(m.title)}</span></a></li>`
      )
      .join("");
  }

  function renderContact() {
    const mail = $("#mail");
    mail.href = "mailto:" + S.email;
    mail.textContent = S.email;
    const names = { bandcamp: "Bandcamp", instagram: "Instagram", facebook: "Facebook", youtube: "YouTube" };
    const icons = {
      bandcamp: '<path fill="currentColor" stroke="none" d="M0 18.75 7.44 5.25H24l-7.44 13.5z"/>',
      instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6" fill="currentColor"/>',
      facebook: '<path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z"/>',
      youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path fill="currentColor" d="M10 9v6l5-3z"/>',
    };
    $("#socials").innerHTML = Object.entries(S.socials)
      .map(([k, url]) => `<li><a class="btn" href="${url}" target="_blank" rel="noopener">${icons[k] ? `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[k]}</svg>` : ""}<span>${names[k] || k}</span></a></li>`)
      .join("");
  }

  function renderAll() {
    renderDisco();
    renderShows();
    renderGallery();
    renderVideos();
    renderMerch();
  }

  /* ---------- Release modal ---------- */
  const modal = $("#release-modal");
  document.addEventListener("click", (e) => {
    const rb = e.target.closest("[data-release]");
    if (rb) openRelease(S.releases[+rb.dataset.release]);
    const vb = e.target.closest("[data-video]");
    if (vb) { currentVideo = +vb.dataset.video; renderVideos(); }
    const lb = e.target.closest("[data-lightbox]");
    if (lb) {
      const box = $("#lightbox"), cap = $(".lightbox__credit", box), credit = S.gallery[+lb.dataset.lightbox].credit;
      $("img", box).src = lb.src; $("img", box).alt = lb.alt;
      cap.textContent = credit ? `${t("gallery.photo")}: ${credit}` : "";
      cap.hidden = !credit;
      box.showModal();
    }
  });
  function openRelease(r) {
    $("#modal-body").innerHTML = `
      <img src="${r.cover}" alt="${esc(r.title)} — cover" width="1200" height="1200">
      <div>
        <p class="label">${esc(r.type[lang])} · ${fmtDate(r.date, { day: "numeric", month: "long", year: "numeric" })}${r.label ? " · " + esc(r.label) : ""}</p>
        <h3 id="modal-title">${esc(r.title)}</h3>
        <p class="label">${t("disco.tracks")}</p>
        <ol>${r.tracks.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
        <iframe class="bc-player" title="${esc(r.title)} — Bandcamp player" src="https://bandcamp.com/EmbeddedPlayer/album=${r.bandcampId}/size=small/bgcol=151517/linkcol=7ea6c8/transparent=true/"></iframe>
        <a class="btn btn--solid" href="${r.url}" target="_blank" rel="noopener">${t("disco.open")}</a>
      </div>`;
    modal.showModal();
  }
  $$("dialog").forEach((d) => {
    $(".modal__close", d).addEventListener("click", () => d.close());
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); }); // backdrop click
  });

  /* ---------- Nav ---------- */
  const nav = $("#nav");
  const toggle = $(".nav__toggle");
  const menu = $("#nav-menu");
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") !== "true";
    toggle.setAttribute("aria-expanded", open);
    menu.classList.toggle("is-open", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
    document.body.style.overflow = "";
  }));
  const onScroll = () => {
    const past = window.scrollY > window.innerHeight * 0.6;
    nav.classList.toggle("is-solid", past);
    nav.classList.toggle("is-top", !past);
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Highlight current section in nav
  const links = $$('.nav__menu a[href^="#"]');
  const spy = new IntersectionObserver(
    (entries) => entries.forEach((en) => {
      if (en.isIntersecting) links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id));
    }),
    { rootMargin: "-45% 0px -50% 0px" }
  );
  links.forEach((l) => { const s = $(l.getAttribute("href")); if (s) spy.observe(s); });

  /* ---------- Scroll-reactive fog ---------- */
  // Layers lag behind the scroll (parallax + inertia); scroll speed stirs them
  // sideways in opposite directions and thickens the fog briefly.
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const layers = [
      { el: $(".fog__layer--far"), rate: 0.05, sway: -1, base: 0.03, tile: 1600 },
      { el: $(".fog__layer--near"), rate: 0.12, sway: 1, base: 0.045, tile: 1200 },
    ];
    // Time-based exponential smoothing, so motion feels the same at 60Hz and 120Hz.
    // Each value is the time (seconds) to close ~63% of the gap to its target.
    const FOLLOW = 1.2, VEL = 0.5, STIR = 1.4;
    const ease = (tau, dt) => 1 - Math.exp(-dt / tau);
    let y = scrollY, lastY = scrollY, vel = 0, stir = 0, last = performance.now();
    const tick = (now) => {
      const dt = Math.max(0, Math.min(0.1, (now - last) / 1000)); last = now;
      const target = scrollY;
      vel += ((target - lastY) / (dt || 1 / 60) - vel) * ease(VEL, dt); // px/s, smoothed
      lastY = target;
      y += (target - y) * ease(FOLLOW, dt);                              // slow inertial glide
      const want = Math.max(-1, Math.min(1, vel / 3000));
      stir += (want - stir) * ease(STIR, dt);                            // stirring builds and settles softly
      layers.forEach((l) => {
        // Layer starts one tile above the viewport; shift it down by (tile - offset)
        // so it rises as you scroll and wraps seamlessly without exposing an edge.
        const ty = l.tile - ((y * l.rate) % l.tile);
        const tx = stir * 40 * l.sway;
        l.el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0)`;
        l.el.style.opacity = (l.base * (1 + Math.abs(stir) * 0.5)).toFixed(4);
      });
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  /* ---------- Reveal on scroll ---------- */
  const io = new IntersectionObserver(
    (entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } }),
    { threshold: 0.15 }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------- Lamp carried by the cursor ---------- */
  // Desktop mice only. The light trails the pointer a little, like a lamp in hand,
  // breathes faintly, and the dusk lifts when the pointer leaves the window.
  if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
    const carry = $(".carry"), dark = $(".carry__dark"), glow = $(".carry__glow");
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let x = innerWidth / 2, y = innerHeight / 2, tx = x, ty = y, running = false;
    const place = (now) => {
      x += (tx - x) * (still ? 1 : 0.14);
      y += (ty - y) * (still ? 1 : 0.14);
      const pos = `translate3d(${x}px, ${y}px, 0)`;
      dark.style.transform = pos;
      glow.style.transform = pos + (still ? "" : ` scale(${1 + Math.sin(now / 900) * 0.025})`);
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.3 || (!still && carry.classList.contains("is-on"))) requestAnimationFrame(place);
      else running = false;
    };
    addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      tx = e.clientX; ty = e.clientY;
      if (!carry.classList.contains("is-on")) { x = tx; y = ty; carry.classList.add("is-on"); }
      if (!running) { running = true; requestAnimationFrame(place); }
    }, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => carry.classList.remove("is-on"));
  }

  /* ---------- Hidden doors: fade everything out, then open the page ----------
     "It's all in your head" → head.html, "Carpe noctem" in About → attic.html, in the footer → mirror.html */
  $$("#in-your-head, #carpe-noctem, #carpe-noctem-footer").forEach((door) => door.addEventListener("click", (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    const href = e.currentTarget.href;
    document.body.classList.add("is-leaving");
    setTimeout(() => (location.href = href), 1100);
  }));
  // Coming back with the browser's back button restores the page from cache: undo the fade
  addEventListener("pageshow", () => document.body.classList.remove("is-leaving"));

  /* ---------- Console easter egg: the logo in ASCII, for whoever opens devtools ---------- */
  const LOGO_ASCII = `
                                     -
          .+#-         .---    :     :   :  :.                -==.   .
         =@#-#.    -:  +=-:%:.  -  - :     -.        :%=*+  .*-+@*=..%-
         %@: :+:  -+*+  -. %- . .= : -  - -. .  .=   :#*-----.  #= *+*
         #@.   :==++*:    *=.=* :-= .=:=:-: : :.*#-     :::    .#.**+*
         :##:          ::=@.:%*+::--:----::.:-..#+.=*.       :**::#*.*:-*-
     :-==  .+++=     :+#::@+ -#+:-:@*=--==--.::#@:*%-*=+-: =*=.      .+++.
    .::--.-.   :++  *@-=+ +@#:=@+::-+*==--=#*+-@+.=#: := +%*     :== -=-
      *-==:+-    +#:@*  #*+-#%:%#:*##: :%**%:*++%++ -=++-@%    .*+::=.--
 .    .-=-=-*    :@%-%. +%+ +%-+%-+%+. +#-.+#+.#=:#--#+*+@#     :=*:    .==.
::+--=  --+    .*%@=+@+ :#=#+.=%: .+%= =+%+. :%=*=%=.*%. *@+--:=-+-  .**++-=
  ::=*   -++==-*@+.  #*+==:=* *#. .+#-:#-:++#++:*-.:+#: . -%*+-*..+*+=%.
   :+*=:  .+*+@*=:.- =%= =#-.  #.  : #*  +*==+= .+: :*=+**+-+@%*-+%..=+.
   =*++@%.%#@##+=*=+=*+  +#   -# -* +*@:::-*   ..+   .:  .==#+++%:*%:
      ##. =%=.=*-*:==.  =*-. .-=#-  -#@+ .:=.  +=-.=.+*==.=+:  -%:*#:
      -+#*+#= .*=+=--=-=+#++=#--+ :=+-#= -. :++=-:*+*-* .:=-   .#@=
        :#      --  ++=.-=+ -- ...+%+:%.-+*.:.+===#.:-.  :: :    -
         :      -:- :.-- .=*- --.==-%%*.:==:-+=-   -*==--:--:
              .:. .::- =:   =-: .++-:@= -:-::+  -:-=+
                      .==.-=+ #::: ..+=:+* .+. .=
                        --. =+*... =-:+:  .:++++.
                                 : :. +  ..
                                     .:
                                      -`;
  console.log(
    "%c" + LOGO_ASCII + "\n\n%cIt's all in your head.\n%cCarpe noctem.\n\n%cYou found the back door. There is another one: " + new URL("head.html", location.href).href,
    "font: 11px/1.15 ui-monospace, Menlo, monospace; color: #8a8780;",
    "font: italic 20px Georgia, serif; color: #e8e4dc;",
    "font: 15px Georgia, serif; color: #7ea6c8; letter-spacing: .2em;",
    "font: italic 12px Georgia, serif; color: #8a8780;"
  );

  /* ---------- Misc ---------- */
  $("#copy-bio").addEventListener("click", async (e) => {
    await navigator.clipboard.writeText($("#bio-short").textContent);
    e.target.textContent = t("press.copied");
    setTimeout(() => (e.target.textContent = t("press.copy")), 2000);
  });
  $("#year").textContent = new Date().getFullYear();

  renderContact();
  applyLang();
})();
