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

  // Menu search: filters dishes as you type
  const q = document.getElementById("m-q");
  const sections = [...document.querySelectorAll(".m-sec")];
  const empty = document.getElementById("m-empty");
  q.addEventListener("input", () => {
    const term = q.value.trim().toLowerCase();
    let shown = 0;
    sections.forEach((sec) => {
      let n = 0;
      sec.querySelectorAll(".dish").forEach((d) => {
        const hit = !term || d.dataset.name.includes(term);
        d.classList.toggle("hide", !hit);
        if (hit) n++;
      });
      sec.classList.toggle("hide", n === 0);
      if (term) openSec(sec, n > 0);
      shown += n;
    });
    empty.hidden = shown > 0;
  });

  // On phones, menu sections open one at a time so the page stays short
  const phone = window.matchMedia("(max-width: 640px)");
  const setupAccordion = () => {
    sections.forEach((sec, i) => {
      const h = sec.querySelector("h3");
      if (phone.matches && !h.querySelector(".m-toggle")) {
        const n = sec.querySelectorAll(".dish").length;
        h.innerHTML = `<button type="button" class="m-toggle" aria-expanded="${i === 0}"><span>${h.textContent}</span><span class="m-count">${n} dishes</span></button>`;
        sec.classList.toggle("closed", i !== 0);
        h.querySelector("button").addEventListener("click", (e) => {
          const open = sec.classList.contains("closed");
          sec.classList.toggle("closed", !open);
          e.currentTarget.setAttribute("aria-expanded", String(open));
        });
      } else if (!phone.matches && h.querySelector(".m-toggle")) {
        h.textContent = h.querySelector(".m-toggle span").textContent;
        sec.classList.remove("closed");
      }
    });
  };
  const openSec = (sec, open) => {
    if (!phone.matches) return;
    sec.classList.toggle("closed", !open);
    const b = sec.querySelector(".m-toggle"); if (b) b.setAttribute("aria-expanded", String(open));
  };
  setupAccordion();
  phone.addEventListener("change", setupAccordion);

  // Highlight the menu section chip currently on screen
  const chips = [...document.querySelectorAll(".chip")];
  const chipFor = (id) => chips.find((c) => c.getAttribute("href") === "#" + id);
  const so = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    chips.forEach((c) => c.classList.remove("on"));
    const c = chipFor(en.target.id);
    if (c) { c.classList.add("on"); c.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); }
  }), { rootMargin: "-40% 0px -55% 0px" });
  sections.forEach((s) => so.observe(s));
  chips.forEach((c) => c.addEventListener("click", () => {
    if (q.value) { q.value = ""; q.dispatchEvent(new Event("input")); }
    const sec = document.querySelector(c.getAttribute("href"));
    if (sec) openSec(sec, true);
  }));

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
