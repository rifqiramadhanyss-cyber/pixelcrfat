/* =========================================================
   PIXELCRAFT — Digital Service
   ========================================================= */

/* ---------------------------------------------------------
   KONFIGURASI — GANTI NOMOR ADMIN DI SINI
   ---------------------------------------------------------
   Isi dengan nomor WhatsApp aktif dalam format internasional,
   TANPA tanda "+", spasi, atau tanda hubung.
   Contoh nomor 0812-3456-7890  ->  "6281234567890"
   (awalan 0 diganti 62)
   --------------------------------------------------------- */
const ADMIN_WHATSAPP = "6282175664743";

/* Pengaturan carousel */
const AUTOPLAY_MS = 2000;      // jeda antar slide
const SLIDES_TOTAL = 3;

(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Tahun otomatis ---------- */
  const yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Toast ---------- */
  const toastEl = $("#toast");
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 3200);
  }

  /* ---------- Menu mobile ---------- */
  const menuBtn = $("#menuBtn");
  const nav = $("#nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Tutup menu" : "Buka menu");
    nav.classList.toggle("open", open);
  }
  menuBtn.addEventListener("click", () => setMenu(menuBtn.getAttribute("aria-expanded") !== "true"));
  $$("a", nav).forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.addEventListener("resize", () => { if (window.innerWidth > 860) setMenu(false); });

  /* ---------- Scroll reveal ---------- */
  const revealEls = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el, i) => {
      // jeda kecil untuk kartu dalam satu grid agar muncul berurutan
      if (el.classList.contains("service") || el.classList.contains("step")) {
        el.style.transitionDelay = (i % 4) * 70 + "ms";
      }
      io.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in"));
  }

  /* =========================================================
     CAROUSEL — 3 frame, auto-slide 2 detik
     Bisa dijeda, digeser manual (sentuh & mouse), dan tetap
     berjalan otomatis setelah orang selesai berinteraksi.
     ========================================================= */
  const viewport = $("#viewport");
  const track = $("#track");
  const dots = $$(".dot");
  const capTitle = $("#capTitle");
  const capText = $("#capText");
  const carousel = $("#carousel");
  const playPause = $("#playPause");

  const captions = [
    { t: "Portfolio project", d: "Aplikasi belajar musik, toko online JEWEL STORE, dan dashboard admin." },
    { t: "Digital Store", d: "Web catatan akun, stok, dan arus uang jual-beli milik Friky Store." },
    { t: "ECOSCAN", d: "Web scan jenis sampah pintar lengkap dengan peta tempat sampah kampus." }
  ];

  // Salinan frame pertama di akhir: perpindahan frame 3 ke frame 1 tetap bergerak ke kiri
  const clone = track.children[0].cloneNode(true);
  clone.setAttribute("aria-hidden", "true");
  $$("img", clone).forEach((img) => { img.alt = ""; img.loading = "lazy"; });
  track.appendChild(clone);

  let index = 0;
  let timer = null;
  let userPaused = false;      // dijeda lewat tombol jeda
  let pausedByPointer = false; // kursor mouse di atas carousel
  let pausedByFocus = false;   // fokus keyboard di dalam carousel
  let dragging = false;        // sedang digeser
  let lightboxOpen = false;    // gambar sedang diperbesar
  let moved = false;           // true bila gerakan terakhir adalah geseran, bukan klik

  function paint() {
    const real = index % SLIDES_TOTAL;
    dots.forEach((d, i) => {
      const on = i === real;
      d.classList.toggle("is-active", on);
      d.setAttribute("aria-selected", String(on));
    });
    capTitle.textContent = captions[real].t;
    capText.textContent = captions[real].d;
  }

  function move(animate) {
    if (!animate) track.classList.add("no-anim");
    track.style.transform = "translate3d(" + (-index * 100) + "%,0,0)";
    if (!animate) {
      void track.offsetWidth; // paksa reflow sebelum animasi dinyalakan kembali
      track.classList.remove("no-anim");
    }
    paint();
  }

  // Setelah mencapai salinan (index 3), lompat diam-diam ke frame 1 asli
  function normalize() {
    if (index === SLIDES_TOTAL) { index = 0; move(false); }
  }
  track.addEventListener("transitionend", (e) => {
    if (e.target === track && e.propertyName === "transform") normalize();
  });

  function goTo(i) { normalize(); index = i; move(true); }
  function next() { normalize(); index += 1; move(true); }
  function prev() {
    normalize();
    index = index === 0 ? SLIDES_TOTAL - 1 : index - 1;
    move(true);
  }

  function stop() { clearInterval(timer); timer = null; }
  function start() {
    stop();
    if (document.hidden || userPaused || pausedByPointer || pausedByFocus || dragging || lightboxOpen) return;
    timer = setInterval(next, AUTOPLAY_MS);
  }

  dots.forEach((dot, i) => dot.addEventListener("click", () => { goTo(i); start(); }));
  $("#prevBtn").addEventListener("click", () => { prev(); start(); });
  $("#nextBtn").addEventListener("click", () => { next(); start(); });

  // Tombol jeda / putar
  playPause.addEventListener("click", () => {
    userPaused = !userPaused;
    playPause.setAttribute("aria-pressed", String(userPaused));
    playPause.setAttribute("aria-label", userPaused ? "Putar slide otomatis" : "Jeda slide otomatis");
    start();
  });

  // Pause saat kursor mouse di atas carousel, lanjut setelah keluar
  carousel.addEventListener("pointerenter", (e) => {
    if (e.pointerType === "mouse") { pausedByPointer = true; stop(); }
  });
  carousel.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") { pausedByPointer = false; start(); }
  });

  // Pause hanya untuk fokus keyboard (bukan fokus akibat klik mouse)
  carousel.addEventListener("focusin", (e) => {
    if (e.target.matches(":focus-visible")) { pausedByFocus = true; stop(); }
  });
  carousel.addEventListener("focusout", () => { pausedByFocus = false; start(); });
  carousel.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { prev(); start(); }
    else if (e.key === "ArrowRight") { next(); start(); }
  });

  // Geser manual: sentuh dan mouse, gambar mengikuti jari/kursor
  let startX = 0;
  let dragId = null;
  viewport.addEventListener("dragstart", (e) => e.preventDefault());
  viewport.addEventListener("pointerdown", (e) => {
    if (e.target.closest(".arrow")) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    normalize();
    dragId = e.pointerId;
    startX = e.clientX;
    moved = false;
    dragging = true;
    stop();
  });
  viewport.addEventListener("pointermove", (e) => {
    if (e.pointerId !== dragId) return;
    const dx = e.clientX - startX;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      viewport.classList.add("dragging");
      track.classList.add("dragging");
      try { viewport.setPointerCapture(dragId); } catch (_) { /* abaikan */ }
    }
    if (moved) {
      const off = index === 0 && dx > 0 ? dx * 0.3 : dx; // tahanan di ujung awal
      track.style.transform = "translate3d(calc(" + (-index * 100) + "% + " + off + "px),0,0)";
    }
  });
  function endDrag(e, cancelled) {
    if (e.pointerId !== dragId) return;
    const dx = e.clientX - startX;
    const threshold = Math.min(80, viewport.clientWidth * 0.12);
    try { viewport.releasePointerCapture(dragId); } catch (_) { /* abaikan */ }
    dragId = null;
    dragging = false;
    viewport.classList.remove("dragging");
    track.classList.remove("dragging");
    if (moved) {
      if (!cancelled && dx < -threshold) next();
      else if (!cancelled && dx > threshold) prev();
      else move(true); // kembali ke posisi semula
    }
    start(); // setelah digeser, slide otomatis lanjut lagi
  }
  viewport.addEventListener("pointerup", (e) => endDrag(e, false));
  viewport.addEventListener("pointercancel", (e) => endDrag(e, true));

  document.addEventListener("visibilitychange", start);

  move(false);
  start();

  /* ---------- Lightbox: klik gambar portfolio untuk memperbesar ---------- */
  const lightbox = $("#lightbox");
  const lightboxImg = $("#lightboxImg");
  track.addEventListener("click", (e) => {
    const img = e.target.closest("img");
    if (!img || moved || typeof lightbox.showModal !== "function") return;
    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt || "Pratinjau project";
    lightboxOpen = true;
    stop();
    lightbox.showModal();
  });
  lightbox.addEventListener("click", (e) => { if (e.target === lightbox || e.target.closest("[data-close]")) lightbox.close(); });
  lightbox.addEventListener("close", () => { lightboxOpen = false; start(); });

  /* =========================================================
     KATALOG -> FORM
     ========================================================= */
  const form = $("#orderForm");
  const serviceChip = $("#serviceChip");
  const serviceChipText = $("#serviceChipText");
  const jenisSel = $("#jenis");
  let selectedService = "";

  function setService(name, type) {
    selectedService = name;
    if (name) {
      serviceChipText.textContent = name;
      serviceChip.hidden = false;
      if (type) jenisSel.value = type;
    } else {
      serviceChip.hidden = true;
    }
  }

  $$(".service").forEach((card) => {
    $(".pick", card).addEventListener("click", () => {
      setService(card.dataset.service, card.dataset.type);
      clearError(jenisSel);
      $("#pesan").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
      setTimeout(() => $("#nama").focus({ preventScroll: true }), reduceMotion ? 0 : 600);
    });
  });
  $("#serviceChipClear").addEventListener("click", () => setService("", ""));

  /* =========================================================
     VALIDASI FORM
     ========================================================= */
  function errEl(name) { return $('.err[data-for="' + name + '"]', form); }

  function setError(input, msg) {
    const name = input.name;
    const box = errEl(name);
    const field = input.closest(".field");
    if (field) field.classList.add("has-error");
    if (box) box.textContent = msg;
    input.setAttribute("aria-invalid", "true");
  }
  function clearError(input) {
    const box = errEl(input.name);
    const field = input.closest(".field");
    if (field) field.classList.remove("has-error");
    if (box) box.textContent = "";
    input.removeAttribute("aria-invalid");
  }

  // Ubah nomor lokal (08..., 8..., +62...) menjadi format internasional 62...
  function normalizePhone(raw) {
    let d = String(raw).replace(/\D/g, "");
    if (d.startsWith("0")) d = "62" + d.slice(1);
    else if (d.startsWith("8")) d = "62" + d;
    return d;
  }

  function isValidUrl(v) {
    try { const u = new URL(v); return u.protocol === "http:" || u.protocol === "https:"; }
    catch (_) { return false; }
  }

  function validate() {
    const bad = [];
    const f = form.elements;
    const text = (el) => el.value.trim();

    const rules = [
      [f.nama, () => text(f.nama).length >= 2, "Isi nama pemesan (minimal 2 huruf)."],
      [f.wa, () => /^62[1-9]\d{7,12}$/.test(normalizePhone(f.wa.value)), "Masukkan nomor WhatsApp yang valid, contoh 08123456789."],
      [f.jenis, () => f.jenis.value !== "", "Pilih jenis pesanan."],
      [f.project, () => text(f.project).length >= 2, "Isi nama project atau usaha."],
      [f.deskripsi, () => text(f.deskripsi).length >= 15, "Jelaskan kebutuhan project minimal 15 karakter."],
      [f.budget, () => f.budget.value !== "", "Pilih kisaran budget."],
      [f.target, () => f.target.value !== "", "Pilih target pengerjaan."]
    ];
    rules.forEach(([el, ok, msg]) => {
      if (ok()) clearError(el); else { setError(el, msg); bad.push(el); }
    });

    const firstCheck = $('input[name="fitur"]', form);
    if ($$('input[name="fitur"]:checked', form).length === 0) {
      setError(firstCheck, "Pilih minimal satu fitur.");
      bad.push(firstCheck);
    } else clearError(firstCheck);

    const ref = f.referensi;
    if (text(ref) && !isValidUrl(text(ref))) { setError(ref, "Link harus diawali http:// atau https://"); bad.push(ref); }
    else clearError(ref);

    // urutkan sesuai posisi di halaman agar fokus ke kolom paling atas
    bad.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
    return bad;
  }

  // hapus pesan error saat pengguna mulai memperbaiki
  form.addEventListener("input", (e) => {
    const t = e.target;
    if (t.name && t.closest(".field")?.classList.contains("has-error")) clearError(t);
    if (t.name === "fitur") clearError($('input[name="fitur"]', form));
    hideAlert();
  });
  form.addEventListener("change", (e) => {
    if (e.target.name === "fitur") clearError($('input[name="fitur"]', form));
  });

  const alertEl = $("#formAlert");
  function showAlert(msg) { alertEl.textContent = msg; alertEl.hidden = false; }
  function hideAlert() { alertEl.hidden = true; }

  /* =========================================================
     PESAN WHATSAPP
     ========================================================= */
  function buildMessage() {
    const f = form.elements;
    const v = (el) => el.value.trim();
    const fitur = $$('input[name="fitur"]:checked', form).map((c) => c.value);

    const lines = [
      "*ORDER BARU — PIXELCRAFT*",
      "",
      "*Nama:* " + v(f.nama),
      "*WhatsApp:* " + normalizePhone(f.wa.value),
      "*Jenis pesanan:* " + f.jenis.value,
      "*Nama project/usaha:* " + v(f.project)
    ];
    if (selectedService) lines.push("*Layanan diminati:* " + selectedService);
    lines.push(
      "",
      "*Fitur yang dibutuhkan:*",
      ...fitur.map((x) => "• " + x),
      "",
      "*Deskripsi kebutuhan:*",
      v(f.deskripsi),
      "",
      "*Budget:* " + f.budget.value,
      "*Target pengerjaan:* " + f.target.value,
      "*Referensi desain:* " + (v(f.referensi) || "-"),
      "*Catatan tambahan:* " + (v(f.catatan) || "-"),
      "",
      "Mohon dikonfirmasi harga dan estimasi waktunya. Terima kasih."
    );
    return lines.join("\n");
  }

  function adminNumberReady() { return /^62\d{8,14}$/.test(ADMIN_WHATSAPP); }

  function openWhatsApp(message) {
    const url = "https://wa.me/" + ADMIN_WHATSAPP + "?text=" + encodeURIComponent(message);
    // tautan sementara: lebih andal daripada window.open di Safari/iOS
    const a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    hideAlert();

    const bad = validate();
    if (bad.length) {
      showAlert("Ada " + bad.length + " kolom yang perlu dilengkapi atau diperbaiki.");
      bad[0].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      bad[0].focus({ preventScroll: true });
      return;
    }

    if (!adminNumberReady()) {
      showAlert("Nomor WhatsApp admin belum diatur. Pemilik website perlu mengisi ADMIN_WHATSAPP di js/script.js.");
      return;
    }

    openWhatsApp(buildMessage());
    toast("Membuka WhatsApp dengan pesan order…");
  });

  /* =========================================================
     FITUR TAMBAHAN
     ========================================================= */

  /* ---------- Filter katalog ---------- */
  const filterBtns = $$(".filter");
  filterBtns.forEach((btn) => btn.addEventListener("click", () => {
    const g = btn.dataset.filter;
    filterBtns.forEach((b) => {
      const on = b === btn;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", String(on));
    });
    $$(".service").forEach((card) => {
      const show = g === "all" || card.dataset.group === g;
      card.hidden = !show;
      if (show) {
        card.classList.add("in");
        card.style.transitionDelay = "0ms";
        card.classList.remove("pop");
        void card.offsetWidth;
        card.classList.add("pop");
      }
    });
  }));

  /* ---------- Penghitung karakter deskripsi ---------- */
  const desc = $("#deskripsi");
  const descCount = $("#descCount");
  const updateCount = () => { descCount.textContent = desc.value.length; };
  desc.addEventListener("input", updateCount);

  /* ---------- Draft form tersimpan otomatis (di perangkat ini) ---------- */
  const DRAFT_KEY = "pixelcraft-draft-v1";
  const draftState = $("#draftState");
  const TEXT_FIELDS = ["nama", "wa", "jenis", "project", "deskripsi", "budget", "target", "referensi", "catatan"];
  let draftTimer;

  function saveDraft() {
    try {
      const data = { service: selectedService, fitur: $$('input[name="fitur"]:checked', form).map((c) => c.value) };
      TEXT_FIELDS.forEach((n) => { data[n] = form.elements[n].value; });
      localStorage.setItem(DRAFT_KEY, JSON.stringify(data));
      draftState.textContent = "Draft tersimpan otomatis di perangkat ini.";
    } catch (_) { draftState.textContent = ""; }
  }
  function queueSave() { clearTimeout(draftTimer); draftTimer = setTimeout(saveDraft, 400); }
  form.addEventListener("input", queueSave);
  form.addEventListener("change", queueSave);
  serviceChip.addEventListener("click", queueSave);
  $$(".service .pick").forEach((b) => b.addEventListener("click", queueSave));

  function restoreDraft() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      TEXT_FIELDS.forEach((n) => { if (typeof data[n] === "string") form.elements[n].value = data[n]; });
      (data.fitur || []).forEach((v) => {
        const box = $$('input[name="fitur"]', form).find((c) => c.value === v);
        if (box) box.checked = true;
      });
      if (data.service) setService(data.service, "");
      updateCount();
    } catch (_) { /* draft rusak, abaikan */ }
  }
  restoreDraft();

  // Kosongkan form
  $("#resetBtn").addEventListener("click", () => {
    form.reset();
    $$("input, select, textarea", form).forEach((el) => { if (el.name) clearError(el); });
    setService("", "");
    hideAlert();
    updateCount();
    try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* abaikan */ }
    toast("Form dikosongkan.");
  });

  /* ---------- Pratinjau & salin pesan ---------- */
  const previewDlg = $("#previewDlg");
  const previewText = $("#previewText");
  $("#previewBtn").addEventListener("click", () => {
    hideAlert();
    const bad = validate();
    if (bad.length) {
      showAlert("Lengkapi dulu " + bad.length + " kolom agar pratinjau pesan bisa dibuat.");
      bad[0].scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
      bad[0].focus({ preventScroll: true });
      return;
    }
    previewText.textContent = buildMessage();
    previewDlg.showModal();
  });
  $("#closePreview").addEventListener("click", () => previewDlg.close());
  previewDlg.addEventListener("click", (e) => { if (e.target === previewDlg) previewDlg.close(); });

  $("#copyMsg").addEventListener("click", async () => {
    const text = previewText.textContent;
    try {
      await navigator.clipboard.writeText(text);
      toast("Pesan disalin.");
    } catch (_) {
      const ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand("copy"); } catch (__) { /* abaikan */ }
      ta.remove();
      toast(ok ? "Pesan disalin." : "Gagal menyalin, salin manual dari kotak pesan.");
    }
  });

  /* ---------- Progress baca, tombol ke atas, menu aktif ---------- */
  const progress = $("#progress");
  const toTop = $("#toTop");
  let ticking = false;
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const y = window.scrollY;
    progress.style.transform = "scaleX(" + (max > 0 ? Math.min(1, y / max) : 0) + ")";
    toTop.classList.toggle("show", y > 700);
    ticking = false;
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
  toTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" }));

  if ("IntersectionObserver" in window) {
    const links = $$('.nav a[href^="#"]');
    const secs = ["portfolio", "layanan", "pesan", "proses", "faq"].map((id) => document.getElementById(id)).filter(Boolean);
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((a) => {
          const on = a.getAttribute("href") === "#" + en.target.id;
          a.classList.toggle("active", on);
          if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    secs.forEach((sec) => spy.observe(sec));
  }
})();
