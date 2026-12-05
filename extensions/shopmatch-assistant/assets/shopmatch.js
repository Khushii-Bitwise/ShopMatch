(function(){
const r=document.getElementById("shopmatch-assistant-root");
if(!r)return;
const shop=r.dataset.shop||(window.Shopify&&window.Shopify.shop)||"";
const label=r.dataset.buttonLabel||"Find Your Match";
const color=r.dataset.accentColor||"#111827";
const pos=r.dataset.position==="left"?"left":"right";
const inEditor=Boolean(window.Shopify&&window.Shopify.designMode);
const TYPES={product_finder:"Product Finder",gift_finder:"Gift Finder",compatibility:"Compatibility"};
const S={quizzes:[],open:false,quiz:null,idx:0,hist:[],ans:{},loading:false,res:null,err:""};

const esc=s=>String(s||"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const vid=g=>{const m=String(g||"").match(/(\d+)$/);return m?Number(m[1]):null;};
const $=id=>document.getElementById(id);

async function loadQuizzes(){
  try{
    const res=await fetch(`/apps/shopmatch/quizzes?shop=${encodeURIComponent(shop)}`);
    const d=await res.json();
    if(d.ok&&Array.isArray(d.quizzes)&&d.quizzes.length){S.quizzes=d.quizzes;mountBtn();return;}
  }catch(_){}
  if(inEditor)mountBtn();
}

async function submitQuiz(ans){
  S.loading=true;S.err="";draw();
  try{
    const res=await fetch(`/apps/shopmatch/match?shop=${encodeURIComponent(shop)}`,{
      method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({quizId:S.quiz._id,answers:ans,limit:8})
    });
    const d=await res.json();
    if(!res.ok||d.ok===false)throw new Error(d.error||"Failed to load matches");
    S.res=d.matches||[];
  }catch(e){S.err=e.message||"Something went wrong";}
  finally{S.loading=false;draw();}
}

async function addCart(gid,btn){
  const id=vid(gid);if(!id)return;
  btn.disabled=true;btn.textContent="Adding...";
  try{
    const r=await fetch("/cart/add.js",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({items:[{id,quantity:1}]})});
    if(!r.ok)throw 0;
    btn.textContent="Added ✓";
  }catch(_){btn.textContent="Try Again";btn.disabled=false;}
}

function start(q){S.quiz=q;S.idx=0;S.hist=[];S.ans={};S.res=null;S.err="";draw();}
function chooseQuiz(){S.quiz=null;S.idx=0;S.hist=[];S.ans={};S.res=null;S.err="";draw();}
function open(){S.open=true;S.quizzes.length===1?start(S.quizzes[0]):chooseQuiz();}
function close(){S.open=false;const b=$("sm-assistant-backdrop");if(b)b.remove();}

function mountBtn(){
  if($("sm-assistant-launcher"))return;
  const b=document.createElement("button");
  b.id="sm-assistant-launcher";b.type="button";
  b.className=`sm-launcher sm-launcher--${pos}`;
  b.style.backgroundColor=color;
  b.innerHTML=`<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg><span>${esc(label)}</span>`;
  b.onclick=open;document.body.appendChild(b);
}

function progressPct(){
  if(!S.quiz)return 0;
  if(S.res!==null||S.loading)return 100;
  const len=(S.quiz.questions||[]).length||1;
  return Math.round(((S.idx+1)/len)*100);
}

function bodyContent(){
  if(!S.quizzes.length){
    return `<p class="sm-question">No active quizzes yet</p><p class="sm-step">Create and activate a quiz in ShopMatch Admin to show it to shoppers here.</p>`;
  }
  if(!S.quiz){
    return `<p class="sm-step">Personalized Shopping</p><p class="sm-question">How can we help you today?</p><div class="sm-options">${
      S.quizzes.map((q,i)=>`<button type="button" class="sm-option-btn" data-qi="${i}"><span>${esc(q.title)}</span><span class="sm-badge sm-badge--type">${esc(TYPES[q.type]||"Quiz")}</span></button>`).join("")
    }</div>`;
  }
  if(S.loading)return `<p class="sm-question">Finding your best matches...</p><p class="sm-step">Scoring products against your preferences &amp; budget</p>`;
  const sw=S.quizzes.length>1?`<button type="button" class="sm-btn-secondary" id="sm-switch">Switch Quiz</button>`:"";
  if(S.err)return `<p class="sm-question">${esc(S.err)}</p><div class="sm-footer-actions"><button type="button" class="sm-btn-secondary" id="sm-retake">Try Again</button>${sw}</div>`;
  if(S.res!==null){
    if(!S.res.length)return `<p class="sm-question">No exact matches found</p><p class="sm-step">Try different preferences or a wider budget.</p><div class="sm-footer-actions"><button type="button" class="sm-btn-secondary" id="sm-retake">Retake Quiz</button>${sw}</div>`;
    return `<p class="sm-step">Top Recommendations (${S.res.length})</p><div class="sm-results">${S.res.map((it,idx)=>{
      const cls=it.matchScore>=70?"sm-badge--high":"sm-badge--mid";
      const top=idx===0?" sm-product-card--top":"";
      const topBadge=idx===0?`<span class="sm-badge sm-badge--top">Best Match</span>`:"";
      const url=it.handle?`/products/${esc(it.handle)}`:"#";
      const img=it.imageUrl?`<img class="sm-product-img" src="${esc(it.imageUrl)}" alt="${esc(it.title)}"/>`:`<div class="sm-product-img"></div>`;
      const act=vid(it.defaultVariantId)?`<button type="button" class="sm-btn-primary sm-atc" data-v="${esc(it.defaultVariantId)}" style="background:${color}">Add to Cart</button>`:`<a class="sm-btn-secondary" href="${url}">View</a>`;
      return `<div class="sm-product-card${top}">${img}<div class="sm-product-info"><a class="sm-product-title" href="${url}">${esc(it.title)}</a><div class="sm-product-meta">${topBadge}<span class="sm-badge ${cls}">${it.matchScore}% Match</span><strong>${esc(it.currency)} ${Number(it.price||0).toFixed(2)}</strong></div><div class="sm-reasons">${esc((it.matchedReasons||[]).join(" • "))}</div></div>${act}</div>`;
    }).join("")}</div><div class="sm-footer-actions"><button type="button" class="sm-btn-secondary" id="sm-retake">Retake Quiz</button>${sw}</div>`;
  }
  const qs=S.quiz.questions||[],q=qs[S.idx];
  if(!q)return `<p class="sm-step">This quiz has no questions yet.</p><div class="sm-footer-actions">${sw}</div>`;
  const opts=(q.options||[]).map((o,i)=>`<button type="button" class="sm-option-btn" data-oi="${i}"><span>${esc(o.label)}</span><span class="sm-arrow">→</span></button>`).join("");
  const inp=q.type==="compatibility_input"&&!(q.options||[]).length?`<div class="sm-input-row"><input type="text" class="sm-input" id="sm-cin" placeholder="Enter your device or model..."/><button type="button" class="sm-btn-primary" id="sm-cnext" style="background:${color}">Next</button></div>`:"";
  const back=S.hist.length?`<button type="button" class="sm-btn-secondary" id="sm-back">← Back</button>`:(S.quizzes.length>1?`<button type="button" class="sm-btn-secondary" id="sm-switch">← Change Quiz</button>`:"<span></span>");
  return `<div class="sm-step">Question ${S.idx+1} of ${qs.length}</div><p class="sm-question">${esc(q.text)}</p><div class="sm-options">${opts}</div>${inp}<div class="sm-footer-actions">${back}</div>`;
}

function draw(){
  const old=$("sm-assistant-backdrop");if(old)old.remove();
  if(!S.open)return;
  const bd=document.createElement("div");
  bd.id="sm-assistant-backdrop";bd.className="sm-backdrop";
  const pct=progressPct();
  const bar=S.quiz?`<div class="sm-progress-track"><div class="sm-progress-fill" style="width:${pct}%;background:${color}"></div></div>`:"";
  bd.innerHTML=`<div class="sm-modal" role="dialog" aria-modal="true"><div class="sm-header"><div><h3 class="sm-title">${esc(S.quiz?S.quiz.title:label)}</h3><p class="sm-subtitle">Smart Product Assistant</p></div><button type="button" class="sm-close" id="sm-x" aria-label="Close">&times;</button></div>${bar}<div class="sm-body">${bodyContent()}</div></div>`;
  bd.onclick=e=>{if(e.target===bd)close();};
  bd.querySelector("#sm-x").onclick=close;
  bd.querySelectorAll("[data-qi]").forEach(el=>el.onclick=()=>start(S.quizzes[Number(el.dataset.qi)]));
  bd.querySelectorAll("[data-oi]").forEach(el=>el.onclick=()=>{
    const qs=S.quiz.questions||[],q=qs[S.idx],o=q.options[Number(el.dataset.oi)];
    S.ans={...S.ans,[q.id]:o.id||o.value||o.label};
    if(o.nextQuestionId){const j=qs.findIndex(x=>x.id===o.nextQuestionId);if(j!==-1){S.hist.push(S.idx);S.idx=j;draw();return;}}
    S.idx+1<qs.length?(S.hist.push(S.idx),S.idx++,draw()):submitQuiz(S.ans);
  });
  const cn=bd.querySelector("#sm-cnext");
  if(cn)cn.onclick=()=>{
    const v=($("sm-cin")?.value||"").trim();if(!v)return;
    const qs=S.quiz.questions||[],q=qs[S.idx];
    S.ans={...S.ans,[q.id]:v};
    S.idx+1<qs.length?(S.hist.push(S.idx),S.idx++,draw()):submitQuiz(S.ans);
  };
  const bk=bd.querySelector("#sm-back");
  if(bk)bk.onclick=()=>{if(S.hist.length){S.idx=S.hist.pop();draw();}};
  const sw=bd.querySelector("#sm-switch");
  if(sw)sw.onclick=chooseQuiz;
  const rt=bd.querySelector("#sm-retake");
  if(rt)rt.onclick=()=>start(S.quiz);
  bd.querySelectorAll(".sm-atc").forEach(b=>b.onclick=()=>addCart(b.dataset.v,b));
  document.body.appendChild(bd);
}

loadQuizzes();
})();
