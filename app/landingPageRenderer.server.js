const SOURCE_LABELS = {
  facebook: "Facebook Campaign",
  instagram: "Instagram Campaign",
  google_ads: "Google Ads Campaign",
  tiktok: "TikTok Campaign",
  email: "Email Campaign",
  other: "Special Campaign",
};

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function renderLandingPageHtml({ page, shop }) {
  const sourceLabel = SOURCE_LABELS[page.campaignSource] || "Special Campaign";
  const storeName = String(shop || "").replace(/\.myshopify\.com$/i, "").replace(/-/g, " ") || "Store";
  const quizJson = JSON.stringify(page.quizId || {}).replace(/</g, "\\u003c");
  const safeShop = JSON.stringify(shop || "").replace(/</g, "\\u003c");
  const safePageId = JSON.stringify(String(page._id || "")).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(page.headline || page.title)} — ${esc(storeName)}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f8fafc; color: #0f172a; }
    .sm-lp-wrap { max-width: 720px; margin: 0 auto; padding: 16px 14px 48px; }
    .sm-lp-brand { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-size: 14px; font-weight: 700; text-transform: capitalize; color: #0f172a; }
    .sm-lp-offer { background: #16a34a; color: #ffffff; text-align: center; padding: 8px 12px; border-radius: 10px; font-size: 13px; font-weight: 700; margin-bottom: 14px; }
    .sm-lp-hero { background: #111827; color: #ffffff; border-radius: 16px; padding: 24px 20px; margin-bottom: 16px; }
    .sm-lp-hero-img { width: 100%; max-height: 240px; object-fit: cover; border-radius: 12px; margin-bottom: 14px; }
    .sm-lp-pill { display: inline-block; background: rgba(255,255,255,0.14); color: #e2e8f0; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; margin-bottom: 10px; }
    .sm-lp-hero h1 { margin: 0 0 8px; font-size: 26px; line-height: 1.2; }
    .sm-lp-hero p { margin: 0 0 16px; color: #cbd5e1; font-size: 15px; line-height: 1.5; }
    .sm-lp-cta { display: inline-block; background: #ffffff; color: #111827; border: none; border-radius: 10px; padding: 10px 18px; font-size: 14px; font-weight: 700; cursor: pointer; }
    .sm-lp-trust { text-align: center; font-size: 12px; font-weight: 600; color: #475569; margin: 0 0 16px; padding: 8px 12px; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 10px; }
    .sm-lp-card { background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 20px; box-shadow: 0 6px 24px rgba(15, 23, 42, 0.05); }
    .sm-lp-progress { height: 5px; background: #e2e8f0; border-radius: 999px; overflow: hidden; margin-bottom: 16px; }
    .sm-lp-fill { height: 100%; background: #111827; transition: width 0.2s ease; }
    .sm-lp-step { font-size: 12px; font-weight: 700; text-transform: uppercase; color: #64748b; margin-bottom: 6px; }
    .sm-lp-q { font-size: 19px; font-weight: 700; margin: 0 0 14px; }
    .sm-lp-opts { display: flex; flex-direction: column; gap: 10px; }
    .sm-lp-opt { display: flex; justify-content: space-between; align-items: center; width: 100%; text-align: left; padding: 13px 14px; border: 1px solid #cbd5e1; border-radius: 10px; background: #ffffff; font-size: 14px; font-weight: 600; cursor: pointer; }
    .sm-lp-opt:hover { border-color: #111827; background: #f8fafc; }
    .sm-lp-opt--sel { border: 2px solid #111827; background: #f1f5f9; }
    .sm-lp-dot { width: 16px; height: 16px; border-radius: 999px; border: 2px solid #94a3b8; display: inline-block; flex-shrink: 0; }
    .sm-lp-opt--sel .sm-lp-dot { border-color: #111827; background: #111827; }
    .sm-lp-actions { display: flex; justify-content: space-between; align-items: center; gap: 10px; margin-top: 16px; flex-wrap: wrap; }
    .sm-lp-btn { padding: 10px 16px; border-radius: 10px; font-size: 14px; font-weight: 600; cursor: pointer; border: 1px solid #cbd5e1; background: #ffffff; color: #0f172a; }
    .sm-lp-btn--pri { background: #111827; color: #ffffff; border-color: #111827; }
    .sm-lp-btn:disabled { opacity: 0.45; cursor: not-allowed; }
    .sm-lp-input-row { display: flex; gap: 8px; margin-top: 8px; }
    .sm-lp-input { flex: 1; padding: 10px 12px; border: 1px solid #cbd5e1; border-radius: 10px; font-size: 14px; }
    .sm-lp-res { display: flex; flex-direction: column; gap: 12px; }
    .sm-lp-prod { display: flex; gap: 12px; align-items: center; padding: 12px; border: 1px solid #e2e8f0; border-radius: 12px; flex-wrap: wrap; }
    .sm-lp-prod--top { border-color: #16a34a; background: #f0fdf4; }
    .sm-lp-img { width: 64px; height: 64px; border-radius: 8px; object-fit: cover; background: #f1f5f9; }
    .sm-lp-info { flex: 1; min-width: 180px; }
    .sm-lp-title { font-weight: 700; font-size: 15px; color: #0f172a; text-decoration: none; }
    .sm-lp-meta { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin: 4px 0; font-size: 13px; }
    .sm-lp-badge { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #dcfce7; color: #166534; }
    .sm-lp-badge--top { background: #16a34a; color: #ffffff; }
    .sm-lp-reasons { font-size: 12px; color: #475569; }
  </style>
</head>
<body>
  <div class="sm-lp-wrap">
    <div class="sm-lp-brand">
      <span>${esc(storeName)}</span>
      <a href="/" style="font-size:12px;color:#475569;text-decoration:none;">Visit Store →</a>
    </div>
    ${page.offerText ? `<div class="sm-lp-offer">${esc(page.offerText)}</div>` : ""}
    <div class="sm-lp-hero">
      ${page.heroImageUrl ? `<img class="sm-lp-hero-img" src="${esc(page.heroImageUrl)}" alt="${esc(page.headline || page.title)}" />` : ""}
      <div class="sm-lp-pill">${esc(sourceLabel)}</div>
      <h1>${esc(page.headline || page.title)}</h1>
      ${page.subheadline ? `<p>${esc(page.subheadline)}</p>` : ""}
      <button type="button" class="sm-lp-cta" onclick="document.getElementById('sm-lp-quiz').scrollIntoView({behavior:'smooth'})">${esc(page.ctaLabel || "Find My Match")}</button>
    </div>
    ${page.trustText ? `<div class="sm-lp-trust">${esc(page.trustText)}</div>` : ""}
    <div id="sm-lp-quiz" class="sm-lp-card"></div>
  </div>
  <script>
    (function(){
      const quiz = ${quizJson};
      const shop = ${safeShop};
      const pageId = ${safePageId};
      const root = document.getElementById("sm-lp-quiz");
      const S = { i: 0, h: [], a: {}, ld: false, res: null, bn: [], err: "" };
      const esc = s => String(s || "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
      const vid = g => { const m = String(g || "").match(/(\\d+)$/); return m ? Number(m[1]) : null; };

      function getSid() {
        try {
          let s = localStorage.getItem("sm_anon_sid");
          if (!s) { s = "sm_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8); localStorage.setItem("sm_anon_sid", s); }
          return s;
        } catch (_) { return "sm_" + Date.now(); }
      }
      function hasConsent() {
        try {
          const cp = window.Shopify && window.Shopify.customerPrivacy;
          if (cp && typeof cp.analyticsProcessingAllowed === "function") return cp.analyticsProcessingAllowed();
        } catch (_) {}
        return true;
      }
      function getUtm() {
        try {
          const p = new URLSearchParams(window.location.search);
          return { utmSource: p.get("utm_source") || "", utmMedium: p.get("utm_medium") || "", utmCampaign: p.get("utm_campaign") || "" };
        } catch (_) { return {}; }
      }
      function trackAnalytics(eventType, extra) {
        try {
          if (!hasConsent()) return;
          fetch("/apps/shopmatch/track?shop=" + encodeURIComponent(shop), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.assign({ sessionId: getSid(), eventType: eventType, quizId: quiz._id, landingPageId: pageId }, getUtm(), extra || {}))
          }).catch(function(){});
        } catch (_) {}
      }
      function track(eventType) {
        try {
          fetch("/apps/shopmatch/lp-track?shop=" + encodeURIComponent(shop), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ landingPageId: pageId, eventType })
          }).catch(function(){});
          if (eventType === "add_to_cart") {
            if (typeof window.fbq === "function") window.fbq("track", "AddToCart");
            if (typeof window.gtag === "function") window.gtag("event", "add_to_cart");
          } else if (eventType === "completion") {
            if (typeof window.fbq === "function") window.fbq("track", "ViewContent");
            if (typeof window.gtag === "function") window.gtag("event", "view_item_list");
          }
        } catch (_) {}
      }

      async function addCart(vids, btn, isBundle) {
        const items = vids.map(vid).filter(Boolean).map(id => ({ id, quantity: 1 }));
        if (!items.length) return;
        btn.disabled = true; btn.textContent = "Adding...";
        try {
          const r = await fetch("/cart/add.js", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ items, attributes: { _shopmatch_session: getSid(), _shopmatch_quiz: String(quiz._id || ""), _shopmatch_lp: String(pageId || "") } })
          });
          if (!r.ok) throw 0;
          btn.textContent = "Added ✓";
          track("add_to_cart");
          trackAnalytics(isBundle ? "bundle_add_to_cart" : "add_to_cart", {});
        } catch (_) { btn.textContent = "Try Again"; btn.disabled = false; }
      }

      async function submitQuiz() {
        S.ld = true; S.err = ""; render();
        try {
          const r = await fetch("/apps/shopmatch/match?shop=" + encodeURIComponent(shop), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ quizId: quiz._id, answers: S.a, limit: 8 })
          });
          const d = await r.json();
          if (!r.ok || d.ok === false) throw new Error(d.error || "Failed to load matches");
          S.res = d.matches || [];
          S.bn = Array.isArray(d.bundles) ? d.bundles : [];
          track("completion");
          trackAnalytics("quiz_complete", { productIds: S.res.map(x => x._id), preferences: d.criteria || {} });
        } catch (e) { S.err = e.message || "Something went wrong"; }
        finally { S.ld = false; render(); }
      }

      function render() {
        const qs = quiz.questions || [];
        const pct = S.res !== null || S.ld ? 100 : Math.round(((S.i + 1) / (qs.length || 1)) * 100);
        const bar = '<div class="sm-lp-progress"><div class="sm-lp-fill" style="width:' + pct + '%"></div></div>';

        if (S.ld) { root.innerHTML = bar + '<p class="sm-lp-q">Finding your best matches...</p>'; return; }
        if (S.err) { root.innerHTML = bar + '<p class="sm-lp-q">' + esc(S.err) + '</p><button class="sm-lp-btn" id="sm-retry">Try Again</button>'; document.getElementById("sm-retry").onclick = () => { S.i = 0; S.h = []; S.a = {}; S.res = null; S.err = ""; render(); }; return; }

        if (S.res !== null) {
          const prods = S.res.map((it, idx) => {
            const v = vid(it.defaultVariantId);
            const btn = v ? '<button class="sm-lp-btn sm-lp-btn--pri sm-atc" data-v="' + esc(it.defaultVariantId) + '">Add to Cart</button>' : '';
            return '<div class="sm-lp-prod' + (idx === 0 ? ' sm-lp-prod--top' : '') + '">' +
              (it.imageUrl ? '<img class="sm-lp-img" src="' + esc(it.imageUrl) + '" alt="' + esc(it.title) + '"/>' : '') +
              '<div class="sm-lp-info"><a class="sm-lp-title" href="/products/' + esc(it.handle) + '">' + esc(it.title) + '</a>' +
              '<div class="sm-lp-meta">' + (idx === 0 ? '<span class="sm-lp-badge sm-lp-badge--top">Best Match</span>' : '') +
              '<span class="sm-lp-badge">' + it.matchScore + '% Match</span><strong>' + esc(it.currency) + ' ' + Number(it.price || 0).toFixed(2) + '</strong></div>' +
              '<div class="sm-lp-reasons">' + esc((it.matchedReasons || []).join(" • ")) + '</div></div>' + btn + '</div>';
          }).join("");

          const buns = S.bn.map(b => {
            const vids = (b.products || []).map(p => p.defaultVariantId).filter(Boolean).join(",");
            return '<div class="sm-lp-prod"><div class="sm-lp-info"><div class="sm-lp-title">' + esc(b.title) + ' (Bundle)</div>' +
              '<div class="sm-lp-meta"><span class="sm-lp-badge">Save ' + esc(b.currency) + ' ' + Number(b.savings || 0).toFixed(2) + '</span><strong>' + esc(b.currency) + ' ' + Number(b.bundlePrice || 0).toFixed(2) + '</strong></div>' +
              '<div class="sm-lp-reasons">' + esc((b.products || []).map(p => p.title).join(" + ")) + '</div></div>' +
              (vids ? '<button class="sm-lp-btn sm-lp-btn--pri sm-batc" data-bv="' + esc(vids) + '">Add Bundle to Cart</button>' : '') + '</div>';
          }).join("");

          root.innerHTML = bar + '<div class="sm-lp-step">Your Personalized Matches (' + S.res.length + ')</div>' +
            '<div class="sm-lp-res">' + (prods || '<p>No exact matches found.</p>') + buns + '</div>' +
            '<div class="sm-lp-actions"><button class="sm-lp-btn" id="sm-retake">Retake Quiz</button></div>';
          document.getElementById("sm-retake").onclick = () => { S.i = 0; S.h = []; S.a = {}; S.res = null; S.bn = []; render(); };
          root.querySelectorAll(".sm-atc").forEach(b => b.onclick = () => addCart([b.dataset.v], b, false));
          root.querySelectorAll(".sm-batc").forEach(b => b.onclick = () => addCart(b.dataset.bv.split(","), b, true));
          return;
        }

        const q = qs[S.i];
        if (!q) { root.innerHTML = '<p>No questions configured.</p>'; return; }
        const isMulti = q.type === "multi_choice";
        const sel = isMulti && Array.isArray(S.a[q.id]) ? S.a[q.id] : [];
        const opts = (q.options || []).map((o, idx) => {
          const val = o.id || o.value || o.label;
          const active = isMulti && sel.includes(val);
          return '<button type="button" class="sm-lp-opt' + (active ? ' sm-lp-opt--sel' : '') + '" data-idx="' + idx + '"><span>' + esc(o.label) + '</span>' + (isMulti ? '<span class="sm-lp-dot"></span>' : '<span>→</span>') + '</button>';
        }).join("");
        const cin = q.type === "compatibility_input" && !(q.options || []).length
          ? '<div class="sm-lp-input-row"><input class="sm-lp-input" id="sm-cin" placeholder="Enter your device or model..."/><button class="sm-lp-btn sm-lp-btn--pri" id="sm-cnext">Next</button></div>'
          : '';
        root.innerHTML = bar + '<div class="sm-lp-step">Question ' + (S.i + 1) + ' of ' + qs.length + '</div>' +
          '<p class="sm-lp-q">' + esc(q.text) + '</p><div class="sm-lp-opts">' + opts + '</div>' + cin +
          '<div class="sm-lp-actions">' + (S.h.length ? '<button class="sm-lp-btn" id="sm-back">← Back</button>' : '<span></span>') +
          (isMulti ? '<button class="sm-lp-btn sm-lp-btn--pri" id="sm-mnext"' + (sel.length ? '' : ' disabled') + '>' + (S.i + 1 < qs.length ? 'Next →' : 'See Matches') + '</button>' : '') + '</div>';

        const bk = document.getElementById("sm-back");
        if (bk) bk.onclick = () => { S.i = S.h.pop(); render(); };
        const cn = document.getElementById("sm-cnext");
        if (cn) cn.onclick = () => { const v = (document.getElementById("sm-cin").value || "").trim(); if (!v) return; S.a[q.id] = v; S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz(); };
        const mn = document.getElementById("sm-mnext");
        if (mn) mn.onclick = () => { if (!sel.length) return; S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz(); };
        root.querySelectorAll(".sm-lp-opt").forEach(btn => btn.onclick = () => {
          const o = q.options[Number(btn.dataset.idx)];
          const val = o.id || o.value || o.label;
          if (isMulti) {
            const cur = Array.isArray(S.a[q.id]) ? S.a[q.id] : [];
            S.a[q.id] = cur.includes(val) ? cur.filter(x => x !== val) : [...cur, val];
            render();
      trackAnalytics("page_view", {});
      trackAnalytics("quiz_start", {});
            return;
          }
          S.a[q.id] = val;
          if (o.nextQuestionId) {
            const j = qs.findIndex(x => x.id === o.nextQuestionId);
            if (j !== -1) { S.h.push(S.i); S.i = j; render(); return; }
          }
          S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz();
        });
      }
      render();
      trackAnalytics("page_view", {});
      trackAnalytics("quiz_start", {});
    })();
  </script>
</body>
</html>`;
}
