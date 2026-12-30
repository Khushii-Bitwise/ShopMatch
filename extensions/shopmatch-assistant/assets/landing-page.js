(function () {
  const cfgEl = document.getElementById("sm-lp-config");
  const mount = document.getElementById("sm-lp-root");
  if (!cfgEl || !mount) return;

  let cfg = {};
  try {
    cfg = JSON.parse(cfgEl.textContent || "{}");
  } catch (_) {
    return;
  }

  const esc = (s) =>
    String(s || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const pg = cfg.page || {};
  const storeName = cfg.storeName || "Store";
  const trustItems = String(pg.trustText || "")
    .split(/[•|,]/)
    .map((t) => t.trim())
    .filter(Boolean);
  const trustHtml = trustItems.length
    ? '<div class="sm-lp-trust-list">' +
      trustItems.map((t) => '<span class="sm-lp-trust-pill">✓ ' + esc(t) + "</span>").join("") +
      "</div>"
    : "";
  mount.innerHTML =
    '<div class="sm-lp-wrap">' +
    (pg.offerText ? '<div class="sm-lp-offer">' + esc(pg.offerText) + "</div>" : "") +
    '<div class="sm-lp-grid' +
    (pg.heroImageUrl ? "" : " sm-lp-grid--single") +
    '">' +
    '<div class="sm-lp-left">' +
    '<h1 class="sm-lp-h1">' +
    esc(pg.headline || pg.title) +
    "</h1>" +
    (pg.subheadline ? '<p class="sm-lp-sub">' + esc(pg.subheadline) + "</p>" : "") +
    (pg.heroImageUrl
      ? '<img class="sm-lp-hero-img" src="' +
        esc(pg.heroImageUrl) +
        '" alt="' +
        esc(pg.headline || pg.title) +
        '" onerror="this.style.display=\'none\'" />'
      : "") +
    trustHtml +
    "</div>" +
    '<div class="sm-lp-right"><div id="sm-lp-quiz" class="sm-lp-card"></div></div>' +
    "</div>" +
    "</div>" +
    '<div id="sm-cart-bar" class="sm-cart-bar">' +
    '<span id="sm-cart-msg" class="sm-cart-bar-msg">Added to cart</span>' +
    '<div class="sm-cart-bar-actions">' +
    '<a href="/cart" class="sm-cart-bar-view">View Cart</a>' +
    '<a href="/checkout" class="sm-cart-bar-checkout">Checkout →</a>' +
    "</div></div>";

  const root = document.getElementById("sm-lp-quiz");
  if (!root) return;

  const quiz = cfg.quiz || {};
  const shop = cfg.shop || "";
  const pageId = cfg.pageId || "";
  const pageSlug = cfg.pageSlug || "";
  const S = { i: 0, h: [], a: {}, ld: false, res: null, bn: [], err: "" };
  const vid = (g) => {
    const m = String(g || "").match(/(\d+)$/);
    return m ? Number(m[1]) : null;
  };

  let memSid = "";
  function canPersist() {
    try {
      const cp = window.Shopify && window.Shopify.customerPrivacy;
      if (cp && typeof cp.analyticsProcessingAllowed === "function") {
        return cp.analyticsProcessingAllowed();
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  function getSid() {
    if (memSid) return memSid;
    try {
      if (canPersist()) {
        let s = localStorage.getItem("sm_anon_sid");
        if (!s) {
          const m = document.cookie.match(/(?:^|; )sm_anon_sid=([^;]+)/);
          if (m) s = decodeURIComponent(m[1]);
        }
        if (!s) {
          s = "sm_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
          localStorage.setItem("sm_anon_sid", s);
          document.cookie =
            "sm_anon_sid=" + encodeURIComponent(s) + "; path=/; max-age=2592000; SameSite=Lax";
        }
        memSid = s;
        return s;
      }
    } catch (_) {}
    memSid = "sm_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
    return memSid;
  }

  function getUtm() {
    try {
      const p = new URLSearchParams(window.location.search);
      const utm = {
        utmSource: p.get("utm_source") || "",
        utmMedium: p.get("utm_medium") || "",
        utmCampaign: p.get("utm_campaign") || "",
        landingPageSlug: pageSlug,
      };
      if (canPersist()) {
        if (!utm.utmSource && !utm.utmMedium && !utm.utmCampaign) {
          const saved = localStorage.getItem("sm_utm");
          if (saved) return JSON.parse(saved);
        } else {
          localStorage.setItem("sm_utm", JSON.stringify(utm));
        }
      }
      return utm;
    } catch (_) {
      return { landingPageSlug: pageSlug };
    }
  }

  function trackAnalytics(eventType, extra) {
    try {
      const sid = getSid();
      if (!sid) return;
      const payload = Object.assign(
        {
          session_id: sid,
          sessionId: sid,
          event_name: eventType,
          eventType: eventType,
          quizId: quiz._id,
          landingPageId: pageId,
          landingPageSlug: pageSlug,
          occurred_at: new Date().toISOString(),
        },
        getUtm(),
        extra || {}
      );
      fetch("/apps/shopmatch/analytics?shop=" + encodeURIComponent(shop), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        keepalive: true,
      }).catch(function () {});
    } catch (_) {}
  }

  function track(eventType) {
    try {
      if (eventType === "add_to_cart") {
        if (typeof window.fbq === "function") window.fbq("track", "AddToCart");
        if (typeof window.gtag === "function") window.gtag("event", "add_to_cart");
      } else if (eventType === "quiz_complete") {
        if (typeof window.fbq === "function") window.fbq("track", "Lead");
        if (typeof window.gtag === "function") window.gtag("event", "generate_lead");
      }
    } catch (_) {}
  }

  function showCartBar(count) {
    try {
      const bar = document.getElementById("sm-cart-bar");
      const msg = document.getElementById("sm-cart-msg");
      if (!bar) return;
      if (msg) msg.textContent = count > 1 ? count + " items added to cart" : "Added to cart";
      bar.style.bottom = "16px";
      bar.style.display = "flex";
    } catch (_) {}
  }

  async function addCart(vids, btn) {
    const items = vids.map(vid).filter(Boolean).map((id) => ({ id, quantity: 1 }));
    if (!items.length) return;
    btn.disabled = true;
    btn.textContent = "Adding...";
    try {
      const r = await fetch("/cart/add.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      if (!r.ok) throw 0;
      await fetch("/cart/update.js", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attributes: {
            _sm_session: getSid(),
            _sm_landing: String(pageId || ""),
            _sm_quiz: String(quiz._id || ""),
          },
        }),
      }).catch(function () {});
      btn.textContent = "Added ✓";
      showCartBar(items.length);
      track("add_to_cart");
      trackAnalytics("add_to_cart", { productIds: vids.map(String) });
    } catch (_) {
      btn.textContent = "Try Again";
      btn.disabled = false;
    }
  }

  async function submitQuiz() {
    S.ld = true;
    S.err = "";
    render();
    try {
      const r = await fetch("/apps/shopmatch/match?shop=" + encodeURIComponent(shop), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quizId: quiz._id, answers: S.a }),
      });
      const d = await r.json();
      if (!r.ok || !d.ok) throw new Error(d.error || "Could not load matches.");
      S.res = d.matches || d.results || [];
      S.bn = d.bundles || [];
      track("quiz_complete");
      trackAnalytics("quiz_completed", {
        productIds: S.res.map((p) => String(p.shopifyProductId || "")).filter(Boolean),
      });
    } catch (e) {
      S.err = e.message || "Something went wrong.";
    } finally {
      S.ld = false;
      render();
    }
  }

  function render() {
    const qs = quiz.questions || [];
    if (!qs.length) {
      root.innerHTML = "<p>Quiz has no questions.</p>";
      return;
    }
    const pct = S.res ? 100 : Math.round(((S.i + 1) / qs.length) * 100);
    const bar = '<div class="sm-lp-progress"><div class="sm-lp-fill" style="width:' + pct + '%"></div></div>';
    if (S.ld) {
      root.innerHTML = bar + '<p class="sm-lp-q">Finding your best matches...</p>';
      return;
    }
    if (S.err) {
      root.innerHTML =
        bar +
        '<p class="sm-lp-q">' +
        esc(S.err) +
        '</p><button class="sm-lp-btn sm-lp-btn--pri" id="sm-retry">Try Again</button>';
      document.getElementById("sm-retry").onclick = submitQuiz;
      return;
    }
    if (S.res) {
      const items = S.res
        .map((it, idx) => {
          const v = vid(it.defaultVariantId);
          const btn = v
            ? '<button class="sm-lp-btn sm-lp-btn--pri sm-atc" data-v="' +
              esc(it.defaultVariantId) +
              '">Add to Cart</button>'
            : "";
          const imgUrl = it.imageUrl || it.image || "";
          const score = Math.round(it.matchScore ?? it.scorePercent ?? 0);
          const reasons = it.matchedReasons || it.reasons || [];
          return (
            '<div class="sm-lp-prod' +
            (idx === 0 ? " sm-lp-prod--top" : "") +
            '">' +
            (imgUrl ? '<img class="sm-lp-img" src="' + esc(imgUrl) + '" alt="' + esc(it.title) + '" />' : "") +
            '<div class="sm-lp-info"><a class="sm-lp-title" href="/products/' +
            esc(it.handle || "") +
            '">' +
            esc(it.title) +
            '</a><div class="sm-lp-meta">' +
            (it.price ? "<span>$" + esc(it.price) + "</span>" : "") +
            '<span class="sm-lp-badge' +
            (idx === 0 ? " sm-lp-badge--top" : "") +
            '">' +
            (idx === 0 ? "Best Match — " : "") +
            score +
            '% Match</span></div><div class="sm-lp-reasons">' +
            esc(reasons.slice(0, 2).join(" • ")) +
            "</div></div>" +
            btn +
            "</div>"
          );
        })
        .join("");
      const bns = S.bn
        .map((b) => {
          const vids = (b.matchedProducts || [])
            .map((p) => p.defaultVariantId)
            .filter(Boolean)
            .join(",");
          return (
            '<div class="sm-lp-prod"><div class="sm-lp-info"><div class="sm-lp-title">' +
            esc(b.name) +
            '</div><div class="sm-lp-reasons">Save ' +
            esc(b.discountValue) +
            (b.discountType === "percentage" ? "%" : "$") +
            "</div></div>" +
            (vids
              ? '<button class="sm-lp-btn sm-lp-btn--pri sm-batc" data-bv="' +
                esc(vids) +
                '">Add Bundle</button>'
              : "") +
            "</div>"
          );
        })
        .join("");
      root.innerHTML =
        bar +
        '<div class="sm-lp-step">Your Personalized Matches</div><div class="sm-lp-res">' +
        (items || "<p>No matching products found.</p>") +
        bns +
        '</div><div class="sm-lp-actions"><button class="sm-lp-btn" id="sm-retake">Retake Quiz</button></div>';
      root.querySelectorAll(".sm-atc").forEach((b) => {
        b.onclick = () => addCart([b.dataset.v], b);
      });
      root.querySelectorAll(".sm-batc").forEach((b) => {
        b.onclick = () => addCart(b.dataset.bv.split(","), b);
      });
      document.getElementById("sm-retake").onclick = () => {
        S.i = 0;
        S.h = [];
        S.a = {};
        S.res = null;
        S.bn = [];
        render();
      };
      return;
    }

    const q = qs[S.i];
    const isMulti = q.type === "multiple_choice";
    const isCustom = q.allowCustomInput === true;
    const sel = Array.isArray(S.a[q.id]) ? S.a[q.id] : [];
    const opts = (q.options || [])
      .map((o, idx) => {
        const val = o.value || o.label;
        const active = isMulti ? sel.includes(val) : S.a[q.id] === val;
        return (
          '<button type="button" class="sm-lp-opt' +
          (active ? " sm-lp-opt--sel" : "") +
          '" data-idx="' +
          idx +
          '"><span>' +
          esc(o.label) +
          '</span><span class="' +
          (isMulti ? "sm-lp-dot" : "") +
          '">' +
          (isMulti ? "" : "→") +
          "</span></button>"
        );
      })
      .join("");
    const customHtml = isCustom
      ? '<div class="sm-lp-input-row"><input class="sm-lp-input" id="sm-cin" type="text" placeholder="Type your answer..." value="' +
        esc(typeof S.a[q.id] === "string" ? S.a[q.id] : "") +
        '" /><button type="button" class="sm-lp-btn sm-lp-btn--pri" id="sm-cnext">Next</button></div>'
      : "";
    const multiBtn = isMulti
      ? '<button type="button" class="sm-lp-btn sm-lp-btn--pri" id="sm-mnext"' +
        (sel.length ? "" : " disabled") +
        ">Next →</button>"
      : "";
    root.innerHTML =
      '<div class="sm-lp-step-row"><span class="sm-lp-step">Question ' +
      (S.i + 1) +
      " of " +
      qs.length +
      '</span><span class="sm-lp-step-pill">Step ' +
      (S.i + 1) +
      "</span></div>" +
      bar +
      '<h2 class="sm-lp-q">' +
      esc(q.text) +
      '</h2><div class="sm-lp-opts">' +
      opts +
      "</div>" +
      customHtml +
      '<div class="sm-lp-actions">' +
      (S.h.length ? '<button class="sm-lp-btn" id="sm-back">← Back</button>' : "<span></span>") +
      (multiBtn || '<span class="sm-lp-time">Takes less than 1 minute</span>') +
      "</div>";

    const bk = document.getElementById("sm-back");
    if (bk) bk.onclick = () => { S.i = S.h.pop(); render(); };
    const cn = document.getElementById("sm-cnext");
    if (cn) {
      cn.onclick = () => {
        const v = (document.getElementById("sm-cin").value || "").trim();
        if (!v) return;
        S.a[q.id] = v;
        trackAnalytics("question_answered", { questionId: q.id, answerValue: String(v) });
        S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz();
      };
    }
    const mn = document.getElementById("sm-mnext");
    if (mn) {
      mn.onclick = () => {
        if (!sel.length) return;
        S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz();
      };
    }
    root.querySelectorAll(".sm-lp-opt").forEach((b) => {
      b.onclick = () => {
        const o = q.options[Number(b.dataset.idx)];
        const val = o.value || o.label;
        if (isMulti) {
          const cur = Array.isArray(S.a[q.id]) ? [...S.a[q.id]] : [];
          const k = cur.indexOf(val);
          k >= 0 ? cur.splice(k, 1) : cur.push(val);
          S.a[q.id] = cur;
          render();
          return;
        }
        S.a[q.id] = val;
        trackAnalytics("question_answered", { questionId: q.id, answerValue: String(val) });
        if (o.nextQuestionId) {
          const j = qs.findIndex((x) => x.id === o.nextQuestionId);
          if (j !== -1) {
            S.h.push(S.i);
            S.i = j;
            render();
            return;
          }
        }
        S.i + 1 < qs.length ? (S.h.push(S.i), S.i++, render()) : submitQuiz();
      };
    });
  }

  render();
  trackAnalytics("page_view", {});
  trackAnalytics("quiz_started", {});
})();
