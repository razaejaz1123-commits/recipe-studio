/* ============================================================
   RECIPE STUDIO PRO — Global Checkout & License Activation
   ------------------------------------------------------------
   Self-contained module handling:
   - Header "⭐ Pro Pass" / "👑 Pro Active" button
   - Global Checkout (Gumroad / Lemon Squeezy) + Local PK WhatsApp
   - License Key / VIP Passcode verification via /api/recipe
   - Signed Pro token persistence in localStorage
   ============================================================ */

(function () {
  "use strict";

  const TOKEN_KEY = "rt_pro_token";
  const PLAN_KEY = "rt_pro_plan";

  function getProConfig() {
    return (typeof CONFIG !== "undefined" && CONFIG.PRO) ? CONFIG.PRO : { ENABLED: false };
  }

  function getToken() {
    try { return localStorage.getItem(TOKEN_KEY) || ""; } catch { return ""; }
  }

  function getPlan() {
    try { return localStorage.getItem(PLAN_KEY) || "Lifetime Pro"; } catch { return "Lifetime Pro"; }
  }

  function isPro() {
    const t = getToken();
    if (!t || !t.includes(".")) return false;
    try {
      const payload = JSON.parse(atob(t.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")));
      return Boolean(payload && payload.plan === "pro" && Date.now() < payload.exp);
    } catch {
      return false;
    }
  }

  function saveToken(token, plan) {
    try {
      localStorage.setItem(TOKEN_KEY, token);
      localStorage.setItem(PLAN_KEY, plan || "Lifetime Pro");
    } catch {}
    updateHeaderBadge();
    renderModalState();
  }

  function clearToken() {
    try {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(PLAN_KEY);
    } catch {}
    updateHeaderBadge();
    renderModalState();
  }

  function escapeStr(s) {
    const d = document.createElement("div");
    d.textContent = s == null ? "" : String(s);
    return d.innerHTML;
  }

  function injectStyles() {
    if (document.getElementById("rsProStyles")) return;
    const style = document.createElement("style");
    style.id = "rsProStyles";
    style.textContent = `
      .pro-header-btn {
        border: 1px solid rgba(255, 224, 130, 0.7);
        background: linear-gradient(135deg, #f5b841 0%, #e09619 100%);
        color: #2b1900;
        font-family: var(--font-body, system-ui, sans-serif);
        font-weight: 800;
        font-size: 13px;
        padding: 6px 14px;
        border-radius: 999px;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(0, 0, 0, 0.2);
        transition: transform 0.15s ease, filter 0.15s ease;
        display: inline-flex;
        align-items: center;
        gap: 5px;
      }
      .pro-header-btn:hover { transform: translateY(-1px); filter: brightness(1.06); }
      .pro-header-btn.active-pro {
        background: linear-gradient(135deg, #16a34a 0%, #15803d 100%);
        color: #fff;
        border-color: rgba(255, 255, 255, 0.5);
      }

      .pro-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.7);
        backdrop-filter: blur(5px);
        z-index: 2000;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 18px;
      }
      .pro-modal-backdrop.hidden { display: none !important; }
      .pro-modal-box {
        background: var(--card, #ffffff);
        color: var(--ink, #222);
        width: 100%;
        max-width: 540px;
        max-height: 90vh;
        border-radius: 20px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
      }
      .pro-modal-head {
        background: linear-gradient(135deg, #7c2d12 0%, #c2571b 60%, #e08a3c 100%);
        color: #fff;
        padding: 20px 22px;
        display: flex;
        align-items: flex-start;
        justify-content: space-between;
        gap: 12px;
      }
      .pro-modal-head h3 { margin: 0; font-size: 20px; font-family: var(--font-display, Georgia, serif); }
      .pro-modal-head p { margin: 4px 0 0; font-size: 13px; opacity: 0.92; }
      .pro-modal-close {
        background: rgba(255, 255, 255, 0.18);
        border: none;
        color: #fff;
        width: 32px;
        height: 32px;
        border-radius: 50%;
        font-size: 16px;
        cursor: pointer;
      }
      .pro-modal-body { padding: 20px 22px; overflow-y: auto; }
      .pro-reason-alert {
        background: #fff7ed;
        border: 1px solid #fdba74;
        color: #9a3412;
        padding: 10px 14px;
        border-radius: 10px;
        font-size: 13.5px;
        font-weight: 600;
        margin-bottom: 16px;
      }
      .pro-reason-alert.hidden { display: none; }
      .pro-benefits {
        list-style: none;
        padding: 0;
        margin: 0 0 18px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        font-size: 14px;
      }
      .pro-price-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: var(--bg-soft, #f7efe3);
        border: 1.5px solid var(--brand, #c2571b);
        border-radius: 14px;
        padding: 14px 16px;
        margin-bottom: 16px;
        flex-wrap: wrap;
        gap: 8px;
      }
      .pro-price-main { font-size: 24px; font-weight: 800; color: var(--brand-dark, #9a3f0e); }
      .pro-price-sub { font-size: 12.5px; color: var(--ink-soft, #666); }
      .pro-buy-stack { display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; }
      .pro-buy-global {
        background: linear-gradient(135deg, #c2571b, #9a3f0e);
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 12px 18px;
        font-size: 14.5px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
        text-decoration: none;
        display: block;
      }
      .pro-buy-global:hover { filter: brightness(1.08); }
      .pro-buy-pk {
        background: #25D366;
        color: #fff;
        border: none;
        border-radius: 999px;
        padding: 11px 18px;
        font-size: 13.5px;
        font-weight: 700;
        cursor: pointer;
        text-align: center;
        text-decoration: none;
        display: block;
      }
      .pro-buy-pk:hover { background: #1ea853; }
      .pro-divider {
        text-align: center;
        font-size: 12px;
        font-weight: 700;
        color: var(--ink-soft, #777);
        text-transform: uppercase;
        letter-spacing: 0.6px;
        margin: 14px 0 10px;
      }
      .pro-key-row { display: flex; gap: 8px; }
      .pro-key-row input {
        flex: 1;
        padding: 10px 14px;
        border: 1.5px solid #d9cbbe;
        border-radius: 10px;
        font-size: 14px;
        background: var(--bg, #fff);
        color: var(--ink, #222);
        outline: none;
      }
      .pro-key-row input:focus { border-color: var(--brand, #c2571b); }
      .pro-key-msg { margin-top: 8px; font-size: 13px; font-weight: 600; min-height: 18px; }
      .pro-key-msg.err { color: #b91c1c; }
      .pro-key-msg.ok { color: #15803d; }
      .pro-active-card {
        text-align: center;
        padding: 16px;
        background: #eafaf1;
        border: 1.5px solid #86efac;
        border-radius: 14px;
        color: #14532d;
      }
      .pro-active-card h4 { margin: 0 0 6px; font-size: 18px; }
      .pro-active-card p { margin: 0 0 14px; font-size: 13.5px; }
    `;
    document.head.appendChild(style);
  }

  function updateHeaderBadge() {
    const btn = document.getElementById("proHeaderBtn");
    if (!btn) return;
    if (isPro()) {
      btn.classList.add("active-pro");
      btn.textContent = "👑 Pro Active";
      btn.title = "Recipe Studio Lifetime Pro Activated";
    } else {
      btn.classList.remove("active-pro");
      btn.textContent = "⭐ Pro Pass";
      btn.title = "Unlock Recipe Studio Lifetime Pro";
    }
  }

  function renderHeaderButton() {
    const cfg = getProConfig();
    if (!cfg.ENABLED) return;
    const controls = document.querySelector(".header-controls");
    if (!controls || document.getElementById("proHeaderBtn")) return;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.id = "proHeaderBtn";
    btn.className = "pro-header-btn";
    btn.addEventListener("click", () => openModal(""));
    controls.appendChild(btn);
    updateHeaderBadge();
  }

  function renderModalState() {
    const activeWrap = document.getElementById("proActivePanel");
    const upgradeWrap = document.getElementById("proUpgradePanel");
    const planLabel = document.getElementById("proPlanLabel");
    if (!activeWrap || !upgradeWrap) return;

    if (isPro()) {
      activeWrap.classList.remove("hidden");
      upgradeWrap.classList.add("hidden");
      if (planLabel) planLabel.textContent = getPlan();
    } else {
      activeWrap.classList.add("hidden");
      upgradeWrap.classList.remove("hidden");
    }
  }

  function renderModal() {
    if (document.getElementById("proModalBackdrop")) return;
    const cfg = getProConfig();
    const waNum = cfg.WHATSAPP_ORDER_NUMBER || "923048696910";
    const waText = `Assalam-o-Alaikum! I would like to purchase the Recipe Studio Lifetime Pro Pass (${cfg.PRICE_PKR || "PKR 999"} Launch Offer).`;
    const waUrl = `https://wa.me/${waNum}?text=${encodeURIComponent(waText)}`;

    const backdrop = document.createElement("div");
    backdrop.id = "proModalBackdrop";
    backdrop.className = "pro-modal-backdrop hidden no-print";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");

    backdrop.innerHTML = `
      <div class="pro-modal-box">
        <div class="pro-modal-head">
          <div>
            <h3>👑 Recipe Studio — Lifetime Pro</h3>
            <p>One-time payment · Instant global access · No monthly fees</p>
          </div>
          <button type="button" class="pro-modal-close" id="proCloseBtn" aria-label="Close">✕</button>
        </div>

        <div class="pro-modal-body">
          <div id="proReasonAlert" class="pro-reason-alert hidden"></div>

          <div id="proActivePanel" class="pro-active-card hidden">
            <h4>✅ Pro Pass Active (<span id="proPlanLabel">Lifetime Pro</span>)</h4>
            <p>You have unlimited AI recipe searches, Dawat &amp; Catering scaling up to 100 servings, Smart Grocery Lists, and an ad-free experience.</p>
            <button type="button" class="btn btn-outline" id="proDeactivateBtn">Deactivate / Switch Key</button>
          </div>

          <div id="proUpgradePanel">
            <ul class="pro-benefits">
              <li>✅ <strong>Unlimited AI Recipes</strong> — Search any dish worldwide anytime</li>
              <li>✅ <strong>Commercial &amp; Dawat Scaling</strong> — Scale recipes up to <strong>100 servings</strong></li>
              <li>✅ <strong>Smart Grocery List &amp; Clean Print</strong> — Copy, print, or WhatsApp lists</li>
              <li>✅ <strong>Bilingual EN / اردو &amp; Ad-Free</strong> — Zero ad interruptions forever</li>
            </ul>

            <div class="pro-price-banner">
              <div>
                <div class="pro-price-main">
                  ${escapeStr(cfg.PRICE_USD || "$9.99")}
                  ${cfg.REGULAR_USD ? `<del style="font-size:15px;font-weight:500;color:var(--ink-soft,#777);margin-inline-start:6px;">${escapeStr(cfg.REGULAR_USD)}</del>` : ""}
                  <small style="font-size:12.5px;font-weight:700;background:#fde68a;color:#78350f;padding:2px 8px;border-radius:999px;margin-inline-start:6px;">Launch Offer</small>
                </div>
                <div class="pro-price-sub">
                  One-time lifetime access · Or <strong>${escapeStr(cfg.PRICE_PKR || "PKR 999")}</strong>
                  ${cfg.REGULAR_PKR ? `<del style="opacity:0.7;">${escapeStr(cfg.REGULAR_PKR)}</del>` : ""} in Pakistan
                </div>
              </div>
              <span style="font-size:28px;">🌍</span>
            </div>

            <div class="pro-buy-stack">
              <button type="button" class="pro-buy-global" id="proGlobalBuyBtn">
                💳 Pay Globally by Card / PayPal / Apple Pay (${escapeStr(cfg.PRICE_USD || "$9.99")})
              </button>
              <a class="pro-buy-pk" href="${escapeStr(waUrl)}" target="_blank" rel="noopener">
                💬 Pay in Pakistan via Raast / JazzCash / EasyPaisa (${escapeStr(cfg.PRICE_PKR || "PKR 999")})
              </a>
            </div>

            <div class="pro-divider">Already have a License Key or VIP Code?</div>
            <div class="pro-key-row">
              <input type="text" id="proLicenseInput" placeholder="Enter license key or VIP code…" autocomplete="off" maxlength="120" />
              <button type="button" class="btn btn-primary" id="proActivateBtn">🔓 Activate</button>
            </div>
            <div id="proKeyMsg" class="pro-key-msg"></div>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    document.getElementById("proCloseBtn").addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });

    document.getElementById("proDeactivateBtn").addEventListener("click", () => {
      clearToken();
      if (typeof window.renderRecipe === "function" && window.state?.recipe) {
        window.renderRecipe();
      }
    });

    document.getElementById("proGlobalBuyBtn").addEventListener("click", () => {
      const checkout = (getProConfig().CHECKOUT_URL || "").trim();
      const msgEl = document.getElementById("proKeyMsg");
      if (checkout) {
        window.open(checkout, "_blank", "noopener");
      } else if (msgEl) {
        msgEl.className = "pro-key-msg err";
        msgEl.textContent = "Global card checkout link is not set yet. Use WhatsApp above or add CHECKOUT_URL in config.js.";
      }
    });

    document.getElementById("proActivateBtn").addEventListener("click", verifyAndActivate);
    document.getElementById("proLicenseInput").addEventListener("keydown", (e) => {
      if (e.key === "Enter") verifyAndActivate();
    });

    renderModalState();
  }

  async function verifyAndActivate() {
    const input = document.getElementById("proLicenseInput");
    const btn = document.getElementById("proActivateBtn");
    const msgEl = document.getElementById("proKeyMsg");
    const key = (input?.value || "").trim();

    if (!key) {
      if (msgEl) {
        msgEl.className = "pro-key-msg err";
        msgEl.textContent = "Please paste your license key or VIP passcode first.";
      }
      return;
    }

    btn.disabled = true;
    btn.textContent = "Checking…";
    if (msgEl) { msgEl.className = "pro-key-msg"; msgEl.textContent = ""; }

    try {
      const apiUrl = (typeof CONFIG !== "undefined" && CONFIG.API_URL) ? CONFIG.API_URL : "/api/recipe";
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "verify", licenseKey: key })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.valid || !data.token) {
        throw new Error(data.error || "Invalid license key.");
      }

      saveToken(data.token, data.plan);
      if (input) input.value = "";
      if (msgEl) {
        msgEl.className = "pro-key-msg ok";
        msgEl.textContent = "🎉 Pro Pass activated! Unlimited access unlocked.";
      }
      if (typeof window.showToast === "function") {
        window.showToast("👑 Recipe Studio Lifetime Pro activated!");
      }
      if (typeof window.renderRecipe === "function" && window.state?.recipe) {
        window.renderRecipe();
      }
    } catch (err) {
      if (msgEl) {
        msgEl.className = "pro-key-msg err";
        msgEl.textContent = err.message || "Could not verify license key.";
      }
    } finally {
      btn.disabled = false;
      btn.textContent = "🔓 Activate";
    }
  }

  function openModal(reason) {
    const backdrop = document.getElementById("proModalBackdrop");
    const alertEl = document.getElementById("proReasonAlert");
    if (!backdrop) return;
    renderModalState();
    if (alertEl) {
      if (reason) {
        alertEl.textContent = reason;
        alertEl.classList.remove("hidden");
      } else {
        alertEl.classList.add("hidden");
      }
    }
    backdrop.classList.remove("hidden");
  }

  function closeModal() {
    const backdrop = document.getElementById("proModalBackdrop");
    if (backdrop) backdrop.classList.add("hidden");
  }

  window.RecipePro = { isPro, getToken, getPlan, openModal, closeModal, clearToken };

  function init() {
    try {
      injectStyles();
      renderHeaderButton();
      renderModal();
    } catch (err) {
      console.warn("Pro module skipped:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
