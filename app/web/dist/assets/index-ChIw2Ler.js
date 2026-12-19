const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/drama-remake-CV2BQWL5.js","assets/drama-adaptation-bJ0HxoJr.js","assets/drama-remake-B9UOKoCY.css","assets/release-C_lF1HhX.js","assets/release-BYziZgCr.css"])))=>i.map(i=>d[i]);
import{$t as e,An as t,At as n,Bt as r,Cn as i,Dn as a,Dt as o,Fr as s,Ft as c,Gn as l,Hn as u,Ht as d,It as f,Jn as p,Jt as m,Kt as h,Lt as g,Mr as _,Mt as v,Nn as y,On as b,Qt as x,Rt as S,S as C,Ut as w,Vn as T,Vr as E,Wn as D,Xt as O,Z as k,Zn as A,Zt as j,_n as M,_t as N,b as P,dn as F,fn as I,fr as L,ft as R,gn as ee,gr as te,gt as ne,hn as re,hr as z,ht as ie,jn as ae,kr as B,lt as oe,mr as se,mt as V,nn as H,ot as ce,pn as le,pr as ue,pt as U,qt as de,t as fe,tn as pe,ur as me,ut as he,v as ge,vn as W,vt as _e,wn as ve,xn as ye,y as be,yn as xe,yr as Se,zn as Ce,zt as we}from"./drama-adaptation-bJ0HxoJr.js";import{a as Te,d as Ee,f as G,i as De,n as Oe,o as ke,r as K,s as Ae,t as je,u as Me}from"./drama-core-Cg3NmpUp.js";import{A as Ne,C as Pe,D as Fe,E as Ie,F as Le,M as Re,N as ze,O as Be,P as Ve,S as He,T as Ue,_ as We,a as Ge,b as Ke,c as qe,d as Je,f as Ye,g as Xe,h as Ze,i as Qe,j as $e,k as et,l as tt,m as nt,n as rt,o as it,p as at,r as ot,s as st,t as ct,u as lt,v as ut,w as dt,x as ft,y as pt}from"./product-workbench-EzRYqJ4g.js";import{a as mt,i as ht}from"./drama-remake-CV2BQWL5.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var gt=26,{cn:_t,us:vt}=E.lines[25],yt={zh:_t.zh,literal:`If you want to join the Lin family, cut ties with her!`,localized:vt.en,scene:`${_}landing-us-${gt}.webp`},bt=`hx-get="/hx/workbench/${oe}/films" hx-target="#main-view" data-gate-line="${gt}"`;function xt(){document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-gate-line]`)?.dataset.gateLine;t&&V(oe,Number(t))},!0)}function St(){return`
  <div class="zb-duo-phone">
    <button type="button" class="zb-duo-screen zb-films-open" ${bt} aria-label="播放中美成片第 26 句，父亲逼女儿做选择">
      <span class="zb-duo-device">
        <img src="${yt.scene}" alt="" width="540" height="960" loading="eager" decoding="async" />
        <span class="zb-duo-island" aria-hidden="true"></span>
        <span class="zb-duo-subs">
          <span class="zh">${M(yt.zh)}</span>
          <s class="lit" lang="en">${M(yt.literal).replace(`, `,`,<br>`)}</s>
          <span class="loc" lang="en">${M(yt.localized).replace(` or `,`<br>or `)}</span>
        </span>
      </span>
      <span class="zb-duo-play"><svg viewBox="0 0 16 16" width="13" aria-hidden="true"><path d="M2 1.5v13l12-6.5Z" fill="currentColor"/></svg>看中美成片 <time datetime="PT1M59S">01:59</time></span>
    </button>
  </div>`}var q=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),Ct=e=>/zhihu\.com\/question\/\d+/.test(e);function wt(e){return{insights:e.insights.filter(e=>e.enabled).slice(0,8).map(e=>`「${e.term}」直译 ${e.literal||`（无）`} → 改为 ${e.localized.replace(/\n/g,` `)}${e.reason?`（${e.reason}）`:``}`),complianceFixes:[...e.culturalFindings,...e.adLawFindings].slice(0,8).map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`${e.title}：${t?`采用「${t.preview}」`:`待决定`}${e.reason?`（${e.reason}）`:``}`}),decisions:e.facts.filter(e=>e.status===`confirmed`).slice(0,6).map(e=>`${e.label}：${e.value}`)}}function Tt(e){let t=document.getElementById(`modal-root`);t&&(t.innerHTML=e,window.htmx?.process(t))}function Et(e,t,n){let i=ze(),a=i?`<p class="text-xs text-muted-foreground">已用知乎账号「${q(i.name)}」登录：草稿按你的身份整理，仍需你确认后在知乎发布。</p>`:`<p class="text-xs text-muted-foreground">草稿只基于本项目真实的改写与排查记录生成，不会自动发布，由你确认后在知乎发布。</p>`;if(t===`loading`)return`${a}<div class="zb-gb-loading"><span class="zb-gb-spin" aria-hidden="true"></span>正在匹配知乎上的相关问题，并整理复盘草稿…</div>`;let o=n?.questions??[];return`
    ${a}
    ${n?.mode===`offline`||r()?`<div class="mt-2 rounded-lg border border-emerald-500/30 bg-emerald-500/8 px-3 py-2 text-[11px] text-emerald-700 dark:text-emerald-300">已基于本项目真实决策生成复盘草稿与精选知乎问题。</div>`:``}
    <section class="mt-3 space-y-2">
      <h3 class="text-sm font-semibold text-foreground">适合回答的知乎问题</h3>
      <ul class="space-y-1.5">
        ${o.map(e=>`<li><a class="zb-gb-q" href="${q(e.url)}" target="_blank" rel="noopener noreferrer">
          <span class="zb-gb-q-mark">${Ct(e.url)?`问`:`搜`}</span><span class="min-w-0 truncate">${q(e.title)}</span></a></li>`).join(``)}
      </ul>
    </section>
    <section class="mt-4 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-foreground">复盘回答草稿（可直接修改）</h3>
        <button type="button" class="btn" data-variant="primary" data-size="xs" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
      <textarea id="zb-gb-draft" class="textarea w-full font-mono text-xs leading-relaxed" rows="14">${q(n?.draft??``)}</textarea>
      <p class="text-[11px] text-muted-foreground">${q(e.name)} · 草稿已保存到项目，可在导出交付包中再次找到。</p>
    </section>`}window.zbDramaRecap=(e,t)=>{let n=H.list(`drama`).find(t=>t.id===e);if(!n)return;let i=fe(n,t);Tt(Re(`审片复盘`,`根据当前交付稿在本机整理。内容可编辑，不会自动发布。`,`
    <div class="space-y-3">
      <p class="text-sm ${t?`text-destructive`:`text-muted-foreground`}">${t?`内部稿含原句、改编台词和编辑备注。对外使用前请确认授权。`:`分享稿已省略项目名、具体台词、运营数字和读者回答。复制前请自行复核。`}</p>
      <div data-questions></div>
      <textarea class="textarea w-full text-sm leading-relaxed" id="zb-gb-draft" aria-label="复盘草稿" rows="15">${q(i)}</textarea>
      <div class="flex flex-wrap gap-2 items-center justify-between">
        <a class="text-primary text-xs" target="_blank" rel="noopener noreferrer" href="https://www.zhihu.com/search?type=content&amp;q=%E7%9F%AD%E5%89%A7%E5%87%BA%E6%B5%B7%20%E5%AD%97%E5%B9%95%20%E6%9C%AC%E5%9C%B0%E5%8C%96">查看知乎相关讨论 ↗</a>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-gb-toggle>${t?`切回分享稿`:`查看含原句的内部稿`}</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
    </div>`,`max-w-2xl`));let a=document.querySelector(`#zb-gb-draft`),o=document.querySelector(`[data-questions]`);o&&(r()?o.innerHTML=`<div class="rounded-lg border border-emerald-500/30 bg-emerald-500/8 p-3 space-y-1.5">
        <div class="text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">精选相关知乎讨论</div>
        ${s.slice(0,3).map(e=>`<a href="${q(e.url)}" target="_blank" rel="noopener noreferrer" class="rm-link block text-primary text-xs hover:underline">${q(e.title)} ↗</a>`).join(``)}
      </div>`:e===`heir-gate`&&w(o)),document.querySelector(`[data-gb-toggle]`)?.addEventListener(`click`,()=>{(a.value===a.defaultValue||window.confirm(`切换会放弃对本次复盘的修改，继续吗？`))&&window.zbDramaRecap(e,!t)})};function Dt(e){let{insights:t,complianceFixes:n,decisions:r}=wt(e),i=j[e.market].label,a=[`我们在把「${e.name.replace(/\s*·\s*短剧字幕\s*$/,``)}」推向${i}时，踩过最容易翻车的坑不是翻译不地道，而是把中文惯用卖点直接搬进海外广告与详情页。结合这次实操，整理三条可直接复用的经验：`,``,`一、先用原始规格书做硬对账，锁死真实口径`,...r.length?r.slice(0,4).map(e=>`- ${e}`):[`- 逐条核对续航、材质与认证边界，杜绝夸大参数。`],``,`二、用海外真实使用语境转译中文营销热词`,...t.length?t.slice(0,4).map(e=>`- ${e}`):[`- 将抽象营销词转化为具体使用场景与可验证收益。`],``,`三、投放前按目标市场法规与礼节逐项改稿`,...n.length?n.slice(0,4).map(e=>`- ${e}`):[`- 避开绝对化宣称、隐私录音未提示等高频拒审红线，并在海报底部补齐合规脚注。`],``,`以上均为本次项目实际核验与改稿沉淀，欢迎同行在评论区补充各地区最新审核案例。`].join(`
