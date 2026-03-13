const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const HEADER_OFFSET = 84;

const products = [
  {
    id: "Resin",
    name: "Resin",
    
    uses: ["Disinfection (water treatment)", "Bleaching & cleaning", "Odor control"],
    notes: "Indicated strengths vary; specify required concentration in your inquiry.",
  },
  {
    id: "hydrochloric-acid",
    name: "Hydrochloric Acid (HCl)",
    
    uses: ["Pickling & descaling", "pH adjustment", "Process cleaning"],
    notes: "Clearly mention % strength and intended application for the right recommendation.",
  },
  {
    id: "sulfuric-acid",
    name: "Sulfuric Acid (H₂SO₄)",
    
    uses: ["Battery & industrial processes", "pH control", "Chemical manufacturing"],
    notes: "Packaging and handling depend on concentration and transport compliance.",
  },
  {
    id: "caustic-soda",
    name: "Caustic Soda (NaOH)",
    
    uses: ["Soap & detergents", "pH adjustment", "Cleaning & processing"],
    notes: "Specify form (flakes/pearls) and purity requirements.",
  },
  {
    id: "hydrogen-peroxide",
    name: "Hydrogen Peroxide (H₂O₂)",
    
    uses: ["Oxidation", "Water treatment support", "Cleaning applications"],
    notes: "Strength/grade depends on use-case; confirm required % and stabilization needs.",
  },
  {
    id: "citric-acid",
    name: "Citric Acid",
    
    uses: ["Buffering & chelation", "Lab preparations", "Cleaning & descaling"],
    notes: "Tell us the intended use so we can suggest the right grade.",
  },
  {
    id: "isopropyl-alcohol",
    name: "Isopropyl Alcohol (IPA)",
    
    uses: ["Surface cleaning", "Lab use", "General solvent applications"],
    notes: "Flammable liquid—ensure proper storage and compliance during transport.",
  },
  {
    id: "urea",
    name: "Urea",
    
    uses: ["Fertilizer applications", "Nitrogen supplementation"],
    notes: "Availability may vary seasonally; bulk orders supported.",
  },
  {
    id: "sop",
    name: "Sulphate of Potash (SOP)",
    
    uses: ["Fertilizer for sensitive crops", "Potassium & sulphur supplementation"],
    notes: "Share crop and acreage for a better recommendation.",
  },
];

const categoryLabel = {
  all: "All",
  industrial: "Industrial",
  laboratory: "Laboratory",
  agriculture: "Agriculture",
  water: "Water Treatment",
};

function normalize(str) {
  return (str ?? "").toString().trim().toLowerCase();
}

function setActiveChip(groupRoot, filter) {
  $$(".chip", groupRoot).forEach((btn) => btn.classList.toggle("is-active", btn.dataset.filter === filter));
}

