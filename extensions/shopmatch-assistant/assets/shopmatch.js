(function(){
const r=document.getElementById("shopmatch-assistant-root");
if(!r)return;
const shop=r.dataset.shop||(window.Shopify&&window.Shopify.shop)||"";
const lbl=r.dataset.buttonLabel||"Find Your Match";
const col=r.dataset.accentColor||"#111827";
const pos=r.dataset.position==="left"?"left":"right";
const inEd=Boolean(window.Shopify&&window.Shopify.designMode);
const T={product_finder:"Product Finder",gift_finder:"Gift Finder",compatibility:"Compatibility"};
const S={qz:[],ab:[],vb:0,open:0,q:null,i:0,h:[],a:{},ld:0,res:null,bn:[],cmp:[],sc:0,err:""};
const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const vid=g=>{const m=String(g||"").match(/(\d+)$/);return m?Number(m[1]):null;};
const $=id=>document.getElementById(id);
const pUrl=it=>it.handle?`/products/${esc(it.handle)}`:"#";
const actBtn=it=>vid(it.defaultVariantId)?`<button type="button" class="sm-btn-primary sm-atc" data-v="${esc(it.defaultVariantId)}" data-pid="${esc(it._id)}" style="background:${col}">Add to Cart</button>`:`<a class="sm-btn-secondary" href="${pUrl(it)}">View</a>`;

function getSid(){try{let s=localStorage.getItem("sm_anon_sid");if(!s){s=`sm_${Date.now()}_${Math.random().toString(36).slice(2,8)}`;localStorage.setItem("sm_anon_sid",s);}return s;}catch(_){return `sm_${Date.now()}`;}}
function hasConsent(){try{const cp=window.Shopify&&window.Shopify.customerPrivacy;if(cp&&typeof cp.analyticsProcessingAllowed==="function")return cp.analyticsProcessingAllowed();}catch(_){}return true;}
function getUtm(){try{const p=new URLSearchParams(window.location.search);return{utmSource:p.get("utm_source")||"",utmMedium:p.get("utm_medium")||"",utmCampaign:p.get("utm_campaign")||""};}catch(_){return{};}}
function trackEv(eventType,extra={}){
  try{
    if(!hasConsent())return;
    fetch(`/apps/shopmatch/track?shop=${encodeURIComponent(shop)}`,{
      method:"POST",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({sessionId:getSid(),eventType,quizId:S.q?S.q._id:null,...getUtm(),...extra})
    }).catch(()=>{});
  }catch(_){}
}

async function loadQuizzes(){
  try{
    const [qr,br]=await Promise.allSettled([
      fetch(`/apps/shopmatch/quizzes?shop=${encodeURIComponent(shop)}`).then(r=>r.json()),
      fetch(`/apps/shopmatch/bundles?shop=${encodeURIComponent(shop)}`).then(r=>r.json()),
    ]);
    if(qr.status==="fulfilled"&&qr.value?.ok&&Array.isArray(qr.value.quizzes))S.qz=qr.value.quizzes;
    if(br.status==="fulfilled"&&br.value?.ok&&Array.isArray(br.value.bundles))S.ab=br.value.bundles;
    if(S.qz.length||S.ab.length){mountBtn();return;}
  }catch(_){}
  if(inEd)mountBtn();
}

async function submitQuiz(ans){
  S.ld=1;S.err="";S.cmp=[];S.sc=0;S.bn=[];draw();
  try{
    const res=await fetch(`/apps/shopmatch/match?shop=${encodeURIComponent(shop)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({quizId:S.q._id,answers:ans,limit:8})});
    const d=await res.json();
    if(!res.ok||d.ok===false)throw new Error(d.error||"Failed to load matches");
    S.res=d.matches||[];
    S.bn=Array.isArray(d.bundles)?d.bundles:[];
    trackEv("quiz_complete",{productIds:S.res.map(x=>x._id),preferences:d.criteria||{}});
  }catch(e){S.err=e.message||"Something went wrong";}
  finally{S.ld=0;draw();}
}

async function addCart(gid,btn,pid){
  const id=vid(gid);if(!id)return;
  btn.disabled=true;btn.textContent="Adding...";
  try{
    const attrs={_shopmatch_session:getSid(),...(S.q?{_shopmatch_quiz:String(S.q._id)}:{})};
    const res=await fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:[{id,quantity:1}],attributes:attrs})});
    if(!res.ok)throw 0;
    btn.textContent="Added ✓";
    trackEv("add_to_cart",{productIds:pid?[pid]:[]});
  }catch(_){btn.textContent="Try Again";btn.disabled=false;}
}

async function addBundleCart(vidsCsv,btn,bid){
  const items=String(vidsCsv||"").split(",").map(vid).filter(Boolean).map(id=>({id,quantity:1}));
  if(!items.length)return;
  btn.disabled=true;btn.textContent="Adding Bundle...";
  try{
    const attrs={_shopmatch_session:getSid(),...(S.q?{_shopmatch_quiz:String(S.q._id)}:{})};
    const res=await fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items,attributes:attrs})});
    if(!res.ok)throw 0;
    btn.textContent="Bundle Added ✓";
    trackEv("bundle_add_to_cart",{productIds:bid?[bid]:[]});
  }catch(_){btn.textContent="Try Again";btn.disabled=false;}
}

function start(q){S.vb=0;S.q=q;S.i=0;S.h=[];S.a={};S.res=null;S.bn=[];S.cmp=[];S.sc=0;S.err="";draw();trackEv("quiz_start",{quizId:q._id});}
function choose(){S.vb=0;S.q=null;S.i=0;S.h=[];S.a={};S.res=null;S.bn=[];S.cmp=[];S.sc=0;S.err="";draw();}
function open(){S.open=1;S.qz.length===1&&!S.ab.length?start(S.qz[0]):choose();}
function close(){S.open=0;const b=$("sm-assistant-backdrop");if(b)b.remove();}

function mountBtn(){
  if($("sm-assistant-launcher"))return;
  const b=document.createElement("button");b.id="sm-assistant-launcher";b.type="button";b.className=`sm-launcher sm-launcher--${pos}`;b.style.backgroundColor=col;b.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><span>${esc(lbl)}</span>`;b.onclick=open;document.body.appendChild(b);applyStorefrontSettings();
}

function cmpHtml(){
  const items=(S.res||[]).filter(x=>S.cmp.includes(x._id));
  const row=(k,fn)=>`<tr><th>${k}</th>${items.map(it=>`<td>${fn(it)}</td>`).join("")}</tr>`;
  return `<p class="sm-step">Side-by-Side Comparison (${items.length})</p><div class="sm-cmp-wrap"><table class="sm-cmp-table"><tbody>${
    row("Product",it=>`${it.imageUrl?`<img class="sm-cmp-img" src="${esc(it.imageUrl)}" alt="${esc(it.title)}"/>`:""}<strong>${esc(it.title)}</strong>`)+
    row("Match",it=>`<span class="sm-badge ${it.matchScore>=70?"sm-badge--high":"sm-badge--mid"}">${it.matchScore}%</span>`)+
    row("Price",it=>`<strong>${esc(it.currency)} ${Number(it.price||0).toFixed(2)}</strong>`)+
    row("Type",it=>esc([it.productType,it.vendor].filter(Boolean).join(" • ")||"—"))+
    row("Features",it=>esc((it.tags||[]).slice(0,3).join(", ")||"—"))+
    row("Fits",it=>esc((it.compatibleWith||[]).join(", ")||"—"))+
    row("Benefits",it=>esc((it.matchedReasons&&it.matchedReasons.length?it.matchedReasons.join(" • "):(it.occasions||[]).length?`Great for: ${it.occasions.join(", ")}`:"Catalog match")))+
    row("Buy",actBtn)
  }</tbody></table></div><div class="sm-footer-actions"><button type="button" class="sm-btn-secondary" id="sm-back-res">← Back to Results</button></div>`;
}

function bundleCardHtml(b){
  const prods=b.products||[];
  const thumbs=prods.slice(0,3).map((p,idx)=>`${idx>0?`<span class="sm-bundle-plus">+</span>`:""}${p.imageUrl?`<img class="sm-bundle-thumb" src="${esc(p.imageUrl)}" alt="${esc(p.title)}"/>`:`<span class="sm-bundle-thumb"></span>`}`).join("");
  const vids=prods.map(p=>p.defaultVariantId).filter(Boolean).join(",");
  const save=b.savings>0?`<span class="sm-badge sm-badge--high">Save ${esc(b.currency)} ${Number(b.savings).toFixed(2)}</span>`:"";
  const mBadge=typeof b.matchScore==="number"?`<span class="sm-badge ${b.matchScore>=70?"sm-badge--high":"sm-badge--mid"}">${b.matchScore}% Match</span>`:"";
  const orig=b.savings>0?`<s class="sm-bundle-orig">${esc(b.currency)} ${Number(b.originalPrice||0).toFixed(2)}</s> `:"";
  const rsn=b.matchedReasons&&b.matchedReasons.length?`<div class="sm-reasons">${esc(b.matchedReasons.join(" • "))}</div>`:"";
  const act=vids?`<button type="button" class="sm-btn-primary sm-atc-bundle" data-bv="${esc(vids)}" style="background:${col}">Add Bundle to Cart</button>`:"";
  return `<div class="sm-bundle-card"><div class="sm-bundle-thumbs">${thumbs}</div><div class="sm-product-info"><div class="sm-product-title">${esc(b.title)}</div><div class="sm-reasons">${esc(prods.map(p=>p.title).join(" + "))}</div><div class="sm-product-meta"><span class="sm-badge sm-badge--bundle">Bundle</span>${save}${mBadge}<span>${orig}<strong>${esc(b.currency)} ${Number(b.bundlePrice||0).toFixed(2)}</strong></span></div>${rsn}</div>${act}</div>`;
}

function bodyHtml(){
  const btn=(id,txt,c="sm-btn-secondary",st="")=>`<button type="button" class="${c}" id="${id}"${st?` style="${st}"`:""}>${txt}</button>`;
  const tabs=S.ab.length?`<div class="sm-tabs"><button type="button" class="sm-tab${!S.vb?" sm-tab--active":""}" id="sm-tab-qz">Quizzes</button><button type="button" class="sm-tab${S.vb?" sm-tab--active":""}" id="sm-tab-vb">Value Bundles</button></div>`:"";
  if(S.vb){
    return `${tabs}<p class="sm-step">Value Bundles</p><p class="sm-question">Shop curated bundles &amp; save</p><div class="sm-results">${S.ab.map(bundleCardHtml).join("")}</div>`;
  }
  if(!S.qz.length&&!S.ab.length)return `<p class="sm-question">No active quizzes yet</p><p class="sm-step">Create and activate a quiz in ShopMatch Admin.</p>`;
  if(!S.q){
    const qOpts=S.qz.map((q,i)=>`<button type="button" class="sm-option-btn" data-qi="${i}"><span>${esc(q.title)}</span><span class="sm-badge sm-badge--type">${esc(T[q.type]||"Quiz")}</span></button>`).join("");
    return `${tabs}<p class="sm-step">Personalized Shopping</p><p class="sm-question">How can we help you today?</p><div class="sm-options">${qOpts}</div>`;
  }
  if(S.ld)return `<p class="sm-question">Finding your best matches...</p><p class="sm-step">Scoring products against your preferences &amp; budget</p>`;
  const sw=S.qz.length>1||S.ab.length?btn("sm-sw","Switch Quiz"):"";
  if(S.err)return `<p class="sm-question">${esc(S.err)}</p><div class="sm-footer-actions">${btn("sm-rt","Try Again")}${sw}</div>`;
  if(S.res!==null){
    if(S.sc)return cmpHtml();
    if(!S.res.length&&!S.bn.length)return `<p class="sm-question">No exact matches found</p><p class="sm-step">Try different preferences or a wider budget.</p><div class="sm-footer-actions">${btn("sm-rt","Retake Quiz")}${sw}</div>`;
    const cb=S.cmp.length>=2?btn("sm-oc",`Compare (${S.cmp.length})`,"sm-btn-primary",`background:${col}`):"";
    const prodSec=S.res.length?`<p class="sm-step">Top Recommendations (${S.res.length})</p><div class="sm-results">${S.res.map((it,idx)=>{
      const cls=it.matchScore>=70?"sm-badge--high":"sm-badge--mid",top=idx===0?" sm-product-card--top":"",tb=idx===0?`<span class="sm-badge sm-badge--top">Best Match</span>`:"";
      const img=it.imageUrl?`<img class="sm-product-img" src="${esc(it.imageUrl)}" alt="${esc(it.title)}"/>`:`<div class="sm-product-img"></div>`;
      const chk=S.cmp.includes(it._id)?" checked":"",dis=!S.cmp.includes(it._id)&&S.cmp.length>=3?" disabled":"";
      const box=S.res.length>=2?`<label class="sm-cmp-label"><input type="checkbox" class="sm-cmp-cb" data-id="${esc(it._id)}"${chk}${dis}/>Compare</label>`:"";
      return `<div class="sm-product-card${top}">${img}<div class="sm-product-info"><a class="sm-product-title" href="${pUrl(it)}">${esc(it.title)}</a><div class="sm-product-meta">${tb}<span class="sm-badge ${cls}">${it.matchScore}% Match</span><strong>${esc(it.currency)} ${Number(it.price||0).toFixed(2)}</strong></div><div class="sm-reasons">${esc((it.matchedReasons||[]).join(" • "))}</div>${box}</div>${actBtn(it)}</div>`;
    }).join("")}</div>`:"";
    const bunSec=S.bn.length?`<p class="sm-step sm-section-gap">Recommended Bundles (${S.bn.length})</p><div class="sm-results">${S.bn.map(bundleCardHtml).join("")}</div>`:"";
    return `${prodSec}${bunSec}<div class="sm-footer-actions"><div>${btn("sm-rt","Retake Quiz")} ${sw}</div>${cb}</div>`;
  }
  const qs=S.q.questions||[],q=qs[S.i];
  if(!q)return `<p class="sm-step">This quiz has no questions yet.</p><div class="sm-footer-actions">${sw}</div>`;
  const isMulti=q.type==="multi_choice";
  const mSel=isMulti&&Array.isArray(S.a[q.id])?S.a[q.id]:[];
  const opts=(q.options||[]).map((o,i)=>{
    if(isMulti){
      const val=o.id||o.value||o.label,chk=mSel.includes(val);
      return `<button type="button" class="sm-option-btn" data-mi="${i}" style="${chk?`border-color:${col};background:#f3f4f6;`:""}"><span>${esc(o.label)}</span><input type="checkbox"${chk?" checked":""} style="pointer-events:none;accent-color:${col};"/></button>`;
    }
    return `<button type="button" class="sm-option-btn" data-oi="${i}"><span>${esc(o.label)}</span><span class="sm-arrow">→</span></button>`;
  }).join("");
  const inp=q.type==="compatibility_input"&&!(q.options||[]).length?`<div class="sm-input-row"><input type="text" class="sm-input" id="sm-cin" placeholder="Enter your device or model..."/>${btn("sm-cnext","Next","sm-btn-primary",`background:${col}`)}</div>`:"";
  const mNext=isMulti?`<button type="button" class="sm-btn-primary" id="sm-mnext" style="background:${col}"${mSel.length?"":" disabled"}>${S.i+1<qs.length?"Next →":"See Matches"}</button>`:"";
  const bk=S.h.length?btn("sm-bk","← Back"):(S.qz.length>1?btn("sm-sw","← Change Quiz"):"<span></span>");
  return `<div class="sm-step">Question ${S.i+1} of ${qs.length}</div><p class="sm-question">${esc(q.text)}</p><div class="sm-options">${opts}</div>${inp}<div class="sm-footer-actions">${bk}${mNext}</div>`;
}

function draw(keepScroll){
  const existing=$("sm-assistant-backdrop");
  if(!S.open){if(existing)existing.remove();return;}
  let bd=existing;
  if(!bd){
    bd=document.createElement("div");bd.id="sm-assistant-backdrop";bd.className="sm-backdrop";
    bd.innerHTML=`<div class="sm-modal" role="dialog" aria-modal="true"><div class="sm-header"><div><h3 class="sm-title"></h3><p class="sm-subtitle">Smart Product Assistant</p></div><button type="button" class="sm-close" id="sm-x" aria-label="Close">&times;</button></div><div class="sm-progress-track"><div class="sm-progress-fill" style="background:${col}"></div></div><div class="sm-body"></div></div>`;
    bd.onclick=e=>{if(e.target===bd)close();};
    const closeBtn=bd.querySelector("#sm-x");if(closeBtn)closeBtn.onclick=close;
    document.body.appendChild(bd);
  }
  const titleEl=bd.querySelector(".sm-title");if(titleEl)titleEl.textContent=S.q?S.q.title:lbl;
  const trackEl=bd.querySelector(".sm-progress-track"),fillEl=bd.querySelector(".sm-progress-fill");
  const pct=!S.q?0:(S.res!==null||S.ld?100:Math.round(((S.i+1)/((S.q.questions||[]).length||1))*100));
  if(trackEl)trackEl.style.display=S.q?"block":"none";
  if(fillEl)fillEl.style.width=`${pct}%`;
  const bodyEl=bd.querySelector(".sm-body"),prevScroll=keepScroll&&bodyEl?bodyEl.scrollTop:0;
  if(bodyEl)bodyEl.innerHTML=bodyHtml();
  if(bodyEl)bodyEl.scrollTop=prevScroll;
  const on=(sel,fn)=>{const el=bd.querySelector(sel);if(el)el.onclick=fn;};
  on("#sm-sw",choose);on("#sm-tab-qz",()=>{S.vb=0;draw();});on("#sm-tab-vb",()=>{S.vb=1;draw();});on("#sm-rt",()=>start(S.q));on("#sm-oc",()=>{S.sc=1;draw();});on("#sm-back-res",()=>{S.sc=0;draw();});
  on("#sm-bk",()=>{if(S.h.length){S.i=S.h.pop();draw();}});
  on("#sm-cnext",()=>{const v=($("sm-cin")?.value||"").trim();if(!v)return;const qs=S.q.questions||[];S.a={...S.a,[qs[S.i].id]:v};S.i+1<qs.length?(S.h.push(S.i),S.i++,draw()):submitQuiz(S.a);});
  on("#sm-mnext",()=>{
    const qs=S.q.questions||[],q=qs[S.i],sel=Array.isArray(S.a[q.id])?S.a[q.id]:[];
    if(!sel.length)return;
    const br=(q.options||[]).find(o=>sel.includes(o.id||o.value||o.label)&&o.nextQuestionId);
    trackEv("question_answered",{questionId:q.id});
    if(br&&br.nextQuestionId){const j=qs.findIndex(x=>x.id===br.nextQuestionId);if(j!==-1){S.h.push(S.i);S.i=j;draw();return;}}
    S.i+1<qs.length?(S.h.push(S.i),S.i++,draw()):submitQuiz(S.a);
  });
  bd.querySelectorAll("[data-mi]").forEach(el=>el.onclick=()=>{
    const qs=S.q.questions||[],q=qs[S.i],o=q.options[Number(el.dataset.mi)],val=o.id||o.value||o.label;
    const cur=Array.isArray(S.a[q.id])?S.a[q.id]:[];
    const nxt=cur.includes(val)?cur.filter(x=>x!==val):[...cur,val];
    S.a={...S.a,[q.id]:nxt};draw(true);
  });
  bd.querySelectorAll("[data-qi]").forEach(el=>el.onclick=()=>start(S.qz[Number(el.dataset.qi)]));
  bd.querySelectorAll("[data-oi]").forEach(el=>el.onclick=()=>{
    const qs=S.q.questions||[],q=qs[S.i],o=q.options[Number(el.dataset.oi)];
    S.a={...S.a,[q.id]:o.id||o.value||o.label};
    trackEv("question_answered",{questionId:q.id});
    if(o.nextQuestionId){const j=qs.findIndex(x=>x.id===o.nextQuestionId);if(j!==-1){S.h.push(S.i);S.i=j;draw();return;}}
    S.i+1<qs.length?(S.h.push(S.i),S.i++,draw()):submitQuiz(S.a);
  });
  bd.querySelectorAll(".sm-cmp-cb").forEach(cb=>cb.onchange=()=>{const id=cb.dataset.id;S.cmp=cb.checked?(S.cmp.includes(id)||S.cmp.length>=3?S.cmp:[...S.cmp,id]):S.cmp.filter(x=>x!==id);draw(true);});
  bd.querySelectorAll(".sm-atc").forEach(b=>b.onclick=()=>addCart(b.dataset.v,b,b.dataset.pid));
  bd.querySelectorAll(".sm-atc-bundle").forEach(b=>b.onclick=()=>addBundleCart(b.dataset.bv,b));
  applyModalCfg();
}

function applyStorefrontSettings(){
  fetch(`/apps/shopmatch/storefront-settings?shop=${encodeURIComponent(shop)}`)
    .then(res=>res.ok?res.json():null)
    .then(data=>{
      const cfg=data&&data.settings;
      if(!cfg)return;
      const b=$("sm-assistant-launcher");
      if(!b)return;
      if(cfg.launcherPosition){
        b.classList.remove("sm-launcher--left","sm-launcher--right");
        b.classList.add(cfg.launcherPosition==="bottom-left"?"sm-launcher--left":"sm-launcher--right");
      }
      if(cfg.cornerStyle){
        b.style.borderRadius=cfg.cornerStyle==="sharp"?"4px":cfg.cornerStyle==="pill"?"9999px":"10px";
      }
      if(cfg.buttonBgColor)b.style.backgroundColor=cfg.buttonBgColor;
      if(cfg.buttonTextColor)b.style.color=cfg.buttonTextColor;
      S.cfg=cfg;
      applyModalCfg();
      const iconSvg=cfg.showButtonIcon===false?"":`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>`;
      b.innerHTML=`${iconSvg}<span>${esc(cfg.buttonText||lbl)}</span>`;
    })
    .catch(()=>{});
}

function applyModalCfg(){
  const cfg=S.cfg;if(!cfg)return;
  const md=$("sm-assistant-backdrop");
  if(md){
    const modal=md.querySelector(".sm-modal");
    if(modal&&cfg.modalBgColor)modal.style.backgroundColor=cfg.modalBgColor;
    if(modal&&cfg.modalTextColor)modal.style.color=cfg.modalTextColor;
    const hd=md.querySelector(".sm-header");
    if(hd&&cfg.headerBgColor)hd.style.backgroundColor=cfg.headerBgColor;
    if(hd&&cfg.headerTextColor)hd.style.color=cfg.headerTextColor;
    const tl=md.querySelector(".sm-title");if(tl&&cfg.headerTitle)tl.textContent=cfg.headerTitle;
    const tb=md.querySelector(".sm-tabs");if(tb&&cfg.tabBgColor)tb.style.backgroundColor=cfg.tabBgColor;
    const ta=md.querySelector(".sm-tab--active");if(ta&&cfg.tabActiveBgColor)ta.style.backgroundColor=cfg.tabActiveBgColor;
    const sb=md.querySelector(".sm-subtitle");if(sb)sb.style.display=cfg.showSubtitle===false?"none":"";
    const pt=md.querySelector(".sm-progress-track");if(pt)pt.style.display=cfg.showProgress===false?"none":"";
    const pf=md.querySelector(".sm-progress-fill");if(pf&&cfg.accentColor)pf.style.backgroundColor=cfg.accentColor;
    if(cfg.accentColor)md.querySelectorAll(".sm-btn-primary").forEach(el=>el.style.backgroundColor=cfg.accentColor);
    md.querySelectorAll(".sm-option-btn").forEach(el=>{
      if(cfg.optionBgColor)el.style.backgroundColor=cfg.optionBgColor;
      if(cfg.optionBorderColor)el.style.borderColor=cfg.optionBorderColor;
      if(cfg.modalTextColor)el.style.color=cfg.modalTextColor;
    });
  }
}

loadQuizzes();
applyStorefrontSettings();
})();
