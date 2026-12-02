// Munal Tandoori concept: dependency-free interactions.
(() => {
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const EMAIL = "info@munaltandoori.co.uk";

  // Header turns solid after the hero
  const nav = document.querySelector(".nav");
  const onScroll = () => nav.classList.toggle("solid", scrollY > 40);
  onScroll(); addEventListener("scroll", onScroll, { passive: true });

  // Mobile menu: toggle, close on link tap, outside tap or Escape
  const toggle = document.querySelector(".nav-toggle");
  const links = document.getElementById("nav-links");
  const setMenu = (open) => { toggle.setAttribute("aria-expanded", String(open)); links.classList.toggle("open", open); nav.classList.toggle("solid", open || scrollY > 40); };
  toggle.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  links.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", (e) => {
    if (!links.classList.contains("open") || links.contains(e.target) || toggle.contains(e.target)) return;
    e.preventDefault(); e.stopPropagation(); setMenu(false);
  }, true);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); toggle.focus(); } });

  // Reveal on scroll
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
  }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));

  // Years since 1990, always current
  document.getElementById("years").textContent = new Date().getFullYear() - 1990;

  // Stars in the sky (random but stable per visit)
  const g = document.querySelector(".stars");
  for (let i = 0; i < 70; i++) {
    const c = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    c.setAttribute("cx", Math.random() * 1440); c.setAttribute("cy", Math.random() * 330);
    c.setAttribute("r", Math.random() * 1.6 + .4);
    c.style.animationDelay = `${Math.random() * 3}s`;
    g.appendChild(c);
  }

  // Prayer flags hanging along the rope (blue, white, red, green, yellow)
  const COLORS = ["#2f5fd0", "#f7efe1", "#c0392b", "#2e8b57", "#e2a33b"];
  const row = document.querySelector(".flag-row");
  const placeFlags = () => {
    row.innerHTML = "";
    const w = row.clientWidth, n = Math.max(10, Math.round(w / 46));
    for (let i = 1; i < n; i++) {
      const t = i / n, x = t * w;
      const y = (20 + 2 * t * (1 - t) * 100) * (row.clientHeight / 120); // follows the quadratic rope curve
      const f = document.createElement("span");
      f.className = "flag";
      f.style.cssText = `left:${x - 12}px;top:${y}px;background:${COLORS[i % 5]};animation-delay:${(i % 7) * .18}s`;
      row.appendChild(f);
    }
  };
  placeFlags(); addEventListener("resize", placeFlags);

  // Gentle parallax on the mountain ridges
  if (!reduceMotion) {
    const ridges = [...document.querySelectorAll(".ridge")];
    addEventListener("scroll", () => {
      const y = Math.min(scrollY, 900);
      ridges.forEach((r, i) => { r.style.transform = `translateY(${y * (0.12 - i * 0.04)}px)`; });
    }, { passive: true });
  }

  // Party enquiry: validates, then opens a ready-to-send email
  const form = document.getElementById("party");
  const msg = form.querySelector(".form-msg");
  const date = document.getElementById("p-date");
  date.min = new Date().toISOString().slice(0, 10);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const fields = [date, document.getElementById("p-guests"), document.getElementById("p-name")];
    let ok = true;
    fields.forEach((f) => { const bad = !f.value.trim() || !f.checkValidity(); f.setAttribute("aria-invalid", String(bad)); if (bad) ok = false; });
    if (!ok) { msg.textContent = "Please fill in the date, number of guests and your name."; return; }
    const [d, n, name] = fields.map((f) => f.value.trim());
    const body = `Hello Munal Tandoori,\n\nI'd like to book a celebration.\n\nDate: ${d}\nGuests: ${n}\nName: ${name}\n\nThank you!`;
    location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(`Event booking: ${n} guests on ${d}`)}&body=${encodeURIComponent(body)}`;
    msg.textContent = "Your email app is opening with the details ready to send.";
  });
})();
