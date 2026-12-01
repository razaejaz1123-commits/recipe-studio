/* ============================================================
   TASTE CRAFT COOKING STUDIO — Standalone Workshop Add-On
   ------------------------------------------------------------
   100% self-contained module. Does NOT modify app.js, config.js,
   or api/recipe.js. Safe to remove at any time by deleting the
   <script src="workshop.js"></script> tag in index.html.
   ============================================================ */

(function () {
  "use strict";

  // Easy-to-edit Workshop Settings (update anytime without touching app.js)
  const WORKSHOP = {
    ENABLED: true,
    STUDIO_NAME: "TASTE CRAFT COOKING STUDIO",
    TITLE: "Basics of Cooking — 2-Day Practical Workshop",
    SUBTITLE: "Subcontinent Cuisine, Sweets & Desserts · Cooking Made Easy",
    DATES: "Dec 5–6, 2026",
    TIMING: "2:00 PM – 6:00 PM",
    EARLY_BIRD_NOTE: "Early Bird ends Dec 2 · Final registration closes Dec 4",
    WHATSAPP_NUMBER: "923048696910", // +92 304 8696910 (digits only for wa.me)
    WHATSAPP_DISPLAY: "+92 304 8696910",
    // Taste Craft Facebook Page URL
    FACEBOOK_URL: "https://www.facebook.com/share/18vmCRNJdE/",
    VENUE: "Jamshaid Colony, beside Rose Marriage Hall, Dr. Qadeer Khan Road (KRL Road), Rawalpindi",
    IN_PERSON_EARLY: "PKR 4,500",
    IN_PERSON_REGULAR: "PKR 5,000",
    ONLINE_EARLY: "PKR 2,000",
    ONLINE_REGULAR: "PKR 2,500"
  };

  if (!WORKSHOP.ENABLED) return;

  function escapeText(str) {
    const div = document.createElement("div");
    div.textContent = str == null ? "" : String(str);
    return div.innerHTML;
  }

  function injectStyles() {
    if (document.getElementById("tcWorkshopStyles")) return;
    const style = document.createElement("style");
    style.id = "tcWorkshopStyles";
    style.textContent = `
      /* Taste Craft Workshop Strip */
      .tc-banner-wrap {
        max-width: 1180px;
        margin: 24px auto 0;
        padding: 0 22px;
        position: relative;
        z-index: 4;
      }
      .tc-banner {
        background: linear-gradient(135deg, #0f3b28 0%, #165238 65%, #1d6646 100%);
        color: #ffffff;
        border: 1.5px solid rgba(245, 184, 65, 0.55);
        border-radius: 14px;
        padding: 12px 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 14px;
        flex-wrap: wrap;
        box-shadow: 0 6px 20px rgba(10, 45, 30, 0.22);
        font-family: var(--font-body, "Inter", system-ui, sans-serif);
      }
      .tc-banner-left {
        display: flex;
        align-items: center;
        gap: 12px;
        flex: 1 1 320px;
      }
      .tc-badge {
        background: #f5b841;
        color: #0e2e20;
        font-size: 11px;
        font-weight: 800;
        letter-spacing: 0.6px;
        padding: 4px 10px;
        border-radius: 999px;
        white-space: nowrap;
        text-transform: uppercase;
      }
      .tc-banner-text {
        font-size: 13.5px;
        line-height: 1.45;
      }
      .tc-banner-text strong {
        color: #fde68a;
        font-weight: 700;
      }
      .tc-banner-actions {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tc-btn-gold {
        background: #f5b841;
        color: #0e2e20;
        border: none;
        border-radius: 999px;
        padding: 7px 15px;
        font-size: 13px;
        font-weight: 700;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: transform 0.15s ease, background 0.15s ease;
      }
      .tc-btn-gold:hover { background: #fbbf24; transform: translateY(-1px); }
      .tc-btn-outline {
        background: rgba(255, 255, 255, 0.12);
        color: #ffffff;
        border: 1px solid rgba(255, 255, 255, 0.35);
        border-radius: 999px;
        padding: 7px 14px;
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        transition: background 0.15s ease;
      }
      .tc-btn-outline:hover { background: rgba(255, 255, 255, 0.22); }
      .tc-close-strip {
        background: transparent;
        border: none;
        color: rgba(255, 255, 255, 0.75);
        font-size: 16px;
        cursor: pointer;
        padding: 4px 6px;
        line-height: 1;
        border-radius: 50%;
      }
      .tc-close-strip:hover { color: #fff; background: rgba(255, 255, 255, 0.14); }

      /* Workshop Modal */
      .tc-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.68);
        backdrop-filter: blur(4px);
        z-index: 1500;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
      }
      .tc-modal-backdrop.hidden { display: none !important; }
      .tc-modal {
        background: var(--card, #ffffff);
        color: var(--ink, #1f2937);
        border-radius: 18px;
        max-width: 720px;
        width: 100%;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        overflow: hidden;
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.35);
        font-family: var(--font-body, "Inter", system-ui, sans-serif);
      }
      .tc-modal-head {
        background: linear-gradient(135deg, #0f3b28 0%, #165238 100%);
        color: #ffffff;
        padding: 20px 22px;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
        border-bottom: 3px solid #f5b841;
      }
      .tc-modal-kicker {
        font-size: 11px;
        font-weight: 700;
        letter-spacing: 1px;
        color: #fde68a;
        text-transform: uppercase;
        margin-bottom: 4px;
      }
      .tc-modal-head h3 {
        margin: 0;
        font-size: 21px;
        font-family: var(--font-display, Georgia, serif);
      }
      .tc-modal-sub {
        margin: 4px 0 0;
        font-size: 13.5px;
        color: rgba(255, 255, 255, 0.88);
      }
      .tc-modal-x {
        background: rgba(255, 255, 255, 0.14);
        border: none;
        color: #fff;
        width: 34px;
        height: 34px;
        border-radius: 50%;
        font-size: 17px;
        cursor: pointer;
        flex-shrink: 0;
      }
      .tc-modal-x:hover { background: rgba(255, 255, 255, 0.25); }
      .tc-modal-body {
        padding: 20px 22px;
        overflow-y: auto;
        flex: 1;
      }
      .tc-chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 16px;
      }
      .tc-chip {
        background: var(--bg-soft, #f3f4f6);
        color: var(--ink, #1f2937);
        font-size: 12.5px;
        font-weight: 600;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid rgba(15, 59, 40, 0.15);
      }
      .tc-section-title {
        font-size: 14px;
        font-weight: 700;
        margin: 14px 0 10px;
        color: #0f3b28;
        text-transform: uppercase;
        letter-spacing: 0.4px;
      }
      [data-theme="dark"] .tc-section-title { color: #fde68a; }
      .tc-menu-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
        gap: 10px;
      }
      .tc-menu-card {
        background: var(--bg, #f9fafb);
        border: 1px solid rgba(15, 59, 40, 0.15);
        border-radius: 12px;
        padding: 12px 14px;
      }
      .tc-menu-card h4 {
        margin: 0 0 4px;
        font-size: 14.5px;
        font-weight: 700;
      }
      .tc-menu-card p {
        margin: 0;
        font-size: 13px;
        color: var(--ink-soft, #4b5563);
        line-height: 1.45;
      }
      .tc-pricing-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
        gap: 12px;
        margin-top: 8px;
      }
      .tc-price-card {
        border: 1.5px solid #165238;
        border-radius: 12px;
        padding: 14px;
        background: var(--bg, #f9fafb);
      }
      .tc-price-mode {
        font-size: 13px;
        font-weight: 800;
        text-transform: uppercase;
        color: #165238;
        letter-spacing: 0.5px;
      }
      [data-theme="dark"] .tc-price-mode { color: #fde68a; }
      .tc-price-amt {
        font-size: 22px;
        font-weight: 800;
        margin: 6px 0 2px;
        color: #c2571b;
      }
      .tc-price-note {
        font-size: 12.5px;
        color: var(--ink-soft, #4b5563);
        line-height: 1.45;
      }
      .tc-perks {
        margin-top: 14px;
        padding: 12px 14px;
        border-radius: 12px;
        background: rgba(245, 184, 65, 0.14);
        border: 1px dashed #d97706;
        font-size: 13px;
        line-height: 1.5;
      }
      .tc-practice-row {
        display: flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .tc-practice-pill {
        background: var(--brand-soft, #fbe9d9);
        color: var(--brand-dark, #9a3f0e);
        border: 1px solid rgba(194, 87, 27, 0.3);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 12.5px;
        font-weight: 600;
        cursor: pointer;
      }
      .tc-practice-pill:hover { filter: brightness(0.95); }
      .tc-modal-foot {
        padding: 14px 22px;
        background: var(--bg-soft, #f3f4f6);
        border-top: 1px solid rgba(0, 0, 0, 0.08);
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 10px;
        flex-wrap: wrap;
      }
      .tc-wa-btn {
        background: #25D366;
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 10px 18px;
        font-size: 13.5px;
        font-weight: 700;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        cursor: pointer;
      }
      .tc-wa-btn:hover { background: #1ea853; }
      .tc-fb-btn {
        background: #1877f2;
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 10px 18px;
        font-size: 13.5px;
        font-weight: 700;
        text-decoration: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        cursor: pointer;
      }
      .tc-fb-btn:hover { background: #1464cc; }

      @media print {
        .tc-banner-wrap, .tc-modal-backdrop { display: none !important; }
      }
    `;
    document.head.appendChild(style);
  }

  function buildWhatsAppUrl() {
    const msg = `Assalam-o-Alaikum Taste Craft! I visited Recipe Studio and would like details / registration for the ${WORKSHOP.TITLE} (${WORKSHOP.DATES}).`;
    return `https://wa.me/${WORKSHOP.WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
  }

  function openWorkshopModal() {
    const modal = document.getElementById("tcWorkshopModal");
    if (modal) modal.classList.remove("hidden");
  }

  function closeWorkshopModal() {
    const modal = document.getElementById("tcWorkshopModal");
    if (modal) modal.classList.add("hidden");
  }

  function tryOpenRecipe(dishName, emoji) {
    closeWorkshopModal();
    if (typeof window.openRecipe === "function") {
      window.openRecipe(dishName, emoji);
    } else {
      window.location.href = `?recipe=${encodeURIComponent(dishName)}`;
    }
  }

  function renderBanner() {
    if (sessionStorage.getItem("tc_banner_dismissed") === "1") return;
    const tabs = document.getElementById("categoryTabs");
    if (!tabs || !tabs.parentNode) return;

    const wrap = document.createElement("aside");
    wrap.className = "tc-banner-wrap no-print";
    wrap.id = "tcWorkshopBanner";
    wrap.setAttribute("aria-label", "Taste Craft Cooking Workshop");

    const fbBtnHtml = WORKSHOP.FACEBOOK_URL
      ? `<a class="tc-btn-outline" href="${escapeText(WORKSHOP.FACEBOOK_URL)}" target="_blank" rel="noopener">📘 Facebook</a>`
      : "";

    wrap.innerHTML = `
      <div class="tc-banner">
        <div class="tc-banner-left">
          <span class="tc-badge">🎓 Live Workshop</span>
          <div class="tc-banner-text">
            <strong>${escapeText(WORKSHOP.STUDIO_NAME)}:</strong> ${escapeText(WORKSHOP.TITLE)} (${escapeText(WORKSHOP.DATES)}) · Rawalpindi &amp; Live Online from <strong>${escapeText(WORKSHOP.ONLINE_EARLY)}</strong>
          </div>
        </div>
        <div class="tc-banner-actions">
          <button type="button" class="tc-btn-gold" id="tcViewWorkshopBtn">📋 Menu &amp; Details</button>
          <a class="tc-btn-outline" href="${escapeText(buildWhatsAppUrl())}" target="_blank" rel="noopener">💬 WhatsApp Register</a>
          ${fbBtnHtml}
          <button type="button" class="tc-close-strip" id="tcDismissBannerBtn" aria-label="Dismiss banner" title="Hide">✕</button>
        </div>
      </div>
    `;

    tabs.parentNode.insertBefore(wrap, tabs.nextSibling);

    document.getElementById("tcViewWorkshopBtn").addEventListener("click", openWorkshopModal);
    document.getElementById("tcDismissBannerBtn").addEventListener("click", () => {
      wrap.remove();
      try { sessionStorage.setItem("tc_banner_dismissed", "1"); } catch {}
    });
  }

  function renderModal() {
    if (document.getElementById("tcWorkshopModal")) return;
    const backdrop = document.createElement("div");
    backdrop.id = "tcWorkshopModal";
    backdrop.className = "tc-modal-backdrop hidden no-print";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "tcModalTitle");

    const fbLinkHtml = WORKSHOP.FACEBOOK_URL
      ? `<a class="tc-fb-btn" href="${escapeText(WORKSHOP.FACEBOOK_URL)}" target="_blank" rel="noopener">📘 Visit TASTE CRAFT on Facebook</a>`
      : "";

    backdrop.innerHTML = `
      <div class="tc-modal">
        <div class="tc-modal-head">
          <div>
            <div class="tc-modal-kicker">${escapeText(WORKSHOP.STUDIO_NAME)}</div>
            <h3 id="tcModalTitle">${escapeText(WORKSHOP.TITLE)}</h3>
            <p class="tc-modal-sub">${escapeText(WORKSHOP.SUBTITLE)}</p>
          </div>
          <button type="button" class="tc-modal-x" id="tcCloseModalBtn" aria-label="Close">✕</button>
        </div>

        <div class="tc-modal-body">
          <div class="tc-chips">
            <span class="tc-chip">📅 ${escapeText(WORKSHOP.DATES)}</span>
            <span class="tc-chip">⏰ ${escapeText(WORKSHOP.TIMING)}</span>
            <span class="tc-chip">👨‍👩‍👧‍👦 Men &amp; Women (Family-Friendly)</span>
            <span class="tc-chip">🍽️ Complimentary Dining (In-Person)</span>
          </div>

          <div class="tc-section-title">8-Dish Practical Menu</div>
          <div class="tc-menu-grid">
            <div class="tc-menu-card">
              <h4>🥘 Curries &amp; Fundamentals</h4>
              <p>Kitchen tips, spice control, <strong>Chicken Karahi</strong> &amp; <strong>White Handi</strong></p>
            </div>
            <div class="tc-menu-card">
              <h4>🍚 Rice Mastery</h4>
              <p><strong>Chicken Biryani</strong> (with Secret Masala), <strong>Yakhni Pulao</strong> &amp; <strong>Chinese Rice</strong></p>
            </div>
            <div class="tc-menu-card">
              <h4>🍮 Sweets &amp; Desserts</h4>
              <p><strong>Shahi Mutanjan</strong>, <strong>Traditional Zarda</strong> &amp; <strong>Assorted Halwas</strong></p>
            </div>
            <div class="tc-menu-card">
              <h4>✨ Dawat Prep &amp; Guides</h4>
              <p>Time-saving prep systems, restaurant plating &amp; PDF Cookbook / Recipe Guides</p>
            </div>
          </div>

          <div class="tc-practice-row">
            <span style="font-size:12.5px;font-weight:600;color:var(--ink-soft,#555);">Preview workshop dishes on Recipe Studio:</span>
            <button type="button" class="tc-practice-pill" data-dish="Chicken Karahi" data-emoji="🥘">🥘 Chicken Karahi</button>
            <button type="button" class="tc-practice-pill" data-dish="Chicken Biryani" data-emoji="🍚">🍚 Chicken Biryani</button>
          </div>

          <div class="tc-section-title">Registration Modes &amp; Fees (${escapeText(WORKSHOP.EARLY_BIRD_NOTE)})</div>
          <div class="tc-pricing-grid">
            <div class="tc-price-card">
              <div class="tc-price-mode">📍 In-Person (Rawalpindi · 15 Seats)</div>
              <div class="tc-price-amt">${escapeText(WORKSHOP.IN_PERSON_EARLY)} <small style="font-size:12px;font-weight:600;color:var(--ink-soft,#666);">Early Bird (Reg. ${escapeText(WORKSHOP.IN_PERSON_REGULAR)})</small></div>
              <div class="tc-price-note">Venue: ${escapeText(WORKSHOP.VENUE)}</div>
            </div>
            <div class="tc-price-card">
              <div class="tc-price-mode">💻 Live Online (Zoom + PDF Book)</div>
              <div class="tc-price-amt">${escapeText(WORKSHOP.ONLINE_EARLY)} <small style="font-size:12px;font-weight:600;color:var(--ink-soft,#666);">Early Bird (Reg. ${escapeText(WORKSHOP.ONLINE_REGULAR)})</small></div>
              <div class="tc-price-note">Join live from anywhere · Includes downloadable PDF Recipe Book</div>
            </div>
          </div>

          <div class="tc-perks">
            <strong>🎁 Student Perks:</strong> Register in 1 course for special discounts on all future courses · Complete 5 courses for a lifetime cooking guidance subscription!
          </div>
        </div>

        <div class="tc-modal-foot">
          ${fbLinkHtml}
          <a class="tc-wa-btn" href="${escapeText(buildWhatsAppUrl())}" target="_blank" rel="noopener">
            💬 Register on WhatsApp (${escapeText(WORKSHOP.WHATSAPP_DISPLAY)})
          </a>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    document.getElementById("tcCloseModalBtn").addEventListener("click", closeWorkshopModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeWorkshopModal();
    });
    backdrop.querySelectorAll(".tc-practice-pill").forEach((btn) => {
      btn.addEventListener("click", () => {
        tryOpenRecipe(btn.dataset.dish, btn.dataset.emoji);
      });
    });
  }

  function initWorkshop() {
    try {
      injectStyles();
      renderBanner();
      renderModal();
    } catch (err) {
      // Fail silently so main Recipe Studio app is never impacted
      console.warn("Workshop add-on skipped:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWorkshop);
  } else {
    initWorkshop();
  }
})();
