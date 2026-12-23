(() => {
  "use strict";

  // 1. Navbar elevation on scroll
  const navbar = document.querySelector(".wl-navbar");
  if (navbar) {
    const syncScroll = () => {
      navbar.classList.toggle("wl-scrolled", window.scrollY > 12);
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
  }

  // 2. Auto-dismiss flash alerts
  document.querySelectorAll(".wl-flash-alert").forEach((alertEl) => {
    const closeBtn = alertEl.querySelector(".wl-flash-close");
    let timer = setTimeout(() => alertEl.remove(), 5000);

    alertEl.addEventListener("mouseenter", () => clearTimeout(timer));
    alertEl.addEventListener("mouseleave", () => {
      timer = setTimeout(() => alertEl.remove(), 2500);
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => alertEl.remove());
    }
  });

  // 3. Horizontal category carousel arrows
  const track = document.querySelector(".wl-categories-track");
  const prevBtn = document.querySelector("[data-cat-scroll='prev']");
  const nextBtn = document.querySelector("[data-cat-scroll='next']");

  if (track && prevBtn && nextBtn) {
    const scrollAmount = 280;
    prevBtn.addEventListener("click", () => {
      track.scrollBy({ left: -scrollAmount, behavior: "smooth" });
    });
    nextBtn.addEventListener("click", () => {
      track.scrollBy({ left: scrollAmount, behavior: "smooth" });
    });
  }

  // 4. Tax toggle synchronization + persistence
  const taxSwitches = document.querySelectorAll("[data-tax-toggle]");
  if (taxSwitches.length) {
    const saved = localStorage.getItem("wl_show_tax") === "true";
    const applyTaxState = (enabled) => {
      document.body.classList.toggle("wl-show-tax", enabled);
      taxSwitches.forEach((sw) => {
        sw.checked = enabled;
      });
      document.querySelectorAll("[data-base-price]").forEach((el) => {
        const base = Number(el.dataset.basePrice || 0);
        const total = enabled ? Math.round(base * 1.18) : base;
        el.textContent = "₹" + total.toLocaleString("en-IN");
      });
    };

    applyTaxState(saved);
    taxSwitches.forEach((sw) => {
      sw.addEventListener("change", () => {
        const next = sw.checked;
        localStorage.setItem("wl_show_tax", String(next));
        applyTaxState(next);
      });
    });
  }

  // 5. Wishlist heart persistence (localStorage)
  const WISHLIST_KEY = "wl_saved_listings";
  const getSaved = () => {
    try {
      return new Set(JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]"));
    } catch {
      return new Set();
    }
  };
  const savedSet = getSaved();

  document.querySelectorAll("[data-wishlist-id]").forEach((btn) => {
    const id = btn.dataset.wishlistId;
    const icon = btn.querySelector("i");
    const syncBtn = () => {
      const isSaved = savedSet.has(id);
      btn.classList.toggle("is-saved", isSaved);
      btn.setAttribute("aria-pressed", String(isSaved));
      if (icon) {
        icon.classList.toggle("fa-solid", isSaved);
        icon.classList.toggle("fa-regular", !isSaved);
      }
    };
    syncBtn();

    btn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (savedSet.has(id)) {
        savedSet.delete(id);
      } else {
        savedSet.add(id);
      }
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(Array.from(savedSet)));
      syncBtn();
    });
  });

  // 6. Share listing URL button
  document.querySelectorAll("[data-share-btn]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const original = btn.innerHTML;
      try {
        await navigator.clipboard.writeText(window.location.href);
        btn.innerHTML = '<i class="fa-solid fa-check"></i><span>Copied</span>';
        setTimeout(() => {
          btn.innerHTML = original;
        }, 2000);
      } catch {
        btn.innerHTML = '<i class="fa-solid fa-link"></i><span>Link ready</span>';
        setTimeout(() => {
          btn.innerHTML = original;
        }, 2000);
      }
    });
  });

  // 7. Live image preview on file inputs
  document.querySelectorAll("[data-image-input]").forEach((input) => {
    const preview = document.querySelector(input.dataset.previewTarget);
    if (!preview) return;
    input.addEventListener("change", () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        preview.src = ev.target.result;
        preview.classList.remove("is-hidden");
      };
      reader.readAsDataURL(file);
    });
  });

  // 8. Password visibility toggles
  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    const target = document.querySelector(btn.dataset.togglePassword);
    if (!target) return;
    btn.addEventListener("click", () => {
      const show = target.type === "password";
      target.type = show ? "text" : "password";
      const icon = btn.querySelector("i");
      if (icon) {
        icon.classList.toggle("fa-eye", !show);
        icon.classList.toggle("fa-eye-slash", show);
      }
    });
  });

  // 9. Show page dynamic price calculator
  const calc = document.querySelector("[data-price-calc]");
  if (calc) {
    const nightRate = Number(calc.dataset.nightRate || 0);
    const checkIn = calc.querySelector("[data-checkin]");
    const checkOut = calc.querySelector("[data-checkout]");
    const nightsEl = calc.querySelector("[data-nights-label]");
    const baseEl = calc.querySelector("[data-subtotal]");
    const feeEl = calc.querySelector("[data-service-fee]");
    const taxEl = calc.querySelector("[data-tax-amount]");
    const totalEl = calc.querySelector("[data-grand-total]");

    const formatINR = (n) => "₹" + Math.round(n).toLocaleString("en-IN");

    const compute = () => {
      let nights = 2;
      if (checkIn.value && checkOut.value) {
        const diff = Math.round(
          (new Date(checkOut.value) - new Date(checkIn.value)) / (1000 * 60 * 60 * 24)
        );
        if (diff >= 1) nights = diff;
      }
      const subtotal = nightRate * nights;
      const serviceFee = Math.round(subtotal * 0.08);
      const tax = Math.round(subtotal * 0.18);
      const grand = subtotal + serviceFee + tax;

      if (nightsEl) {
        nightsEl.textContent = `${formatINR(nightRate)} × ${nights} night${nights > 1 ? "s" : ""}`;
      }
      if (baseEl) baseEl.textContent = formatINR(subtotal);
      if (feeEl) feeEl.textContent = formatINR(serviceFee);
      if (taxEl) taxEl.textContent = formatINR(tax);
      if (totalEl) totalEl.textContent = formatINR(grand);
    };

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const plusTwo = new Date(today);
    plusTwo.setDate(today.getDate() + 2);
    const toISO = (d) => {
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${d.getFullYear()}-${month}-${day}`;
    };

    if (checkIn && checkOut) {
      checkIn.min = toISO(today);
      checkIn.value = toISO(today);
      const firstCheckOut = new Date(today);
      firstCheckOut.setDate(firstCheckOut.getDate() + 1);
      checkOut.min = toISO(firstCheckOut);
      checkOut.value = toISO(plusTwo);

      checkIn.addEventListener("change", () => {
        if (!checkIn.value) {
          checkOut.min = toISO(firstCheckOut);
          compute();
          return;
        }
        const next = new Date(`${checkIn.value}T00:00:00`);
        next.setDate(next.getDate() + 1);
        checkOut.min = toISO(next);
        if (checkOut.value && checkOut.value <= checkIn.value) {
          checkOut.value = toISO(next);
        }
        compute();
      });
      checkOut.addEventListener("change", compute);
    }

    compute();
  }
})();