`);return{mode:`offline`,questions:[{title:`中国硬件/科技品牌出海${j[e.market].short}，广告文案最容易踩哪些合规与文化红线？`,url:`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(`${j[e.market].short} 科技产品 出海 广告 合规`)}`,source:`offline_curated`},{title:`AI 硬件出海做欧美详情页和海报时，中文卖点怎么转译才不显得浮夸？`,url:`https://www.zhihu.com/search?type=content&q=%E7%A1%AC%E4%BB%B6%20%E5%87%BA%E6%B5%B7%20%E8%8B%B1%E6%96%87%20%E6%96%87%E6%A1%88%20%E6%9C%AC%E5%9C%B0%E5%8C%96%20%E9%81%BF%E5%9D%91`,source:`offline_curated`},{title:`在北美投放智能录音/可穿戴设备广告，FTC 和加州隐私法需要注意什么？`,url:`https://www.zhihu.com/search?type=content&q=%E5%8C%97%E7%BE%8E%20%E5%B9%BF%E5%91%8A%20FTC%20%E9%9A%90%E7%A7%81%20%E5%90%88%E8%A7%84%20%E5%BD%95%E9%9F%B3`,source:`offline_curated`}],draft:a}}window.zbZhihuGiveBack=async e=>{let t=H.list().find(t=>t.id===e);if(!t)return;if(t.scenario===`drama`){window.zbDramaRecap(e,!1);return}let n=`写回知乎`,i=`从知乎来，回知乎去：把这次的改写经验整理成回答，留给下一个出海团队`;if(t.zhihuFeedback?.draft){Tt(Re(n,i,Et(t,`ready`,t.zhihuFeedback),`max-w-2xl`));return}if(r()){let e=Dt(t);t.zhihuFeedback=e,H.save(t.id),Tt(Re(n,i,Et(t,`ready`,e),`max-w-2xl`));return}Tt(Re(n,i,Et(t,`loading`),`max-w-2xl`));let{insights:a,complianceFixes:o,decisions:s}=wt(t),l=await c({projectId:t.id,productName:t.name.replace(/\s*·\s*短剧字幕\s*$/,``),market:t.market,decisions:s,insights:a,complianceFixes:o,redteamFindings:[],scenario:t.scenario});if(!l.ok||!l.draft){let e=Dt(t);t.zhihuFeedback=e,H.save(t.id),Tt(Re(n,i,Et(t,`ready`,e),`max-w-2xl`))}else t.zhihuFeedback={mode:l.mode??`seed`,questions:l.questions??[],draft:l.draft},H.save(t.id),document.getElementById(`modal-root`)?.childElementCount&&Tt(Re(n,i,Et(t,`ready`,t.zhihuFeedback),`max-w-2xl`))},window.zbZhihuCopyDraft=()=>void mt(`zb-gb-draft`,`草稿已复制，请在发布前核对授权与内容。`);function Ot(){let e=[1,121,243,365,489,613,737,861,985,1107,1229,1349],t=[{cy:96,bend:-76,colStart:1,colEnd:10},{cy:184,bend:-38,colStart:2,colEnd:9},{cy:270,bend:-8,colStart:3,colEnd:8},{cy:356,bend:7,colStart:4,colEnd:7},{cy:440,bend:12,colStart:5,colEnd:6},{cy:524,bend:6,colStart:5,colEnd:6}],n=(e,n)=>{let r=(n-675)/674;return+(t[e].cy+t[e].bend*r*r).toFixed(1)},r=(t,r)=>{let i=e[r],a=e[r+1],o=(i+a)/2,s=n(t,i),c=n(t,o),l=n(t,a),u=n(t+1,i),d=n(t+1,o),f=n(t+1,a);return{d:`M${i} ${s} Q${o} ${+(2*c-.5*(s+l)).toFixed(1)} ${a} ${l} L${a} ${f} Q${o} ${+(2*d-.5*(u+f)).toFixed(1)} ${i} ${u} Z`,cx:Math.round(o),cy:Math.round((c+d)/2)}},i=[],a=[[1,10],[2,9],[3,8],[4,7],[5,6]],o=0;a.forEach(([e,t],n)=>{for(let a=e;a<t;a++){let{d:s,cx:c,cy:l}=r(n,a),u=a===e||a===t-1||n===0,d=o*137%900;i.push(`<path d="${s}" data-tile-idx="${o}" data-cx="${c}" data-cy="${l}" data-outer="${u?`1`:`0`}" class="zb-grid-tile${u?` zb-grid-tile-outer`:``}" style="transition-delay:${d%180}ms" />`),o++}});let s=[];[[0,11],[1,10],[2,9],[3,8],[4,7],[5,6]].forEach(([t,r],i)=>{let a=e[t],o=e[r],c=(a+o)/2,l=n(i,a),u=n(i,c),d=n(i,o),f=+(2*u-.5*(l+d)).toFixed(1);s.push(`<path d="M${a} ${l} Q${c} ${f} ${o} ${d}" />`)});let c=[],l=[0,1,2,3,4,5,5,4,3,2,1,0];for(let t=1;t<=10;t++){let r=e[t],i=n(0,r),a=n(l[t],r);c.push(`<line x1="${r}" y1="${i}" x2="${r}" y2="${a}" />`)}return`
    <svg
      id="hero-curved-grid"
      class="pointer-events-none absolute inset-x-0 top-0 mx-auto w-full max-w-[1350px] h-[490px] sm:h-[550px] select-none"
      viewBox="0 0 1350 560"
      fill="none"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="zbArcGrad" x1="675" y1="60" x2="675" y2="525" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#056DE8" stop-opacity="0.06" />
          <stop offset="50%" stop-color="#056DE8" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0.34" />
        </linearGradient>
        <radialGradient id="zbFlowOrb1" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#056DE8" stop-opacity="0.38" />
          <stop offset="65%" stop-color="#3B8BFF" stop-opacity="0.12" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0" />
        </radialGradient>
        <radialGradient id="zbFlowOrb2" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#3B8BFF" stop-opacity="0.30" />
          <stop offset="70%" stop-color="#056DE8" stop-opacity="0.08" />
          <stop offset="100%" stop-color="#056DE8" stop-opacity="0" />
        </radialGradient>
        <clipPath id="zbSteppedClip">
          <path d="${[`M${e[1]} ${n(0,e[1])} Q675 ${+(2*n(0,675)-.5*(n(0,e[1])+n(0,e[10]))).toFixed(1)} ${e[10]} ${n(0,e[10])}`,`L${e[10]} ${n(1,e[10])}`,`L${e[9]} ${n(1,e[9])}`,`L${e[9]} ${n(2,e[9])}`,`L${e[8]} ${n(2,e[8])}`,`L${e[8]} ${n(3,e[8])}`,`L${e[7]} ${n(3,e[7])}`,`L${e[7]} ${n(4,e[7])}`,`L${e[6]} ${n(4,e[6])}`,`L${e[6]} ${n(5,e[6])}`,`L${e[5]} ${n(5,e[5])}`,`L${e[5]} ${n(4,e[5])}`,`L${e[4]} ${n(4,e[4])}`,`L${e[4]} ${n(3,e[4])}`,`L${e[3]} ${n(3,e[3])}`,`L${e[3]} ${n(2,e[3])}`,`L${e[2]} ${n(2,e[2])}`,`L${e[2]} ${n(1,e[2])}`,`L${e[1]} ${n(1,e[1])}`,`Z`].join(` `)}" />
        </clipPath>
      </defs>

      <!-- Live Drifting Zhihu-Blue Atmospheric Field clipped to the curved V-staircase -->
      <g clip-path="url(#zbSteppedClip)">
        <rect x="0" y="0" width="1350" height="560" fill="url(#zbArcGrad)" />
        <ellipse id="hero-flow-orb-1" class="zb-flow-orb-1" cx="460" cy="240" rx="340" ry="180" fill="url(#zbFlowOrb1)" />
        <ellipse id="hero-flow-orb-2" class="zb-flow-orb-2" cx="890" cy="310" rx="320" ry="190" fill="url(#zbFlowOrb2)" />
      </g>

      <!-- 25 Interactive Curved Grid Tiles (staggered shutter reveal + hover wave, matching tars.pro) -->
      <g id="hero-grid-tiles">
        ${i.join(`
        `)}
      </g>

      <!-- Crisp Curved Panoramic Grid Lines -->
      <g stroke="currentColor" class="text-white/10" stroke-width="1">
        ${s.join(`
        `)}
        ${c.join(`
        `)}
      </g>
    </svg>
  `}function kt(){return`
    <div data-view-route="landing" class="w-full overflow-x-clip">
      <header data-landing-header class="zb-header sticky top-0 z-40">
        <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-1 px-3 sm:gap-x-3 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view"
             class="col-start-1 row-start-1 flex min-h-14 items-center gap-2 whitespace-nowrap text-sm font-extrabold tracking-tight hover:text-primary md:min-h-16">
            <img src="/assets/zhihu-bridge-mark.png" alt="" width="28" height="28" class="zb-brand-mark size-7" />
            <span>ZHIHU BRIDGE</span>
          </a>
          <nav class="col-span-2 col-start-1 row-start-2 mb-2 flex w-fit items-center gap-0.5 rounded-xl border border-border bg-muted/75 p-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mb-0" aria-label="产品导航">
            <button type="button" data-landing-section="hero-interactive-zone" class="pill-nav-link cursor-pointer">产品概览</button>
            <button type="button" data-landing-section="landing-pillars" class="pill-nav-link cursor-pointer">核心壁垒</button>
            <button type="button" data-landing-section="landing-scenarios" class="pill-nav-link cursor-pointer">双线业务</button>
            <button type="button" data-landing-section="landing-compliance" class="pill-nav-link cursor-pointer">市场核验</button>
          </nav>
          <div class="zb-home-controls col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3">
            ${Ne(`header`)}
            ${Le(`header`)}
            <button type="button" class="btn" data-assistant-trigger data-variant="ghost" data-size="icon-sm"
              aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${W(`sparkles`,`size-4`)}</button>
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${xe()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn zb-btn-glow" data-variant="primary" data-size="sm">
              <span><span class="max-[370px]:sr-only">进入</span>工作台</span>${W(`arrowRight`,`size-3.5`)}
            </button>
          </div>
        </div>
      </header>

      <section id="hero-interactive-zone" class="scroll-mt-28 px-3 pt-3 sm:px-5 sm:pt-5">
        <div class="zb-hero cut-hero">
          ${Ot()}
          <div class="cut-lead">
            <div class="cut-copy">
              <div class="cut-eyebrow"><i></i> ZhihuBridge · 出海交付安检舱</div>
              <h1>让故事动人，<br><span>让卖点可信。</span></h1>
              <p>结合知乎一线经验，帮短剧团队改好每句台词，帮科技品牌核实每个卖点。</p>
              <div class="cut-businesses">
                <section aria-label="AI 短剧出海" class="cut-business">
                  <h2><small>01</small>AI 短剧出海</h2>
                  <p>对照成片，检查伏笔和读速，导出英文字幕。</p>
                  <div class="cut-actions">
                    <button type="button" class="cut-start" data-direct="25">体验剧本改编 ${W(`arrowRight`,`size-4`)}</button>
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML">
                      ${W(`upload`,`size-4`)} 上传我的剧本
                    </button>
                  </div>
                </section>
                <section aria-label="科技产品出海" class="cut-business">
                  <h2><small>02</small>科技产品出海</h2>
                  <p>对照规格书，核实广告承诺，生成英文海报。</p>
                  <div class="cut-actions">
                    <button type="button" class="cut-start" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view">体验合规对账 ${W(`arrowRight`,`size-4`)}</button>
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML">
                      ${W(`upload`,`size-4`)} 上传产品资料
                    </button>
                  </div>
                </section>
              </div>
            </div>
            <div class="cut-previews">
              <button type="button" class="cut-product" data-release="product">
                <img src="/assets/landing-poster-dingtalk.webp" width="880" height="1100" alt="钉钉 AI 录音卡海外合规海报示例">
                <span class="cut-watch">核对广告承诺 ${W(`arrowRight`,`size-4`)}</span>
              </button>
              ${St()}
            </div>
          </div>
          <div class="cut-examples">
            <div class="cut-choices" role="group" aria-label="选一场戏试改">
              <b>短剧试改</b>
              <button type="button" data-direct="25"><small>#26</small>人物动机</button>
              <button type="button" data-direct="22"><small>#23</small>伏笔与反转</button>
              <button type="button" data-direct="43"><small>#44</small>台词与镜头</button>
            </div>
            <div class="cut-choices" role="group" aria-label="产品出海示例">
              <b>广告核验</b>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view">参数对账</button>
              <button type="button" data-release="context">法规与知乎经验</button>
              <button type="button" data-release="product">海报交付</button>
            </div>
          </div>
        </div>
      </section>

      <section id="landing-pillars" class="scroll-mt-28 mx-auto mt-10 max-w-5xl px-3 sm:px-0" aria-label="为什么选择 ZhihuBridge">
        <div class="grid gap-4 md:grid-cols-3">
          ${[{tag:`确定性守门`,title:`数字、法规与伏笔由代码硬核对`,desc:`不把合规与一致性全交给模型猜。参数口径、海外法条关键词、字幕读速（CPS）与跨句伏笔均由确定性引擎核查，结果可复现、冲突即拦截。`},{tag:`知乎真声证据`,title:`用一线出海踩坑经验指导改稿`,desc:`直连知乎开放平台搜索、知乎直答与全网监管原文，按域名可信度自动分级（.gov / 律所 / 知乎实战讨论），拒绝营销软文充数。`},{tag:`交付件即验收`,title:`所改即所得，直接交给剪辑与投放`,desc:`修改实时写回 4:5 / 16:9 高清海报、Campaign ZIP 或带精确时码的审片 SRT 与分镜改编单，并沉淀脱敏复盘回馈知乎社区。`}].map(e=>`
            <div class="surface-card zb-lift space-y-2.5 rounded-2xl p-6">
              <span class="zb-chip zb-chip-mono zb-tone-info">${e.tag}</span>
              <h2 class="text-base font-extrabold tracking-tight text-foreground">${e.title}</h2>
              <p class="text-xs leading-relaxed text-muted-foreground">${e.desc}</p>
            </div>`).join(``)}
        </div>
      </section>

      <!-- Framed Main Architectural Column -->
      <div class="mx-auto mt-10 max-w-5xl border-x border-border">
        <!-- 2. Centered Section Headline -->
        <section id="landing-scenarios" class="scroll-mt-28 space-y-3 border-y border-border px-6 py-14 text-center sm:px-10 sm:py-16">
          <div class="zb-kicker text-primary">Two Independent Workflows · One Verification Engine</div>
          <h2 class="text-3xl font-extrabold tracking-[-0.03em] text-foreground sm:text-4xl">
            一套核验引擎，独立服务两条出海业务
          </h2>
          <p class="mx-auto max-w-xl text-sm leading-relaxed text-muted-foreground">
            科技产品出海与 AI 短剧出海共享同一套「事实核验 → 知乎语境 → 法规排查 → 交付导出」底座，各自独立运行，互不干扰。
          </p>
        </section>

        <!-- Short drama -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="zb-stage order-2 flex items-center justify-center border-t border-border p-8 sm:p-10 md:order-1 md:border-t-0 md:border-r">
            <figure class="relative w-56 overflow-hidden rounded-2xl shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-64">
              <img src="/assets/drama/remake/films/us.webp" width="720" height="1280" loading="lazy" decoding="async"
                alt="《正门》美式翻拍版剧照"
                class="aspect-[9/16] h-auto w-full object-cover" />
              <figcaption class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-4 pb-4 pt-10 text-left">
                <span class="block text-[10px] font-semibold uppercase tracking-[0.2em] text-[#9cc6ff]">EP08 · US · TikTok</span>
                <span class="mt-1 block text-lg font-extrabold leading-tight text-white">The Front Door</span>
                <span class="mt-0.5 block text-[11px] text-white/75">《正门》中美双片 46 句对照</span>
              </figcaption>
            </figure>
          </div>
          <div class="order-1 flex flex-col justify-center space-y-5 p-8 sm:p-12 md:order-2">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 01 · AI 短剧出海</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              交片前最后一次审片：<br />原片译制与海外翻拍
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              上传任意双语或中文 SRT，自动识别跨句伏笔、中英核心词回调、数字承诺与每秒字符读速（CPS），直连知乎短剧出海实操讨论与知乎直答，一键导出剪辑可用的审片 SRT、分镜改编单与剧宣海报。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>上传剧本 / SRT</span>${W(`arrowRight`,`size-3.5`)}
              </button>
              <button type="button" hx-get="/hx/workbench/heir-gate/remake" hx-target="#main-view" hx-swap="innerHTML"
                class="btn zb-remake-open" data-variant="ghost" data-size="sm">《正门》翻拍工作台</button>
              <button type="button" class="btn zb-demo-open" data-variant="ghost" data-size="sm" hx-get="/hx/workbench/heir-gate/content" hx-target="#main-view">原片译制视图</button>
            </div>
          </div>
        </section>

        <!-- Product materials and creative -->
        <section class="grid border-b border-border md:grid-cols-2">
          <div class="flex flex-col justify-center space-y-5 border-b border-border p-8 sm:p-12 md:border-r md:border-b-0">
            <span class="zb-chip zb-tone-info zb-chip-mono w-fit">SCENARIO 02 · 科技产品出海</span>
            <h3 class="text-2xl font-extrabold leading-snug tracking-[-0.02em] text-foreground sm:text-[28px]">
              从中文规格书<br />到海外合规广告与海报
            </h3>
            <p class="text-sm leading-relaxed text-muted-foreground">
              上传 PDF / Word 规格书与推广初稿，纯代码确定性引擎秒级抓出参数夸大、违背警示与欧美日法规雷区；实时检索知乎同行判例与 .gov / 律所原文，生成矢量与 Seedream AI 商业海报并一键打包 Campaign ZIP。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button type="button" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML"
                class="btn zb-btn-glow" data-variant="primary" data-size="sm">
                <span>上传产品资料</span>${W(`arrowRight`,`size-3.5`)}
              </button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">钉钉 A1 案例</button>
              <button type="button" hx-get="/hx/workbench/dji-action-5-pro/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">大疆 Action 5 案例</button>
            </div>
          </div>
          <div class="zb-stage flex items-center justify-center p-8 sm:p-10">
            <img src="/assets/landing-feature-poster.webp" width="720" height="900" loading="lazy" decoding="async"
              alt="基于已核验官方资料生成的钉钉 DingTalk A1 海外商业海报"
              class="studio-img aspect-[4/5] h-auto w-64 rounded-2xl object-cover shadow-[0_24px_48px_-18px_rgba(3,17,42,0.55)] ring-1 ring-black/5 sm:w-72" />
          </div>
        </section>

        <!-- 5. 4-Step Pipeline -->
        <section class="border-b border-border">
          <div class="space-y-2 border-b border-border px-6 py-14 text-center sm:px-10">
            <h2 class="text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-3xl">完整工作流程</h2>
            <p class="text-sm text-muted-foreground">确认剧情和产品事实，核对来源，最后由你决定哪些改动可以交付。</p>
          </div>
          <div class="grid md:grid-cols-12">
            <div class="flex flex-col justify-between border-b border-border bg-[var(--navy)] p-8 text-white sm:p-10 md:col-span-5 md:border-r md:border-b-0">
              <div class="space-y-3">
                <div class="zb-kicker text-[#9cc6ff]">Workflow Protocol</div>
                <h3 class="text-xl font-bold leading-snug">
                  从原始中文素材到可复核的海外版本
                </h3>
                <p class="text-xs leading-relaxed text-[#bcd3f5]">
                  新建项目后自动落入第一步，确认事实后点击底部「下一步」依次解锁知乎转译、法规礼节排查与最终成品工作台。
                </p>
              </div>
              <div class="pt-6">
                <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="zb-banner-btn">
                  <span>进入项目看板</span>${W(`arrowRight`,`size-3.5`)}
                </button>
              </div>
            </div>

            <ol class="divide-y divide-border md:col-span-7">
              ${[{num:`01`,title:`资料与设定核验`,desc:`上传剧本或产品资料，先确认人物关系和不可改的事实，或从原件中提取产品参数。`},{num:`02`,title:`知乎语境转译`,desc:`查找知乎讨论，对照原帖记录支持、反对和适用情境。`},{num:`03`,title:`当地法规与礼节排查`,desc:`把表达疑点标到具体句子，检查片尾承诺和发行条件是否一致。`},{num:`04`,title:`英文海报与双语 SRT 交付`,desc:`回看台词和镜头，核对每秒字符数，导出字幕、改编单或不同画幅的英文海报。`}].map(e=>`
                <li class="flex gap-4 px-7 py-6 transition-colors hover:bg-[var(--info-soft)]">
                  <span class="grid size-8 shrink-0 place-items-center rounded-full bg-[var(--info-soft)] font-mono text-xs font-bold text-[var(--info-ink)] ring-1 ring-[color-mix(in_srgb,var(--primary)_25%,transparent)]">${e.num}</span>
                  <div class="min-w-0">
                    <h4 class="text-sm font-bold text-foreground">${e.title}</h4>
                    <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${e.desc}</p>
                  </div>
                </li>`).join(``)}
            </ol>
          </div>
        </section>

        <!-- 6. Regional Compliance Coverage -->
        <section id="landing-compliance" class="scroll-mt-28">
          <div class="space-y-2 border-b border-border px-6 py-14 text-center sm:px-10">
            <h2 class="text-2xl font-extrabold tracking-[-0.025em] text-foreground sm:text-3xl">四大目标市场双引擎排查</h2>
            <p class="text-sm text-muted-foreground">按目标地区切换规则与文化提醒。平台政策和实际发行要求请另外核实。</p>
          </div>
          <div class="grid gap-4 p-4 sm:p-6 md:grid-cols-3">
            ${[{code:`US · 北美市场`,title:`FTC / FDA / Meta 合规引擎`,desc:`标出健康功效承诺、个人属性和可能引起误读的表达，供发行团队复核。`},{code:`GCC · 中东市场`,title:`UAE 媒体准则与宗教风俗体检`,desc:`结合投放渠道与具体场景，核对庆祝方式、着装和承诺性表达。`},{code:`JP / EU · 日欧市场`,title:`景品表示法与 Omnibus 指令`,desc:`对照资料核实排名、促销范围和计量单位，标注可能需要解释的文化细节。`}].map(e=>`
              <div class="surface-card zb-lift space-y-3 rounded-2xl p-6">
                <span class="zb-chip zb-chip-mono zb-tone-info">${W(`shield`,`size-3`)}${e.code}</span>
                <h3 class="text-base font-bold text-foreground">${e.title}</h3>
                <p class="text-xs leading-relaxed text-muted-foreground">${e.desc}</p>
              </div>`).join(``)}
          </div>

          <!-- Bottom Conversion Strip -->
          <div class="px-4 pb-6 sm:px-6">
            <div class="zb-banner space-y-5 px-6 py-12 text-center sm:px-10">
              <h3 class="text-2xl font-extrabold tracking-[-0.02em] text-white">准备好让你的下一份内容合规出海了吗？</h3>
              <div class="flex flex-wrap items-center justify-center gap-3">
                <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="zb-banner-btn" style="min-height:2.75rem;padding:0 1.5rem;font-size:0.875rem">
                  <span>进入项目看板</span>${W(`arrowRight`,`size-4`)}
                </button>
                <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.65rem] bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/18">
                  ${W(`plus`,`size-4`)}<span>直接新建项目</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
      <footer class="mt-12 border-t border-white/10 bg-[#050f22] text-[#94a3b8]">
        <div class="mx-auto grid max-w-5xl gap-8 px-6 py-12 sm:grid-cols-12">
          <div class="space-y-3 sm:col-span-6">
            <div class="flex items-center gap-2.5 font-semibold text-white">
              <img src="/assets/zhihu-bridge-mark.png" alt="" width="24" height="24" class="zb-brand-mark size-6" />
              <span class="text-sm tracking-wide">ZHIHU BRIDGE</span>
            </div>
            <p class="max-w-sm text-xs leading-relaxed text-[#8a97ac]">
              基于知乎社区真实语境的跨文化出海认知转译工作台。从AI短剧的原片译制与海外翻拍，到产品广告与海报的事实核验。
            </p>
            <p class="pt-2 text-[11px] text-[#64748b]">Zhihu Bridge © 2026 · 仅供投放与审片前自查，最终合规意见请以目标市场法律顾问为准</p>
          </div>

          <div class="space-y-2.5 text-xs sm:col-span-3">
            <div class="font-medium text-white">产品模块</div>
            <div class="flex flex-col gap-2">
              <button type="button" data-landing-section="hero-interactive-zone" class="cursor-pointer text-left transition-colors hover:text-white">产品功能概览</button>
              <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">项目进度看板</button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">产品海报示例</button>
              <button type="button" hx-get="/hx/workbench/heir-gate/materials" hx-target="#main-view" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">AI短剧示例</button>
            </div>
          </div>

          <div class="space-y-2.5 text-xs sm:col-span-3">
            <div class="font-medium text-white">能力引擎</div>
            <div class="flex flex-col gap-2">
              <button type="button" hx-get="/hx/modal/architecture" hx-target="#modal-root" hx-swap="innerHTML" class="cursor-pointer text-left transition-colors hover:text-white">双引擎合规架构</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `}function At(e,t){return B(e)||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t)}`}function J(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function jt(e,t){if(!t)return M(e);let n=e.indexOf(t);return n<0?M(e):`${M(e.slice(0,n))}<mark class="zb-term-mark">${M(t)}</mark>${M(e.slice(n+t.length))}`}var Mt=e=>!!B(e);function Nt(e,t){let n=H.getTargetLang(e),r=O[n],i=H.getCharacters(e),a=[`外柔内刚·克制反击`,`质朴体面·以柔克刚`,`功利体面·父权施压`,`捧高踩低·变脸极快`,`儒雅稳重·事实定音`],o=[`宝蓝一字肩礼服·黑长卷发`,`豆沙粉针织开衫·花白短卷发`,`炭灰西装·酒红领带·两鬓霜白`,`香槟金旗袍·盘发多层珍珠`,`藏蓝西装白胸花·圆框眼镜`],s=[`直给果决·情绪外放护母`,`温和有礼·双关反杀`,`阶级优越·言语施压`,`美剧势利贵妇·秒切假笑`,`沉稳权威·事实镇场`],c=[`宝蓝礼服·深棕卷发蓝宝石耳坠`,`暗藕荷粉开衫·银灰卷发珍珠钉`,`黑无尾礼服黑领结·银灰背头`,`香槟露肩缎面裙·金发盘发三层珍珠`,`黑礼服黑领结·非裔短须院长`];return`
    <section class="surface-card rounded-2xl p-4 sm:p-5 space-y-4" data-character-studio>
      <div class="flex flex-wrap items-start justify-between gap-2.5">
        <div class="space-y-0.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-bold text-foreground">② 角色证件照与中英双版设定卡</h2>
            <span class="zb-chip zb-tone-info">已建档 <span class="zb-num">${i.length}</span> 位角色</span>
            <span class="zb-chip zb-tone-ok">中英设定可分别编辑</span>
          </div>
          <p class="text-[11px] text-muted-foreground">支持分别维护中文原版与英文翻拍版的人物定位、性格张力、造型与口吻（英文版设定均以中文标注）；点击证件照或卡片内页签即可切换。</p>
        </div>
        <button
          type="button"
          hx-post="/hx/workbench/${e.id}/characters/generate?step=${t}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="btn shrink-0 whitespace-nowrap"
          data-variant="outline"
          data-size="xs"
        >${W(`sparkles`,`size-3`)}<span>从剧本补全角色档</span></button>
      </div>

      <div class="grid gap-3.5 @2xl:grid-cols-2">
        ${i.map((n,i)=>{let l=`char-card-${t}-${i}`,u=n.avatarTone||`#056DE8`,d=`CAST-${String(i+1).padStart(2,`0`)}`,f=!!(n.avatarUrlUs||n.enRoleIdentity||n.enAppearance||n.enPersonality),p=`var f=this.closest('form');if(!f)return;var m=this.dataset.charVer;f.dataset.charMode=m;f.querySelectorAll('[data-char-pane]').forEach(function(el){el.classList.toggle('hidden',el.dataset.charPane!==m)});f.querySelectorAll('[data-char-ver]').forEach(function(b){var on=b.dataset.charVer===m;b.setAttribute('aria-pressed',String(on));if(b.classList.contains('zb-char-tab')){b.classList.toggle('bg-primary',on);b.classList.toggle('text-primary-foreground',on);b.classList.toggle('text-muted-foreground',!on);}if(b.classList.contains('zb-char-photo')){b.classList.toggle('ring-2',on);b.classList.toggle('ring-primary',on);b.classList.toggle('opacity-75',!on);}});`,m=n.avatarUrl?`<div class="flex shrink-0 items-center gap-1.5">
                  <button type="button" data-char-ver="cn" aria-pressed="true" onclick="${p}" title="点击查看/编辑中文原版设定" class="zb-char-photo relative h-[5.5rem] w-[4.15rem] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/90 bg-muted p-0 shadow-xs ring-2 ring-primary transition-all">
                    <img src="${M(n.avatarUrl)}" alt="${M(n.speaker)} 中文版证件照" loading="lazy" class="h-full w-full object-cover object-top" />
                    <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1 py-0.5 text-center font-mono text-[9px] font-semibold tracking-wider text-white/95">中文 · ${d.slice(-2)}</span>
                  </button>
                  ${n.avatarUrlUs?`<button type="button" data-char-ver="en" aria-pressed="false" onclick="${p}" title="点击查看/编辑英文翻拍版设定" class="zb-char-photo relative h-[5.5rem] w-[4.15rem] shrink-0 cursor-pointer overflow-hidden rounded-xl border border-border/90 bg-muted p-0 opacity-75 shadow-xs transition-all hover:opacity-100">
                          <img src="${M(n.avatarUrlUs)}" alt="${M(n.targetName)} 英文版证件照" loading="lazy" class="h-full w-full object-cover object-top" />
                          <span class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-1 py-0.5 text-center font-mono text-[9px] font-semibold tracking-wider text-white/95">英文 · ${d.slice(-2)}</span>
                        </button>`:``}
                </div>`:`<div aria-hidden="true" class="relative flex h-[5.5rem] w-[4.15rem] shrink-0 flex-col items-center justify-center overflow-hidden rounded-xl border border-border/80 text-white shadow-xs" style="background:linear-gradient(160deg,${M(u)},color-mix(in srgb,${M(u)} 62%,#091529))">
                  <span class="text-xl font-extrabold leading-none">${M(n.speaker.slice(0,1))}</span>
                  <span class="mt-1.5 font-mono text-[9px] tracking-wider text-white/80">${d}</span>
                </div>`;return`
            <form
              id="${l}"
              data-char-mode="cn"
              hx-post="/hx/workbench/${e.id}/characters/save?step=${t}"
              hx-target="#main-view"
              hx-swap="innerHTML show:none"
              class="rounded-xl border border-border bg-card/85 p-3.5 space-y-2.5 text-xs transition-colors hover:border-primary/40"
            >
              <input type="hidden" name="speaker" value="${M(n.speaker)}" />
              <div class="flex items-start justify-between gap-2.5">
                <div class="flex items-start gap-3 min-w-0">
                  ${m}
                  <div class="min-w-0 space-y-1 pt-0.5">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-sm font-bold text-foreground">${M(n.speaker)}</span>
                      <span class="zb-chip zb-tone-neutral font-mono text-[10px]">${M(n.targetName)}</span>
                      <span class="text-[10px] text-muted-foreground">${n.lineCount?`${n.lineCount} 句台词`:`自定义角色`}</span>
                    </div>
                    <p class="text-[11px] leading-snug text-foreground/85"><span class="font-semibold text-primary">中版：</span>${M(n.roleIdentity||`核心剧情角色`)}</p>
                    ${f?`<p class="text-[11px] leading-snug text-muted-foreground line-clamp-2" title="${M(n.enRoleIdentity||n.enAppearance||``)}"><span class="font-semibold text-foreground/80">英版：</span>${M(n.enRoleIdentity||n.enAppearance||`可点击切换到英文版单独设定`)}</p>`:`<p class="text-[10.5px] leading-snug text-muted-foreground line-clamp-2" title="${M(n.appearance??``)}">${M(n.appearance||``)}</p>`}
                  </div>
                </div>
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/characters/delete?step=${t}&speaker=${encodeURIComponent(n.speaker)}"
                  hx-confirm="确认移除角色「${M(n.speaker)}」吗？移除后可重新点击「从剧本补全角色档」恢复。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive shrink-0"
                  data-variant="ghost"
                  data-size="icon-xs"
                  title="移除该角色"
                  aria-label="移除角色 ${M(n.speaker)}"
                >${W(`trash`,`size-3.5`)}</button>
              </div>

              <div class="flex items-center justify-between gap-2 border-y border-border/60 py-1.5">
                <div class="inline-flex rounded-lg border border-border/80 bg-muted/45 p-0.5" role="group" aria-label="${M(n.speaker)}设定版本切换">
                  <button type="button" data-char-ver="cn" aria-pressed="true" onclick="${p}" class="zb-char-tab cursor-pointer rounded-md bg-primary px-2.5 py-1 text-[11px] font-semibold text-primary-foreground transition-colors">中文原版设定</button>
                  <button type="button" data-char-ver="en" aria-pressed="false" onclick="${p}" class="zb-char-tab cursor-pointer rounded-md px-2.5 py-1 text-[11px] font-semibold text-muted-foreground transition-colors hover:text-foreground">英文翻拍设定</button>
                </div>
                <span class="text-[10.5px] text-muted-foreground">双版独立保存</span>
              </div>

              <!-- 中文原版设定表单区 -->
              <div data-char-pane="cn" class="space-y-2.5">
                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">${r.short}固定译名</span>
                  <input name="targetName" type="text" value="${M(n.targetName)}" class="input h-7 w-full text-xs" />
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版身份定位</span>
                  <textarea name="roleIdentity" rows="2" placeholder="如：女主 / 保洁养母" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.roleIdentity??``)}</textarea>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版性格设定（点击标签可快填）</span>
                  <textarea name="personality" rows="2" placeholder="描述中文原版角色性格与情绪反应" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.personality??``)}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${a.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=personality]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版形象与造型（妆造 / 服饰 / 气场）</span>
                  <textarea name="appearance" rows="2" placeholder="描述中文原版外观、服饰与镜头形象" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.appearance??``)}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${o.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=appearance]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">中文版台词口吻</span>
                  <textarea name="voiceStyle" rows="2" placeholder="角色中文台词语气与节奏" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.voiceStyle)}</textarea>
                </label>
              </div>

              <!-- 英文翻拍版设定表单区（用中文写明英文版设定） -->
              <div data-char-pane="en" class="hidden space-y-2.5">
                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版身份与文化背景（中文说明）</span>
                  <textarea name="enRoleIdentity" rows="2" placeholder="用中文写明英文翻拍版的角色身份与文化差异" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.enRoleIdentity??``)}</textarea>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版性格张力（点击标签可快填）</span>
                  <textarea name="enPersonality" rows="2" placeholder="用中文描述英文版角色性格、冲突与表达方式" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.enPersonality??``)}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${s.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=enPersonality]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版形象与造型（中文说明选角、妆造与礼服）</span>
                  <textarea name="enAppearance" rows="2" placeholder="用中文描述英文版演员外貌、发型、服饰与气场" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.enAppearance??``)}</textarea>
                  <div class="flex flex-wrap gap-1 pt-0.5">
                    ${c.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('[name=enAppearance]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                  </div>
                </label>

                <label class="block space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">英文版台词口吻与本土化策略（中文说明）</span>
                  <textarea name="enVoiceStyle" rows="2" placeholder="用中文描述英文台词节奏、用词与本土化风格" class="textarea min-h-[2.75rem] w-full resize-y text-xs leading-relaxed">${M(n.enVoiceStyle??``)}</textarea>
                </label>
              </div>

              <div class="flex items-center justify-end pt-0.5">
                <button type="submit" class="btn h-7 shrink-0 whitespace-nowrap" data-variant="primary" data-size="xs">保存双版设定</button>
              </div>
            </form>`}).join(``)}
      </div>

      <details class="rounded-xl border border-dashed border-border bg-muted/20 px-3.5 py-2.5 text-xs">
        <summary class="cursor-pointer font-semibold text-primary">+ 新增自定义角色</summary>
        <form
          hx-post="/hx/workbench/${e.id}/characters/add?step=${t}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="mt-2.5 grid gap-2 sm:grid-cols-2"
        >
          <input name="speaker" type="text" required placeholder="角色中文名（如：律师）" class="input h-8 text-xs" />
          <input name="targetName" type="text" placeholder="${r.short}译名（如：Attorney Cole）" class="input h-8 text-xs" />
          <input name="roleIdentity" type="text" placeholder="身份定位（如：股权见证律师）" class="input h-8 text-xs" />
          <input name="voiceStyle" type="text" placeholder="台词口吻（如：冷静专业、一针见血）" class="input h-8 text-xs" />
          <input name="personality" type="text" placeholder="性格设定（如：沉稳严谨、不卑不亢）" class="input h-8 text-xs" />
          <input name="appearance" type="text" placeholder="形象造型（如：深蓝西装、公文包、利落短发）" class="input h-8 text-xs" />
          <div class="sm:col-span-2 flex justify-end">
            <button type="submit" class="btn" data-variant="outline" data-size="xs">${W(`plus`,`size-3`)}<span>添加到角色表</span></button>
          </div>
        </form>
      </details>
    </section>`}function Pt(e){let t=e.facts.filter(e=>e.status===`confirmed`).length,n=e.facts.length-t,r=e.culturalFindings.filter(t=>t.market===e.market),i=e.adLawFindings.filter(t=>t.market===e.market),a=e.insights.filter(e=>e.id.startsWith(`rs-`)),o=r.length+i.length+a.length,s=r.filter(e=>!e.selectedOption).length+i.filter(e=>!e.selectedOption).length+a.filter(e=>!e.enabled).length,c=e.dramaUploadedPortraits??(e.id===`heir-gate`?[{name:`linwan.webp`,url:`/assets/drama/remake/characters/linwan.webp`},{name:`xiulan.webp`,url:`/assets/drama/remake/characters/xiulan.webp`},{name:`jiancheng.webp`,url:`/assets/drama/remake/characters/jiancheng.webp`},{name:`fangqin.webp`,url:`/assets/drama/remake/characters/fangqin.webp`},{name:`zhou.webp`,url:`/assets/drama/remake/characters/zhou.webp`}]:[]),l=e.dramaUploadedVideos??(e.id===`heir-gate`?[{name:`豪门认亲_中文原片_无字幕干净轨.mp4`,size:`9.0 MB`,url:`/assets/drama/remake/films/cn-clean.mp4`,isClean:!0},{name:`豪门认亲_中文原片_字幕版.mp4`,size:`9.0 MB`,url:`/assets/drama/remake/films/cn.mp4`,isClean:!1}]:[]),u=e.sources.length+c.length+l.length,d=[J(`zb-tone-info`,`已解析素材`,String(u),`${e.sources.length} 文稿${c.length?` · ${c.length} 证件照`:``}${l.length?` · ${l.length} 视频`:``}`),J(n?`zb-tone-warn`:`zb-tone-ok`,`待确认设定`,String(n),n?`已确认 ${t}/${e.facts.length}`:`已全部确认`),J(s?`zb-tone-danger`:o?`zb-tone-info`:`zb-tone-ok`,`复核标记`,String(o),s?`${s} 处待处理`:o?`已处理现有标记`:`暂无标记`)],f=n?`<div class="zb-guide zb-tone-warn">${W(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>先确认 ${n} 条剧情与角色设定</strong>，再核对人名、称谓与口吻是否一致。</span></div>`:`<div class="zb-guide zb-tone-ok">${W(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>剧情与核心设定已全部确认</strong>：点击底部「下一步」，进入知乎语境转译与时间轴体检。</span></div>`;return`
    <div class="space-y-5">
      <div class="space-y-2.5">
        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${d.join(``)}</div>
        ${e.isDemo?``:`<p class="text-xs text-muted-foreground" data-drama-privacy>${e.browserOnly?`仅保存在此浏览器，请及时导出备份`:`已启用工作台后端同步`} · ${K(e.id)?`已允许自动分析，刷新后关闭`:`自动分析已关闭，可手动调用 AI 或检索知乎`}</p>`}
        ${f}
      </div>

      ${_e(e)}
      <div class="grid gap-5 @3xl:grid-cols-12">
        <aside class="min-w-0 @3xl:col-span-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">原始素材</h2>
              <span class="zb-chip zb-tone-info">共 ${u} 项</span>
            </div>
            <label class="btn cursor-pointer whitespace-nowrap" data-variant="outline" data-size="xs">
              ${W(`plus`,`size-3`)}
              <span class="text-primary">追加文件</span>
              <input
                type="file"
                multiple
                accept=".zip,.srt,.md,.txt,.csv"
                class="sr-only"
                onchange="window.zbAppendProjectFiles?.('${e.id}', this)"
              />
            </label>
          </div>
          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${e.sources.map(e=>`
              <details class="group">
                <summary class="flex cursor-pointer list-none items-center gap-3 p-3.5 transition-colors hover:bg-muted/30">
                  <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--navy)] font-mono text-[10px] font-bold uppercase text-white dark:bg-secondary dark:text-secondary-foreground">
                    ${M(e.type)}
                  </div>
                  <div class="min-w-0 flex-1">
                    <div class="truncate text-[13px] font-semibold text-foreground" title="${M(e.name)}">${M(e.name)}</div>
                    <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                      <span class="font-mono">${M(e.size)}</span>
                      <span class="zb-chip zb-tone-ok">已解析</span>
                      <span class="text-[10px] text-primary/80 group-open:hidden">点开预览</span>
                    </div>
                  </div>
                </summary>
                <pre class="max-h-48 overflow-auto border-t border-border/60 bg-muted/25 px-3.5 py-2.5 text-[11px] leading-relaxed whitespace-pre-wrap text-foreground/85">${M((e.content??``).slice(0,1600))}${(e.content??``).length>1600?`
…（完整内容请下载素材包查看）`:``}</pre>
              </details>`).join(``)}
            ${c.length>0?`<div class="p-3.5 space-y-2 bg-muted/15">
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                      <span class="font-semibold text-foreground">角色证件照</span>
                      <span class="font-mono text-muted-foreground">${c.length} 张 · 已绑定角色卡</span>
                    </div>
                    <div class="grid grid-cols-5 gap-1.5">
                      ${c.map(e=>`<figure class="space-y-0.5 text-center" title="${M(e.name)}">
                          <img src="${M(e.url)}" alt="${M(e.name)}" loading="lazy" class="aspect-[3/4] w-full rounded-md border border-border object-cover object-top bg-muted" />
                          <figcaption class="truncate font-mono text-[9.5px] text-muted-foreground">${M(e.name.replace(/\.[^.]+$/,``))}</figcaption>
                        </figure>`).join(``)}
                    </div>
                  </div>`:``}
            ${l.length>0?`<div class="p-3.5 space-y-2 bg-muted/10">
                    <div class="flex items-center justify-between gap-2 text-[11px]">
                      <span class="font-semibold text-foreground">原片视频轨</span>
                      <span class="font-mono text-muted-foreground">${l.length} 条</span>
                    </div>
                    <div class="space-y-1.5">
                      ${l.map(e=>`<div class="flex items-center gap-2.5 rounded-lg border border-border/70 bg-card/90 px-2.5 py-2">
                          <div class="flex size-7 shrink-0 items-center justify-center rounded-md bg-[var(--navy)] font-mono text-[9.5px] font-bold text-white">MP4</div>
                          <div class="min-w-0 flex-1">
                            <div class="truncate text-[11.5px] font-semibold text-foreground" title="${M(e.name)}">${M(e.name)}</div>
                            <div class="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
                              ${e.size?`<span class="font-mono">${M(e.size)}</span>`:``}
                              ${e.isClean?`<span class="zb-chip zb-tone-ok text-[9.5px]">当前放映轨</span>`:`<span class="zb-chip zb-tone-neutral text-[9.5px]">原片参考</span>`}
                            </div>
                          </div>
                        </div>`).join(``)}
                    </div>
                  </div>`:``}
            ${e.id===`heir-gate`?`<div class="bg-[var(--info-soft)]/55 p-3.5 space-y-2 text-xs">
                    <div class="flex items-center justify-between gap-2">
                      <span class="font-semibold text-foreground">导出原始素材包</span>
                      <span class="font-mono text-[10.5px] text-muted-foreground">SRT · 大纲 · 证件照</span>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                      <a download="豪门认亲_别动我保洁养母_中文原始素材包.zip" href="/assets/drama/remake/heir-gate-source-pack.zip" class="btn flex-1 justify-center whitespace-nowrap" data-variant="outline" data-size="xs">${W(`download`,`size-3.5`)}<span>下载文稿与证件照 (.zip)</span></a>
                      <a download="豪门认亲_中文原片.mp4" href="/assets/drama/remake/films/cn-clean.mp4" class="btn whitespace-nowrap" data-variant="outline" data-size="xs">原片 MP4</a>
                    </div>
                  </div>`:``}
          </div>
        </aside>

        <section class="min-w-0 @3xl:col-span-8 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-bold text-foreground whitespace-nowrap">核心事实与设定核验</h2>
                <span class="zb-chip ${t===e.facts.length?`zb-tone-ok`:`zb-tone-info`}">已确认 <span class="zb-num">${t}/${e.facts.length}</span></span>
              </div>
              <p class="text-[11px] text-muted-foreground mt-0.5">核对已整理的人物关系、情节和关键道具。缺少依据的内容可以暂留待确认。</p>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onclick="window.zbAiExtractFacts?.('${e.id}')"
                class="btn whitespace-nowrap"
                data-variant="outline"
                data-size="xs"
              >
                ${W(`sparkles`,`size-3`)}
                <span>AI 重新提取</span>
              </button>
              ${t<e.facts.length?`<button
                      type="button"
                      hx-post="/hx/workbench/${e.id}/facts/confirm-all"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
                      class="btn zb-btn-glow whitespace-nowrap"
                      data-variant="primary"
                      data-size="xs"
                    >
                      ${W(`check`,`size-3`)}
                      <span>一键全部确认</span>
                    </button>`:`<span class="zb-chip zb-tone-ok">${W(`check`,`size-3`)}已全部确认</span>`}
            </div>
          </div>



          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${e.facts.map(t=>{let n=t.status===`confirmed`;return`
                <div class="p-4 space-y-2.5 transition-colors hover:bg-muted/20" data-fact-row="${t.id}" ${n?``:`data-fact-pending="1"`}>
                  <div id="fact-view-${t.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div class="space-y-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-bold text-foreground">${M(t.label)}</span>
                        <span class="zb-chip ${t.source.includes(`AI`)?`zb-tone-info`:`zb-tone-neutral`}">${M(t.source)}</span>
                      </div>
                      <p class="text-[13px] leading-relaxed text-muted-foreground break-words">${M(t.value)}</p>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                      <button
                        type="button"
                        onclick="document.getElementById('fact-view-${t.id}')?.classList.add('hidden'); document.getElementById('fact-edit-${t.id}')?.classList.remove('hidden');"
                        class="btn whitespace-nowrap"
                        data-variant="ghost"
                        data-size="xs"
                        title="矫正这条核心事实"
                      >编辑</button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/facts/${t.id}/toggle"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn whitespace-nowrap"
                        data-variant="${n?`secondary`:`outline`}"
                        data-size="xs"
                      >
                        ${n?`${W(`check`,`size-3.5`)}<span>已确认</span>`:`<span class="text-primary">确认</span>`}
                      </button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/facts/${t.id}/delete"
                        hx-confirm="确认删除核心设定「${M(t.label)}」吗？删除后将不再作为翻译与改编依据。"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn text-muted-foreground hover:text-destructive"
                        data-variant="ghost"
                        data-size="icon-xs"
                        title="删除"
                        aria-label="删除事实"
                      >${W(`trash`,`size-3.5`)}</button>
                    </div>
                  </div>

                  <!-- Inline Fact Correction Form -->
                  <form
                    id="fact-edit-${t.id}"
                    hx-post="/hx/workbench/${e.id}/facts/${t.id}/update"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="hidden space-y-2.5 rounded-xl border border-primary/35 bg-[var(--info-soft)]/45 p-3.5"
                  >
                    <div class="space-y-2">
                      <label class="block space-y-1">
                        <span class="text-[11px] font-medium text-muted-foreground">设定项名称</span>
                        <input
                          name="label"
                          type="text"
                          required
                          value="${M(t.label)}"
                          placeholder="项名称"
                          class="input h-8 w-full text-sm font-semibold"
                        />
                      </label>
                      <label class="block space-y-1">
                        <span class="text-[11px] font-medium text-muted-foreground">事实与设定正文（完整多行编辑）</span>
                        <textarea
                          name="value"
                          rows="3"
                          required
                          placeholder="矫正后的事实或设定内容"
                          class="textarea min-h-[4.5rem] w-full resize-y text-[13px] leading-relaxed"
                        >${M(t.value)}</textarea>
                      </label>
                    </div>
                    <div class="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onclick="document.getElementById('fact-edit-${t.id}')?.classList.add('hidden'); document.getElementById('fact-view-${t.id}')?.classList.remove('hidden');"
                        class="btn whitespace-nowrap"
                        data-variant="ghost"
                        data-size="xs"
                      >取消</button>
                      <button type="submit" class="btn zb-btn-glow whitespace-nowrap" data-variant="primary" data-size="xs">保存矫正并确认</button>
                    </div>
                  </form>
                </div>`}).join(``)}
          </div>

          <!-- Add New Fact Form -->
          <form
            hx-post="/hx/workbench/${e.id}/facts/add"
            hx-target="#main-view"
            hx-swap="innerHTML show:none"
            class="surface-card rounded-2xl border-dashed p-3.5 grid gap-2.5 sm:grid-cols-12 sm:items-center"
          >
            <input name="label" type="text" required placeholder="新增设定项（如：主角人设 / 称谓）" class="input h-8 sm:col-span-3 text-xs" />
            <input name="value" type="text" required placeholder="输入可核验的剧情设定或固定译名规则" class="input h-8 sm:col-span-7 text-xs" />
            <button type="submit" class="btn h-8 sm:col-span-2 justify-center whitespace-nowrap" data-variant="outline" data-size="sm">
              ${W(`plus`,`size-3.5`)}
              <span>添加设定</span>
            </button>
          </form>
        </section>
      </div>

      ${Nt(e,`materials`)}
    </div>
  `}function Ft(e,t,n,r,i,a,o){let s=e?`多集拼接时间码归零撞车`:`相邻两条字幕时间轴重叠`,c=e?`为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`:`为什么会冲突？上一条字幕（${n.label}）尚未消失，下一条（${r.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;return`
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${e?`1`:`0`}"
      data-has-short="${t?`1`:`0`}"
      data-sample-a="${M(n.label)}"
      data-sample-b="${M(r.label)}"
      data-sample-short="${M(i.label)}"
      class="rounded-xl border border-border bg-card overflow-hidden"
    >
      <!-- Visualizer Header + Mode Switcher -->
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2.5">
        <div class="flex items-center gap-2">
          <span class="inline-flex size-2 rounded-full bg-primary"></span>
          <span class="text-xs font-semibold text-foreground">动态图解：${s} &amp; 方案 A / B 对比演示</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          <div class="inline-flex items-center rounded-lg bg-muted p-0.5 text-[11px]" role="tablist">
            <button
              type="button"
              data-tl-tab="conflict"
              onclick="window.zbTlVizSetMode?.('conflict')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer bg-card text-destructive shadow-xs"
            >① 冲突现状</button>
            <button
              type="button"
              data-tl-tab="planA"
              onclick="window.zbTlVizSetMode?.('planA')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >② 方案 A（${a}条）</button>
            <button
              type="button"
              data-tl-tab="planB"
              onclick="window.zbTlVizSetMode?.('planB')"
              class="rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer text-muted-foreground hover:text-foreground"
            >③ 方案 B（${o}条）</button>
          </div>
          <button
            type="button"
            id="zb-tl-auto-btn"
            onclick="window.zbTlVizToggleAuto?.()"
            class="btn"
            data-variant="outline"
            data-size="xs"
          >▶ 自动演示</button>
        </div>
      </div>

      <!-- Visualizer Body: Left Animated Track Ruler + Right Synchronized Screen Preview -->
      <div class="grid gap-4 p-4 @3xl:grid-cols-12 items-center">
        <!-- Left 7 Cols: Animated Multi-Track Millisecond Timeline -->
        <div class="min-w-0 @3xl:col-span-7 space-y-2.5">
          <!-- Ruler ticks -->
          <div class="flex items-center justify-between font-mono text-[10px] text-muted-foreground px-1">
            <span>00:00.0</span>
            <span>00:02.0</span>
            <span>00:04.0</span>
            <span>00:06.0</span>
            <span>00:08.0</span>
          </div>

          <div class="relative rounded-lg border border-border bg-muted/25 p-3 space-y-2.5 overflow-hidden">
            <!-- Subtle vertical gridlines -->
            <div class="pointer-events-none absolute inset-0 grid grid-cols-4 divide-x divide-border/50">
              <div></div><div></div><div></div><div></div>
            </div>

            <!-- Pulsing Red Collision Highlight Zone (visible in conflict mode, collapses smoothly in planA / planB) -->
            <div
              id="zb-tl-collision-zone"
              class="zb-tl-collision-zone pointer-events-none absolute top-0 bottom-0 z-10 flex items-start justify-center border-x border-destructive/70"
              style="left: ${e?`6%`:`36%`}; width: ${e?`38%`:`18%`}; opacity: 1;"
            >
              <span class="mt-1 rounded bg-destructive px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${e?`时间码撞车区`:`重叠区 · 0.8s`}
              </span>
            </div>

            <!-- Safe Gap Indicator (hidden in conflict, appears cleanly in planA / planB) -->
            <div
              id="zb-tl-safe-gap"
              class="pointer-events-none absolute top-1 z-20 transition-opacity duration-300 opacity-0"
              style="left: ${e?`48%`:`34%`};"
            >
              <span id="zb-tl-safe-badge" class="rounded bg-primary px-1.5 py-0.5 text-[9px] font-semibold text-white shadow-xs whitespace-nowrap">
                ${e?`顺延拼接 ✓`:`40ms 安全间隙 ✓`}
              </span>
            </div>

            <!-- Track 1: Earlier Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-a"
                class="zb-tl-bar absolute h-7 rounded-md border border-primary/50 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: 6%; width: ${e?`40%`:`48%`};"
              >
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${M(n.label)}</span>
                <span class="text-[11px] text-foreground truncate">${M(n.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${e?`6%`:`36%`}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${M(r.label)}</span>
                <span class="text-[11px] text-foreground truncate">${M(r.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${M(i.label)}：${M(i.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${M(i.label)}</span>
                <span id="zb-tl-short-dur" class="text-[10px] text-foreground/85 truncate">0.4s</span>
              </div>
              <span
                id="zb-tl-short-hint"
                class="absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300"
                style="left: 56%;"
              >极短轴 &lt;0.8s →</span>
            </div>
          </div>
        </div>

        <!-- Right 5 Cols: Synchronized Mini Player Screen Showing Actual Viewer Effect -->
        <div class="min-w-0 @3xl:col-span-5">
          <div class="rounded-xl border border-border bg-[#0B1220] p-3 text-white space-y-2 relative overflow-hidden">
            <div class="flex items-center justify-between text-[10px] text-white/60">
              <span>画面实际播放效果模拟</span>
              <span id="zb-tl-screen-status" class="rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white">⚠ 叠字撞车</span>
            </div>

            <div class="relative h-24 rounded-lg bg-gradient-to-b from-[#16233E] to-[#080D18] border border-white/10 flex flex-col items-center justify-end p-2.5 overflow-hidden">
              <!-- Subtitle A inside mini screen -->
              <div
                id="zb-tl-screen-sub-a"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-black/80 border border-primary/60 text-white truncate"
                style="transform: translate(-10px, 8px);"
              >${M(n.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${M(r.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${M(c)}
      </div>
    </div>
  `}function It(e){let t=H.getTargetLang(e),n=O[t],r=e.insights.filter(e=>e.enabled).length,i=new Set(e.insights.map(e=>e.term)),a=e.scenario===`drama`,o=e.dramaCues??[],c=a?se(o):[],l=new Set(e.ignoredAuditIds??[]),u=c.filter(e=>!l.has(e.id)),d=c.length-u.length,f=a?z(o,`overlaps`):[],p=a?z(o,`all`):[],m=e.lastTimelineFixes??[],h=e.timelineHistory??{},g=a?H.getCharacters(e):[],_=new Map(f.map(e=>[e.cueIndex,e])),v=new Map(p.map(e=>[e.cueIndex,e])),y=Array.from(new Set([...f.map(e=>e.cueIndex),...p.map(e=>e.cueIndex),...Object.keys(h).map(Number),...u.flatMap(e=>e.cueIndexes)])).filter(e=>o.some(t=>t.index===e)).sort((e,t)=>e-t),b=u.some(e=>e.summary.includes(`归零`)||e.summary.includes(`多文件`)||e.summary.includes(`多集`)),x=u.some(e=>e.type===`时长异常`||e.summary.includes(`< 0.8s`)||e.summary.includes(`过短`)||e.summary.includes(`短轴`)),S=u.filter(e=>e.type===`读速过快`).length,C=f[0],w=p.find(e=>e.actionLabel.includes(`拉长`)||e.actionLabel.includes(`补齐`)),T=C?o.find(e=>e.index===Math.max(1,C.cueIndex-+!!b))??o[0]:o[0],E=C?o.find(e=>e.index===C.cueIndex+ +!b)??o[1]??o[0]:o[1]??o[0],D=w?o.find(e=>e.index===w.cueIndex):o.find(e=>e.durationSec<.8),k={label:T?`#${String(T.index).padStart(2,`0`)}`:`#01`,text:T?.zh?.slice(0,18)||`上一句台词尚未结束…`},A={label:E?`#${String(E.index).padStart(2,`0`)}`:`#02`,text:E?.zh?.slice(0,18)||`下一句台词提前撞入！`},N={label:D?`#${String(D.index).padStart(2,`0`)}`:`短轴`,text:D?.zh?.slice(0,12)||`嗯！`},P=e=>e.length===0?`<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`:e.slice(0,6).map(e=>`
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(e.cueIndex).padStart(2,`0`)}</span>
                <span class="font-sans text-foreground truncate">${M(e.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${e.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${M(e.beforeTimecode)} (${e.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${M(e.afterTimecode)} (${e.newDurationSec}s)</span>
            </div>
          </div>`).join(``)+(e.length>6?`<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${e.length-6} 条按相同规则一并校准…</div>`:``),F=new Set(e.insights.map(e=>B(e.zhihuUrl)).filter(Boolean)).size,I=[[String(o.length),`句中文台词`,`已解析`],[String(e.insights.length),`条转译建议`,`整理`],[String(F),`篇知乎原帖`,F?`相关线索`:`待检索`],[String(r),`条生效规则`,`已启用`]];return`
    <div class="space-y-4">
      <div class="zb-banner px-5 py-4 sm:px-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1 basis-72 space-y-1.5">
            <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu · ${M(j[e.market].short)} · ${M(n.short)}</span>
            <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">哪些知乎经验适用于这段戏？</p>
            <p class="zb-banner-muted max-w-2xl text-[12.5px] leading-relaxed">先从台词里找出容易误读的动作和称谓。原帖标题只作线索，进入场景改编后可以核对摘录，记录支持或反对的理由。</p>
          </div>
          <span class="zb-chip shrink-0 border-white/20 bg-white/12 text-white">已启用 <span class="zb-num">${r}/${e.insights.length}</span> 条</span>
        </div>
        <ol class="mt-3.5 grid grid-cols-2 gap-2 @2xl:grid-cols-4" aria-label="短剧转译工作量">
          ${I.map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
            <span class="block text-[10.5px] font-semibold text-[#9cc6ff] whitespace-nowrap">${r+1} · ${n}</span>
            <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold whitespace-nowrap">${t}</span></span>
            ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${W(`arrowRight`,`size-3.5`)}</span>`:``}
          </li>`).join(``)}
        </ol>
      </div>

      ${a?`
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Mixed Solution A/B/Ignore/Delete -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${u.length>0||e.lastTimelineFixNote||Object.keys(h).length>0||d>0?`open`:``}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${u.length===0?`secondary`:`destructive`}">
                ${u.length===0?`已实测 ${o.length} 条时间戳 · 0 处待处理`:`实测检出 ${u.length} 处异常${S>0?`（含 ${S} 处读速 > 22 CPS）`:``}`}
              </span>
              ${d>0?`<span class="badge" data-variant="outline">已忽略 ${d} 处</span>`:``}
              ${Object.keys(h).length>0?`<span class="badge" data-variant="outline">已校准 ${Object.keys(h).length} 条</span>`:``}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${d>0?`<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <span class="text-muted-foreground">已手动忽略 <strong>${d}</strong> 处时长或时间轴提示，不再阻断下一步流程。</span>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${e.id}/timeline/ignore-restore"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
                      class="btn shrink-0"
                      data-variant="outline"
                      data-size="xs"
                    >恢复已忽略提示</button>
                  </div>`:``}
            ${e.lastTimelineFixNote||Object.keys(h).length>0?`<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${W(`check`,`size-3.5`)}</span>
                        <span>${M(e.lastTimelineFixNote||`已逐条调整 ${Object.keys(h).length} 条时间轴，右侧放映厅与字幕总表已同步更新`)}</span>
                      </div>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/timeline/undo"
                        hx-confirm="确认撤销全部时间轴校准，恢复到原始时间码吗？"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn shrink-0"
                        data-variant="outline"
                        data-size="xs"
                      >撤销全部修改</button>
                    </div>
                    ${m.length>0?`<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${m.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${P(m)}
                            </div>
                          </details>`:``}
                  </div>`:``}
            ${u.length===0&&y.length===0?`<p class="text-xs text-muted-foreground">已逐条核对全部 ${o.length} 条字幕的起止时间戳：当前无待处理异常，可进入下一步。</p>`:`
                  ${u.length>0?Ft(b,x,k,A,N,f.length,p.length):``}

                  ${u.length>0?`<div class="space-y-2">
                    ${u.slice(0,8).map(t=>{let n=t.cueIndexes[0],r=o.find(e=>e.index===n),i=t.type===`读速过快`,a=t.type===`时长异常`?`planB`:`planA`,s=t.type===`时长异常`?`补足时长（方案 B）`:`修复冲突（方案 A）`;return`
                      <div class="rounded-lg border ${t.severity===`error`?`border-destructive/35 bg-destructive/5`:`border-amber-500/40 bg-amber-500/5`} px-3 py-2.5 text-xs flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div class="min-w-0 space-y-0.5">
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="badge" data-variant="${t.severity===`error`?`destructive`:`outline`}">${t.type}</span>
                            <span class="font-medium text-foreground">${M(t.summary)}</span>
                          </div>
                          <span class="block text-[11px] text-muted-foreground">${M(t.detail)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                          ${r&&!i?`<button
                            type="button"
                            hx-post="/hx/workbench/${e.id}/timeline/cue/${r.index}?action=${a}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="primary"
                            data-size="xs"
                          >${s}</button>`:``}
                          <button
                            type="button"
                            hx-post="/hx/workbench/${e.id}/timeline/ignore?id=${encodeURIComponent(t.id)}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="outline"
                            data-size="xs"
                          >忽略此条</button>
                          ${r&&!i?`<button
                            type="button"
                            hx-post="/hx/workbench/${e.id}/drama/${r.id}/delete?step=insights"
                            hx-confirm="确认永久删除第 #${String(r.index).padStart(2,`0`)} 条字幕「${M(r.zh.slice(0,18))}」吗？删除后将同步重排全集编号与放映厅预览。"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap text-destructive hover:bg-destructive/10"
                            data-variant="ghost"
                            data-size="xs"
                          >${W(`trash`,`size-3`)}删除条目</button>`:``}
                        </div>
                      </div>`}).join(``)}
                  </div>`:``}

                  <!-- Batch Quick-Apply Plan A / Plan B Cards -->
                  ${f.length>0||p.length>0?`
                  <div class="grid gap-3 @2xl:grid-cols-2">
                    <div class="rounded-lg border ${f.length>0?`border-primary/40 bg-secondary/15`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${f.length>0?`secondary`:`outline`}">涉及 ${f.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠与多集归零问题，严格保留原单句时长，不改动短轴。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${P(f)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${f.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${f.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${f.length>0?`整批应用方案 A（${f.length} 条）`:`当前无重叠冲突`}</button>
                      </div>
                    </div>

                    <div class="rounded-lg border ${p.length>0?`border-border bg-card/60`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${p.length>0?`secondary`:`outline`}">涉及 ${p.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外将 &lt;0.8s 极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${P(p)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${p.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${f.length===0&&p.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${p.length>0?`整批应用方案 B（${p.length} 条）`:`当前无需调整`}</button>
                      </div>
                    </div>
                  </div>`:``}

                  <!-- Per-Cue Mixed Selector (Pick A for some, B for others, Ignore, or Delete with Confirmation) -->
                  ${y.length>0?`
                  <div class="rounded-xl border border-border bg-card overflow-hidden">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2">
                      <span class="text-xs font-semibold text-foreground">逐条混选处理（支持部分选方案 A、部分选方案 B、忽略或删除条目）</span>
                      <span class="text-[11px] text-muted-foreground">共 ${y.length} 条可调 · 改动实时同步放映厅</span>
                    </div>
                    <div class="divide-y divide-border max-h-72 overflow-y-auto">
                      ${y.map(t=>{let n=o.find(e=>e.index===t);if(!n)return``;let r=_.get(t),i=v.get(t),a=h[t],s=u.find(e=>e.cueIndexes.includes(t));return`
                          <div data-tl-cue-row="${t}" class="px-3.5 py-2.5 flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:justify-between text-xs">
                            <div class="min-w-0 space-y-0.5">
                              <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-mono font-bold text-primary">#${String(t).padStart(2,`0`)}</span>
                                <span class="font-medium text-foreground truncate">${M(n.zh)}</span>
                                <span class="font-mono text-[10px] text-muted-foreground">${M(n.timecode)} (${n.durationSec}s)</span>
                                ${a?`<span class="zb-chip zb-tone-ok text-[10px]">已选${a.plan===`planA`?`方案 A`:`方案 B`}</span>`:``}
                              </div>
                              <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-muted-foreground font-mono">
                                ${r?`<span>A: ${M(r.afterTimecode)} (${r.newDurationSec}s)</span>`:``}
                                ${i?`<span>B: ${M(i.afterTimecode)} (${i.newDurationSec}s)</span>`:``}
                                ${a&&!r&&!i?`<span>原轴: ${M(a.beforeTimecode)} (${a.beforeDurationSec}s)</span>`:``}
                              </div>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                              ${r||a?.plan===`planB`?`<button
                                type="button"
                                hx-post="/hx/workbench/${e.id}/timeline/cue/${t}?action=planA"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${a?.plan===`planA`?`primary`:`outline`}"
                                data-size="xs"
                              >方案 A</button>`:``}
                              ${i||a?.plan===`planA`?`<button
                                type="button"
                                hx-post="/hx/workbench/${e.id}/timeline/cue/${t}?action=planB"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${a?.plan===`planB`?`primary`:`outline`}"
                                data-size="xs"
                              >方案 B</button>`:``}
                              ${a?`<button
                                type="button"
                                hx-post="/hx/workbench/${e.id}/timeline/cue/${t}?action=restore"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="ghost"
                                data-size="xs"
                              >撤回原轴</button>`:``}
                              ${s?`<button
                                type="button"
                                hx-post="/hx/workbench/${e.id}/timeline/ignore?id=${encodeURIComponent(s.id)}"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="outline"
                                data-size="xs"
                              >忽略</button>`:``}
                              <button
                                type="button"
                                hx-post="/hx/workbench/${e.id}/drama/${n.id}/delete?step=insights"
                                hx-confirm="确认永久删除第 #${String(t).padStart(2,`0`)} 条字幕「${M(n.zh.slice(0,18))}」吗？删除后将从全集字幕与放映厅同步移除。"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn text-muted-foreground hover:text-destructive"
                                data-variant="ghost"
                                data-size="xs"
                              >${W(`trash`,`size-3`)}删除</button>
                            </div>
                          </div>`}).join(``)}
                    </div>
                  </div>`:``}
                `}
          </div>
        </details>

        <!-- Collapsible Module 2: Character Consistency Lock (Synced with Step 01 Character Studio) -->
        <details data-drawer-id="char-bible" class="surface-card rounded-xl overflow-hidden group">
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-foreground">人物设定、性格形象与全集称谓一致性</span>
              <span class="badge" data-variant="outline">共 ${g.length} 位角色（与第 1 步同步）</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开编辑角色 ${n.short} 译名、性格、形象与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">此处与第 01 步角色设定双向同步；修改性格、形象或固定译名后，工作台各步骤将保持完全一致。</p>
            <div class="divide-y divide-border rounded-xl border border-border overflow-hidden">
              ${g.map(t=>`
                <form
                  hx-post="/hx/workbench/${e.id}/characters/save?step=insights"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-3.5 space-y-2.5 bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${M(t.speaker)}" />
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <div class="flex items-center gap-2 min-w-0">
                      ${t.avatarUrl?`<img src="${M(t.avatarUrl)}" alt="${M(t.speaker)}" class="h-10 w-8 shrink-0 rounded-md border border-border object-cover object-top" />`:``}
                      ${t.avatarUrlUs?`<img src="${M(t.avatarUrlUs)}" alt="${M(t.targetName)}" class="h-10 w-8 shrink-0 rounded-md border border-primary/35 object-cover object-top" />`:``}
                      <div class="min-w-0">
                        <div class="flex items-center gap-1.5">
                          <span class="text-[13px] font-bold text-foreground">${M(t.speaker)}</span>
                          <span class="text-[10.5px] text-muted-foreground">${t.lineCount} 句</span>
                        </div>
                        <p class="text-[11px] text-muted-foreground truncate max-w-[26rem]">${M(t.roleIdentity||`核心剧情角色`)}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2">
                      <label class="flex items-center gap-1.5">
                        <span class="text-[10.5px] text-muted-foreground whitespace-nowrap">${n.short}译名</span>
                        <input name="targetName" type="text" value="${M(t.targetName)}" placeholder="${n.short}固定译名" class="input h-7 w-32 text-xs font-mono" />
                      </label>
                      <button type="submit" class="btn h-7 whitespace-nowrap" data-variant="primary" data-size="xs">保存同步</button>
                    </div>
                  </div>
                  <div class="grid gap-2.5 sm:grid-cols-2">
                    <label class="block space-y-1">
                      <span class="text-[10.5px] font-medium text-muted-foreground">性格设定</span>
                      <textarea name="personality" rows="2" placeholder="性格设定" class="textarea min-h-[2.9rem] w-full resize-y text-xs leading-relaxed">${M(t.personality??``)}</textarea>
                    </label>
                    <label class="block space-y-1">
                      <span class="text-[10.5px] font-medium text-muted-foreground">形象与造型</span>
                      <textarea name="appearance" rows="2" placeholder="形象造型" class="textarea min-h-[2.9rem] w-full resize-y text-xs leading-relaxed">${M(t.appearance??``)}</textarea>
                    </label>
                  </div>
                  <label class="block space-y-1">
                    <span class="text-[10.5px] font-medium text-muted-foreground">台词口吻</span>
                    <textarea name="voiceStyle" rows="2" placeholder="角色口吻" class="textarea min-h-[2.6rem] w-full resize-y text-xs leading-relaxed">${M(t.voiceStyle)}</textarea>
                  </label>
                  ${t.enAppearance||t.enPersonality?`<div class="rounded-lg border border-border/70 bg-muted/25 px-3 py-2 text-[11px] leading-relaxed text-muted-foreground">
                          <span class="font-semibold text-foreground/85">英文翻拍版同步设定（${M(t.targetName)}）：</span>
                          ${M([t.enPersonality,t.enAppearance].filter(Boolean).join(`｜`))}
                        </div>`:``}
                </form>`).join(``)}
            </div>
          </div>
        </details>
      `:``}

      ${be(e)}

      ${(()=>{if(!a)return``;let t=e.zhihuLeadChecks??{},n=e.id===`heir-gate`?s.map((e,t)=>({key:`gate-lead-${t+1}`,title:e.title,url:e.url,cues:[...e.lines],ask:e.ask,defaultExcerpt:t===0?`欧美平台短剧（如 ReelShort）中，物理空间排斥与取景框位置（谁拿相机、谁被赶出正门）比抽象客套更具戏剧冲击，动作与台词必须同步成对呼应。`:t===1?`短剧「爽感」的核心是前文屈辱原词在反转高潮的精确复述（如 back door → front door），若压缩字数时删去核心锚点词会导致后文反转断链。`:`面向美国都市受众时，中式家族姓氏门槛（如「姓林资格」）压迫感偏弱，可按翻拍深度在保留姓氏或转为清晰二选一/阶层对照之间权衡。`})):Array.from(new Map(e.insights.filter(e=>!!B(e.zhihuUrl)).map((e,t)=>[B(e.zhihuUrl),{key:`lead-${t+1}`,title:e.zhihuTitle||e.zhihuCite||`知乎讨论：${e.term}`,url:B(e.zhihuUrl),cues:o.filter(t=>e.sourceQuote?t.zh===e.sourceQuote:t.zh.includes(e.term)).map(e=>e.index),ask:`核对该原帖观点是否适用于本剧「${e.term}」语境，并记录采纳或反对理由。`,defaultExcerpt:e.zhihuExcerpt||e.reason||``}])).values());if(!n.length)return``;let r=new Set(n.flatMap(e=>e.cues)),i=n.filter(e=>!!t[e.key]).length,c={support:{label:`支持采纳`,tone:`zb-tone-ok`},conditional:{label:`附条件采纳`,tone:`zb-tone-info`},against:{label:`反对 / 不采纳`,tone:`zb-tone-warn`}};return`
        <!-- Step 02 Interactive Zhihu Source-Post Lead Verification (3 posts -> 8 cues) -->
        <section class="surface-card rounded-2xl p-4 sm:p-5 space-y-3.5" data-zhihu-leads-section>
          <div class="flex flex-wrap items-start justify-between gap-2.5">
            <div class="space-y-0.5 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <h2 class="text-sm font-bold text-foreground">知乎原帖线索核对（${n.length} 篇原帖 → ${r.size} 句台词）</h2>
                <span class="zb-chip ${i>0?`zb-tone-ok`:`zb-tone-info`}">已核对 <span class="zb-num">${i}/${n.length}</span> 篇</span>
              </div>
              <p class="text-[11px] text-muted-foreground">展开原帖线索摘录，判断其对本剧台词的适用立场（支持 / 反对 / 附条件采纳）并写明结论；保存后实时同步顶栏「已核对」计数与第 04 步依据。</p>
            </div>
          </div>

          <div class="space-y-2.5">
            ${n.map((n,r)=>{let i=t[n.key],a=i?.stance??`support`,s=n.cues.map(e=>{let t=o.find(t=>t.index===e);return t?`#${String(e).padStart(2,`0`)} ${t.zh.slice(0,14)}`:`#${String(e).padStart(2,`0`)}`}).join(` ｜ `);return`
              <details data-drawer-id="zhihu-lead-${r+1}" class="rounded-xl border ${i?`border-emerald-500/40 bg-emerald-500/5`:`border-border bg-card`} overflow-hidden" ${r===0&&!i?`open`:``}>
                <summary class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-3 cursor-pointer select-none hover:bg-muted/25 list-none">
                  <div class="min-w-0 flex-1 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                      <span class="text-xs font-bold text-foreground">${M(n.title)}</span>
                      ${i?`<span class="zb-chip ${c[i.stance].tone} text-[10px]">${W(`check`,`size-3`)}已核对 · ${c[i.stance].label}</span>`:`<span class="zb-chip zb-tone-neutral text-[10px]">待核对</span>`}
                    </div>
                    <div class="flex flex-wrap items-center gap-1 text-[10.5px] text-muted-foreground">
                      <span class="font-medium text-foreground/80">关联台词：</span>
                      ${n.cues.map(e=>`<span class="rounded bg-primary/10 px-1.5 py-0.5 font-mono font-semibold text-primary">#${String(e).padStart(2,`0`)}</span>`).join(``)}
                      <span class="truncate max-w-full opacity-80">${M(s)}</span>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    <a href="${M(n.url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="text-[11px] font-semibold text-primary hover:underline whitespace-nowrap">查看原帖 ↗</a>
                    <span class="text-[11px] text-muted-foreground">展开核对</span>
                  </div>
                </summary>

                <form
                  hx-post="/hx/workbench/${e.id}/zhihu-leads/save"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="border-t border-border/80 bg-muted/15 p-3.5 space-y-3 text-xs"
                >
                  <input type="hidden" name="leadKey" value="${M(n.key)}" />
                  <input type="hidden" name="url" value="${M(n.url)}" />
                  <input type="hidden" name="title" value="${M(n.title)}" />
                  <input type="hidden" name="cues" value="${n.cues.join(`,`)}" />

                  <div class="rounded-lg border border-primary/20 bg-card px-3 py-2 space-y-1">
                    <div class="text-[11px] font-semibold text-primary">核对要点</div>
                    <p class="text-[11.5px] text-foreground/90 leading-relaxed">${M(n.ask)}</p>
                  </div>

                  <label class="block space-y-1">
                    <span class="text-[11px] font-medium text-muted-foreground">原帖线索摘录（可按实际阅读补充或修订）</span>
                    <textarea name="excerpt" rows="2" required class="textarea w-full bg-card text-xs leading-relaxed">${M(i?.excerpt||n.defaultExcerpt)}</textarea>
                  </label>

                  <div class="space-y-1.5">
                    <span class="block text-[11px] font-medium text-muted-foreground">编辑立场判断</span>
                    <div class="flex flex-wrap gap-2" role="radiogroup" aria-label="原帖核对立场">
                      ${[[`support`,`支持采纳`],[`conditional`,`附条件采纳`],[`against`,`反对 / 不采纳`]].map(([e,t])=>`
                        <label class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${a===e?`border-primary bg-primary/10 font-semibold text-primary`:`border-border bg-card text-foreground hover:bg-muted/40`}">
                          <input type="radio" name="stance" value="${e}" ${a===e?`checked`:``} class="accent-primary" />
                          <span>${t}</span>
                        </label>`).join(``)}
                    </div>
                  </div>

                  <label class="block space-y-1">
                    <span class="text-[11px] font-medium text-muted-foreground">核对结论与改稿指引</span>
                    <input
                      type="text"
                      name="note"
                      value="${M(i?.note||``)}"
                      placeholder="例如：采纳动作呼应思路，#23 必须保留 back door 以衔接 #37/#38 反击"
                      class="input w-full bg-card text-xs"
                    />
                  </label>

                  <div class="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <span class="text-[10.5px] text-muted-foreground">${i?`上次核对：${M(i.checkedAt)}`:`提交后将计入顶栏知乎核对闭环`}</span>
                    <div class="flex items-center gap-1.5">
                      ${i?`<button
                              type="button"
                              hx-post="/hx/workbench/${e.id}/zhihu-leads/remove?leadKey=${encodeURIComponent(n.key)}"
                              hx-target="#main-view"
                              hx-swap="innerHTML show:none"
                              class="btn"
                              data-variant="ghost"
                              data-size="xs"
                            >撤回核对</button>`:``}
                      <button type="submit" class="btn" data-variant="primary" data-size="xs">
                        ${W(`check`,`size-3`)}
                        <span>${i?`更新核对结论`:`记录核对结论`}</span>
                      </button>
                    </div>
                  </div>
                </form>
              </details>`}).join(``)}
          </div>
        </section>`})()}

      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${r===e.insights.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${r}/${e.insights.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 本地化改法</p>
      </header>

      <!-- Active Translation & Idiom Rules (Unified 4-Part Evidence Card) -->
      <div class="grid gap-3.5">
        ${e.insights.map(r=>{let i=r.origin!==`ai`&&r.origin!==`manual`?L.find(e=>e.term===r.term||e.pattern.test(r.term)):void 0,a=i&&i.literalByLang[t]||r.literal,s=i&&i.localizedByLang[t]||r.localized,c=r.sourceQuote?o.find(e=>e.zh===r.sourceQuote):o.find(e=>e.zh.includes(r.term)),l=r.sourceQuote||c?.zh||``,u=c?`字幕 #${String(c.index).padStart(2,`0`)} · ${c.speaker}`:r.sourceFile||`剧集台词`,d=r.origin===`ai`?`<span class="zb-chip zb-tone-info">AI 检索生成</span>`:r.origin===`corpus`?`<span class="zb-chip zb-tone-neutral">语料库选用</span>`:r.origin===`manual`?`<span class="zb-chip zb-tone-neutral">手动添加</span>`:`<span class="zb-chip zb-tone-ok">知乎实检</span>`,f=r.origin===`ai`&&r.lang&&r.lang!==t?`<span class="zb-chip zb-tone-warn">原语种：${O[r.lang].short}</span>`:``,p=At(r.zhihuUrl,`${r.term} ${n.short} 本地化 翻译`),m=r.zhihuTitle||r.zhihuCite.split(`·`)[0].trim()||`在知乎检索「${r.term}」`,h=Mt(r.zhihuUrl),g=t===`ar`;return`
          <article class="zb-ev-card ${r.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}">
            <div class="zb-ev-card-head">
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <h3 class="text-base font-bold text-foreground">${M(r.term)}</h3>
                <span class="zb-chip ${r.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${r.enabled?W(`check`,`size-3`):``}${r.enabled?`已启用`:`已停用`}</span>
                ${d}
                ${f}
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/insights/${r.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="xs"
                >${r.enabled?`停用`:`启用`}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/insights/${r.id}/delete"
                  hx-confirm="确认删除转译规则「${M(r.term)}」吗？删除后将不再应用到后续字幕转译。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${W(`trash`,`size-3.5`)}</button>
              </div>
            </div>

            <div class="zb-ev-flow">
              ${l?`
                <div class="zb-ev-step is-source">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文台词</span></span>
                    <span class="text-[11px] font-mono text-muted-foreground">${M(u)}</span>
                  </div>
                  <p class="text-[13.5px] font-medium leading-relaxed text-foreground">${jt(l,r.term)}</p>
                </div>`:``}

              <div class="zb-ev-step is-issue">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 常见直译（${n.short}易失真）</span></div>
                <p class="zb-ev-literal-strike">${M(a||`—`)}</p>
                ${r.misread?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外观众会误读成：${M(r.misread)}</p>`:``}
                ${r.reason?`<p class="mt-1 text-xs leading-relaxed text-muted-foreground">${M(r.reason)}</p>`:``}
              </div>

              <div class="zb-ev-step is-evidence">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${h?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
                <a
                  href="${M(p)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zb-ev-cite-row"
                  title="${M(r.zhihuCite)}"
                >
                  <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                  <span class="min-w-0 flex-1 truncate">${M(m)}</span>
                  ${W(`external`,`size-3.5 shrink-0 opacity-75`)}
                </a>
              </div>

              <div class="zb-ev-step is-fix">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 推荐本地化表达（${n.short}）</span></div>
                <p class="text-sm font-bold leading-snug text-foreground" ${g?`dir="rtl"`:``}>${M(s)}</p>
              </div>
            </div>
          </article>`}).join(``)}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${n.label}）</span>
            <span class="badge" data-variant="outline">${L.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${n.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${L.map(n=>{let r=i.has(n.term),a=n.localizedByLang[t]||n.localized;return`
                <div class="rounded-lg border ${r?`border-primary/40 bg-secondary/35`:`border-border bg-muted/20`} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${M(n.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${n.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${M(a)}</div>
                  </div>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/insights/entry?entry=${n.id}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="btn shrink-0"
                    data-variant="${r?`secondary`:`outline`}"
                    data-size="xs"
                  >${r?`已选用`:`+ 选用`}</button>
                </div>`}).join(``)}
          </div>
        </div>
      </details>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${e.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML show:none"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐${n.short}表达" class="input text-sm" />
        </div>
        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input name="reason" type="text" placeholder="改写原因说明（选填）" class="input flex-1 text-sm" />
          <button type="submit" class="btn shrink-0" data-variant="outline" data-size="sm">
            ${W(`plus`,`size-3.5`)}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `}function Lt(e){let t=H.getTargetLang(e),n=O[t],r=t===`ar`,i=e.dramaMaxCpl??n.maxCpl,a=e.dramaMaxCps??n.maxCps,o=t===`ja`?{min:12,max:56,compact:20,standard:32,relaxed:42}:t===`ar`?{min:20,max:90,compact:34,standard:58,relaxed:72}:{min:20,max:96,compact:36,standard:64,relaxed:78},s=e.dramaCues??[],c,l=s.map(e=>{let n=te(e,c,t,{maxCpl:i,maxCps:a});return c=n.endSec,{cue:e,metrics:n}}),u=l.filter(e=>!e.metrics.needsFix).length,d=l.length-u,f=l.filter(e=>!e.metrics.cplOk||!e.metrics.cpsOk).length,p=e.insights.filter(e=>e.enabled).length;return`
    <div class="space-y-3.5">
      ${Ae(e)}
      <!-- Top Studio Header: Diagnostics + AI Glossary Translate + Multi-Format Export + Character Budget -->
      <div class="surface-card rounded-2xl px-4 py-3 space-y-3">
        <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">双语字幕（中文 + ${n.label}）</h2>
              <span class="zb-chip zb-tone-info">已关联 <span class="zb-num">${p}</span> 条术语</span>
              <span class="zb-chip ${d===0?`zb-tone-ok`:`zb-tone-danger`}">
                ${d===0?`${s.length} 句节奏达标`:`${d} 条偏长或过短`}
              </span>
            </div>
            <p class="text-xs text-muted-foreground">
              每秒不超过 ${a} 字，单行不超过 ${i} 字。批量处理会保留双语文件中的原译文和已确认的改编。
            </p>
          </div>

          <div class="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onclick="window.zbAiTranslateDrama?.('${e.id}')"
              class="btn zb-btn-glow whitespace-nowrap"
              data-variant="primary"
              data-size="sm"
            >
              ${W(`sparkles`,`size-3.5`)}
              <span>AI 分批精译为${n.short}</span>
            </button>

            <div class="zb-seg-group text-xs">
              <button
                type="button"
                onclick="window.zbExportDrama?.('${e.id}', 'srt-bi')"
                class="px-2.5 py-1 rounded-md font-semibold text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载双语 SRT"
              >双语 SRT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${e.id}', 'srt-en')"
                class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载纯${n.short}上架 SRT"
              >纯${n.short} SRT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${e.id}', 'vtt')"
                class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载 WebVTT 字幕"
              >VTT</button>
              <button
                type="button"
                onclick="window.zbExportDrama?.('${e.id}', 'ass')"
                class="px-2.5 py-1 rounded-md font-semibold text-primary hover:bg-card transition-colors cursor-pointer whitespace-nowrap"
                title="下载 9:16 竖屏 ASS（可直接进剪映/FFmpeg 压制）"
              >9:16 ASS</button>
            </div>
          </div>
        </div>

        <!-- Character Budget & AI Compression Toolbar -->
        <div class="border-t border-border/70 pt-2.5 flex flex-col gap-2.5 xl:flex-row xl:items-center xl:justify-between">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <span class="font-semibold text-foreground shrink-0">字数上限调整</span>
            <div class="inline-flex items-center rounded-lg bg-muted p-0.5 text-[11px]">
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${e.id}', ${o.compact})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${i===o.compact?`bg-card text-primary shadow-xs`:`text-muted-foreground hover:text-foreground`}"
              >紧凑 ≤${o.compact}</button>
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${e.id}', ${o.standard})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${i===o.standard?`bg-card text-primary shadow-xs`:`text-muted-foreground hover:text-foreground`}"
              >标准 ≤${o.standard}</button>
              <button
                type="button"
                onclick="window.zbSetDramaBudget?.('${e.id}', ${o.relaxed})"
                class="px-2.5 py-1 rounded-md font-medium transition-colors cursor-pointer ${i===o.relaxed?`bg-card text-primary shadow-xs`:`text-muted-foreground hover:text-foreground`}"
              >宽松 ≤${o.relaxed}</button>
            </div>

            <div class="inline-flex items-center gap-2 rounded-lg border border-border bg-muted/25 px-2.5 py-1">
              <input
                id="drama-budget-cpl"
                type="range"
                min="${o.min}"
                max="${o.max}"
                step="2"
                value="${i}"
                oninput="const v = document.getElementById('drama-budget-cpl-val'); if (v) v.textContent = this.value + ' 字符';"
                onchange="window.zbSetDramaBudget?.('${e.id}', Number(this.value))"
                class="w-24 sm:w-28 accent-primary cursor-pointer"
                aria-label="自定义单条字幕字符上限"
              />
              <span id="drama-budget-cpl-val" class="font-mono text-[11px] font-semibold text-primary w-14 text-right">${i} 字符</span>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2">
            ${f>0?`<button
                    type="button"
                    onclick="window.zbBatchCondenseDrama?.('${e.id}', 'overlimit')"
                    class="btn"
                    data-variant="secondary"
                    data-size="xs"
                    title="使用 AI 将全部超出上限的字幕自动压缩至 ≤ ${i} 字符"
                  >
                    ${W(`sparkles`,`size-3`)}
                    <span>AI 压缩超长字幕 (${f})</span>
                  </button>`:``}
            <button
              type="button"
              onclick="window.zbBatchCondenseDrama?.('${e.id}', 'all')"
              class="btn"
              data-variant="${f>0?`outline`:`secondary`}"
              data-size="xs"
              title="使用 AI 按当前单条上限（≤ ${i} 字符）精简全集字幕字数"
            >
              ${W(`sparkles`,`size-3`)}
              <span>AI 全集压缩字数</span>
            </button>
          </div>
        </div>
      </div>


      <!-- Editable Bilingual Subtitle Cues (Live-Synced with Theater) -->
      <div class="space-y-3">
        <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <div class="flex items-center gap-2">
            <h3 class="text-sm font-semibold text-foreground">逐句双语字幕精修</h3>
            <span class="text-xs text-muted-foreground">共 ${s.length} 句 · 选中可定位放映厅，保存后更新交付稿</span>
          </div>
        </div>

        <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
          ${l.map(({cue:t,metrics:o},s)=>`
              <form
                id="drama-cue-card-${t.id}"
                data-cue-index="${s}"
                hx-post="/hx/workbench/${e.id}/drama/${t.id}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                onclick="window.zbDramaSelectCue?.(${s})"
                class="p-4 space-y-3 transition-colors hover:bg-muted/20 ${s===0?`bg-secondary/20`:``}"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono font-semibold text-primary">#${String(t.index).padStart(2,`0`)}</span>
                    <button type="button" class="zb-th-pill-btn" onclick="event.stopPropagation();window.zbEditScene?.(${s})">改编这句</button>
                    <input aria-label="第 ${t.index} 句时间码" name="timecode" type="text" value="${M(t.timecode)}" class="input h-7 w-56 max-w-full font-mono text-[11px]" />
                    <input aria-label="第 ${t.index} 句角色" name="speaker" type="text" value="${M(t.speaker)}" class="input h-7 w-28 text-xs" />
                    <span class="text-[11px] font-mono text-muted-foreground">${o.durationSec}s</span>
                  </div>

                  <div class="flex flex-wrap items-center gap-1.5">
                    <span id="cue-cps-${s}" data-max-cps="${a}" class="text-xs font-medium ${o.cpsOk?`text-primary`:`text-destructive`}">
                      ${o.cps} CPS
                    </span>
                    <span id="cue-cpl-${s}" data-max-cpl="${i}" class="text-[11px] ${o.cplOk?`text-muted-foreground`:`text-destructive font-medium`}">
                      · ${o.cpl} 字符
                    </span>
                    ${o.overlap?`<span class="badge" data-variant="destructive">时间轴重叠</span>`:``}
                    ${o.tooShort?`<span class="badge" data-variant="outline">时长 &lt; 0.8s</span>`:``}
                    ${t.complianceTag?`<span class="badge" data-variant="secondary">${M(t.complianceTag)}</span>`:``}
                    <div class="inline-flex items-center rounded-md border ${!o.cpsOk||!o.cplOk?`border-primary/50`:`border-border`} bg-muted/30 overflow-hidden" onclick="event.stopPropagation()">
                      <span class="px-1.5 text-[10px] text-muted-foreground select-none">目标≤</span>
                      <input
                        id="cue-max-${t.id}"
                        type="number"
                        min="8"
                        max="96"
                        value="${o.maxChars}"
                        class="w-11 bg-transparent py-0.5 pr-1 text-center font-mono text-[11px] text-foreground focus:outline-none"
                        title="自定义本条字幕目标字符上限，再点右侧 AI 压字"
                      />
                      <button
                        type="button"
                        onclick="event.stopPropagation(); window.zbCondenseDramaCue?.('${e.id}', '${t.id}', Number(document.getElementById('cue-max-${t.id}')?.value || ${o.maxChars}))"
                        class="px-2 py-0.5 text-[11px] font-medium transition-colors cursor-pointer ${!o.cpsOk||!o.cplOk?`bg-primary text-primary-foreground hover:bg-primary/90`:`bg-secondary/75 text-primary hover:bg-secondary`}"
                        title="按设定目标字数调用 AI 压缩本条字幕"
                      >AI 压字</button>
                    </div>
                    <button type="submit" class="btn" data-variant="outline" data-size="xs">保存</button>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${e.id}/drama/${t.id}/delete?step=content"
                      hx-confirm="确认永久删除第 #${String(t.index).padStart(2,`0`)} 条字幕吗？删除后将同步重排编号。"
                      hx-target="#main-view"
                      hx-swap="innerHTML"
                      onclick="event.stopPropagation()"
                      class="btn text-muted-foreground hover:text-destructive"
                      data-variant="ghost"
                      data-size="icon-xs"
                      aria-label="删除字幕"
                    >${W(`trash`,`size-3.5`)}</button>
                  </div>
                </div>

                <div class="grid gap-2.5 sm:grid-cols-2">
                  <div class="rounded-lg bg-muted/60 px-3 py-2">
                    <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                    <textarea
                      name="zh" aria-label="第 ${t.index} 句中文原台词"
                      rows="2"
                      oninput="window.zbDramaLiveEdit?.(${s}, 'zh', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${M(t.zh)}</textarea>
                  </div>
                  <div class="rounded-lg border ${o.cpsOk&&o.cplOk?`border-primary/25 bg-secondary/40`:`border-destructive/40 bg-destructive/5`} px-3 py-2">
                    <div class="flex items-center justify-between text-[11px] mb-1">
                      <span class="font-medium ${o.cpsOk&&o.cplOk?`text-primary`:`text-destructive`}">目标语字幕（${n.short}）</span>
                      <span class="font-mono text-muted-foreground">参考 ≤ ${o.maxChars} 字符</span>
                    </div>
                    <textarea
                      name="en" aria-label="第 ${t.index} 句目标语字幕"
                      rows="2"
                      ${r?`dir="rtl"`:``}
                      oninput="window.zbDramaLiveEdit?.(${s}, 'en', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${M(t.en)}</textarea>
                  </div>
                </div>
                ${t.note?`<div class="text-[11px] text-muted-foreground">${M(t.note)}</div>`:``}
              </form>`).join(``)}
        </div>

        <!-- Add New Subtitle Cue -->
        <form
          hx-post="/hx/workbench/${e.id}/drama/add"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="surface-card rounded-xl p-4 grid gap-2.5 sm:grid-cols-12 sm:items-center"
        >
          <input name="speaker" type="text" placeholder="角色名" class="input sm:col-span-2 text-sm" />
          <input name="zh" type="text" required placeholder="新增中文台词" class="input sm:col-span-4 text-sm" />
          <input name="en" type="text" placeholder="${n.short}字幕（留空自动生成）" class="input sm:col-span-4 text-sm" />
          <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
            ${W(`plus`,`size-3.5`)}
            <span>新增字幕</span>
          </button>
        </form>
      </div>
    </div>
  `}function Rt(e,t=`adlaw`){let n=H.getTargetLang(e),r=O[n],i=n===`ar`,a=H.getAdLawFindings(e),o=H.getCulturalFindings(e),s=[...a,...o],c=a.filter(e=>!e.selectedOption).length,l=o.filter(e=>!e.selectedOption).length,u=s.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,d=c+l,f=Math.max(0,d-u),p=s.length-d,h=s.length,g=e=>h?(e/h*100).toFixed(2)+`%`:`0%`,_=j[e.market],v=x[e.platform??`general`],y=`<div class="zb-guide zb-tone-ok">${W(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>已处理当前排查项</strong>：点击底部「下一步」，进入场景改编，复核上下文与镜头。</span></div>`;u?y=`<div class="zb-guide zb-tone-danger">${W(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先复核 ${u} 项重点提示</strong>：先核对上下文和原始资料，再选择改写方案。</span></div>`:f&&(y=`<div class="zb-guide zb-tone-warn">${W(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${f} 项建议处理</strong>：请检查改稿是否保留原意。${t===`adlaw`?`可同时切到「当地礼节习俗排查」复核`:`可切回「法规与平台限流」复核`}。</span></div>`);let b=[J(u?`zb-tone-danger`:`zb-tone-ok`,`待优先复核`,String(u),u?`必须先处理`:`暂无待处理项`),J(c?`zb-tone-warn`:`zb-tone-ok`,`投放待处理`,`${c}/${a.length}`,`条款与限流词`),J(l?`zb-tone-warn`:`zb-tone-ok`,`礼节风俗待处理`,`${l}/${o.length}`,`五维礼节`),J(`zb-tone-ok`,`已处理`,`${p}/${h}`,`已选定方案`)],S=(t,a)=>{let o=!!t.selectedOption,s=t.severity===`blocker`&&!o,c=s?`zb-tone-danger`:o?`zb-tone-ok`:`zb-tone-warn`,l=t.options.some(e=>e.id.startsWith(`opt-`)),u=s?`优先复核`:o?l?`已记录方向`:`已选方案`:a===`adlaw`?`投放提醒`:`习俗建议`,d=`clause`in t?t.clause:t.dimension,f=At(t.zhihuUrl,`${_.short} ${d} ${t.excerpt}`),p=t.zhihuCite?t.zhihuCite.trim():a===`adlaw`?`查看知乎合规讨论`:`查看知乎礼节踩坑回答`,m=Mt(t.zhihuUrl);return`
      <article class="zb-ev-card ${c}" ${o?``:`data-finding-open="1"`}>
        <div class="zb-ev-card-head">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <span class="zb-chip"${s?` style="background:var(--danger);color:#fff"`:``}>${W(s?`alert`:o?`check`:`shield`,`size-3`)}<span>${u}</span></span>
            <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${M(d)}"><span>${M(d)}</span></span>
            <span class="min-w-0 truncate text-xs text-muted-foreground">${M(t.location)}</span>
          </div>
        </div>

        <div class="zb-ev-flow">
          <div class="zb-ev-step is-source">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中台词</span></div>
            <p class="text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${o?`zb-tone-ok`:c}">${M(t.excerpt)}</mark></p>
          </div>

          <div class="zb-ev-step is-issue ${s?``:`is-warn`}">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
            <h3 class="text-sm font-bold text-foreground">${M(t.title)}</h3>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${M(t.reason)}</p>
          </div>

          <div class="zb-ev-step is-evidence">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${m?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
            <a
              href="${M(f)}"
              target="_blank"
              rel="noopener noreferrer"
              class="zb-ev-cite-row"
              title="${M(p)}"
            >
              <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
              <span class="min-w-0 flex-1 truncate">${M(p)}</span>
              ${W(`external`,`size-3.5 shrink-0 opacity-75`)}
            </a>
          </div>

          ${(()=>{let o=/^(law|cul)-pass/.test(t.id),s=e=>e.toLowerCase().replace(/[^a-z0-9\u4e00-\u9fa5]+/g,``).trim(),c=t.options.map(e=>({opt:e,preview:e.preview?Se(e.id,e.preview,n):``})),u=new Set(c.map(e=>s(e.preview||e.opt.label)));if(!(!o&&c.length>=2&&u.size>=2)){let e=c.find(e=>e.opt.id===t.selectedOption)??c[0];return`
          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>排查结论</span></div>
            <p class="mt-1 flex items-center gap-1.5 text-xs font-medium text-[var(--ok-ink)]">
              ${W(`check`,`size-3.5 shrink-0`)}
              <span>${o?`未检出需处理的违规或限流问题，无需选择改写方案，可直接进入下一步。`:`当前方案已就绪，无需重复选择${e?.preview?`（${M(e.preview)}）`:``}。`}</span>
            </p>
          </div>`}let d=(e,t)=>t.includes(`直译`)||t.includes(`保留`)?`<span class="zb-chip zb-tone-warn text-[10px]">直译 / 原版</span>`:t.includes(`推荐`)||e===1?`<span class="zb-chip zb-tone-ok text-[10px]">改写推荐</span>`:`<span class="zb-chip zb-tone-info text-[10px]">可选改写</span>`;return`
          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>${l?`词库示例 · 仅记录处理方向，不替换整句`:`直译 vs 改写对照（点击切换，右侧放映厅字幕与第 04 步实时联动）`}（${M(r.short)}）</span></div>
            <div class="mt-1.5 grid gap-2.5" role="group" aria-label="处理方案">
              ${c.map(({opt:n,preview:r},o)=>`
                  <button
                    type="button"
                    aria-pressed="${t.selectedOption===n.id}"
                    hx-post="/hx/workbench/${e.id}/review/${a}/${t.id}?option=${encodeURIComponent(n.id)}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="zb-option"
                  >
                    <span aria-hidden="true" class="zb-radio"></span>
                    <span class="min-w-0 flex-1 break-words space-y-1">
                      <span class="flex flex-wrap items-center gap-1.5">
                        ${d(o,n.label)}
                        <span class="text-sm font-semibold text-foreground">${M(n.label)}</span>
                      </span>
                      ${r?`<span ${i?`dir="rtl"`:``} class="block rounded-md border border-border/60 bg-muted/30 px-2.5 py-1.5 font-mono text-xs leading-relaxed text-foreground ${i?`text-right`:``}">${M(r)}</span>`:``}
                    </span>
                  </button>`).join(``)}
            </div>
          </div>`})()}
        </div>
      </article>`};return`
    <section class="space-y-4">
      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">${b.join(``)}</div>
        <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${u}，待处理 ${f}，已处理 ${p}">
          <span style="width:${g(u)};background:var(--danger)"></span>
          <span style="width:${g(f)};background:var(--warn)"></span>
          <span style="width:${g(p)};background:var(--ok)"></span>
        </div>
        ${y}
        ${be(e)}
      </div>

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="surface-card rounded-2xl overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-muted/25 transition-colors">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="zb-chip zb-tone-info">${M(v.label)}</span>
            <span class="zb-chip zb-tone-neutral">目标语种：${M(r.label)}</span>
            <span class="text-foreground/90">${M(v.policyHint)}</span>
          </div>
          <span class="text-[11px] font-semibold text-primary shrink-0 whitespace-nowrap">展开平台防限流词库 / 收起</span>
        </summary>
        <div class="border-t border-border/70 px-4 py-3 space-y-2">
          ${ue.filter(t=>(e.platform??`general`)===`general`||t.platforms.includes(e.platform??`general`)).slice(0,6).map(e=>{let t=e.options[0],a=t?Se(t.id,t.preview,n):``;return`
            <div class="rounded-xl border border-border/80 bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="zb-chip zb-tone-neutral">${M(e.badge)}</span>
                  <span class="font-semibold text-foreground">${M(e.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">
                  推荐安全热词（${M(r.short)}）：<span ${i?`dir="rtl" class="inline-block font-medium text-foreground/90"`:`class="font-medium text-foreground/90"`}>${M(a)}</span>
                </div>
              </div>
              <a
                href="${M(At(void 0,e.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline whitespace-nowrap"
              >知乎讨论 ${W(`external`,`size-3`)}</a>
            </div>`}).join(``)}
        </div>
      </details>

      <div id="review-tabs-anchor" class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group @4xl:hidden">
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${t===`adlaw`}"
            class="zb-seg-tab"
          >法规与平台限流 (${a.length})${c?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${t===`customs`}"
            class="zb-seg-tab"
          >文化误读与礼节 (${o.length})${l?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
        </div>

        <div class="hidden @4xl:flex items-center gap-2 text-xs text-muted-foreground">
          <span class="zb-chip zb-tone-info">双栏同屏对照</span>
          <span>左栏目标市场法规与平台红线 · 右栏文化误读排查（直译 vs 改写实时联动放映厅）</span>
        </div>

        <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${M(_.lawFramework)}"><span>适用 · ${M(_.lawFramework)}</span></span>
          ${d>0?`<button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/review/apply-best?tab=${t}"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="primary"
                  data-size="sm"
                >
                  ${W(`sparkles`,`size-3.5`)}
                  <span>批量记录推荐方案 (${d})</span>
                </button>`:`<span class="zb-chip zb-tone-ok">${W(`check`,`size-3`)}已全部选定方案</span>`}
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${e.id}', '${t}')"
            class="btn whitespace-nowrap"
            data-variant="outline"
            data-size="sm"
          >
            ${W(`refresh`,`size-3.5`)}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      <!-- Dual-Column Split Layout on Desktop (Left: Ad Law & Platform Redlines | Right: Cultural Misreading Literal vs Rewrite) -->
      <div class="grid gap-4 @4xl:grid-cols-2 items-start" data-review-dual-columns>
        <div class="space-y-3 ${t===`adlaw`?``:`max-@4xl:hidden`}" data-review-col="adlaw">
          <header class="flex items-center justify-between gap-2 rounded-xl border border-border bg-muted/35 px-3.5 py-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-primary">${W(`shield`,`size-4`)}</span>
              <h2 class="text-xs font-bold text-foreground truncate">目标市场法规与平台红线扫描</h2>
            </div>
            <span class="zb-chip ${c?`zb-tone-warn`:`zb-tone-ok`} text-[11px] shrink-0">${c?`${c} 待处理`:`${a.length} 项已通过`}</span>
          </header>
          <div class="space-y-3.5">
            ${a.map(e=>S(e,`adlaw`)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${W(`check`,`size-4 text-[var(--ok)]`)}当前剧集内容未命中目标市场法规或平台红线。</p>`}
          </div>
        </div>

        <div class="space-y-3 ${t===`customs`?``:`max-@4xl:hidden`}" data-review-col="customs">
          <header class="flex items-center justify-between gap-2 rounded-xl border border-primary/30 bg-secondary/35 px-3.5 py-2.5">
            <div class="flex items-center gap-2 min-w-0">
              <span class="text-primary">${W(`globe`,`size-4`)}</span>
              <h2 class="text-xs font-bold text-foreground truncate">文化误读排查（直译 vs 改写对照）</h2>
            </div>
            <span class="zb-chip ${l?`zb-tone-warn`:`zb-tone-ok`} text-[11px] shrink-0">${l?`${l} 待处理`:`${o.length} 项已选定`}</span>
          </header>
          <div class="space-y-3.5">
            ${o.map(e=>S(e,`customs`)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${W(`check`,`size-4 text-[var(--ok)]`)}当前剧集内容未检出待处理的文化误读项。</p>`}
          </div>
        </div>
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${m.map(e=>{let t=o.filter(t=>t.dimension===e),n=t.filter(e=>!e.selectedOption).length;return`<li class="${n?`zb-tone-warn`:t.length?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 truncate">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length?` · 已处理`:``}</span></span></li>`}).join(``)}
      </ul>
    </section>
  `}var zt=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}],Bt=[`US`,`GCC`,`JP`,`EU`],Vt=[`克制专业`,`强冲突快节奏`,`高转化口播`,`自然生活化`];function Y(t,n,r){let i=H.get(t),a=i.scenario===`drama`,o=t===`heir-gate`&&n===`content`&&!!r?.films,s=a&&n===`content`&&!!r?.remake,c=U(i),l=r?.cue||(t===`heir-gate`?V(t):0),u=i.scenario===`product`&&n===`materials`,d=u?i.facts.filter(me).length:H.openCount(i),f=!o&&!s&&i.scenario===`drama`&&n===`content`?ce(i).filter(e=>e.severity===`stop`).length:0,p=f?`交付冲突 ${f}`:d?`待处理 ${d}`:`可导出`;u&&!d&&(p=`资料已核验`,!i.sources.length&&i.facts.every(e=>e.source===`项目配置`)?p=`待添加资料`:i.sources.some(e=>e.status&&e.status!==`parsed`)&&(p=`待补录素材`));let m=zt[zt.findIndex(e=>e.key===n)+1],h=e[i.scenario],g=i.scenario===`drama`&&K(i.id),_=m?.key===`content`?a?c===`films`||c===`remake`?`场景改编 · 海外翻拍`:`场景改编 · 原片译制`:`文案与海报`:m?.label,v=``;if(n===`materials`)v=i.scenario===`product`?Xe(i):Pt(i);else if(n===`insights`)v=i.scenario===`product`?Ze(i):It(i);else if(n===`content`)v=o?`<div id="gate-films"></div>`:s?`<div id="rm" data-project="${M(i.id)}"></div>`:a?Lt(i):ft(i);else{let e=r?.reviewTab??`adlaw`;v=i.scenario===`product`?nt(i,e):Rt(i,e)}let y=i.scenario===`product`||n!==`content`,b=i.scenario===`product`?Ke(i,n,r?.reviewTab??`adlaw`):n===`content`?void 0:je(i,n),S=H.getStepBlockers(i,n),w=S.blocked||d||f?`zb-tone-warn`:`zb-tone-ok`,T=S.blocked?S.reason:d?`${p}`:p===`可导出`?`本步已完成，可进入下一步`:p,E=n===`review`?[...H.getAdLawFindings(i),...H.getCulturalFindings(i)].filter(e=>!e.selectedOption).length:0,D=n===`review`&&E>0?`<button
          type="button"
          data-footer-apply-best
          hx-post="/hx/workbench/${encodeURIComponent(i.id)}/review/apply-best?tab=${r?.reviewTab??`adlaw`}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="btn whitespace-nowrap"
          data-variant="outline"
          data-size="sm"
        >
          ${W(`sparkles`,`size-3.5`)}
          <span>一键采纳推荐方案 (${E})</span>
        </button>`:``,k=m?`
    <div data-step-footer class="sticky bottom-0 z-10 border-t border-border bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-4 py-3 backdrop-blur-md sm:px-6 ${y?`sm:pr-44 xl:pr-6`:`sm:pr-44`}">
      <div class="flex items-center justify-between gap-3">
        <p class="zb-chip ${S.blocked?`zb-tone-danger`:w} min-w-0 max-sm:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="truncate">${M(T)}</span></p>
        <div class="flex items-center gap-2 max-sm:w-full">
          ${D}
          <button
            type="button"
            data-step-next
            ${S.blocked?`data-step-blocked="1"`:``}
            onclick="window.zbAdvanceStep?.('${i.id}', '${m.key}', '${n}')"
            class="btn ${S.blocked?`opacity-85`:`zb-btn-glow`} max-sm:flex-1 whitespace-nowrap"
            data-variant="${S.blocked?`outline`:`primary`}"
          >
            <span>${S.blocked?`待处理 ${S.count} 项 · `:``}下一步：${_}</span>
            ${W(S.blocked?`lock`:`arrowRight`,`size-4`)}
          </button>
        </div>
      </div>
    </div>`:``,A=`
    <form
      hx-post="/hx/workbench/${i.id}/settings?step=${n}&reviewTab=${r?.reviewTab??`adlaw`}"
      hx-trigger="change"
      hx-target="#main-view"
      hx-swap="innerHTML"
      aria-label="出海策略配置"
      id="zb-current-strategy" class="zb-strategy-bar shrink-0"
    >
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">市场</span>
        <select name="market" aria-label="目标市场" class="select zb-strategy-select w-[5.6rem]">
          ${Bt.map(e=>`<option value="${e}" ${i.market===e?`selected`:``}>${j[e].short}</option>`).join(``)}
        </select>
      </label>
      ${i.scenario===`drama`?`
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">语种</span>
          <select name="targetLang" aria-label="目标语种" class="select zb-strategy-select w-[5.8rem]">
            <option value="en" selected>英语（EN）</option>
          </select>
        </label>
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">平台</span>
          <select name="platform" aria-label="发布平台" class="select zb-strategy-select w-[5.4rem]">
            ${Object.entries(x).map(([e,t])=>`<option value="${e}" ${e===(i.platform??`general`)?`selected`:``}>${t.short}</option>`).join(``)}
          </select>
        </label>`:``}
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">语气</span>
        <select name="tone" aria-label="语气风格" class="select zb-strategy-select w-[6.5rem]">
          ${Vt.map(e=>`<option value="${e}" ${i.tone===e?`selected`:``}>${e}</option>`).join(``)}
        </select>
      </label>
    </form>`,P=i.scenario===`drama`&&n===`content`,F=o?`films`:s?ie(i.id):n,I=e=>e===`content`&&P?F:N(i,e),L=P?`<div class="zb-drama-modes" role="group" aria-label="场景改编方式">
    <button type="button" aria-label="原片译制" title="保原片画面，改多语种字幕与交付（直接保存至当前项目）" aria-pressed="${!s&&!o}" ${!s&&!o?`disabled`:`hx-get="/hx/workbench/${i.id}/content" hx-target="#main-view"`}><span>原片</span>译制</button>
    <button type="button" aria-label="海外翻拍" title="可改剧情与镜头，含中美成片连看与跨集伏笔核查（翻拍稿独立存本机）" aria-pressed="${s||o}" ${s?`disabled`:`hx-get="/hx/workbench/${i.id}/${ie(i.id)}" hx-target="#main-view"`}><span>海外</span>翻拍</button>
  </div>`:``,R=`
      <!-- Row 2: Unified Step Rail + Same-Position Strategy Controls -->
      <div class="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/60 py-1.5 lg:flex-nowrap">
        <div class="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${zt.map((e,t)=>{let r=e.key===n,a=H.isStepUnlocked(i,e.key),o=zt[t+1],s=a&&!r&&!!(o&&H.isStepUnlocked(i,o.key)),c=e.key===`content`?i.scenario===`drama`?`场景改编<span class="sr-only">与双语字幕</span>`:`文案与海报`:e.label,l=t?zt[t-1]:void 0,u=!!(l&&H.isStepUnlocked(i,l.key)&&H.isStepUnlocked(i,e.key)),d=t?`<span class="zb-step-link ${u?`is-done`:``}" aria-hidden="true"></span>`:``;if(!a)return`${d}
                <button
                  type="button"
                  role="tab"
                  disabled
                  aria-disabled="true"
                  data-state="locked"
                  title="请先完成前一步，点击底部「下一步」由 AI 生成本步骤内容"
                  class="zb-step select-none"
                >
                  <span class="zb-step-num">${e.num}</span>
                  <span>${c}</span>
                  ${W(`lock`,`size-3 opacity-70`)}
                </button>`;let f=r?`active`:s?`done`:`open`;return`${d}
              <button
                type="button"
                role="tab"
                aria-selected="${r}"
                data-state="${f}"
                hx-get="/hx/workbench/${i.id}/${I(e.key)}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="zb-step cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span class="zb-step-num">${f===`done`?`${W(`check`,`size-3`)}<span class="sr-only">${e.num}</span>`:e.num}</span>
                <span>${c}</span>
              </button>`}).join(``)}
        </div>
        ${a&&!s&&!o?`<button type="button" class="zb-strategy-toggle" aria-expanded="false" aria-controls="zb-current-strategy" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">
          <span>${j[i.market].short} · ${O[H.getTargetLang(i)].label} · ${x[i.platform??`general`].short}</span><strong>出海设置 ${W(`chevronDown`,`size-3.5`)}</strong></button>`:``}
        ${o?`<div class="gate-market"><span>US · 普通话 / English · 成片连看</span></div>`:s?`<div class="gate-market"><span data-rm-market></span><span data-rm-progress>翻拍稿独立存本机</span></div>`:A}
      </div>

      <!-- Row 3: Unified Zhihu Loop Bar (从知乎来 → 用在判断里 → 回知乎去) -->
      ${o?`<div class="gate-loop">
        <strong>知</strong><span>已关联 3 篇知乎创作线索与跨集伏笔核查</span><span class="gate-hint">当前为只读成片放映，进入审片编辑可试改字幕与核对依据</span>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-film-evidence>核对依据</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" data-film-edit>进入审片编辑</button>
      </div>`:s?`<div class="gate-loop">
        <strong>知</strong><span data-rm-notes></span><span class="gate-hint">${i.id===`heir-gate`?`编辑仅改变预览字幕，保留成片原声 · 与原片译制分开保存`:`原帖观点需结合剧情核对 · 与原片译制分开保存`}</span>
        <button class="btn" data-size="sm" data-variant="outline" data-rm="tab-2">核对依据</button>
        <button class="btn" data-size="sm" data-variant="primary" data-rm="recap">写知乎复盘</button>
      </div>`:C(i)}`,ee=`
    <div class="px-4 sm:px-6 ${i.scenario===`drama`?`zb-drama-head`:``}">
      <!-- Row 1: Unified Title & Primary Actions -->
      <div class="flex h-14 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${Ie()}
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="min-w-0 truncate text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg" title="${M(i.name)}">${i.id===`heir-gate`?`<span class="hidden sm:inline">${M(i.name)}</span><span class="sm:hidden">《豪门认亲》</span>`:M(i.name)}</h1>
            <span class="zb-chip zb-tone-info shrink-0 max-lg:hidden">${h.short}</span>
            <span ${s?`data-rm-status`:P&&!o?`data-delivery-status`:``} class="zb-chip ${s||o?`zb-tone-info`:w} shrink-0 max-lg:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span data-count>${o?`成片连看`:p}</span></span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${Ne(`header`)}
          ${L}
          ${a&&!P&&H.isStepUnlocked(i,`content`)?`<button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${i.id}/${ie(i.id)}" hx-target="#main-view"><span class="max-sm:hidden">海外</span>翻拍</button>`:``}
          ${i.scenario===`drama`?`<button type="button" class="btn" data-variant="outline" data-size="sm" data-assistant-trigger aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${W(`sparkles`,`size-4`)} <span class="max-lg:hidden">小助手</span></button>`:``}
          ${y?i.scenario===`drama`?`<button type="button" class="btn" data-size="sm" data-variant="outline" data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
              <span data-right-panel-label class="max-sm:sr-only">展开预览</span><span aria-hidden="true" class="sm:hidden">预览</span>
            </button>`:pt():``}
          ${a&&!s&&!o?`<button
                  type="button"
                  hx-get="/hx/modal/drama-cover/${i.id}"
                  hx-target="#modal-root"
                  hx-swap="innerHTML"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="sm"
                  title="切换短剧默认封面皮肤或上传本地封面"
                >
                  ${W(`upload`,`size-3.5`)}
                  <span class="sr-only sm:not-sr-only">封面设置</span>
                </button>`:``}
          <button
            type="button"
            ${o?`data-film-download aria-label="导出成片与字幕" title="下载中美成片 MP4、SRT 字幕与时间轴"`:s?`data-rm="export" title="导出翻拍制作稿、SRT 字幕与审片本"`:`hx-get="/hx/modal/export/${i.id}" hx-target="#modal-root" hx-swap="innerHTML" title="导出字幕与交付包"`}
            class="btn whitespace-nowrap ${m?``:`zb-btn-glow`}"
            data-variant="${m?`outline`:`primary`}"
            data-size="sm"
          >
            ${W(`download`,`size-3.5`)}
            <span class="sr-only sm:not-sr-only">导出</span>
          </button>
        </div>
      </div>

      ${i.scenario===`drama`?``:R}
    </div>`;return Ue({activeProjectId:i.id,step:F,header:ee,body:`${i.scenario===`drama`?`<div class="zb-header zb-drama-head zb-studio-flow shrink-0 px-4 sm:px-6">${R}</div>`:``}
      <section ${g&&n===`materials`&&i.needsAiFactExtraction?`data-auto-extract-facts="${i.id}"`:``}
        ${g&&r?.autoTranslate?`data-auto-translate-drama="${i.id}"`:``}
        ${!o&&!s&&g&&!i.isDemo&&(i.dramaCues?.length??0)>0&&!i.riskScan&&i.riskScanKey!==pe(i)?`data-auto-risk-scan="${i.id}"`:``}
        ${!o&&P&&l?`data-initial-cue="${l}"`:``}
        role="tabpanel" class="@container flex-[1_0_auto] ${s||o?`gate-panel`:`px-4 py-5 sm:px-6 sm:py-6`}">${v}</section>`,footer:k||void 0,rightPanel:b,rightPanelLabel:i.scenario===`product`?`海报实时预览`:`放映厅实时预览`})}var Ht=[`materials`,`insights`,`content`,`review`];function Ut(e,t,n){let r=new URL(t,`http://localhost`),s=r.pathname,c=r.searchParams;if(e===`GET`&&(s===`/hx/landing`||s===`/hx/home`))return{html:kt()};if(e===`GET`&&(s===`/hx/projects`||s===`/hx/home/projects`)){let e=c.get(`filter`);return{html:dt(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&s===`/hx/modal/close`)return{html:``};if(e===`GET`&&s===`/hx/modal/new-project`){let e=c.get(`scenario`)===`product`?`product`:`drama`;return{html:et(e)}}if(e===`GET`&&s===`/hx/modal/architecture`)return{html:Fe()};if(e===`GET`&&s===`/hx/modal/settings`)return{html:$e()};let u=s.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&u){let e=c.get(`tab`);if(H.get(u[1]).scenario===`product`)return{html:Pe(u[1],e)};let t=e===`compliance`||e===`glossary`?e:`primary`;return{html:Be(u[1],t)}}let d=s.match(/^\/hx\/modal\/drama-cover\/([^/]+)$/);if(e===`GET`&&d)return{html:Me(d[1])};if(e===`POST`&&s===`/hx/projects/reset`)return H.resetDefaults(),{html:dt(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&s===`/hx/projects/create`){let e=n.get(`scenario`)===`drama`?`drama`:`product`,t=n.get(`market`),r=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=[],a=[];try{i=JSON.parse(n.get(`filesJson`)??`[]`)}catch{i=[]}try{a=JSON.parse(n.get(`draftFilesJson`)??`[]`)}catch{a=[]}let s=n.get(`draftText`)??``,c=n.get(`mockPreset`)??void 0,l=H.createProject(n.get(`name`)??``,e,r,n.get(`rawText`)??``,Array.isArray(i)?i:[],s,Array.isArray(a)?a:[],e===`drama`?{productionStage:o.find(e=>e.id===n.get(`productionStage`))?.id,sync:n.get(`dramaSync`)===`yes`,lang:Object.keys(O).find(e=>e===n.get(`targetLang`)),platform:Object.keys(x).find(e=>e===n.get(`platform`)),tone:n.get(`tone`)??void 0,mockPreset:c}:{mockPreset:c});e===`drama`&&Oe(l.id,n.get(`automaticDrama`)===`yes`);let u=Array.isArray(a)&&a.length>0||!!s.trim();return{html:Y(l.id,`materials`),toast:e===`product`?`已创建「${l.name}」（${u?`文案审核修改模式`:`从原始素材生成文案模式`} · 共 ${l.sources.length} 份文件）`:`已创建项目「${l.name}」（共 ${l.sources.length} 份素材，请先核验事实）`,closeModal:!0}}let f=s.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&f)return H.deleteProject(f[1]),{html:dt(`all`),toast:`已删除项目`};let m=s.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&m){let[,e,t]=m,n=Ht.includes(t)?t:`materials`,r=H.list().find(t=>t.id===e);if(r||e!==`heir-gate`&&e!==`dingtalk-a1`||(r=H.ensureDemoProject(e,!0)),!r)return{html:dt(),toast:`找不到项目`};if(t===`films`&&r.id===`heir-gate`)return{html:Y(r.id,`content`,{films:!0})};if((t===`remake`||t===`retell`)&&r.scenario===`drama`)return{html:Y(e===`heir-ep01`&&t===`remake`&&H.list().some(e=>e.id===`heir-gate`)?oe:e,`content`,{remake:!0})};let i=H.isStepUnlocked(r,n)?n:`materials`,a=c.get(`tab`),o=a===`customs`?`customs`:`adlaw`;if(!a&&i===`review`){let e=H.getAdLawFindings(r).filter(e=>!e.selectedOption).length,t=H.getCulturalFindings(r).filter(e=>!e.selectedOption).length;e===0&&t>0&&(o=`customs`)}return{html:Y(e,i,{reviewTab:o,cue:Number(c.get(`cue`))||void 0}),...i===n?{}:{toast:`请先点击底部「下一步」由 AI 生成本步骤内容`}}}let h=s.match(/^\/hx\/workbench\/([^/]+)\/sources\/paste-new$/);if(e===`POST`&&h){let e=h[1],t=n.get(`role`)===`draft`?`draft`:`evidence`,r=H.addPastedProductSource(e,n.get(`title`)??``,n.get(`text`)??``,t,n.get(`category`)??void 0);return{html:Y(e,`materials`),toast:r?t===`draft`?`已添加宣传推广文案，已切换为「审核修改模式」并提取冲突`:`已添加原始产品素材并重新提取事实`:`请输入有效正文内容后再保存`}}let g=s.match(/^\/hx\/workbench\/([^/]+)\/(sources|facts)\/([^/]+)\/(paste|decide|delete|role)$/);if(e===`POST`&&g){let[,e,t,r,i]=g;if(!H.list(`product`).find(t=>t.id===e))return{html:dt(`all`),toast:`找不到产品项目`};let a=(t===`sources`&&i===`paste`?H.pasteProductSource(e,r,n.get(`text`)??``):t===`sources`&&i===`delete`?H.deleteProductSource(e,r):t===`sources`&&i===`role`?H.toggleProductSourceRole(e,r):t===`facts`&&i===`decide`&&H.decideProductFact(e,r,n.get(`optionId`)??``,n.get(`customValue`)??``))?i===`paste`?`已补录正文并重新提取事实`:i===`delete`?`已移除该文件并重新计算工作模式`:i===`role`?`已切换文件归属（原始素材 ⇄ 宣传推广文案）`:n.get(`optionId`)===`restore-original`?`已撤回，录音时长待核对`:`已保存拍板`:`提交未保存，请检查内容后重试`;return{html:Y(e,`materials`),toast:a}}let _=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&_)return H.confirmAllFacts(_[1]),{html:Y(_[1],`materials`),toast:H.get(_[1]).scenario===`product`?`已确认全部明确规格`:`已一键确认全部事实与设定`};let v=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&v)return H.addFact(v[1],n.get(`label`)??``,n.get(`value`)??``),{html:Y(v[1],`materials`),toast:`已新增核验项`};let C=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&C)return H.toggleFact(C[1],C[2]),{html:Y(C[1],`materials`),toast:`已更新核验状态`};let w=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/update$/);if(e===`POST`&&w)return H.updateFact(w[1],w[2],n.get(`label`)??``,n.get(`value`)??``),{html:Y(w[1],`materials`),toast:`已保存核心事实矫正并确认`};let T=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&T)return H.deleteFact(T[1],T[2]),{html:Y(T[1],`materials`),toast:`已删除该项`};let E=s.match(/^\/hx\/workbench\/([^/]+)\/zhihu-leads\/save$/);if(e===`POST`&&E){let e=E[1],t=(n.get(`leadKey`)??``).trim(),r=(n.get(`url`)??``).trim(),i=(n.get(`title`)??``).trim(),a=(n.get(`cues`)??``).trim().split(`,`).map(e=>Number(e.trim())).filter(e=>Number.isInteger(e)&&e>0),o=n.get(`excerpt`)??``,s=n.get(`stance`),c=s===`against`||s===`conditional`?s:`support`,l=n.get(`note`)??``;t&&r&&H.saveZhihuLeadCheck(e,t,{url:r,title:i,cues:a,excerpt:o,stance:c,note:l});let u=c===`support`?`支持采纳`:c===`against`?`反对/不采纳`:`附条件采纳`;return{html:Y(e,`insights`),toast:`已记录原帖核对结论（${u}），已同步至顶栏闭环与第 04 步`}}let k=s.match(/^\/hx\/workbench\/([^/]+)\/zhihu-leads\/remove$/);if(e===`POST`&&k){let e=k[1],t=c.get(`leadKey`)??n.get(`leadKey`)??``;return t&&H.removeZhihuLeadCheck(e,t),{html:Y(e,`insights`),toast:`已撤回该原帖核对记录`}}let A=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/entry$/);if(e===`POST`&&A){let e=c.get(`entry`)??``,t=H.toggleCorpusEntry(A[1],e);return{html:Y(A[1],`insights`),toast:t.term?t.added?`已选用语料「${t.term}」（不影响已有 AI 检索结果）`:`已取消选用「${t.term}」`:`语料未变更`}}let j=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/generate$/);if(e===`POST`&&j){let e=c.get(`step`)===`insights`?`insights`:`materials`,t=H.generateOfflineCharacters(j[1]);return{html:Y(j[1],e),toast:`已生成 ${t.characters?.length??0} 位角色设定，可直接调整性格与形象`}}let M=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/save$/);if(e===`POST`&&M){let e=c.get(`step`)===`materials`?`materials`:`insights`,t=H.updateCharacter(M[1],n.get(`speaker`)??``,n.get(`targetName`)??``,n.get(`voiceStyle`)??``,{roleIdentity:n.get(`roleIdentity`)??void 0,personality:n.get(`personality`)??void 0,appearance:n.get(`appearance`)??void 0,enRoleIdentity:n.get(`enRoleIdentity`)??void 0,enPersonality:n.get(`enPersonality`)??void 0,enAppearance:n.get(`enAppearance`)??void 0,enVoiceStyle:n.get(`enVoiceStyle`)??void 0});return{html:Y(M[1],e),toast:t.updatedAt||`已保存角色设定并同步至全集工作台`}}let N=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/add$/);if(e===`POST`&&N){let e=c.get(`step`)===`insights`?`insights`:`materials`;return H.addCharacter(N[1],n.get(`speaker`)??``,n.get(`targetName`)??``,n.get(`roleIdentity`)??``,n.get(`personality`)??``,n.get(`appearance`)??``,n.get(`voiceStyle`)??``),{html:Y(N[1],e),toast:`已新增角色并同步至人物表`}}let P=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/delete$/);if(e===`POST`&&P){let e=c.get(`step`)===`insights`?`insights`:`materials`,t=n.get(`speaker`)??c.get(`speaker`)??``;return H.deleteCharacter(P[1],t),{html:Y(P[1],e),toast:`已移除角色「${t}」`}}let F=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/cue\/(\d+)$/);if(e===`POST`&&F){let e=Number(F[2]),t=c.get(`action`);if(t===`restore`){let t=H.restoreSingleTimelineFix(F[1],e);return{html:Y(F[1],`insights`),toast:t?`已恢复第 #${e} 条原始时间轴`:`该条目暂无可撤回修改`}}let n=t===`planB`?`planB`:`planA`,r=H.applySingleTimelineFix(F[1],e,n);return{html:Y(F[1],`insights`),toast:r.message}}let I=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore$/);if(e===`POST`&&I){let e=c.get(`id`)??n.get(`id`)??``;return H.ignoreAuditIssue(I[1],e),{html:Y(I[1],`insights`),toast:`已忽略该时间轴异常提示（可随时恢复）`}}let L=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore-restore$/);if(e===`POST`&&L)return H.restoreAllIgnoredAudits(L[1]),{html:Y(L[1],`insights`),toast:`已恢复全部被忽略的时间轴提示`};let R=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/undo$/);if(e===`POST`&&R){let e=H.undoTimelineFix(R[1]);return{html:Y(R[1],`insights`),toast:e>0?`已撤销本次修改，恢复 ${e} 条原始时间轴`:`暂无可撤销的时间轴记录`}}let ee=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/fix$/);if(e===`POST`&&ee){let e=c.get(`mode`)===`all`?`all`:`overlaps`,t=H.fixTimelineOverlaps(ee[1],e);return{html:Y(ee[1],`insights`),toast:t.count>0?t.summary:`当前时间轴无需调整`}}let te=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/pack$/);if(e===`POST`&&te){let e=c.get(`pack`),t=[`idioms`,`drama_tropes`,`platform_redlines`,`pr_customs`].includes(e)?e:`idioms`,n=H.applyCorpusPack(te[1],t);return{html:Y(te[1],`insights`),toast:n>0?`已挂载 ${n} 条预置语料规则（可在下方自由停用或编辑）`:`该语料包中的规则已全部挂载`}}let ne=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&ne)return H.addInsight(ne[1],n.get(`term`)??``,n.get(`literal`)??``,n.get(`localized`)??``,n.get(`reason`)??``),{html:Y(ne[1],`insights`),toast:`已添加自定义转译规则`};let re=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&re)return H.toggleInsight(re[1],decodeURIComponent(re[2])),{html:Y(re[1],`insights`),toast:`已更新规则状态`};let z=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&z)return H.deleteInsight(z[1],decodeURIComponent(z[2])),{html:Y(z[1],`insights`),toast:`已删除规则`};let ie=s.match(/^\/hx\/workbench\/([^/]+)\/product\/(save|poster|sync|guard\/fix|image\/clear)$/);if(e===`POST`&&ie){let[,e,t]=ie,r=H.list(`product`).find(t=>t.id===e);if(!r)return{html:dt(),toast:`找不到产品项目`};let o=t===`poster`||t===`image/clear`,s=c.get(`step`)??`content`,u=Ht.includes(s)&&H.isStepUnlocked(r,s)?s:`materials`,d=c.get(`tab`)===`customs`?`customs`:`adlaw`;if(!r.productCopy||!o&&!H.isStepUnlocked(r,`content`))return{html:Y(e,u,{reviewTab:d}),toast:`请先进入产品成品工作台`};let f;if(t===`save`){let t=Object.fromEntries(a.flatMap(e=>{let t=n.get(e.replace(`:`,``));return t===null?[]:[[e,t]]}));H.updateProductCopy(e,i(r.productCopy,t)),f=`已保存文案并重绘海报`}else if(t===`poster`){let t=l.find(([e])=>e===c.get(`ratio`))?.[0],n=p.find(([e])=>e===c.get(`theme`))?.[0],i=D.find(([e])=>e===c.get(`layout`))?.[0],a=y.find(([e])=>e===c.get(`template`))?.[0],o=c.get(`source`)===`ai`||c.get(`source`)===`vector`?c.get(`source`):void 0;H.updateProductCopy(e,{...t?{posterRatio:t}:{},...n?{posterTheme:n}:{},...i?{posterLayout:i,posterSource:`vector`}:{},...a?{aiPosterTemplate:a}:{},...o?{posterSource:o}:{}});let s=H.get(e)?.productCopy??r.productCopy,u=l.find(([e])=>e===s.posterRatio)?.[1]??`当前画幅`,d=s.aiPosters?.[s.posterRatio],m=e=>y.find(([t])=>t===e)?.[1]??e??``,h=s.aiPosterTemplate??`spotlight`;o===`vector`?f=`已切换到矢量版式 · 文字与核验文案实时同步`:o===`ai`?f=d?d.template===h?`已切换到 AI 商业海报 · 显示已生成的「${m(d.template)}」`:`已切换到 AI 商业海报 · 画面仍是「${m(d.template)}」，「${m(h)}」还没有生成`:`已切换到 AI 商业海报 · ${u}还没有生成，选好模板后点「生成商业海报」`:a&&(f=d?d.template===a?`已切回「${m(a)}」· 显示已生成的海报`:`已选「${m(a)}」· 画面仍是「${m(d.template)}」，点「生成商业海报」生成新风格`:`已选「${m(a)}」· 点「生成商业海报」生成`)}else if(t===`sync`)H.updateProductCopy(e,ye(r,{preserveUserEdits:c.get(`regenerate`)!==`1`})),f=`已按最新上游规则同步文案`;else if(t===`guard/fix`){let t=ve(r,c.get(`id`)??n.get(`id`)??``);if(t){let{copy:n,warning:i}=t;H.updateProductCopy(e,n),H.recordProductGuard(r,[{field:i.fieldKey,excerpt:i.excerpt,replacement:b(n,i.fieldKey)}])}f=t?`已换回安全表达`:`这条告警已更新`}else f=H.setProductImage(e)?`已移除产品图`:`浏览器存储空间不足`;return{html:Y(e,o?u:`content`,{reviewTab:d}),toast:f}}let ae=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&ae){let e=n.get(`zh`)??``,t=(n.get(`en`)??``).trim();return H.addDramaCue(ae[1],n.get(`speaker`)??``,e,t),{html:Y(ae[1],`content`),toast:`已新增字幕条`}}let B=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&B){let e=c.get(`step`),t=e===`insights`||e===`materials`||e===`review`?e:`content`;return H.deleteDramaCue(B[1],B[2]),{html:Y(B[1],t),toast:`已删除该字幕条并同步更新全集时间轴`}}let se=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&se)return H.updateDramaCue(se[1],se[2],{timecode:n.get(`timecode`)??void 0,speaker:n.get(`speaker`)??void 0,zh:n.get(`zh`)??void 0,en:n.get(`en`)??void 0}),{html:Y(se[1],`content`),toast:`已保存字幕并重算语速`};let V=s.match(/^\/hx\/workbench\/([^/]+)\/review\/apply-best$/);if(e===`POST`&&V){let e=c.get(`tab`)===`customs`?`customs`:`adlaw`,t=H.get(V[1]),{applied:n}=H.applyBestCompliance(V[1]);return{html:Y(V[1],`review`,{reviewTab:e}),toast:n>0?t.scenario===`product`?`已一键采纳 ${n} 项推荐方案，海外文案与海报已同步更新`:`已记录 ${n} 项推荐方案，请在场景改编复核完整台词`:`当前所有排查项均已选定方案`}}let ce=s.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&ce){let e=c.get(`tab`)===`customs`?`customs`:`adlaw`;return H.rescanProject(ce[1]),{html:Y(ce[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let le=s.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&le){let e=H.resolveAdLaw(le[1],le[2],c.get(`option`)??``);return{html:Y(le[1],`review`,{reviewTab:`adlaw`}),toast:e.scenario===`product`?`已保存合规处理方案`:e.updatedAt}}let ue=s.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&ue){let e=H.resolveCultural(ue[1],ue[2],c.get(`option`)??``);return{html:Y(ue[1],`review`,{reviewTab:`customs`}),toast:e.scenario===`product`?`已保存礼节处理方案`:e.updatedAt}}let U=s.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&U){let e=c.get(`step`)??`materials`,t=Ht.includes(e)?e:`materials`,r=c.get(`reviewTab`)===`customs`?`customs`:`adlaw`,i=H.get(U[1]),a=i.market,o=i.platform??`general`,s=H.getTargetLang(i),l=n.get(`market`),u=l===`US`||l===`GCC`||l===`JP`||l===`EU`?l:void 0;if(i.scenario===`product`)return H.updateSettings(U[1],u,n.get(`tone`)??void 0),{html:Y(U[1],t,{reviewTab:r}),toast:u?`已切换目标市场为 ${u}，规则已同步`:`已更新语气配置`};let d=n.get(`platform`),f=d===`general`||d===`tiktok`||d===`youtube`||d===`bilibili`||d===`meta`?d:void 0;H.updateSettings(U[1],u,n.get(`tone`)??void 0,f,`en`);let p=H.getTargetLang(H.get(U[1])),m=H.get(U[1]),h=p!==s&&t===`content`&&m.scenario===`drama`&&K(m.id)&&S()&&!!m.dramaCues?.some(e=>e.translations?.[p]===void 0),g=f&&f!==o?`已切换发布平台为「${x[f].label}」，请按新渠道复核投放条件`:u&&u!==a?`已切换目标市场为 ${u}（英语 EN 字幕已锁定保留），请按新市场复核`:`已更新语气配置`;return{html:Y(U[1],t,{reviewTab:r,autoTranslate:h}),toast:g}}return{html:kt()}}function Wt(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
`:super.getAllResponseHeaders()}getResponseHeader(e){return this._isMock?e.toLowerCase()===`content-type`?`text/html; charset=utf-8`:null:super.getResponseHeader(e)}send(t){if(!this._isMock){super.send(t);return}let n=new URLSearchParams;if(typeof t==`string`)for(let[e,r]of new URLSearchParams(t).entries())n.append(e,r);else t instanceof FormData&&t.forEach((e,t)=>{typeof e==`string`&&n.append(t,e)});let r=Ut(this._mockMethod,this._mockUrl,n);queueMicrotask(()=>{Object.defineProperty(this,"readyState",{value:4,configurable:!0}),Object.defineProperty(this,"status",{value:200,configurable:!0}),Object.defineProperty(this,"statusText",{value:`OK`,configurable:!0}),Object.defineProperty(this,"responseText",{value:r.html,configurable:!0}),Object.defineProperty(this,"response",{value:r.html,configurable:!0}),Object.defineProperty(this,"responseURL",{value:new URL(this._mockUrl,window.location.origin).href,configurable:!0}),this.dispatchEvent(new Event(`readystatechange`)),this.dispatchEvent(new ProgressEvent(`load`)),this.dispatchEvent(new ProgressEvent(`loadend`)),r.closeModal&&e.onCloseModal(),r.openModalHtml&&e.onOpenModal?.(r.openModalHtml),r.toast&&e.onToast(r.toast)})}}window.XMLHttpRequest=n}function Gt(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function Kt(e){return Gt(e).replace(/\*\*(.+?)\*\*/g,`<strong class='font-semibold text-foreground'>$1</strong>`).replace(/`([^`]+)`/g,`<code class='rounded bg-muted px-1 py-0.5 font-mono text-[11px]'>$1</code>`).replace(/\n/g,`<br />`)}function qt(){let e=window.location.hash||`#/landing`,t=e.match(/^#\/workbench\/([^/?]+)\/([^/?]+)/),n=`智能引擎`;if(t){let[,e,r]=t,i=r===`retell`?`remake`:r,a=H.get(e),o={materials:`01 资料与设定（核验核心事实与人物背景）`,insights:`02 知乎转译（时间轴与CPS体检、人物称谓一致、知乎原帖线索核对）`,review:`03 法规与礼节排查（目标地区法规、平台防限流、文化误读直译vs改写对照）`,remake:`04 海外翻拍（拆解剧情、比较原剧和翻拍、核对跨集伏笔与试读反馈）`,films:`04 双版成片连看（中美双片 46 句逐句对照与打包导出）`,content:a.scenario===`drama`?`04 场景改编与双语字幕工作台（目标语精译、放映厅审片与导出）`:`04 英文广告与海报工作台`},s=O[H.getTargetLang(a)],c=j[a.market],l=x[a.platform??`general`];return{project:a,step:i,badge:`${n} · ${o[i]?.split(`（`)[0]??i} · ${c.short} · ${s.short}`,summary:[`当前项目：${a.name}（类型：${a.scenario===`drama`?`AI短剧`:`产品广告与海报`}）`,`当前步骤：${o[i]??i}`,`策略设置：目标地区=${c.label}，目标语种=${s.label}，发布平台=${l.label}，语气=${a.tone}`,`核心事实数：${a.facts.length}，转译规则数：${a.insights.length}${a.dramaCues?`，字幕条数：${a.dramaCues.length}`:``}`].join(`
`)}}return e.startsWith(`#/projects`)?{badge:`${n} · 项目进度看板`,summary:`当前页面：项目进度看板（可新建 AI短剧或产品广告项目，或直接进入内置案例工作台）。`}:{badge:`${n} · 产品概览页`,summary:`当前页面：Zhihu Bridge 产品概览首页（点击「进入工作台」可开始四步本地化流程）。`}}function Jt(e,t,n,r){let i=`${e}\n${t}`.toLowerCase(),a=r.project,o=n?`

**图片说明**：请把截图中关注的关键句或参数粘贴给我，我可立即按规则核查。`:``;if(/#?23|后门|back\s*door|伏笔|37|38|cps|读速/.test(i))return"**#23「拍完走后门」伏笔与读速核查要点**：\n1. **伏笔因果链**：#23 的 `back door` 是 #37（`You told Mom to use the back door.`）与 #38（`walk under her name every time you use the front door`）的反转锚点。若为省字删掉 `back door`（改成 `go home`），后文反击将直接断链。\n2. **CPS 读速压字**：原直译 `Use the back door on your way out.` 在 1.09s 内高达 **31.2 CPS**（超 22 CPS 红线）；改写为 `Then use the back door.` 可压至 **21.1 CPS**，兼顾可读性与伏笔闭环。"+o;if(/#?26|林家|姓林|maid|二选一|阶层|认亲/.test(i))return"**#26「想进林家，就跟她断了」文化误读对照**：\n• **保真直译**：`Cut her off if you want to be a Lin!`——保留姓氏，但欧美观众对「进家门/姓林」的压迫感偏弱。\n• **文化适配（推荐）**：`Choose us or your mom. You can't have both.`——直接点破当场二选一的残酷条件。\n• **深度翻拍**：`Be my daughter or go with the maid.`——强化美式阶层冲突（需同步核对画面的制服与角色情绪）。"+o;if(/632|隐私|录音|双同意|consent|45\s*h|60\s*d|45小时|60天|100小时|钉钉|dingtalk|a1|规格书|续航/.test(i))return`**产品规格与北美隐私合规硬核对**：
1. **官方规格口径（DingTalk A1）**：连续录音 **45 小时**、待机 **60 天**（绝不可将初稿中夸大的「100 小时」或「秒杀竞品」带入正式海报）。
2. **加州刑法 §632 双同意红线**：在加州等 Two-Party Consent 州，未经对方同意秘密录音涉嫌违法；海外宣传须避免「偷偷录音/隐蔽取证」暗示，并在海报脚注加注 \`Follow local recording consent laws\` 免责提示。`+o;if(/精译|翻译|译法|风格|对比/.test(i)&&t)return`针对引用内容「${t.slice(0,60)}${t.length>60?`…`:``}」，建议按制作阶段从三档对比：\n1. **保真译制**：严格保留原句动作、人物称谓与具体金额，适合已拍成片 0 补拍场景。
2. **文化适配**：压缩口语长度确保 CPS ≤ 22、保留核心伏笔关键词，消除海外受众直译出戏感。
3. **本土翻拍**：按目标市场习俗重设冲突载体（如姓氏→二选一/阶层对比），需同步核对道具与前后场回响。
`+o;if(/合规|限流|法规|红线|礼节|tiktok|youtube|meta|ftc|fda|gcc|jp|eu/.test(i)){let e=a?j[a.market]:j.US,t=a?x[a.platform??`general`]:x.tiktok;return`**${e.short} · ${t.short} 核心避坑红线**：\n• **适用法规**：${e.lawFramework}\n• **平台防限流**：${t.policyHint}\n• **执行建议**：第 03 步采用左栏「法规与平台红线」+ 右栏「文化误读对照」同屏核查，选定改法后将实时同步至右侧预览与第 04 步交付包。`+o}if(a){let e=a.facts.filter(e=>e.status===`pending`).length,t=H.getAdLawFindings(a).filter(e=>!e.selectedOption).length+H.getCulturalFindings(a).filter(e=>!e.selectedOption).length,n=r.step&&[`materials`,`insights`,`review`,`content`].includes(r.step)?H.getStepBlockers(a,r.step):{blocked:!1,reason:``};return`**当前项目**：${a.name}（${j[a.market].short} · ${O[H.getTargetLang(a)].short}）\n**当前进度**：待确认核心事实 **${e}** 项 · 待处理合规/礼节风险 **${t}** 处。\n`+(n.blocked?`**下一步解锁提示**：${n.reason}\n`:`**当前步骤已就绪**：可点击底部「下一步」推进流程，或直接导出交付包。
`)+"你可以直接问我：`#23 后门伏笔怎么改`、`#26 文化误读怎么选`、`加州 §632 录音合规` 或 `45h/60d 规格对账`。"+o}return`我可以基于知乎跨文化语境与合规规则为你解答：
• **短剧出海**：#23 后门伏笔与 CPS 读速、#26 文化误读对照、四步流程指引
• **产品出海**：DingTalk A1 官方 45h/60d 规格对账、加州 §632 隐私录音合规、FTC/Meta 红线
如需深入分析，可直接贴出具体句号、台词或规格条款。`+o}function Yt(e){return new Promise((t,n)=>{let r=new FileReader;r.onerror=()=>n(Error(`图片读取失败`)),r.onload=()=>{let e=typeof r.result==`string`?r.result:``;if(!e)return n(Error(`空图片数据`));let i=new Image;i.onload=()=>{let n=Math.min(1,1280/Math.max(i.width||1,i.height||1)),r=Math.max(1,Math.round(i.width*n)),a=Math.max(1,Math.round(i.height*n)),o=document.createElement(`canvas`);o.width=r,o.height=a;let s=o.getContext(`2d`);if(!s)return t(e);s.drawImage(i,0,0,r,a),t(o.toDataURL(`image/jpeg`,.84))},i.onerror=()=>t(e),i.src=e},r.readAsDataURL(e)})}function Xt(e={}){if(document.getElementById(`zb-assistant-root`))return;let t=!1,i=!1,a=``,o=``,s=``,c=[{role:`assistant`,text:`你好！我是 **Zhihu Bridge AI 小助手**。
你可以在页面**任意划选文本**、或**上传/粘贴截图（⌘V）**放进对话框，随时向我咨询：
• **平台流程指引**：当前步骤该怎么操作
• **进一步翻译与差异对比**：拆解不同英文/日文/阿语译法的细微语气差别
• **合规与防限流答疑**：解释 TikTok / YouTube / B站 / 地区礼节红线`}],l=document.createElement(`button`);l.id=`zb-assistant-sel-pill`,l.type=`button`,l.className=`fixed z-[65] items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground shadow-lg hover:opacity-95 transition-transform cursor-pointer`,l.style.display=`none`,l.innerHTML=`<span>✨ 问 AI 小助手</span>`,document.body.appendChild(l);let u=()=>{l.style.display=`none`},d=(e,t)=>{l.style.top=`${e}px`,l.style.left=`${t}px`,l.style.display=`inline-flex`},f=document.createElement(`div`);f.id=`zb-assistant-root`,f.className=`fixed bottom-[76px] right-3 sm:bottom-4 sm:right-4 z-[60] flex flex-col items-end gap-2.5`,f.innerHTML=`
    <!-- Expandable Chat Drawer -->
    <section
      id="zb-assistant-panel"
      aria-label="AI 小助手对话框"
      style="display:none"
      class="hidden w-[min(92vw,410px)] h-[min(74vh,560px)] flex-col rounded-2xl border border-border bg-card shadow-2xl overflow-hidden"
    >
      <!-- Header -->
      <header class="flex items-center justify-between gap-2 border-b border-border bg-muted/40 px-4 py-3 shrink-0">
        <div class="min-w-0 flex items-center gap-2.5">
          <span class="flex size-7 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground text-xs font-bold shadow-xs">AI</span>
          <div class="min-w-0">
            <div class="text-xs font-semibold text-foreground leading-tight">Zhihu Bridge AI 小助手</div>
            <div id="zb-assistant-ctx-badge" class="text-[10px] text-muted-foreground truncate mt-0.5">当前页面上下文已同步</div>
          </div>
        </div>
        <div class="flex items-center gap-1 shrink-0">
          <button
            type="button"
            id="zb-assistant-clear"
            title="清空对话"
            class="btn text-muted-foreground"
            data-variant="ghost"
            data-size="xs"
          >清空</button>
          <button
            type="button"
            id="zb-assistant-close"
            title="收起 AI 小助手"
            aria-label="收起 AI 小助手"
            class="btn text-muted-foreground"
            data-variant="ghost"
            data-size="icon-xs"
          >
            <svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
      </header>

      <!-- Quick Starter Prompts -->
      <div class="flex items-center gap-1.5 overflow-x-auto border-b border-border/70 bg-card px-3 py-2 shrink-0">
        <button type="button" data-zb-quick="guide" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">🧭 平台流程指引</button>
        <button type="button" data-zb-quick="translate" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">🌐 进一步精译对比</button>
        <button type="button" data-zb-quick="compliance" class="shrink-0 rounded-full border border-border bg-muted/40 hover:border-primary/50 hover:bg-secondary/50 px-2.5 py-1 text-[11px] text-foreground transition-colors cursor-pointer">⚖️ 合规/限流解读</button>
      </div>

      <!-- Messages List -->
      <div id="zb-assistant-messages" class="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 bg-background/40"></div>

      <!-- Attachments Preview Strip (Selected Text Quote + Image Thumbnail) -->
      <div id="zb-assistant-attachments" class="hidden border-t border-border bg-muted/30 px-3 py-2 space-y-1.5 shrink-0"></div>

      <!-- Input Composer -->
      <form id="zb-assistant-form" class="border-t border-border bg-card p-3 space-y-2 shrink-0">
        <textarea
          id="zb-assistant-input"
          rows="2"
          placeholder="输入你的疑问，或直接划选网页文字 / 粘贴截图（⌘V）…"
          class="textarea w-full text-xs leading-relaxed resize-none min-h-[52px] max-h-[110px]"
        ></textarea>
        <div class="flex items-center justify-between gap-2">
          <div class="flex items-center gap-1">
            <button
              type="button"
              id="zb-assistant-grab-sel"
              title="把网页上当前划选的文字放入对话框"
              class="btn text-[11px]"
              data-variant="ghost"
              data-size="xs"
            >📋 引用选中文字</button>
            <label
              title="上传图片或截图一起提问"
              class="btn text-[11px] cursor-pointer"
              data-variant="ghost"
              data-size="xs"
            >
              <span>🖼️ 传图</span>
              <input id="zb-assistant-file" type="file" accept="image/*" class="sr-only" />
            </label>
          </div>
          <button
            type="submit"
            id="zb-assistant-send"
            class="btn"
            data-variant="primary"
            data-size="xs"
          >发送</button>
        </div>
      </form>
    </section>

    <!-- Docked Bottom-Right Toggle Pill with Up/Down Arrow -->
    <button
      type="button"
      id="zb-assistant-toggle"
      aria-controls="zb-assistant-panel"
      aria-label="AI 小助手"
      aria-expanded="false"
      class="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-card px-3.5 py-2 text-xs font-semibold text-foreground shadow-lg hover:border-primary/60 hover:shadow-xl transition-all cursor-pointer"
    >
      <span class="flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">AI</span>
      <span>AI 小助手</span>
      <span id="zb-assistant-arrow" class="text-primary transition-transform duration-200 inline-flex">
        <svg class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>
      </span>
    </button>
  `,document.body.appendChild(f);let p=document.getElementById(`zb-assistant-panel`),m=document.getElementById(`zb-assistant-toggle`),h=document.getElementById(`zb-assistant-close`),g=document.getElementById(`zb-assistant-clear`),_=document.getElementById(`zb-assistant-arrow`),v=document.getElementById(`zb-assistant-ctx-badge`),y=document.getElementById(`zb-assistant-messages`),b=document.getElementById(`zb-assistant-attachments`),x=document.getElementById(`zb-assistant-form`),C=document.getElementById(`zb-assistant-input`),w=document.getElementById(`zb-assistant-send`),T=document.getElementById(`zb-assistant-grab-sel`),E=document.getElementById(`zb-assistant-file`);function D(){v.textContent=qt().badge}function O(){!a&&!o?(b.classList.add(`hidden`),b.innerHTML=``):(b.classList.remove(`hidden`),b.innerHTML=`
      ${a?`<div class="flex items-start justify-between gap-2 rounded-lg border border-primary/25 bg-secondary/40 px-2.5 py-1.5 text-[11px]">
              <div class="min-w-0">
                <span class="font-semibold text-primary">引用文本：</span>
                <span class="text-foreground/90 break-words">${Gt(a.slice(0,140))}${a.length>140?`…`:``}</span>
              </div>
              <button type="button" id="zb-rm-quote" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
      ${o?`<div class="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px]">
              <div class="flex items-center gap-2 min-w-0">
                <img src="${o}" alt="待提问图片" class="size-9 rounded object-cover border border-border shrink-0" />
                <span class="text-muted-foreground truncate">已附带图片（当前文本模式暂不直接识图，请附带文字说明）</span>
              </div>
              <button type="button" id="zb-rm-image" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
    `,document.getElementById(`zb-rm-quote`)?.addEventListener(`click`,()=>{a=``,O()}),document.getElementById(`zb-rm-image`)?.addEventListener(`click`,()=>{o=``,O()}))}function k(){y.innerHTML=c.map(e=>e.role===`user`?`
            <div class="flex justify-end">
              <div class="max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-xs text-primary-foreground space-y-1.5 shadow-xs">
                ${e.quote?`<div class="rounded-md bg-white/15 px-2 py-1 text-[11px] leading-snug border-l-2 border-white/60">“${Gt(e.quote.slice(0,160))}${e.quote.length>160?`…`:``}”</div>`:``}
                ${e.imageDataUrl?`<img src="${e.imageDataUrl}" alt="提问截图" class="max-h-36 rounded-lg border border-white/25 object-contain" />`:``}
                <div class="leading-relaxed whitespace-pre-wrap break-words">${Gt(e.text)}</div>
              </div>
            </div>`:`
          <div class="flex justify-start">
            <div class="max-w-[92%] rounded-2xl rounded-bl-sm border ${e.isError?`border-destructive/40 bg-destructive/10 text-destructive`:`border-border bg-card text-foreground`} px-3.5 py-2.5 text-xs leading-relaxed break-words shadow-xs">
              ${Kt(e.text)}
            </div>
          </div>`).join(``),i&&(y.innerHTML+=`
        <div class="flex justify-start">
          <div class="rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground inline-flex items-center gap-2">
            <span class="inline-block size-2 rounded-full bg-primary animate-pulse"></span>
            <span>AI 小助手正在结合当前项目思考…</span>
          </div>
        </div>`),y.scrollTop=y.scrollHeight}function A(){document.querySelectorAll(`[aria-controls="zb-assistant-panel"]`).forEach(e=>{e.setAttribute(`aria-expanded`,String(t))})}function j(e){if(t=e,p.style.display=t?`flex`:`none`,p.classList.toggle(`hidden`,!t),p.classList.toggle(`flex`,t),A(),_.style.transform=t?`rotate(180deg)`:`rotate(0deg)`,t)u(),D(),k(),C.focus({preventScroll:!0});else{let e=document.querySelector(`[data-assistant-trigger]`);(e?.getClientRects().length?e:m).focus({preventScroll:!0})}}async function M(t){if(i)return;let s=(t??C.value).trim();if(!s&&!a&&!o)return;let l=s||(o?`请帮我分析这张图片里的内容，并结合当前出海本地化流程给出建议。`:`请帮我详细解释并进一步翻译这段选中内容，给出不同风格的对比和中文差异说明。`),u=a,d=o;c.push({role:`user`,text:l,...u?{quote:u}:{},...d?{imageDataUrl:d}:{}}),t||(C.value=``),a=``,o=``,O(),i=!0,w.disabled=!0,k();try{let e=qt();if(r()){let t=Jt(l,u,!!d,e);c.push({role:`assistant`,text:t});return}if(!S())throw Error(`当前尚未检测到可用的模型服务配置，请打开「设置」检查连接状态。`);let t=c.slice(-6,-1).map(e=>`${e.role===`user`?`用户`:`助手`}: ${e.quote?`[引用:${e.quote.slice(0,80)}] `:``}${e.text}`).join(`
`),i=[`【当前网页上下文】\n${e.summary}`,t?`【最近对话】\n${t}`:``,u?`【用户在网页上划选引用的内容】\n${u}`:``,d?`【系统提示】用户附带了一张本地截图，但当前纯文本接口无法查看图片内容，请在回复开头明确提醒用户。`:``,`【用户本次提问】\n${l}`].filter(Boolean).join(`

`),a=await n(`你是 Zhihu Bridge（短剧出海改编工作台，也支持产品广告与海报）内置的右下角 AI 小助手。
你的三大核心职责：
1) 平台流程指引：用简洁中文告诉创作者 01资料与设定 -> 02知乎转译(含时间轴/CPS体检、人物一致与原帖核对) -> 03法规与礼节排查(含法规红线与文化误读双栏对照) -> 04场景改编与成片工作台 的操作要点。
2) 进一步翻译与风格对比：当用户引用或贴出句子时，给出 2-3 种不同语气/平台风格的译法，并用中文讲清每一种之间的细微差别。
3) 自由答疑：结合用户附带的文字上下文精准、简洁、友好地解答（回答控制在 220 字以内，条理分明，使用中文）。注意：你当前只接收到文本，若用户附带截图请坦诚告知暂不支持直接看图并请对方补充文字。`,i,900,{task:`ai-assistant`});if(!a)throw Error(`AI 小助手返回了空回复`);let o=d&&!/识图|看图|图片/.test(a)?`（提示：当前为纯文本模型接口，暂无法直接识别您上传的截图内容，以下基于文字问题作答）\n\n${a}`:a;c.push({role:`assistant`,text:o})}catch(t){let n=e.onDevError?.(`AI 小助手对话`,t)||(t instanceof Error?t.message:`请求失败`);c.push({role:`assistant`,text:`${n}\n\n提示：可打开「设置」检查模型服务配置。`,isError:!0})}finally{i=!1,w.disabled=!1,k()}}m.addEventListener(`click`,()=>j(!t)),document.addEventListener(`click`,e=>{e.target instanceof Element&&e.target.closest(`[data-assistant-trigger]`)&&j(!t)}),f.addEventListener(`keydown`,e=>{e.key===`Escape`&&t&&!e.isComposing&&(e.preventDefault(),e.stopPropagation(),j(!1))}),h.addEventListener(`click`,()=>j(!1)),g.addEventListener(`click`,()=>{c.splice(1),a=``,o=``,O(),k(),e.onToast?.(`已清空小助手对话记录`)}),x.addEventListener(`submit`,e=>{e.preventDefault(),M()}),C.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),M())}),f.querySelectorAll(`[data-zb-quick]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.zbQuick;t===`guide`?M(`请结合我当前所在页面和项目设置，给我清晰的操作流程指引和下一步建议。`):t===`translate`?a?M(`请把这段引用内容进一步精译，给出 3 种不同风格（自然口语 / 爆款网感 / 商战正剧），并用中文解释它们的区别。`):(C.value=`请帮我把这句话进一步精译并对比不同风格（附中文差异说明）：`,C.focus()):t===`compliance`&&M(`请解释当前目标地区和发布平台最容易踩坑的限流/法规/礼节红线，以及怎么安全改写？`)})}),document.addEventListener(`mouseup`,e=>{let t=e.target;!t||f.contains(t)||l.contains(t)||(t.closest(`input, textarea, select, [contenteditable='true']`)?u():window.setTimeout(()=>{let e=window.getSelection(),t=e?.toString().trim()||``;if(t.length>=2&&t.length<=600&&e&&e.rangeCount>0){s=t;let n=e.getRangeAt(0).getBoundingClientRect();if(n.width>0||n.height>0){let e=Math.max(12,n.top-36),t=Math.min(window.innerWidth-150,Math.max(12,n.left+n.width/2-64));d(e,t);return}}u()},10))}),document.addEventListener(`mousedown`,e=>{l.contains(e.target)||u()}),document.addEventListener(`scroll`,u,!0),document.addEventListener(`keydown`,u),l.addEventListener(`click`,()=>{s&&(a=s,O(),j(!0),u(),e.onToast?.(`已将选中文本放入 AI 小助手对话框`))}),T.addEventListener(`click`,()=>{let t=window.getSelection()?.toString().trim()||s;t?(a=t,O(),C.focus(),e.onToast?.(`已引用选中文本`)):e.onToast?.(`请先用鼠标在页面上划选一段文字，再点击引用`)}),E.addEventListener(`change`,async()=>{let t=E.files?.[0];if(E.value=``,t)try{o=await Yt(t),O(),e.onToast?.(`已添加图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败，请换一张 PNG/JPG 试试`)}}),p.addEventListener(`paste`,async t=>{let n=t.clipboardData?.items;if(n){for(let r of Array.from(n))if(r.type.startsWith(`image/`)){let n=r.getAsFile();if(n){t.preventDefault();try{o=await Yt(n),O(),e.onToast?.(`已粘贴截图至 AI 小助手`)}catch{e.onToast?.(`粘贴图片读取失败`)}return}}}}),p.addEventListener(`dragover`,e=>{e.preventDefault()}),p.addEventListener(`drop`,async t=>{let n=t.dataTransfer?.files?.[0];if(n&&n.type.startsWith(`image/`)){t.preventDefault();try{o=await Yt(n),O(),e.onToast?.(`已拖入图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败`)}}}),window.addEventListener(`hashchange`,()=>{u(),D()}),window.addEventListener(`zb-runtime-mode-change`,()=>{D()}),document.body.addEventListener(`htmx:afterSwap`,()=>{u(),A(),D()}),k()}window.htmx=G;var Zt;function X(e){let t=document.getElementById(`toast-root`);if(!t)return;Zt&&window.clearTimeout(Zt),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),Zt=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=X,window.zbConfirm=(e,t,n=`确认删除`)=>{if(typeof HTMLDialogElement>`u`||!HTMLDialogElement.prototype.showModal)return Promise.resolve(window.confirm(`${e}\n\n${t}`));let r=document.getElementById(`zb-confirm-dialog`);r&&r.remove();let i=document.createElement(`dialog`);return i.id=`zb-confirm-dialog`,i.setAttribute(`aria-labelledby`,`zb-confirm-title`),i.className=`m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-[2px]`,i.innerHTML=`
    <div class="space-y-2">
      <h2 id="zb-confirm-title" class="text-base font-bold text-foreground">${M(e)}</h2>
      <p class="text-xs leading-relaxed text-muted-foreground">${M(t)}</p>
    </div>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button type="submit" value="cancel" autofocus class="btn" data-variant="outline" data-size="sm">取消</button>
      <button type="submit" value="confirm" class="btn bg-destructive text-white hover:opacity-90" data-size="sm">${M(n)}</button>
    </form>`,document.body.append(i),new Promise(e=>{i.addEventListener(`close`,()=>{e(i.returnValue===`confirm`),i.remove()},{once:!0}),i.showModal()})},document.addEventListener(`htmx:confirm`,e=>{let t=e.detail;if(!t?.question)return;e.preventDefault();let n=/重置/.test(t.question),r=/撤销/.test(t.question),i=n?`确认重置示例数据`:r?`确认撤销修改`:`确认删除操作`,a=n?`确认重置`:r?`确认撤销`:`确认删除`;window.zbConfirm(i,t.question,a).then(e=>{e&&t.issueRequest(!0)})}),window.zbCopyPreview=e=>void mt(`export-preview`,e?`已复制审阅内容，仍有交付冲突。`:`已复制导出内容。`),ge(),xt(),Ve();function Qt(e){let t=document.getElementById(`zb-reconcile`);if(!t)return;let n=t.querySelector(`details.zb-rc-more`)?.hasAttribute(`open`);t.outerHTML=re(H.get(e)),n&&document.querySelector(`#zb-reconcile details.zb-rc-more`)?.setAttribute(`open`,``)}window.zbReconcileTry=(e,t)=>{let n=decodeURIComponent(e);ee(H.get(n),t),Qt(n)},window.zbReconcileGuideDismiss=()=>{F(),document.querySelector(`#zb-reconcile .zb-rc-guide`)?.remove()},window.zbReconcileLaw=(e,t)=>{let n=decodeURIComponent(e);I(H.get(n),t,()=>Qt(n))},window.zbReconcileZhihu=(e,t)=>{let n=decodeURIComponent(e);le(H.get(n),t,()=>Qt(n))},window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),X(`已下载 ${e}`)},window.zbDownloadPosterSvg=async(e,t)=>{try{k(e,new Blob([await Ce(t)],{type:`image/svg+xml;charset=utf-8`})),X(`已下载 ${e}`)}catch{X(`SVG 导出失败，请确认后端服务在运行`)}},window.zbDownloadPosterPng=async(e,t)=>{try{k(e,await u(t)),X(`已导出高清海报 ${e}`)}catch{X(`PNG 渲染失败，请改用 SVG 下载`)}},window.zbDownloadPosterPdf=async(e,t,n)=>{try{k(e,await T(t,n)),X(`已导出高清海报 ${e}`)}catch{X(`PDF 导出失败，请重试`)}};async function $t(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}function en(e,t){let n=document.getElementById(e===`draft`?`proj-draft-file-list`:`proj-file-list`);n&&(n.innerHTML=t.map((t,n)=>`<span class="inline-flex items-center gap-1 rounded-md ${e===`draft`?`bg-primary/15 text-primary`:`bg-secondary text-secondary-foreground`} px-2 py-0.5 text-[11px] font-medium">${t.category?`<span class="opacity-70">[${M(t.category)}]</span> `:``}${M(t.name)} (${M(t.size)})${t.status&&t.status!==`parsed`?` <span title="${M(t.note??``)}" class="text-destructive">无法读出文字</span>`:``}<button type="button" class="ml-0.5 cursor-pointer opacity-70 hover:opacity-100" aria-label="移除 ${M(t.name)}" onclick="window.zbRemoveModalFile?.('${e}',${n})">×</button></span>`).join(``))}window.zbSyncModalModeBadge=()=>{let e=document.getElementById(`proj-mode-badge`);if(!e)return;let t=document.getElementById(`proj-draft-files-json`),n=document.getElementById(`proj-draft-text`),r=0;try{let e=JSON.parse(t?.value||`[]`);Array.isArray(e)&&(r=e.length)}catch{r=0}let i=r>0||!!n?.value.trim();e.className=`zb-chip ${i?`zb-tone-info`:`zb-tone-ok`} text-[10px]`,e.textContent=i?`审核修改模式 · 将审改您的推广文案`:`留空 = 根据原始素材生成文案`},window.zbPickModalFiles=(e,t,n)=>{let r=document.getElementById(e===`draft`?`proj-draft-file-input`:`proj-file-input`);r&&(r.dataset.uploadCategory=n,r.dataset.uploadRole=e,r.accept=t||`.srt,.md,.txt,.csv,.docx,.pdf`,r.click())},window.zbRemoveModalFile=(e,t)=>{let n=document.getElementById(e===`draft`?`proj-draft-files-json`:`proj-files-json`);if(!n)return;let r=[];try{r=JSON.parse(n.value||`[]`)}catch{r=[]}if(r.splice(t,1),n.value=JSON.stringify(r),en(e,r),e===`evidence`){let e=document.getElementById(`proj-file-label`);e&&(e.textContent=r.length?`已选择 ${r.length} 份文件（可继续点击追加）`:`点击选择一份或多份 .pdf / .csv / .md / .txt / .docx 原始素材`)}window.zbSyncModalModeBadge?.()},window.zbChangeUploadScenario=e=>{let t=e.form?.querySelector(`#proj-name`);t&&(t.placeholder=e.value===`drama`?`例如：《豪门认亲：别动我保洁养母》`:`例如：DJI Osmo Action 5 Pro 北美投放`);let n=e.value===`drama`,r=e.form?.querySelector(`#proj-source-heading`),i=e.form?.querySelector(`#proj-format-note`),a=e.form?.querySelector(`label[for="proj-text"]`);r&&(r.textContent=n?`上传剧本或字幕（可多选或追加）`:`① 原始产品素材`),i&&(i.textContent=n?`支持直接上传整包 .zip 自动解包字幕、大纲、证件照与原片 MP4`:`支持 .pdf / .docx / .md / .txt / .csv`),a&&(a.textContent=n?`短剧字幕 / 剧本内容`:`或直接粘贴原始产品资料（可选）`);let o=e.form?.querySelector(`#proj-drama-settings`);o&&(o.disabled=e.value!==`drama`,o.classList.toggle(`hidden`,o.disabled));let s=e.form?.querySelector(`#proj-file-input`);s&&(s.accept=e.value===`drama`?`.zip,.srt,.md,.txt,.csv`:We);let c=e.form?.querySelector(`#proj-file-label`),l=e.form?.querySelector(`#proj-files-json`);c&&l?.value===`[]`&&(c.textContent=n?`点击选择 .zip 原始素材包，或单/多份 .srt / .md / .txt / .csv`:`点击选择一份或多份原始素材文件（不限类别对应格式）`)};async function tn(e){let t=await fetch(`/api/drama/parse-zip?filename=${encodeURIComponent(e.name)}`,{method:`POST`,headers:{"Content-Type":`application/octet-stream`},body:e}),n={};try{n=await t.json()}catch{n={}}if(!t.ok||!n.ok)throw Error(String(n.detail||n.message||`ZIP 解析失败（HTTP ${t.status}）`));let r=(Array.isArray(n.files)?n.files:[]).filter(e=>String(e.category||``)!==`readme`).map(e=>({name:String(e.name||`未命名文件`),type:String(e.type||`txt`).toUpperCase(),content:String(e.content||``),size:String(e.size||`0 B`),status:`parsed`,category:String(e.category||`doc`)})),i=Array.isArray(n.portraits)?n.portraits:[],a=Array.isArray(n.videos)?n.videos:[];return{suggestedName:String(n.suggestedName||e.name.replace(/\.zip$/i,``)),files:r,portraits:i,videos:a,primaryVideoUrl:typeof n.primaryVideoUrl==`string`?n.primaryVideoUrl:void 0}}window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=n?.querySelector(`#proj-scenario`),i=r?.value===`product`,a=document.getElementById(`proj-files-json`),o=document.getElementById(`proj-zip-meta`),s=document.getElementById(`proj-zip-summary`),c=document.getElementById(`proj-file-label`),l=document.getElementById(`proj-text`),u=e.dataset.uploadCategory||``,d=e.dataset.uploadRole===`evidence`?`evidence`:void 0;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,i&&(e.accept=We);let f=n?.querySelector(`#proj-name`),p=[];try{p=JSON.parse(a?.value||`[]`)}catch{p=[]}let m={portraits:[],videos:[]};try{o?.value&&(m={portraits:[],videos:[],...JSON.parse(o.value)})}catch{m={portraits:[],videos:[]}}let h=[];if(i){f&&!f.value.trim()&&(f.value=t[0].name.replace(/\.[^.]+$/,``).replace(/[_-]+/g,` `).trim());let i=n?.querySelector(`button[type="submit"]`);e.disabled=!0,i&&(i.disabled=!0),r&&(r.disabled=!0),c&&(c.textContent=`正在读取素材…`);try{h=(await ut(t,p)).map(e=>({...e,...d?{role:d}:{},...u?{category:u}:{}}))}catch(e){c&&(c.textContent=`点击选择文件（可继续追加）`),X(e instanceof Error?e.message:`无法读取文件`);return}finally{e.disabled=!1,i&&(i.disabled=!1),r&&(r.disabled=!1),e.value=``}if(!e.isConnected)return}else{let r=t.filter(e=>/\.zip$/i.test(e.name)),i=t.filter(e=>!/\.zip$/i.test(e.name));if(r.length>0){let t=n?.querySelector(`button[type="submit"]`);e.disabled=!0,t&&(t.disabled=!0),c&&(c.textContent=`正在自动解包 ZIP 原始素材…`);try{for(let e of r){let t=await tn(e);h.push(...t.files),m.portraits.push(...t.portraits),m.videos.push(...t.videos),t.primaryVideoUrl&&!m.primaryVideoUrl&&(m.primaryVideoUrl=t.primaryVideoUrl),f&&!f.value.trim()&&t.suggestedName&&(f.value=t.suggestedName.replace(/_/g,`：`))}}catch(e){c&&(c.textContent=`点击选择 .zip 素材包或单/多份文本文件`),X(e instanceof Error?e.message:`ZIP 解包失败`);return}finally{e.disabled=!1,t&&(t.disabled=!1),e.value=``}if(!e.isConnected)return}i.length>0&&(f&&!f.value.trim()&&(f.value=i[0].name.replace(/\.[^.]+$/,``).replace(/[_-]+/g,` `).trim()),h.push(...await $t(i)))}let g=[...p,...h];if(a&&(a.value=JSON.stringify(g)),o&&(m.portraits.length||m.videos.length||m.primaryVideoUrl)&&(o.value=JSON.stringify(m),s&&(s.textContent=`✓ ZIP 已自动解包并识别：${[`${g.length} 份文稿`,m.portraits.length?`${m.portraits.length} 张角色证件照`:``,m.videos.length?`${m.videos.length} 条原片视频${m.primaryVideoUrl?`（已自动绑定无字幕干净轨）`:``}`:``].filter(Boolean).join(` · `)}`,s.classList.remove(`hidden`))),c&&(c.textContent=`已解析 ${g.length} 份文稿${m.portraits.length?` · ${m.portraits.length} 张证件照`:``}${m.videos.length?` · ${m.videos.length} 条视频`:``}（可继续追加）`),en(`evidence`,g),l&&!i){let e=g.find(e=>/\.srt$/i.test(e.name))?.content||g.map(e=>e.content).filter(Boolean).join(`

`);e&&(l.value=e.slice(0,1e4))}e.value=``,X(`已自动解析 ${h.length} 份原始素材${m.portraits.length?`、${m.portraits.length} 张证件照`:``}${m.videos.length?`与 ${m.videos.length} 条原片视频`:``}`)},window.zbReadDraftFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=document.getElementById(`proj-draft-files-json`),i=e.dataset.uploadCategory||`待审宣传文案`;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,e.accept=We;let a=[];try{a=JSON.parse(r?.value||`[]`)}catch{a=[]}let o=n?.querySelector(`button[type="submit"]`);e.disabled=!0,o&&(o.disabled=!0),X(`正在解析宣传推广文案…`);let s;try{s=(await ut(t,a)).map(e=>({...e,role:`draft`,category:i}))}catch(e){X(e instanceof Error?e.message:`无法读取推广文案文件`);return}finally{e.disabled=!1,o&&(o.disabled=!1),e.value=``}if(!e.isConnected)return;let c=[...a,...s];r&&(r.value=JSON.stringify(c)),en(`draft`,c),window.zbSyncModalModeBadge?.(),X(`已读取 ${s.length} 份宣传推广文案（将进入审核修改模式）`)},window.zbTriggerWorkbenchUpload=(e,t,n,r)=>{let i=document.getElementById(`wb-upload-input`);i&&(i.dataset.uploadRole=t,i.dataset.uploadCategory=r,i.accept=n||`.srt,.md,.txt,.csv,.docx,.pdf`,i.click())},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=decodeURIComponent(e),r=H.get(n).scenario===`product`,i=t.dataset.uploadRole===`draft`?`draft`:`evidence`,a=t.dataset.uploadCategory||(i===`draft`?`待审宣传文案`:``);t.dataset.uploadRole=`evidence`,t.dataset.uploadCategory=``,r&&(t.accept=We);let o;if(r){t.disabled=!0,X(i===`draft`?`正在解析宣传推广文案…`:`正在解析原始素材…`);try{o=(await ut(Array.from(t.files))).map(e=>({...e,role:i,...a?{category:a}:{}}))}catch(e){X(e instanceof Error?e.message:`无法读取文件`);return}finally{t.disabled=!1,t.value=``}if(!H.list(`product`).some(e=>e.id===n))return}else{let e=Array.from(t.files),r=e.filter(e=>/\.zip$/i.test(e.name)),i=e.filter(e=>!/\.zip$/i.test(e.name));if(o=[],r.length>0){t.disabled=!0,X(`正在自动解包 ZIP 短剧素材…`);try{for(let e of r){let t=await tn(e);o.push(...t.files),H.applyDramaZipAssets(n,{portraits:t.portraits,videos:t.videos,primaryVideoUrl:t.primaryVideoUrl})}}catch(e){X(e instanceof Error?e.message:`ZIP 解包失败`);return}finally{t.disabled=!1,t.value=``}}i.length>0&&o.push(...await $t(i))}if(H.appendSources(n,o),t.value=``,(!r||t.isConnected)&&G.ajax(`get`,`/hx/workbench/${n}/materials`,{target:`#main-view`,swap:`innerHTML`}),!r){X(`已追加短剧素材`);return}let s=o.filter(e=>e.status&&e.status!==`parsed`).length;X(s?`已追加 ${o.length} 份文件，${s} 份需要补录`:i===`draft`?`已上传 ${o.length} 份宣传推广文案，进入「审核修改模式」`:`已上传 ${o.length} 份原始素材并提取新事实`)},window.zbApplyGateDramaPreset=()=>{let e=R(),t=(e,t)=>{let n=document.getElementById(e);n&&(n.value=t)};t(`proj-name`,he),t(`proj-market`,`US`),t(`proj-lang`,`en`),t(`proj-platform`,`tiktok`),t(`proj-tone`,`强冲突快节奏`),t(`proj-stage`,`overseas_remake`),t(`proj-mock-preset`,`gate`);let n=e.sources.map(e=>({name:e.name,size:e.size,type:e.type.toUpperCase(),content:e.content??``,category:e.name.endsWith(`.srt`)?`原片字幕`:`剧集文稿`})),r={portraits:[{name:`linwan.webp`,stem:`linwan`,size:`128 KB`,url:`/assets/drama/remake/characters/linwan.webp`},{name:`xiulan.webp`,stem:`xiulan`,size:`118 KB`,url:`/assets/drama/remake/characters/xiulan.webp`},{name:`jiancheng.webp`,stem:`jiancheng`,size:`124 KB`,url:`/assets/drama/remake/characters/jiancheng.webp`},{name:`fangqin.webp`,stem:`fangqin`,size:`132 KB`,url:`/assets/drama/remake/characters/fangqin.webp`},{name:`zhou.webp`,stem:`zhou`,size:`115 KB`,url:`/assets/drama/remake/characters/zhou.webp`}],videos:[{name:`正门_中文原片_无字幕干净轨.mp4`,size:`9.5 MB`,url:`/assets/drama/remake/films/cn-clean.mp4`,isClean:!0},{name:`正门_美式翻拍_无字幕干净轨.mp4`,size:`9.2 MB`,url:`/assets/drama/remake/films/us-clean.mp4`,isClean:!0}],primaryVideoUrl:`/assets/drama/remake/films/cn-clean.mp4`},i=document.getElementById(`proj-files-json`);i&&(i.value=JSON.stringify(n));let a=document.getElementById(`proj-zip-meta`);a&&(a.value=JSON.stringify(r));let o=document.getElementById(`proj-zip-summary`);o&&(o.textContent=`✓ 示例素材已装配：4 份文稿 · 5 张角色证件照 · 2 条成片视频（已自动绑定无字幕干净轨）`,o.classList.remove(`hidden`));let s=document.getElementById(`proj-file-label`);s&&(s.textContent=`已载入示例素材：4 文稿 · 5 证件照 · 2 视频（可继续追加）`),en(`evidence`,n);let c=document.getElementById(`proj-text`);c&&(c.value=e.sources[0]?.content??``),document.querySelectorAll(`[data-drama-sample]`).forEach(e=>{e.classList.remove(`border-primary`,`ring-1`,`ring-primary/35`,`bg-secondary/45`)});let l=document.querySelector(`[data-featured-preset="gate"]`);l?.classList.add(`border-primary`,`ring-2`,`ring-primary/35`,`bg-secondary/45`);let u=l?.querySelector(`[data-preset-cta]`);u&&(u.textContent=`已载入 ✓`),X(`已载入示例项目《豪门认亲：别动我保洁养母》，点击「创建并进入工作台」开始体验`)},window.zbApplyDingtalkPreset=()=>{let e=(e,t)=>{let n=document.getElementById(e);n&&(n.value=t)};e(`proj-name`,t.name),e(`proj-market`,`US`),e(`proj-mock-preset`,`dingtalk-a1`);let n=ae.filter(e=>e.role!==`draft`).map(e=>({name:e.name,size:e.size,type:e.type,content:e.content??``,status:`parsed`,role:`evidence`,category:e.category??`原始产品素材`})),r=ae.filter(e=>e.role===`draft`).map(e=>({name:e.name,size:e.size,type:e.type,content:e.content??``,status:`parsed`,role:`draft`,category:e.category??`待审宣传文案`})),i=document.getElementById(`proj-files-json`);i&&(i.value=JSON.stringify(n));let a=document.getElementById(`proj-draft-files-json`);a&&(a.value=JSON.stringify(r));let o=document.getElementById(`proj-file-label`);o&&(o.textContent=`已载入 ${n.length} 份钉钉官方原始文档（可继续追加本地文件）`),en(`evidence`,n),en(`draft`,r),window.zbSyncModalModeBadge?.();let s=document.querySelector(`[data-featured-preset="dingtalk-a1"]`);s?.classList.add(`border-primary`,`ring-2`,`ring-primary/35`,`bg-secondary/45`);let c=s?.querySelector(`[data-preset-cta]`);c&&(c.textContent=`已载入 ✓`),X(`已载入示例项目「钉钉 DingTalk A1」，点击「创建并进入工作台」开始体验`)},window.zbCreateProject=async(e,t)=>{e.preventDefault();let n=new FormData(t),r=String(n.get(`name`)??``).trim();if(!r){t.reportValidity();return}let i=n.get(`scenario`)===`drama`?`drama`:`product`,a=String(n.get(`market`)??`US`),s=a===`GCC`||a===`JP`||a===`EU`?a:`US`,c=String(n.get(`rawText`)??``),l=String(n.get(`draftText`)??``),u=String(n.get(`mockPreset`)??``).trim()||void 0,d=[],f=[];try{let e=JSON.parse(String(n.get(`filesJson`)??`[]`));Array.isArray(e)&&(d=e)}catch{d=[]}try{let e=JSON.parse(String(n.get(`draftFilesJson`)??`[]`));Array.isArray(e)&&(f=e)}catch{f=[]}let p=[r,c.slice(0,600),l.slice(0,400),...d.map(e=>e.name),...f.map(e=>e.name)].join(`
`),m=i===`drama`&&(u===`gate`||/豪门认亲|保洁养母|陈秀兰|正门\s*[·_-]\s*第\s*8\s*集|\bcn\.srt\b/i.test(p)),h=i===`product`&&(u===`dingtalk-a1`||/dingtalk[\s_-]*a1|钉钉.{0,8}a1|BES2800|录音卡/i.test(p)),g=document.getElementById(`modal-root`);g&&(g.innerHTML=``);let _=m?{title:`正在解析短剧剧本与视频素材…`,subtitle:`短剧出海工作台 · 素材解析与设定整理`,stages:[`解析原始字幕时间轴与剧情大纲`,`绑定原片视频轨并抽取场景关键帧`,`梳理人物关系、身份设定与剧情主线`,`装配资料与设定核验工作台`],minStepMs:740}:h?{title:`正在解析产品原始素材与待审文案…`,subtitle:`产品出海工作台 · 官方原件与初稿对账`,stages:[`读取已提交的原始产品文档与宣传文案`,`比对核心规格口径并识别潜在冲突`,`筛查未证实宣称与目标市场合规风险`,`载入产品视觉素材并装配核验工作台`],minStepMs:740}:i===`drama`?{title:`正在解析短剧《${r}》素材与设定…`,subtitle:`短剧出海工作台 · 素材解析引擎`,stages:[`读取上传字幕与剧本文本并校验时间码`,`提取角色关系与核心剧情设定`,`装配资料与设定核验清单`],minStepMs:600}:{title:`正在解析「${r}」原始产品素材…`,subtitle:`产品出海工作台 · 规格提取与对账引擎`,stages:[`读取已上传原始文档与推广文案`,`提取可核验规格参数并检查口径冲突`,`装配事实核验与实时海报工作台`],minStepMs:600},v=await Ee(_.title,_.stages,async()=>{let e;try{let t=String(n.get(`zipMetaJson`)??``).trim();t&&(e=JSON.parse(t))}catch{e=void 0}let t=H.createProject(r,i,s,c,d,l,f,i===`drama`?{productionStage:o.find(e=>e.id===String(n.get(`productionStage`)??``))?.id,sync:n.get(`dramaSync`)===`yes`,lang:Object.keys(O).find(e=>e===String(n.get(`targetLang`)??``)),platform:Object.keys(x).find(e=>e===String(n.get(`platform`)??``)),tone:String(n.get(`tone`)??``)||void 0,mockPreset:u,zipMeta:e}:{mockPreset:u});return i===`drama`&&Oe(t.id,n.get(`automaticDrama`)===`yes`),t},{minStepMs:_.minStepMs,subtitle:_.subtitle});G.ajax(`get`,`/hx/workbench/${v.id}/materials`,{target:`#main-view`,swap:`innerHTML`});let y=f.length>0||!!l.trim()||v.sources.some(e=>e.role===`draft`),b=v.sources.length+(v.dramaUploadedPortraits?.length??0)+(v.dramaUploadedVideos?.length??0),S=[`${v.sources.length} 文稿`,v.dramaUploadedPortraits?.length?`${v.dramaUploadedPortraits.length} 证件照`:``,v.dramaUploadedVideos?.length?`${v.dramaUploadedVideos.length} 视频`:``].filter(Boolean).join(` · `);X(i===`product`?`已创建「${v.name}」（${y?`文案审核修改模式`:`从原始素材生成文案模式`} · 共 ${v.sources.length} 份文件）`:`已创建项目「${v.name}」（共 ${b} 项素材：${S}，请先核验事实后进入下一步）`)},window.zbAdvanceStep=async(e,t,r)=>{let i=H.get(e),a=[`materials`,`insights`,`review`,`content`],o=r??a[Math.max(0,a.indexOf(t)-1)]??`materials`,s=H.getStepBlockers(i,o);if(s.blocked){if(X(s.reason),s.focusSelector){let e=document.querySelector(s.focusSelector);e&&(e instanceof HTMLDetailsElement&&(e.open=!0),e.scrollIntoView({behavior:`smooth`,block:`center`}),e.classList.add(`ring-2`,`ring-destructive`,`ring-offset-2`),window.setTimeout(()=>e.classList.remove(`ring-2`,`ring-destructive`,`ring-offset-2`),2e3))}return}let c=i.id===oe,l=i.id===`dingtalk-a1`,u={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`],minStepMs:560},insights:c?{title:`正在分析知乎跨文化语境与时间轴…`,subtitle:`知乎跨文化语境转译`,stages:[`汇总已核验人物设定与原片台词`,`检索知乎短剧出海相关语境讨论`,`执行字幕时间轴健康体检与角色称谓整理`,`生成本地化转译策略与原帖线索`],minStepMs:660}:l?{title:`正在分析知乎跨文化语境…`,subtitle:`知乎社区共识 · 出海语境转译`,stages:[`汇总已确认的产品事实与原始资料`,`按核心术语检索知乎出海实操讨论`,`生成本地化转译策略与证据卡`],minStepMs:700}:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,i.scenario===`product`?`按术语检索知乎讨论`:`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`],minStepMs:620},review:{title:`正在执行 ${j[i.market].short} 合规与礼节排查…`,subtitle:i.scenario===`drama`?`平台规范与文化语境双引擎体检`:`广告法规与当地礼节双引擎体检`,stages:[`加载 ${j[i.market].short} 目标市场监管与平台规则`,`扫描文案与台词中的合规红线及文化礼节风险`,`整理待处理项并生成可选改写方案`],minStepMs:680},content:c?{title:`正在生成场景改编与双语成片工作台…`,subtitle:`场景改编 · 字幕与双版成片同步`,stages:[`应用已启用的知乎转译规则与排查方案`,`优化目标语台词节奏、读速与前后伏笔衔接`,`同步双版视频轨道与逐句时间轴`,`装配成片放映厅与场景改编工作台`],minStepMs:800}:l?{title:`正在生成英文广告文案与商业海报…`,subtitle:`成稿守门 · 多画幅海报实时渲染`,stages:[`融合已核验规格事实、知乎转译与合规改写方案`,`生成目标市场英文广告文案与免责声明`,`载入产品视觉素材并渲染多画幅商业海报`,`执行成稿风控守门并准备交付包`],minStepMs:760}:{title:i.scenario===`drama`?`正在生成海外双语字幕与放映厅预览…`:`正在生成英文广告文案与海报…`,stages:i.scenario===`drama`?[`应用启用中的知乎语境规则与排查方案`,`优化海外台词节奏与字幕读速`,`同步匹配竖屏放映厅场景预览`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`],minStepMs:700}}[t],f=``;await Ee(u.title,u.stages,async()=>{if(t===`insights`&&i.scenario===`product`)await A(i),H.save();else if(t===`insights`){let t=H.getTargetLang(i),r=O[t];if(H.syncCorpusInsights(e),!c&&K(e)&&S())try{let t=(i.dramaCues??[]).slice(0,8).map(e=>e.zh).join(` / `),a=await n(`Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 28 chars) translating into ${r.englishName} (${r.label}) for ${j[i.market].label} based on an actual idiom/slang in the input. IMPORTANT: "localized" MUST be written in ${r.englishName}.`,`Project: ${i.name}, Target Language: ${r.englishName}, Facts: ${i.facts.map(e=>e.value).filter(Boolean).join(`; `).slice(0,220)}, Sample lines: ${t.slice(0,320)}`,200,{jsonMode:!0});if(a){let n=d(a);n?.term&&n.localized&&t.includes(n.term)&&!i.insights.some(e=>e.term===n.term)&&(H.addInsight(e,n.term,n.literal||n.term,n.localized,n.reason??`基于台词提炼的 ${r.short} 语境表达`,`AI 候选 · 待核对原帖`,void 0,`ai`),f=`（已用 AI 提炼 ${r.short} 转译建议）`)}}catch{}}else if(t===`review`){if(i.scenario===`drama`&&!i.isDemo&&K(e)&&S()&&!i.riskScan&&i.riskScanKey!==pe(i)){let t=await P(e);t.ok?t.count&&(f=`（AI 标记 ${t.count} 处待核对项）`):f=`（扫描未完成，可重试未完成批次）`}H.rescanProject(e)}else t===`content`&&i.scenario===`product`&&!H.isStepUnlocked(i,`content`)&&H.updateProductCopy(e,ye(i,{preserveUserEdits:!0}));if(t===`content`&&i.scenario===`drama`&&!H.isStepUnlocked(i,`content`)){if(c)f=`（已同步中美双版成片与 46 句逐句对照）`;else if(K(e)&&S()){let[e,t]=await Promise.all([Te(i),De(i)]);e&&t.generatedCount>0?f=`（已精译双语字幕并 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`:e?f=`（已调用 AI 精译双语字幕并匹配 9:16 视频示意图）`:t.generatedCount>0&&(f=`（已同步 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`)}}H.unlockStep(e,t)},{minStepMs:u.minStepMs,subtitle:u.subtitle}),G.ajax(`get`,`/hx/workbench/${e}/${N(i,t)}`,{target:`#main-view`,swap:`innerHTML`}),X(`已进入下一步${f}`)},window.zbRescanWithAi=async(e,t)=>{let n=H.get(e),i=0,a=r();await Ee(a?`正在按 ${j[n.market].short} 规则复扫当前内容…`:`正在按 ${j[n.market].short} 规则重新扫描当前内容…`,[`读取当前最新文案与字幕`,`校验目标市场法规与平台要求`,`更新礼节与风俗排查清单`],async()=>{if(n.scenario===`drama`&&!a&&S()){let t=await P(e);t.ok&&(i=t.count)}H.rescanProject(e)}),G.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),X(a?`已完成规则与礼节复扫`:i>0?`AI 已重新扫描并检出 ${i} 处高风险/转译项`:`已完成最新内容合规与礼节扫描`)},document.addEventListener(`input`,Je),window.zbUploadProductImage=(e,t)=>at(e,t,X),window.zbAiRewriteProduct=e=>Ye(e,X),window.zbGenerateAiPoster=(e,t,n)=>ct(e,t,n,X),window.zbSaveAiPosterText=e=>rt(e),window.zbGenerateHeroImage=(e,t,n)=>tt(e,t,n,X),window.zbCutoutProductImage=(e,t,n)=>qe(e,t,n,X),window.zbRunZhihuConsensus=e=>st(e,X),window.zbRunProductRedTeam=e=>it(e,X),window.zbAiGenerateOrAuditProduct=e=>lt(e,X),window.zbApplyRedTeamFix=(e,t)=>ot(e,t,X),window.zbQueueZhihuTopic=(e,t)=>Ge(e,t,X),window.zbGenerateZhihuFeedback=e=>Qe(e,X);var nn;function rn(e){let t=e.querySelector(`svg`);if(!t||document.getElementById(`poster-zoom-dialog`))return;let n=Number(t.getAttribute(`width`))||720,r=Number(t.getAttribute(`height`))||900,i=t.outerHTML;for(let e of new Set([...i.matchAll(/\bid="([^"]+)"/g)].map(e=>e[1])))i=i.split(`"${e}"`).join(`"zoom-${e}"`).split(`#${e}"`).join(`#zoom-${e}"`).split(`#${e})`).join(`#zoom-${e})`);let a=document.createElement(`dialog`);a.id=`poster-zoom-dialog`,a.setAttribute(`aria-label`,`海报放大预览`),a.className=`m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#04070d]/88 backdrop:backdrop-blur-sm`,a.innerHTML=`
    <div data-zoom-stage class="flex h-full w-full cursor-zoom-out flex-col items-center justify-center gap-3 p-4">
      <div data-zoom-frame class="cursor-default overflow-hidden rounded-lg shadow-[0_30px_80px_rgba(0,0,0,.55)] [&>svg]:block">${i}</div>
      <p class="text-xs text-white/70">${window.matchMedia(`(pointer: coarse)`).matches?`点击空白处或右上角 × 关闭`:`Esc 或点击空白处关闭`}</p>
    </div>
    <button type="button" data-zoom-close aria-label="关闭放大预览" autofocus
      class="absolute right-4 top-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">
      <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>`,document.body.append(a);let o=a.querySelector(`[data-zoom-frame] svg`),s=()=>{let e=Math.min((window.innerWidth-32)/n,(window.innerHeight-80)/r);o.setAttribute(`width`,String(Math.round(n*e))),o.setAttribute(`height`,String(Math.round(r*e)))};s(),nn=s,window.addEventListener(`resize`,s),a.addEventListener(`click`,e=>{let t=e.target;(t.closest(`[data-zoom-close]`)||!t.closest(`[data-zoom-frame]`))&&a.close()}),a.addEventListener(`close`,()=>{nn&&window.removeEventListener(`resize`,nn),nn=void 0,a.remove()},{once:!0}),a.showModal()}document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`[data-poster-zoom-open]`);if(n){let e=document.getElementById(n.getAttribute(`data-poster-zoom-open`)??``);e&&rn(e);return}let r=t?.closest?.(`[data-poster-zoom]`);r&&r.id!==`live-poster-canvas`&&rn(r)}),document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`#live-poster-canvas`);if(!n)return;let r=(t?.closest?.(`[data-poster-field]`))?.getAttribute(`data-poster-field`);if(!r){rn(n);return}let i=document.querySelector(`[data-product-field="${CSS.escape(r)}"]`);if(i){i.scrollIntoView({behavior:`smooth`,block:`center`}),i.focus({preventScroll:!0}),i.classList.add(`ring-2`,`ring-primary`,`ring-offset-1`),window.setTimeout(()=>i.classList.remove(`ring-2`,`ring-primary`,`ring-offset-1`),1600);let e=i.closest(`[data-trace-group]`)?.querySelector(`details`)??(r===`subheadline`?i.closest(`form`)?.querySelector(`details`):null);e instanceof HTMLDetailsElement&&(e.open=!0),X(`已反查定位至「${r}」对应字段与证据溯源`)}else document.getElementById(`live-tab-changes`)?.click(),X(`已切换至「改动留痕」查看该海报文案的事实、知乎与法规出处`)});var an,on=!1;function sn(e,t=!1){let n=document.getElementById(`live-poster-canvas`);if(!n)return;window.clearTimeout(an),on=!1,n.classList.remove(`zb-poster-focus`),n.querySelectorAll(`.zb-poster-hit`).forEach(e=>e.classList.remove(`zb-poster-hit`));let r=e?n.querySelector(`[data-poster-field="${CSS.escape(e)}"]`):null;r&&(r.classList.add(`zb-poster-hit`),n.classList.add(`zb-poster-focus`),t&&(on=!0,an=window.setTimeout(()=>sn(cn?.getAttribute(`data-poster-target`)||void 0),1800)))}var cn=null,ln=e=>{let t=e.target?.closest?.(`[data-poster-target]`)??null;t!==cn&&(cn=t,on||sn(t?.getAttribute(`data-poster-target`)||void 0))};document.addEventListener(`mouseover`,ln),document.addEventListener(`focusin`,ln);var un;document.addEventListener(`click`,e=>{let t=e.target?.closest?.(`[data-rule-toggle]`)?.closest(`[data-rule-id]`);t&&(un={ruleId:t.getAttribute(`data-rule-id`)??``,before:t.getAttribute(`data-poster-target`)??``})},!0),document.addEventListener(`htmx:afterSwap`,e=>{if(!un||e.target?.id!==`main-view`)return;let{ruleId:t,before:n}=un;un=void 0,cn=null;let r=document.querySelector(`[data-rule-id="${CSS.escape(t)}"]`);requestAnimationFrame(()=>sn(r?.getAttribute(`data-poster-target`)||n,!0))});function dn(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}var fn=window.matchMedia(`(min-width: 64rem)`),Z=!1;try{Z=localStorage.getItem(`zb-sidebar-collapsed`)===`1`}catch{Z=!1}function pn(e){let t=e.querySelector(`[data-workspace-collapse]`);e.toggleAttribute(`data-sidebar-collapsed`,Z);let n=Z?`展开侧边栏`:`折叠侧边栏`;t?.setAttribute(`aria-label`,n),t?.setAttribute(`aria-expanded`,String(!Z)),t&&(t.title=n)}function mn(e,t){let n=e.querySelector(`[data-workspace-main]`),r=e.querySelector(`[data-workspace-drawer-open]`);e.toggleAttribute(`data-drawer-open`,t),n&&(n.inert=t),r?.setAttribute(`aria-expanded`,String(t)),t?window.requestAnimationFrame(()=>{e.hasAttribute(`data-drawer-open`)&&e.querySelector(`button[data-workspace-drawer-close]`)?.focus({preventScroll:!0})}):fn.matches||r?.focus({preventScroll:!0})}fn.addEventListener(`change`,()=>{let e=document.querySelector(`[data-workspace-shell][data-drawer-open]`);e&&mn(e,!1)});var Q=document.getElementById(`main-view`),$=window.matchMedia(`(min-width: 80rem)`),hn=`poster`,gn=!0;try{gn=localStorage.getItem(`zb-right-panel`)!==`closed`,hn=localStorage.getItem(`zb-right-panel-tab`)===`changes`?`changes`:`poster`}catch{}var _n=()=>document.getElementById(`workspace-right-panel`),vn=()=>document.getElementById(`workspace-right-scroll`),yn={poster:0,changes:0};function bn(){let e=vn();e?.getClientRects().length&&(yn[hn]=e.scrollTop)}function xn(e){for(let t of e.querySelectorAll(`[data-live-tab]`)){let e=t.dataset.liveTab===hn;t.setAttribute(`aria-selected`,String(e)),t.tabIndex=e?0:-1;let n=document.getElementById(t.getAttribute(`aria-controls`)??``);n&&(n.hidden=!e)}let t=vn();t&&(t.scrollTop=yn[hn])}function Sn(e){let t=e.querySelector(`.zb-studio-flow`),n=e.querySelector($.matches?`[data-workspace-header]`:`#workspace-scroll`);if(!t||!n||t.parentElement===n)return;let r=document.activeElement;$.matches?n.append(t):n.prepend(t),r instanceof HTMLElement&&t.contains(r)&&r.focus({preventScroll:!0})}function Cn(e,t,n=!1){let r=_n();if(!r)return;let i=t&&!$.matches;e.toggleAttribute(`data-right-panel-open`,t),e.toggleAttribute(`data-right-panel-enter`,i&&n),i?(r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`)):(r.removeAttribute(`role`),r.removeAttribute(`aria-modal`));for(let t of e.querySelectorAll(`#workspace-sidebar, [data-workspace-header], #workspace-scroll`))t.inert=i;for(let n of e.querySelectorAll(`[data-right-panel-toggle]`)){n.setAttribute(`aria-expanded`,String(t)),n.hasAttribute(`data-right-panel-open-only`)&&(n.hidden=t);let e=n.querySelector(`[data-right-panel-label]`);e&&(e.textContent=t?`收起预览`:`展开预览`)}t&&xn(r)}function wn(e){bn(),Cn(e,!1),e.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}function Tn(e,t=!1){let n=_n();if(n){bn(),hn=e;try{localStorage.setItem(`zb-right-panel-tab`,e)}catch{}xn(n),t&&document.getElementById(`live-tab-`+e)?.focus({preventScroll:!0})}}$.addEventListener(`change`,()=>{let e=_n(),t=Q.querySelector(`[data-workspace-shell]`);if(!t||(Sn(t),!e))return;let n=e.contains(document.activeElement);bn(),!$.matches&&n?wn(t):Cn(t,$.matches&&gn)});var En=new WeakMap,Dn=()=>document.getElementById(`workspace-scroll`),On=()=>document.getElementById(`workspace-projects`),kn=()=>Q.querySelector(`[data-workspace-header] [role='tablist'],.zb-studio-flow [role='tablist']`);function An(e=kn()){let t=e?.querySelector(`[aria-selected="true"]`);if(!e||!t)return;let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();r.right>n.right?e.scrollLeft+=r.right-n.right:r.left<n.left&&(e.scrollLeft+=r.left-n.left)}window.addEventListener(`resize`,()=>An()),history.scrollRestoration=`manual`,Q.addEventListener(`htmx:beforeSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==Q)return;let r=Q.firstElementChild;bn();let i=document.activeElement;En.set(n,{route:r?.dataset.viewRoute,windowY:window.scrollY,workspaceY:Dn()?.scrollTop??0,sidebarY:On()?.scrollTop??0,tabsX:kn()?.scrollLeft??0,openDramaDrawers:[...Q.querySelectorAll(`details[data-drawer-id][open]`)].map(e=>e.dataset.drawerId??``),drawerOpen:r?.hasAttribute(`data-drawer-open`)??!1,rightOpen:r?.hasAttribute(`data-right-panel-open`)??!1,rightFocus:i&&_n()?.contains(i)?i.id:void 0})}),Q.addEventListener(`htmx:afterSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==Q)return;let r=En.get(n);En.delete(n);let i=Q.firstElementChild,a=i?.dataset.viewRoute;if(!i||!a)return;let o=`#/${a}`,s=a===r?.route;location.hash!==o&&(!r?.route||s?history.replaceState(null,``,o):history.pushState(null,``,o));let c=Dn();if(c){pn(i),Sn(i),s||a.startsWith(`workbench/`)&&a.split(`/`)[1]===r?.route?.split(`/`)[1]||(yn={poster:0,changes:0});let e=$.matches?gn:s&&r.rightOpen;if(Cn(i,e),e&&s&&r.rightFocus!==void 0){let e=document.getElementById(r.rightFocus)??document.getElementById(`workspace-right-dismiss`);e?.getClientRects().length&&e.focus({preventScroll:!0})}c.scrollTop=s?r.workspaceY:0;let t=On();t&&(t.scrollTop=r?.sidebarY??0);let n=kn();s&&n?n.scrollLeft=r.tabsX:An(n),r?.drawerOpen&&i.querySelector(`[data-workspace-drawer-open]`)?.focus({preventScroll:!0})}if(s)for(let e of i.querySelectorAll(`details[data-drawer-id]`))r.openDramaDrawers.includes(e.dataset.drawerId??``)&&(e.open=!0);window.scrollTo({top:s?r.windowY:0,behavior:`instant`}),ke(i,s);let[,l,u]=a.split(`/`),d=u===`retell`?`remake`:u;(d===`content`||d===`remake`||d===`films`)&&i.querySelector(`.zb-studio-flow`)&&ne(l,d),d===`remake`&&ht(async()=>{let{mountRemake:e}=await import(`./drama-remake-CV2BQWL5.js`).then(e=>e.n);return{mountRemake:e}},__vite__mapDeps([0,1,2])).then(({mountRemake:e})=>e(i)),d===`films`&&ht(async()=>{let{mountFilms:e}=await import(`./drama-remake-CV2BQWL5.js`).then(e=>e.t);return{mountFilms:e}},__vite__mapDeps([0,1,2])).then(({mountFilms:e})=>e(i))}),Wt({onToast:X,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)},onOpenModal:e=>{let t=document.getElementById(`modal-root`);t&&(t.innerHTML=e,G.process(t))}}),window.addEventListener(`hashchange`,()=>{G.ajax(`get`,dn(location.hash),{target:`#main-view`,swap:`innerHTML`})}),Q.addEventListener(`click`,e=>{let t=e.target;if(t.closest(`[data-theme-toggle]`)){let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}return}let n=t.closest(`[data-landing-section]`)?.dataset.landingSection,r=t.closest(`[data-cut-upload]`)?.dataset.cutUpload;if(r){ht(async()=>{let{openUploaded:e}=await import(`./drama-remake-CV2BQWL5.js`).then(e=>e.r);return{openUploaded:e}},__vite__mapDeps([0,1,2])).then(({openUploaded:e})=>e(r));return}let i=t.closest(`[data-release]`);if(i){let e=i.dataset.release===`product`||i.dataset.release===`context`;ht(async()=>{let{openRelease:e}=await import(`./release-C_lF1HhX.js`);return{openRelease:e}},__vite__mapDeps([3,1,4])).then(({openRelease:t})=>t(e?`product`:`drama`,void 0,27,i.dataset.release===`context`));return}let a=t.closest(`[data-direct],[data-cut-reference]`);if(a){let e=Number(a.dataset.direct??22),t=a.hasAttribute(`data-cut-reference`);ht(async()=>{let{openSample:e}=await import(`./drama-remake-CV2BQWL5.js`).then(e=>e.r);return{openSample:e}},__vite__mapDeps([0,1,2])).then(({openSample:n})=>n(e,t));return}if(n){document.getElementById(n)?.scrollIntoView({block:`start`});return}let o=t.closest(`[data-workspace-shell]`);if(o){if(t.closest(`[data-right-panel-toggle]`)){bn();let e=!o.hasAttribute(`data-right-panel-open`);if($.matches){gn=e;try{localStorage.setItem(`zb-right-panel`,e?`open`:`closed`)}catch{}}Cn(o,e,!0),e&&!$.matches?document.getElementById(`workspace-right-dismiss`)?.focus({preventScroll:!0}):t.closest(`[data-right-panel-open-only]`)&&o.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}else if(t.closest(`[data-right-panel-close], [data-right-panel-backdrop]`)||!$.matches&&t.closest(`[data-right-panel-jump]`))wn(o);else if(t.closest(`[data-live-tab]`))Tn(t.closest(`[data-live-tab="changes"]`)?`changes`:`poster`);else if(t.closest(`[data-workspace-collapse]`)){Z=!Z;try{localStorage.setItem(`zb-sidebar-collapsed`,Z?`1`:`0`)}catch{}pn(o),An()}else t.closest(`[data-workspace-drawer-open]`)?mn(o,!0):(t.closest(`[data-workspace-drawer-close]`)||o.hasAttribute(`data-drawer-open`)&&t.closest(`[hx-target="#modal-root"]`))&&mn(o,!1)}}),Q.addEventListener(`keydown`,e=>{let t=_n();if(e.target.closest(`[data-live-tab]`)&&[`ArrowLeft`,`ArrowRight`,`Home`,`End`].includes(e.key)){e.preventDefault(),Tn(e.key===`Home`?`poster`:e.key===`End`||hn===`poster`?`changes`:`poster`,!0);return}if(t?.getAttribute(`aria-modal`)===`true`){if(e.key===`Escape`){e.stopPropagation();let n=t.closest(`[data-workspace-shell]`);n&&wn(n)}else if(e.key===`Tab`){let n=[...t.querySelectorAll(`button, a[href], [tabindex]`)].filter(e=>e.tabIndex>=0&&!e.hasAttribute(`disabled`)&&e.getClientRects().length);document.activeElement===(e.shiftKey?n[0]:n.at(-1))&&(e.preventDefault(),(e.shiftKey?n.at(-1):n[0])?.focus())}return}let n=Q.querySelector(`[data-workspace-shell][data-drawer-open]`);if(n){if(e.key===`Escape`)e.stopPropagation(),mn(n,!1);else if(e.key===`Tab`){let t=Array.from(n.querySelectorAll(`#workspace-sidebar a, #workspace-sidebar button`)).filter(e=>e.getClientRects().length>0),r=e.shiftKey?t[0]:t.at(-1);document.activeElement===r&&(e.preventDefault(),(e.shiftKey?t.at(-1):t[0])?.focus())}}}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{let t=e.target;if(He(e,X),t.hasAttribute(`data-modal-backdrop`)||t.closest(`[data-product-export] [data-export-fix]`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var jn=null,Mn=!1;function Nn(){document.querySelectorAll(`[data-runtime-mode-btn]`).forEach(e=>{let t=e.dataset.runtimeModeBtn===`sidebar`?`sidebar`:`header`;e.outerHTML=Ne(t)})}function Pn(){let e=document.getElementById(`modal-root`);e&&document.getElementById(`settings-modal`)&&(e.innerHTML=$e(jn,Mn),G.process(e))}window.zbOpenSettings=async()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=$e(jn,Mn),G.process(e),await v(),Nn(),Pn())},window.zbCloseSettings=()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)},window.zbSetRuntimeMode=async e=>{let t=await h(e);if(jn=null,Nn(),Pn(),!t.ok){X(t.error||`运行模式切换失败`);return}X(t.runtimeMode===`offline`?`已切换至「离线模式」（彩排推荐 · 零外网请求）`:`已切换至「在线模式」（真实大模型 API）`);let n=dn(window.location.hash);(n.startsWith(`/hx/workbench/`)||n.startsWith(`/hx/projects`))&&G.ajax(`get`,n,{target:`#main-view`,swap:`innerHTML show:none`})},window.zbTestConnectivity=async()=>{if(!Mn){Mn=!0,Pn();try{jn=await de(),X(jn.summary)}finally{Mn=!1,Nn(),Pn()}}},window.addEventListener(`zb-runtime-mode-change`,()=>{Nn(),Pn()});var Fn=!1;function In(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function Ln(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=new Set;for(;e.size<Math.min(7,t.length);)e.add(Math.floor(Math.random()*t.length));t.forEach((t,n)=>{let r=e.has(n),i=Math.floor(Math.random()*480);window.setTimeout(()=>{t.dataset.ambient=r?`1`:`0`,Fn||(r?(t.classList.add(n%3==0?`is-lit`:`is-open`),n%3==0?t.classList.remove(`is-open`):t.classList.remove(`is-lit`)):t.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(Ln,2400)}window.setTimeout(Ln,400),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){Fn=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(Fn=!0,In(e.clientX,e.clientY)):(Fn&&In(null,null),Fn=!1)});var Rn=dn(window.location.hash);G.ajax(`get`,Rn,{target:`#main-view`,swap:`innerHTML`}),Xt({onToast:X});var zn=()=>{let e=f();return[g(),e.siliconflowConfigured,e.llmKeyConfigured,e.arkPosterConfigured,e.zhihuLive,e.zhihuSearchLeft].join(`|`)},Bn=zn();Promise.all([we(),H.hydrateFromBackend()]).then(([,e])=>{let t=zn()!==Bn;if(t&&(Nn(),Pn()),!e&&!(t&&document.getElementById(`ai-poster-panel`)))return;let n=dn(window.location.hash);(n.startsWith(`/hx/projects`)||n.startsWith(`/hx/workbench/`))&&G.ajax(`get`,n,{target:`#main-view`,swap:`innerHTML show:none`})});