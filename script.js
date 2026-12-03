(() => {
  "use strict";

  // Years since the restaurant opened in 1990
  const years = document.getElementById("years");
  if (years) years.textContent = String(new Date().getFullYear() - 1990);

  // Mobile menu: toggle, close on link tap, outside tap or Escape
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("nav");
  const setMenu = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    nav.classList.toggle("open", open);
  };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => {
    if (toggle.getAttribute("aria-expanded") !== "true") return;
    if (nav.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation();
    setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Menu: one section at a time (tabs), plus a search across every dish
  const q = document.getElementById("m-q");
  const tabs = [...document.querySelectorAll(".chip")];
  const sections = [...document.querySelectorAll(".m-sec")];
  const empty = document.getElementById("m-empty");
  let current = sections[0].id;
  const show = (id, focusTab) => {
    current = id;
    tabs.forEach((t) => {
      const on = t.getAttribute("aria-controls") === id;
      t.setAttribute("aria-selected", String(on));
      t.tabIndex = on ? 0 : -1;
      if (on) {
        // Centre the active chip inside its own strip only; never scroll the page.
        const strip = t.parentElement;
        const x = t.getBoundingClientRect().left - strip.getBoundingClientRect().left + strip.scrollLeft;
        strip.scrollTo({ left: x - (strip.clientWidth - t.offsetWidth) / 2, behavior: "smooth" });
        if (focusTab) t.focus({ preventScroll: true });
      }
    });
    sections.forEach((s) => { s.hidden = s.id !== id; s.querySelectorAll(".dish").forEach((d) => d.classList.remove("hide")); });
    empty.hidden = true;
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => { q.value = ""; show(t.getAttribute("aria-controls")); });
    t.addEventListener("keydown", (e) => {
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      const next = tabs[(i + step + tabs.length) % tabs.length];
      show(next.getAttribute("aria-controls"), true);
    });
  });
  show(current);
  q.addEventListener("input", () => {
    const term = q.value.trim().toLowerCase();
    if (!term) { show(current); return; }
    tabs.forEach((t) => t.setAttribute("aria-selected", "false"));
    let shown = 0;
    sections.forEach((sec) => {
      let n = 0;
      sec.querySelectorAll(".dish").forEach((d) => {
        const hit = d.dataset.name.includes(term);
        d.classList.toggle("hide", !hit);
        if (hit) n++;
      });
      sec.hidden = n === 0;
      shown += n;
    });
    empty.hidden = shown > 0;
  });

  // Booking / event request: builds an email to the restaurant
  const form = document.getElementById("ev-form");
  const note = document.getElementById("f-note");
  const dateInput = form.querySelector('[name="date"]');
  dateInput.min = new Date().toISOString().slice(0, 10);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let firstBad = null;
    form.querySelectorAll("[required]").forEach((f) => {
      const bad = !f.value.trim();
      f.setAttribute("aria-invalid", String(bad));
      if (bad && !firstBad) firstBad = f;
    });
    if (firstBad) { note.textContent = "Please fill in the highlighted fields."; firstBad.focus(); return; }
    const d = Object.fromEntries(new FormData(form));
    const when = new Date(d.date + "T12:00").toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    const body = [
      `Request: ${d.type}`, `Date: ${when}`, `Guests: ${d.guests}`,
      `Name: ${d.name}`, `Phone: ${d.phone}`, d.email ? `Email: ${d.email}` : "",
      d.notes ? `\nNotes: ${d.notes}` : "",
    ].filter(Boolean).join("\n");
    const subject = `${d.type} request for ${d.guests} on ${when}`;
    window.location.href = `mailto:info@munaltandoori.co.uk?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    note.textContent = "Your email app should open now. If it doesn't, call us on 020 8876 3083.";
  });

  // Floating call button appears after the hero (mobile)
  const fab = document.querySelector(".call-fab");
  const hero = document.querySelector(".hero");
  new IntersectionObserver(([en]) => fab.classList.toggle("show", !en.isIntersecting)).observe(hero);
})();