function renderProducts({ filter = "all", query = "" } = {}) {
  const grid = $("#products-grid");
  const empty = $("#empty-state");

  const q = normalize(query);
  const filtered = products.filter((p) => {
    const matchesFilter = filter === "all" ? true : p.category === filter;
    const hay = normalize(`${p.name} ${p.grade} ${categoryLabel[p.category]}`);
    const matchesQuery = q ? hay.includes(q) : true;
    return matchesFilter && matchesQuery;
  });

  grid.innerHTML = filtered
    .map((p) => {
      return `
        <article class="card" data-product-id="${p.id}">
          <div class="card__inner">
            <div class="card__titleRow">
              <div class="card__title">${p.name}</div>
              
            </div>
            <div class="card__meta">
              
              
            </div>
            <div class="card__actions">
              
              
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  empty.hidden = filtered.length > 0;
}

function openProductModal(productId) {
  const modal = $("#product-modal");
  const p = products.find((x) => x.id === productId);
  if (!p || !modal) return;

  $("#modal-title").textContent = p.name;
  $("#modal-subtitle").textContent = `${categoryLabel[p.category]} • ${p.grade}`;
  $("#modal-notes").textContent = p.notes;

  const uses = $("#modal-uses");
  uses.innerHTML = p.uses.map((u) => `<li>${u}</li>`).join("");

  const packaging = $("#modal-packaging");
  packaging.innerHTML = p.packaging.map((pk) => `<li>${pk}</li>`).join("");

  const cta = $("#modal-cta");
  cta.href = "#contact";
  cta.dataset.prefill = productId;

  if (typeof modal.showModal === "function") {
    modal.showModal();
  } else {
    modal.setAttribute("open", "true");
  }
}

function closeMenu() {
  document.body.classList.remove("menu-open");
  const toggle = $(".nav__toggle");
  if (toggle) toggle.setAttribute("aria-expanded", "false");
}

function openMenu() {
  document.body.classList.add("menu-open");
  const toggle = $(".nav__toggle");
  if (toggle) toggle.setAttribute("aria-expanded", "true");
}

function scrollToHash(hash) {
  const id = (hash || "").replace("#", "");
  const el = id ? document.getElementById(id) : null;
  if (!el) return;

  const y = el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top: y, behavior: "smooth" });
}

function showToast({ title, message } = {}) {
  const toast = $("#toast");
  if (!toast) return;
  $("#toast-title").textContent = title ?? "Done";
  $("#toast-msg").textContent = message ?? "";
  toast.hidden = false;
  toast.dataset.visible = "true";

  window.clearTimeout(showToast._t);
  showToast._t = window.setTimeout(() => {
    toast.hidden = true;
    toast.dataset.visible = "false";
  }, 3500);
}

function validateField(field) {
  const wrap = field.closest(".field");
  const error = wrap ? $(".field__error", wrap) : null;
  if (!error) return true;

  let msg = "";
  if (field.validity.valueMissing) msg = "This field is required.";
  else if (field.validity.typeMismatch) msg = "Please enter a valid value.";
  else if (field.validity.tooShort) msg = `Please enter at least ${field.minLength} characters.`;

  error.textContent = msg;
  return !msg;
}

function setActiveNav(sectionId) {
  $$(".nav__link").forEach((a) => a.classList.toggle("is-active", a.dataset.navLink === sectionId));
}

function setupActiveSectionObserver() {
  const sections = $$("[data-section]");
  if (!sections.length) return;

  const obs = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((e) => e.isIntersecting)
        .sort((a, b) => (b.intersectionRatio ?? 0) - (a.intersectionRatio ?? 0))[0];
      if (visible?.target?.dataset?.section) setActiveNav(visible.target.dataset.section);
    },
    {
      root: null,
      threshold: [0.25, 0.45, 0.65],
      rootMargin: `-${HEADER_OFFSET}px 0px -55% 0px`,
    }
  );

  sections.forEach((s) => obs.observe(s));
}

function setupPricingToggle() {
  const btn = $("#pricing-toggle");
  if (!btn) return;

  const prices = {
    retail: { starter: "1,499", business: "3,999", enterprise: "9,999" },
    wholesale: { starter: "999", business: "2,499", enterprise: "6,999" },
  };

  const apply = (mode) => {
    $$("[data-price]").forEach((el) => {
      const key = el.dataset.price;
      el.textContent = prices[mode][key];
    });
  };

  btn.addEventListener("click", () => {
    const isWholesale = btn.getAttribute("aria-pressed") === "true";
    const next = !isWholesale;
    btn.setAttribute("aria-pressed", next ? "true" : "false");
    apply(next ? "wholesale" : "retail");
    showToast({
      title: "Pricing updated",
      message: next ? "Showing wholesale starting prices." : "Showing retail starting prices.",
    });
  });
}

function setupContactForm() {
  const form = $("#contact-form");
  if (!form) return;

  const fields = $$("input, select, textarea", form);
  fields.forEach((f) => f.addEventListener("input", () => validateField(f)));
  fields.forEach((f) => f.addEventListener("blur", () => validateField(f)));

  const maybePrefillFromHash = () => {
    const modalCta = $("#modal-cta");
    const pid = modalCta?.dataset?.prefill;
    if (!pid) return;
    const p = products.find((x) => x.id === pid);
    if (!p) return;

    const interest = $("select[name='interest']", form);
    const message = $("textarea[name='message']", form);

    if (interest && !interest.value) interest.value = p.category;
    if (message && !message.value) {
      message.value = `${p.name} — please share available grades, pricing, and delivery timeline.`;
    }
    delete modalCta.dataset.prefill;
  };

  window.addEventListener("hashchange", () => {
    if (location.hash === "#contact") maybePrefillFromHash();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const ok = fields.map(validateField).every(Boolean);
    if (!ok) {
      showToast({ title: "Please check the form", message: "Fix the highlighted fields and try again." });
      const firstBad = fields.find((f) => !f.checkValidity());
      firstBad?.focus?.();
      return;
    }

    const name = $("input[name='name']", form)?.value?.trim() || "Not provided";
    const email = $("input[name='email']", form)?.value?.trim() || "Not provided";
    const phone = $("input[name='phone']", form)?.value?.trim() || "Not provided";
    const interest = $("select[name='interest']", form)?.value || "Not specified";
    const message = $("textarea[name='message']", form)?.value?.trim() || "No message provided";

    const subject = encodeURIComponent(`New inquiry from ${name}`);
    const bodyLines = [
      "A new inquiry was submitted from the Aryan Traders website:",
      "",
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Interested in: ${categoryLabel[interest] || interest}`,
      "",
      "Message:",
      message,
    ];
    const body = bodyLines.join("\n");
    const payload = {
      name,
      email,
      phone,
      interest,
      message,
      raw: body,
    };

    fetch("https://formspree.io/f/mykdqove", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((res) => {
        if (!res.ok) throw new Error("Request failed");
        form.reset();
        $$(".field__error", form).forEach((el) => (el.textContent = ""));
        showToast({
          title: "Inquiry sent",
          message: "Thank you. We’ve received your inquiry.",
        });
      })
      .catch(() => {
        showToast({
          title: "Something went wrong",
          message: "Please try again later or email us directly.",
        });
      });
  });

  const modal = $("#product-modal");
  if (modal) {
    modal.addEventListener("close", () => {
      if (location.hash === "#contact") maybePrefillFromHash();
    });
  }
}

