/* =====================================================================
   Birthday Surprise — lógica principal
   Não precisas de editar este ficheiro: personaliza tudo em js/config.js
   ===================================================================== */
(function () {
  "use strict";

  /* ---------- Configuração (com valores de recurso) ---------- */

  var user = window.BIRTHDAY_CONFIG || {};
  var DEFAULT_PHRASES = {
    introPhrase: "Hoje o mundo celebra alguém muito especial.",
    introButton: "Abrir a minha surpresa",
    heroEyebrow: "Para ti, com todo o carinho",
    heroTitle: "Feliz aniversário",
    galleryTitle: "Os teus momentos",
    gallerySubtitle: "",
    shareTitle: "Partilhar esta surpresa",
    shareSubtitle: "",
    finalMessage: "Que a vida continue a oferecer-te motivos para sorrir. Feliz aniversário!"
  };

  var cfg = {
    name: clean(user.name),
    fromName: clean(user.fromName),
    footerText: clean(user.footerText),
    birthday: clean(user.birthday),
    birthDate: clean(user.birthDate),
    mainPhoto: clean(user.mainPhoto),
    photos: Array.isArray(user.photos) ? user.photos : [],
    letter: Object.assign({ title: "Algumas palavras para ti...", paragraphs: [], closing: "", signature: "", typingSpeed: 24 }, user.letter),
    phrases: Object.assign({}, DEFAULT_PHRASES, user.phrases),
    music: Object.assign({ src: "", title: "", volume: 0.5, playOnOpen: true }, user.music),
    share: Object.assign({ text: "" }, user.share),
    effects: Object.assign({ confetti: true, hearts: true, petals: true }, user.effects),
    showSetupHints: user.showSetupHints !== false
  };

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Utilitários ---------- */

  function clean(v) { return typeof v === "string" ? v.trim() : ""; }
  function $(id) { return document.getElementById(id); }
  function setText(id, text) { var el = $(id); if (el) el.textContent = text == null ? "" : String(text); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rand(min, max) { return Math.random() * (max - min) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  var nf = new Intl.NumberFormat("pt-PT");

  function loadImage(src) {
    return new Promise(function (resolve) {
      if (!src) return resolve(false);
      var img = new Image();
      img.onload = function () { resolve(true); };
      img.onerror = function () { resolve(false); };
      img.src = src;
    });
  }

  var toastTimer;
  function toast(message, ms) {
    var el = $("toast");
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("is-visible"); }, ms || 3200);
  }

  /* ---------- Textos ---------- */

  function fillTexts() {
    var p = cfg.phrases;
    var displayName = cfg.name || "meu amor";

    document.title = cfg.name ? "Feliz aniversário, " + cfg.name + " ♡" : "Uma surpresa para ti ♡";

    setText("intro-name", cfg.name || "Para ti");
    setText("intro-phrase", p.introPhrase);
    setText("open-label", p.introButton);

    setText("hero-eyebrow", p.heroEyebrow);
    setText("hero-title", p.heroTitle);
    setText("hero-name", displayName);

    setText("letter-title", cfg.letter.title);
    setText("letter-closing", cfg.letter.closing);
    setText("letter-signature", clean(cfg.letter.signature) || cfg.fromName);

    setText("gallery-title", p.galleryTitle);
    setText("gallery-sub", p.gallerySubtitle);
    setText("share-title", p.shareTitle);
    setText("share-sub", p.shareSubtitle);
    setText("share-toggle-label", p.shareTitle);

    setText("final-name", cfg.name);
    setText("final-message", p.finalMessage);
    setText("footer-text", cfg.footerText || (cfg.fromName ? "Feito com amor por " + cfg.fromName : "Feito com amor"));

    var bd = parseYMD(cfg.birthday) || parseDate(cfg.birthDate);
    if (bd) {
      var label = new Intl.DateTimeFormat("pt-PT", { day: "numeric", month: "long" }).format(bd);
      var el = $("intro-date");
      el.textContent = label;
      el.hidden = false;
    }
  }

  /* ---------- Introdução ---------- */

  var mainPhotoOk = false;

  function setupIntroPhoto() {
    return loadImage(cfg.mainPhoto).then(function (ok) {
      mainPhotoOk = ok;
      if (!ok) return;
      var img = $("intro-photo");
      img.src = cfg.mainPhoto;
      img.alt = cfg.name ? "Fotografia de " + cfg.name : "Fotografia da aniversariante";
      img.hidden = false;
      $("intro-fallback").hidden = true;
    });
  }

  var opened = false;

  function openSurprise() {
    if (opened) return;
    opened = true;

    var btn = $("open-surprise");
    var rect = btn.getBoundingClientRect();
    var bloom = $("bloom");
    bloom.style.setProperty("--x", (rect.left + rect.width / 2) + "px");
    bloom.style.setProperty("--y", (rect.top + rect.height / 2) + "px");

    // A música tem de começar dentro do clique (regra dos navegadores).
    if (cfg.music.playOnOpen) music.play();

    var expand = reduceMotion ? 0 : 1100;
    bloom.classList.add("is-expanding");
    $("intro").classList.add("is-leaving");

    setTimeout(function () {
      $("intro").hidden = true;
      document.body.classList.remove("is-intro", "is-locked");
      $("main").hidden = false;
      window.scrollTo(0, 0);
      music.reveal();
      observeReveals();
      $("hero-title").focus({ preventScroll: true });

      bloom.classList.remove("is-expanding");
      bloom.classList.add("is-fading");
      setTimeout(function () { bloom.hidden = true; }, 1200);

      confetti.burst();
      heartsBurst(14);
      ambient.setRate(2200);
    }, expand);
  }

  /* ---------- Revelação ao scroll ---------- */

  var revealObserver = "IntersectionObserver" in window
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            revealObserver.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" })
    : null;

  function observeReveals(root) {
    var els = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    els.forEach(function (el) {
      if (revealObserver) revealObserver.observe(el);
      else el.classList.add("is-visible");
    });
  }

  /* ---------- Idade ---------- */

  function parseYMD(str) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str || "");
    if (!m) return null;
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    return d.getMonth() === +m[2] - 1 ? d : null;
  }

  // Data de nascimento: tem de ser no passado
  function parseDate(str) {
    var d = parseYMD(str);
    return d && d <= new Date() ? d : null;
  }

  /* ---------- Contagem decrescente até ao dia ---------- */

  var countdownActive = false;

  function setupCountdown() {
    var day = parseYMD(cfg.birthday);
    if (!day) return;
    var end = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
    if (new Date() >= end) return;           // o dia já passou: não mostra nada

    countdownActive = true;
    $("countdown").hidden = false;
    var first = cfg.name ? cfg.name.split(/\s+/)[0] + ", f" : "F";
    setText("cd-lead", first + "alta muito pouco para o teu dia");
    var timer;

    function showToday(celebrate) {
      clearInterval(timer);
      $("cd-stats").hidden = true;
      $("cd-lead").hidden = true;
      $("cd-today").hidden = false;
      if (celebrate) { confetti.burst(); heartsBurst(16); }
    }

    function tick() {
      var ms = day - new Date();
      if (ms <= 0) { showToday(timer !== undefined); return; }
      var s = Math.floor(ms / 1000);
      setText("cd-days", Math.floor(s / 86400));
      setText("cd-hours", Math.floor(s % 86400 / 3600));
      setText("cd-minutes", Math.floor(s % 3600 / 60));
      setText("cd-seconds", s % 60);
    }
    tick();
    if (day - new Date() > 0) timer = setInterval(tick, 1000);
  }

  function setupAge() {
    var birth = parseDate(cfg.birthDate);
    if (!birth) return;

    var now = new Date();
    var years = now.getFullYear() - birth.getFullYear();
    var hadBirthday = now.getMonth() > birth.getMonth() ||
      (now.getMonth() === birth.getMonth() && now.getDate() >= birth.getDate());
    if (!hadBirthday) years--;
    var isToday = now.getMonth() === birth.getMonth() && now.getDate() === birth.getDate();

    var first = cfg.name ? cfg.name.split(/\s+/)[0] : "";
    setText("age-lead", isToday ? "Hoje completas" : (first ? first + ", celebramos os teus" : "Celebramos os teus"));

    if (!isToday && !countdownActive) {
      var next = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
      if (next < now) next.setFullYear(next.getFullYear() + 1);
      var daysTo = Math.ceil((next - now) / 86400000);
      if (daysTo > 0 && daysTo < 300) {
        setText("age-note", daysTo === 1 ? "Falta 1 dia para o teu próximo aniversário." : "Faltam " + daysTo + " dias para o teu próximo aniversário.");
      }
    }

    $("age").hidden = false;

    // Contagem animada dos anos quando fica visível
    var counted = false;
    var target = $("age-years");
    function countUp() {
      if (counted) return;
      counted = true;
      if (reduceMotion) { target.textContent = years; return; }
      var start = performance.now(), dur = 1800;
      (function step(t) {
        var k = Math.min(1, (t - start) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        target.textContent = Math.round(eased * years);
        if (k < 1) requestAnimationFrame(step);
      })(start);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) { countUp(); obs.disconnect(); }
      }, { threshold: 0.4 }).observe($("age"));
    } else countUp();

    function tick() {
      var ms = Date.now() - birth.getTime();
      setText("age-days", nf.format(Math.floor(ms / 86400000)));
      setText("age-hours", nf.format(Math.floor(ms / 3600000)));
      setText("age-minutes", nf.format(Math.floor(ms / 60000)));
      setText("age-seconds", nf.format(Math.floor(ms / 1000)));
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Carta ---------- */

  function setupLetter() {
    var body = $("letter-body");
    var sign = $("letter-sign");
    var skipBtn = $("letter-skip");
    var paragraphs = (cfg.letter.paragraphs || []).map(clean).filter(Boolean);
    var speed = Math.max(5, Number(cfg.letter.typingSpeed) || 24);
    var skipped = false, started = false;

    function renderAll() {
      body.innerHTML = "";
      paragraphs.forEach(function (text, i) {
        var p = document.createElement("p");
        p.textContent = text;
        markGreeting(p, i);
        body.appendChild(p);
      });
      finish();
    }
    // Uma primeira linha curta terminada em vírgula ("Meu amor,") é a saudação
    function markGreeting(p, i) {
      if (i === 0 && paragraphs[0].length <= 40 && /,$/.test(paragraphs[0])) p.className = "is-greeting";
    }

    var srCopy = null;
    function finish() {
      sign.classList.add("is-visible");
      skipBtn.hidden = true;
      body.removeAttribute("aria-hidden");
      if (srCopy) { srCopy.remove(); srCopy = null; }
    }

    if (!paragraphs.length || reduceMotion) { renderAll(); return; }

    // Texto completo disponível para leitores de ecrã desde o início
    srCopy = document.createElement("div");
    srCopy.className = "sr-only";
    paragraphs.forEach(function (text) {
      var p = document.createElement("p");
      p.textContent = text;
      srCopy.appendChild(p);
    });
    body.parentNode.insertBefore(srCopy, body);
    body.setAttribute("aria-hidden", "true");

    skipBtn.addEventListener("click", function () {
      skipped = true;
      renderAll();
    });

    async function type() {
      started = true;
      var caret = document.createElement("span");
      caret.className = "caret";
      for (var i = 0; i < paragraphs.length; i++) {
        if (skipped) return;
        var p = document.createElement("p");
        markGreeting(p, i);
        var textNode = document.createTextNode("");
        p.appendChild(textNode);
        p.appendChild(caret);
        body.appendChild(p);
        var text = paragraphs[i];
        for (var c = 0; c < text.length; c++) {
          if (skipped) return;
          textNode.data += text[c];
          var ch = text[c];
          await sleep(/[.!?…]/.test(ch) ? speed * 14 : /[,;:—]/.test(ch) ? speed * 6 : speed);
        }
        await sleep(speed * 18);
      }
      if (skipped) return;
      caret.remove();
      finish();
    }

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting && !started) { obs.disconnect(); setTimeout(type, 700); }
      }, { threshold: 0.35 }).observe($("carta").querySelector(".letter"));
    } else renderAll();
  }

  /* ---------- Galeria ---------- */

  var galleryItems = [];   // fotografias carregadas com sucesso
  var visibleItems = [];   // fotografias do filtro atual
  var lbIndex = 0;
  var lbTrigger = null;

  function setupGallery() {
    var list = cfg.photos
      .filter(function (p) { return p && clean(p.src); })
      .map(function (p) {
        return { src: clean(p.src), caption: clean(p.caption), category: p.category === "nos" ? "nos" : "ela" };
      });

    return Promise.all(list.map(function (p) { return loadImage(p.src); })).then(function (results) {
      galleryItems = list.filter(function (_, i) { return results[i]; });
      renderGallery();
    });
  }

  function renderGallery() {
    var grid = $("gallery");
    grid.innerHTML = "";

    if (!galleryItems.length) {
      $("gallery-empty").hidden = false;
      return;
    }

    galleryItems.forEach(function (item, i) {
      var wrap = document.createElement("div");
      wrap.className = "polaroid reveal";
      wrap.dataset.category = item.category;
      wrap.style.setProperty("--r", (rand(-4, 4)).toFixed(2) + "deg");
      wrap.style.transitionDelay = (i % 3) * 0.12 + "s";

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "polaroid__btn";
      btn.setAttribute("aria-label", "Ampliar fotografia" + (item.caption ? ": " + item.caption : ""));

      var photo = document.createElement("span");
      photo.className = "polaroid__photo";
      var img = document.createElement("img");
      img.src = item.src;
      img.alt = item.caption || "";
      photo.appendChild(img);

      var cap = document.createElement("span");
      cap.className = "polaroid__caption";
      cap.textContent = item.caption;

      btn.appendChild(photo);
      btn.appendChild(cap);
      wrap.appendChild(btn);
      grid.appendChild(wrap);

      btn.addEventListener("click", function () {
        lbTrigger = btn;
        openLightbox(visibleItems.indexOf(item));
      });
    });

    visibleItems = galleryItems.slice();

    var hasEla = galleryItems.some(function (p) { return p.category === "ela"; });
    var hasNos = galleryItems.some(function (p) { return p.category === "nos"; });
    if (hasEla && hasNos) $("gallery-filters").hidden = false;

    if (!$("main").hidden) observeReveals($("galeria"));
  }

  function setupFilters() {
    var chips = document.querySelectorAll("#gallery-filters .chip");
    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        var filter = chip.dataset.filter;
        chips.forEach(function (c) { c.setAttribute("aria-pressed", String(c === chip)); });

        visibleItems = galleryItems.filter(function (p) { return filter === "all" || p.category === filter; });

        document.querySelectorAll("#gallery .polaroid").forEach(function (el) {
          var show = filter === "all" || el.dataset.category === filter;
          if (show) {
            el.hidden = false;
            el.classList.add("is-visible");
            requestAnimationFrame(function () { el.classList.remove("is-hiding"); });
          } else {
            el.classList.add("is-hiding");
            setTimeout(function () { if (el.classList.contains("is-hiding")) el.hidden = true; }, 450);
          }
        });
      });
    });
  }

  /* Lightbox */

  function openLightbox(index) {
    if (index < 0 || !visibleItems.length) return;
    $("lightbox").hidden = false;
    document.body.classList.add("is-locked");
    showLightbox(index, false);
    $("lb-close").focus();
  }

  function showLightbox(index, animate) {
    var n = visibleItems.length;
    lbIndex = (index + n) % n;
    var item = visibleItems[lbIndex];
    var img = $("lb-img");
    img.src = item.src;
    img.alt = item.caption || "Fotografia ampliada";
    setText("lb-caption", item.caption);
    setText("lb-count", (lbIndex + 1) + " / " + n);
    var single = n < 2;
    $("lb-prev").hidden = single;
    $("lb-next").hidden = single;

    if (animate) {
      var fig = document.querySelector(".lightbox__figure");
      fig.classList.remove("is-swap");
      void fig.offsetWidth;
      fig.classList.add("is-swap");
    }
  }

  function closeLightbox() {
    $("lightbox").hidden = true;
    document.body.classList.remove("is-locked");
    if (lbTrigger) lbTrigger.focus();
  }

  function setupLightbox() {
    var lb = $("lightbox");
    $("lb-close").addEventListener("click", closeLightbox);
    $("lb-prev").addEventListener("click", function () { showLightbox(lbIndex - 1, true); });
    $("lb-next").addEventListener("click", function () { showLightbox(lbIndex + 1, true); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLightbox(); });

    document.addEventListener("keydown", function (e) {
      if (lb.hidden) return;
      if (e.key === "Escape") closeLightbox();
      else if (e.key === "ArrowLeft") showLightbox(lbIndex - 1, true);
      else if (e.key === "ArrowRight") showLightbox(lbIndex + 1, true);
      else if (e.key === "Tab") {
        // Mantém o foco dentro do lightbox
        var focusables = Array.prototype.filter.call(lb.querySelectorAll("button"), function (b) { return !b.hidden; });
        var first = focusables[0], last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    var startX = null;
    lb.addEventListener("touchstart", function (e) { startX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (startX === null || visibleItems.length < 2) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) showLightbox(lbIndex + (dx < 0 ? 1 : -1), true);
      startX = null;
    });
  }

  /* ---------- Partilha ---------- */

  function shareUrl() { return window.location.href.split("#")[0]; }
  function shareText() {
    if (clean(cfg.share.text)) return clean(cfg.share.text);
    return cfg.name
      ? "Uma surpresa de aniversário para " + cfg.name + " 💝"
      : "Uma surpresa de aniversário feita com amor 💝";
  }
  function warnIfLocal() {
    if (location.protocol === "file:") {
      toast("Atenção: o site está aberto localmente. O link só funciona para outras pessoas depois de publicado.", 5200);
      return true;
    }
    return false;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
      document.body.removeChild(ta);
      ok ? resolve() : reject();
    });
  }

  function setupShare() {
    var toggle = $("share-toggle");
    var options = $("share-options");
    var nativeBtn = $("share-native");

    if (navigator.share) nativeBtn.hidden = false;

    toggle.addEventListener("click", function () {
      var open = options.hidden;
      options.hidden = !open;
      toggle.setAttribute("aria-expanded", String(open));
    });

    nativeBtn.addEventListener("click", function () {
      navigator.share({ title: document.title, text: shareText(), url: shareUrl() })
        .catch(function (err) {
          if (err && err.name !== "AbortError") toast("Não foi possível abrir a partilha deste dispositivo.");
        });
    });

    $("share-copy").addEventListener("click", function () {
      var local = warnIfLocal();
      copyText(shareUrl())
        .then(function () { if (!local) toast("Link copiado ♡"); })
        .catch(function () { toast("Não foi possível copiar. Copia o endereço na barra do navegador."); });
    });

    $("share-whatsapp").addEventListener("click", function () {
      warnIfLocal();
      var url = "https://wa.me/?text=" + encodeURIComponent(shareText() + " " + shareUrl());
      var win = window.open(url, "_blank");
      if (win) win.opener = null;
      else window.location.href = url;
    });
  }

  /* ---------- Música ---------- */

  var music = (function () {
    var audio = null, ready = false, revealed = false;
    var box = $("music"), btn = $("music-toggle"), vol = $("music-volume");

    function update() {
      var playing = audio && !audio.paused;
      box.classList.toggle("is-playing", !!playing);
      btn.setAttribute("aria-pressed", String(!!playing));
      btn.setAttribute("aria-label", playing ? "Pausar música" : "Reproduzir música");
    }

    function init() {
      var src = clean(cfg.music.src);
      if (!src) return;
      audio = new Audio();
      audio.loop = true;
      audio.preload = "auto";
      audio.volume = Math.min(1, Math.max(0, Number(cfg.music.volume) || 0.5));
      vol.value = audio.volume;

      audio.addEventListener("canplay", function () {
        ready = true;
        if (revealed) box.hidden = false;
      }, { once: true });
      // Em alguns telemóveis (iPhone) o "canplay" só chega depois de começar a tocar
      audio.addEventListener("playing", function () {
        ready = true;
        if (revealed) box.hidden = false;
      });
      audio.addEventListener("error", function () {
        if (window.console) console.warn("Música não encontrada ou inválida:", src);
        audio = null;
        box.hidden = true;
      });
      audio.addEventListener("play", update);
      audio.addEventListener("pause", update);

      audio.src = src;
      if (clean(cfg.music.title)) setText("music-title", cfg.music.title);

      btn.addEventListener("click", function () {
        if (!audio) return;
        if (audio.paused) play(); else audio.pause();
      });
      vol.addEventListener("input", function () { if (audio) audio.volume = Number(vol.value); });
    }

    function play() {
      if (!audio) return;
      var p = audio.play();
      if (p && p.catch) p.catch(function (err) {
        update();
        if (err && err.name === "NotAllowedError") armRetry();
      });
    }

    // O navegador bloqueou o som: tenta outra vez no próximo toque/tecla
    var retryArmed = false;
    function armRetry() {
      if (retryArmed) return;
      retryArmed = true;
      toast("Toca em qualquer lado para ouvir a música ♪", 4500);
      function cleanup() {
        retryArmed = false;
        document.removeEventListener("pointerup", retry, true);
        document.removeEventListener("keydown", retry, true);
      }
      function retry(e) {
        cleanup();
        if (btn.contains(e.target)) return;   // o botão da música trata do próprio clique
        play();
      }
      document.addEventListener("pointerup", retry, true);
      document.addEventListener("keydown", retry, true);
    }

    function reveal() {
      revealed = true;
      if (audio && ready) box.hidden = false;
    }

    return { init: init, play: play, reveal: reveal };
  })();

  /* ---------- Corações e pétalas ---------- */

  var HEART = '<svg viewBox="0 0 32 32" width="100%" height="100%"><use href="#i-heart"/></svg>';

  var ambient = (function () {
    var layer = $("ambient");
    var timer = null, rate = 1300, max = 16;

    function spawnHeart(opts) {
      opts = opts || {};
      var el = document.createElement("span");
      el.className = "float-heart " + pick(["", "", "is-gold", "is-wine"]);
      var size = opts.size || rand(12, 26);
      el.style.width = el.style.height = size + "px";
      el.style.left = (opts.left != null ? opts.left : rand(2, 96)) + "%";
      el.style.setProperty("--dur", (opts.dur || rand(11, 18)) + "s");
      el.style.setProperty("--sway", rand(-60, 60) + "px");
      el.style.setProperty("--op", opts.op || rand(0.25, 0.55).toFixed(2));
      el.innerHTML = HEART;
      el.addEventListener("animationend", function () { el.remove(); });
      layer.appendChild(el);
    }

    function spawnPetal() {
      var el = document.createElement("span");
      el.className = "petal";
      el.style.left = rand(0, 100) + "%";
      el.style.setProperty("--size", rand(10, 18) + "px");
      el.style.setProperty("--dur", rand(13, 22) + "s");
      el.style.setProperty("--sway", rand(-120, 120) + "px");
      el.style.setProperty("--op", rand(0.45, 0.8).toFixed(2));
      el.addEventListener("animationend", function () { el.remove(); });
      layer.appendChild(el);
    }

    function tick() {
      if (document.hidden || layer.childElementCount >= max) return;
      var kinds = [];
      if (cfg.effects.hearts) kinds.push(spawnHeart);
      if (cfg.effects.petals) kinds.push(spawnPetal);
      if (kinds.length) pick(kinds)();
    }

    function start() {
      if (reduceMotion || (!cfg.effects.hearts && !cfg.effects.petals)) return;
      for (var i = 0; i < 4; i++) setTimeout(tick, i * 400);
      timer = setInterval(tick, rate);
    }

    function setRate(ms) {
      rate = ms;
      if (timer) { clearInterval(timer); timer = setInterval(tick, rate); }
    }

    return { start: start, setRate: setRate, heart: spawnHeart, layer: layer };
  })();

  function heartsBurst(n) {
    if (reduceMotion || !cfg.effects.hearts) return;
    for (var i = 0; i < n; i++) {
      (function (i) {
        setTimeout(function () {
          ambient.heart({ size: rand(14, 30), dur: rand(6, 9), op: rand(0.5, 0.85).toFixed(2), left: rand(10, 90) });
        }, i * 120);
      })(i);
    }
  }

  /* ---------- Confettis ---------- */

  var confetti = (function () {
    var canvas = $("confetti");
    var ctx = canvas.getContext("2d");
    var parts = [], running = false, dpr = 1;
    var COLORS = ["#f4cdd5", "#eaa9b7", "#d88a9b", "#c4a062", "#e8d6a8", "#7b2d41", "#fffcf7", "#a5576c"];

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
    }

    function make(x, y, angle, spread, speed) {
      var a = angle + rand(-spread, spread);
      var v = speed * rand(0.55, 1.1);
      return {
        x: x, y: y,
        vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        w: rand(6, 11), h: rand(8, 16),
        rot: rand(0, Math.PI * 2), vr: rand(-0.2, 0.2),
        tilt: rand(0, Math.PI * 2), vt: rand(0.05, 0.15),
        color: pick(COLORS),
        shape: Math.random() < 0.18 ? "heart" : Math.random() < 0.3 ? "circle" : "rect",
        life: 0, ttl: rand(220, 320)
      };
    }

    function drawHeart(s) {
      ctx.beginPath();
      ctx.moveTo(0, s * 0.3);
      ctx.bezierCurveTo(0, 0, -s * 0.5, 0, -s * 0.5, s * 0.3);
      ctx.bezierCurveTo(-s * 0.5, s * 0.6, 0, s * 0.8, 0, s);
      ctx.bezierCurveTo(0, s * 0.8, s * 0.5, s * 0.6, s * 0.5, s * 0.3);
      ctx.bezierCurveTo(s * 0.5, 0, 0, 0, 0, s * 0.3);
      ctx.fill();
    }

    function frame() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (var i = parts.length - 1; i >= 0; i--) {
        var p = parts[i];
        p.life++;
        p.vx *= 0.985;
        p.vy = p.vy * 0.985 + 0.16;
        p.x += p.vx + Math.sin(p.tilt) * 0.6;
        p.y += p.vy;
        p.rot += p.vr;
        p.tilt += p.vt;
        var fade = Math.max(0, 1 - Math.max(0, p.life - p.ttl * 0.7) / (p.ttl * 0.3));
        if (p.life > p.ttl || p.y > window.innerHeight + 40) { parts.splice(i, 1); continue; }

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = fade;
        ctx.fillStyle = p.color;
        if (p.shape === "rect") {
          ctx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.tilt)), p.w, p.h * Math.abs(Math.cos(p.tilt)));
        } else if (p.shape === "circle") {
          ctx.beginPath(); ctx.arc(0, 0, p.w / 2.2, 0, Math.PI * 2); ctx.fill();
        } else {
          drawHeart(p.w * 1.4);
        }
        ctx.restore();
      }
      if (parts.length) requestAnimationFrame(frame);
      else { running = false; ctx.clearRect(0, 0, canvas.width, canvas.height); }
    }

    function burst() {
      if (reduceMotion || !cfg.effects.confetti) return;
      resize();
      var w = window.innerWidth, h = window.innerHeight;
      var count = w < 640 ? 110 : 180;
      for (var i = 0; i < count; i++) {
        if (i % 3 === 0) parts.push(make(-10, h * 0.75, -Math.PI / 3.2, 0.35, rand(13, 20)));
        else if (i % 3 === 1) parts.push(make(w + 10, h * 0.75, -Math.PI + Math.PI / 3.2, 0.35, rand(13, 20)));
        else parts.push(make(w / 2, h * 0.35, -Math.PI / 2, 1.4, rand(7, 13)));
      }
      if (!running) { running = true; requestAnimationFrame(frame); }
    }

    window.addEventListener("resize", function () { if (running) resize(); });
    return { burst: burst };
  })();

  /* ---------- Aviso de configuração ---------- */

  function setupHints() {
    if (!cfg.showSetupHints) return;
    var missing = [];
    if (!cfg.name) missing.push("O nome dela (name)");
    if (!mainPhotoOk) missing.push("A fotografia principal (mainPhoto)");
    if (!galleryItems.length) missing.push("Fotografias da galeria (photos)");
    if (!missing.length) return;

    var ul = $("setup-list");
    missing.forEach(function (m) {
      var li = document.createElement("li");
      li.textContent = m;
      ul.appendChild(li);
    });
    $("setup").hidden = false;
    $("setup-close").addEventListener("click", function () { $("setup").hidden = true; });
  }

  /* ---------- Arranque ---------- */

  function init() {
    fillTexts();
    music.init();
    setupCountdown();
    setupAge();
    setupLetter();
    setupFilters();
    setupLightbox();
    setupShare();
    ambient.start();

    $("open-surprise").addEventListener("click", openSurprise);
    $("celebrate").addEventListener("click", function () {
      confetti.burst();
      heartsBurst(16);
    });

    Promise.all([setupIntroPhoto(), setupGallery()]).then(setupHints);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