function setupNav() {
  const toggle = $(".nav__toggle");
  if (toggle) {
    toggle.addEventListener("click", () => {
      const open = document.body.classList.contains("menu-open");
      if (open) closeMenu();
      else openMenu();
    });
  }

  document.addEventListener("click", (e) => {
    const target = e.target;
    if (!(target instanceof HTMLElement)) return;
    if (document.body.classList.contains("menu-open")) {
      const inNav = target.closest(".nav");
      if (!inNav) closeMenu();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeMenu();
  });

  $$(".nav__link, .nav__cta, .footer__links a, .hero__actions a").forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href") || "";
      if (!href.startsWith("#")) return;
      e.preventDefault();
      closeMenu();
      history.pushState(null, "", href);
      scrollToHash(href);
    });
  });

  if (location.hash) {
    requestAnimationFrame(() => scrollToHash(location.hash));
  }
}

function setupProductUI() {
  let filter = "all";
  let query = "";

  const allChipGroups = [$(".heroCard__chips"), $(".filters")].filter(Boolean);

  const setFilter = (next) => {
    filter = next;
    allChipGroups.forEach((g) => setActiveChip(g, next));
    renderProducts({ filter, query });
  };

  allChipGroups.forEach((root) => {
    root.addEventListener("click", (e) => {
      const btn = e.target instanceof HTMLElement ? e.target.closest(".chip") : null;
      const next = btn?.dataset?.filter;
      if (!next) return;
      setFilter(next);
      if (root.classList.contains("heroCard__chips")) {
        scrollToHash("#products");
      }
    });
  });

  const search = $("#product-search");
  if (search) {
    search.addEventListener("input", () => {
      query = search.value || "";
      renderProducts({ filter, query });
    });
  }

  const clear = $("#clear-search");
  if (clear) {
    clear.addEventListener("click", () => {
      query = "";
      if (search) search.value = "";
      renderProducts({ filter, query });
      search?.focus?.();
    });
  }

  const grid = $("#products-grid");
  if (grid) {
    grid.addEventListener("click", (e) => {
      const target = e.target;
      if (!(target instanceof HTMLElement)) return;
      const card = target.closest("[data-product-id]");
      if (!card) return;
      const productId = card.getAttribute("data-product-id");
      const action = target.closest("[data-action]")?.getAttribute("data-action");
      if (!productId) return;

      if (action === "details") {
        openProductModal(productId);
      } else if (action === "quote") {
        openProductModal(productId);
        requestAnimationFrame(() => {
          const modal = $("#product-modal");
          modal?.close?.();
          history.pushState(null, "", "#contact");
          scrollToHash("#contact");
          const cta = $("#modal-cta");
          cta.dataset.prefill = productId;
        });
      } else {
        openProductModal(productId);
      }
    });
  }

  renderProducts({ filter, query });
}

function setupToast() {
  const close = $("#toast-close");
  const toast = $("#toast");
  if (!toast || !close) return;
  close.addEventListener("click", () => {
    toast.hidden = true;
    toast.dataset.visible = "false";
  });
}

function main() {
  setupNav();
  setupProductUI();
  setupPricingToggle();
  setupContactForm();
  setupToast();
  setupActiveSectionObserver();
}

document.addEventListener("DOMContentLoaded", main);

