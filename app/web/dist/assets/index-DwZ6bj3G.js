const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/drama-remake-kBodv9p1.js","assets/drama-adaptation-CKiQBY91.js","assets/drama-remake-aoBt1nk2.css","assets/release-Nru3CdHO.js","assets/release-wdc0WA5B.css"])))=>i.map(i=>d[i]);
import{$n as e,At as t,Bn as n,Bt as r,Cn as i,Dr as a,En as o,Ft as s,Gt as c,Hn as l,It as u,Jt as d,Nt as f,Or as p,Pt as m,Rn as h,Rt as g,S as _,Sn as v,Un as y,Vn as b,Vt as x,Wn as S,Wt as C,X as w,_n as T,_r as E,_t as D,an as O,ar as k,at as A,b as j,bt as M,cn as ee,cr as te,ct as N,dn as P,en as F,er as ne,fr as re,ft as I,ht as ie,in as ae,ir as oe,jt as se,kt as ce,mt as L,nn as le,or as R,pt as z,rr as ue,sr as de,t as fe,tn as B,tr as pe,ut as me,v as he,vr as ge,vt as V,wn as _e,xn as ve,y as ye,yt as be}from"./drama-adaptation-CKiQBY91.js";import{a as xe,d as Se,f as H,i as Ce,n as we,o as Te,r as U,s as Ee,t as De,u as Oe}from"./drama-core-BcI9w7UU.js";import{A as ke,C as Ae,D as je,E as Me,M as Ne,N as Pe,O as W,S as Fe,T as Ie,_ as Le,a as Re,b as ze,c as Be,d as Ve,f as He,g as Ue,h as We,i as Ge,j as Ke,k as qe,l as Je,m as Ye,n as Xe,o as Ze,p as Qe,r as $e,s as et,t as tt,u as nt,v as rt,w as it,x as at,y as ot}from"./product-workbench-DmfbqAsL.js";import{a as st,i as ct}from"./drama-remake-kBodv9p1.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var lt=26,{cn:ut,us:dt}=E.lines[25],ft={zh:ut.zh,literal:`If you want to join the Lin family, cut ties with her!`,localized:dt.en,scene:`${re}landing-us-${lt}.webp`},pt=`hx-get="/hx/workbench/${ne}/films" hx-target="#main-view" data-gate-line="${lt}"`;function mt(){document.addEventListener(`click`,e=>{let t=e.target.closest(`[data-gate-line]`)?.dataset.gateLine;t&&k(ne,Number(t))},!0)}function ht(){return`
  <div class="zb-duo-phone">
    <button type="button" class="zb-duo-screen zb-films-open" ${pt} aria-label="播放中美成片第 26 句，父亲逼女儿做选择">
      <span class="zb-duo-device">
        <img src="${ft.scene}" alt="" width="540" height="960" loading="eager" decoding="async" />
        <span class="zb-duo-island" aria-hidden="true"></span>
        <span class="zb-duo-subs">
          <span class="zh">${p(ft.zh)}</span>
          <s class="lit" lang="en">${p(ft.literal).replace(`, `,`,<br>`)}</s>
          <span class="loc" lang="en">${p(ft.localized).replace(` or `,`<br>or `)}</span>
        </span>
      </span>
      <span class="zb-duo-play"><svg viewBox="0 0 16 16" width="13" aria-hidden="true"><path d="M2 1.5v13l12-6.5Z" fill="currentColor"/></svg>看中美成片 <time datetime="PT1M59S">01:59</time></span>
    </button>
  </div>`}var G=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),gt=e=>/zhihu\.com\/question\/\d+/.test(e);function _t(e){return{insights:e.insights.filter(e=>e.enabled).slice(0,8).map(e=>`「${e.term}」直译 ${e.literal||`（无）`} → 改为 ${e.localized.replace(/\n/g,` `)}${e.reason?`（${e.reason}）`:``}`),complianceFixes:[...e.culturalFindings,...e.adLawFindings].slice(0,8).map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`${e.title}：${t?`采用「${t.preview}」`:`待决定`}${e.reason?`（${e.reason}）`:``}`}),decisions:e.facts.filter(e=>e.status===`confirmed`).slice(0,6).map(e=>`${e.label}：${e.value}`)}}function vt(e){let t=document.getElementById(`modal-root`);t&&(t.innerHTML=e,window.htmx?.process(t))}function yt(e,t,n){let r=Ke(),i=r?`<p class="text-xs text-muted-foreground">已用知乎账号「${G(r.name)}」登录：草稿按你的身份整理，仍需你确认后在知乎发布。</p>`:`<p class="text-xs text-muted-foreground">草稿只基于本项目真实的改写与排查记录生成，不会自动发布，由你确认后在知乎发布。</p>`;return t===`loading`?`${i}<div class="zb-gb-loading"><span class="zb-gb-spin" aria-hidden="true"></span>正在匹配知乎上的相关问题，并整理复盘草稿…</div>`:`
    ${i}
    <section class="mt-3 space-y-2">
      <h3 class="text-sm font-semibold text-foreground">适合回答的知乎问题</h3>
      <ul class="space-y-1.5">
        ${(n?.questions??[]).map(e=>`<li><a class="zb-gb-q" href="${G(e.url)}" target="_blank" rel="noopener noreferrer">
          <span class="zb-gb-q-mark">${gt(e.url)?`问`:`搜`}</span><span class="min-w-0 truncate">${G(e.title)}</span></a></li>`).join(``)}
      </ul>
    </section>
    <section class="mt-4 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-foreground">复盘回答草稿（可直接修改）</h3>
        <button type="button" class="btn" data-variant="primary" data-size="xs" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
      <textarea id="zb-gb-draft" class="textarea w-full font-mono text-xs leading-relaxed" rows="14">${G(n?.draft??``)}</textarea>
      <p class="text-[11px] text-muted-foreground">${G(e.name)} · 草稿已保存到项目，可在导出交付包中再次找到。</p>
    </section>`}window.zbDramaRecap=(e,t)=>{let n=V.list(`drama`).find(t=>t.id===e);if(!n)return;let r=fe(n,t);vt(je(`审片复盘`,`根据当前交付稿在本机整理。内容可编辑，不会自动发布。`,`
    <div class="space-y-3">
      <p class="text-sm ${t?`text-destructive`:`text-muted-foreground`}">${t?`内部稿含原句、改编台词和编辑备注。对外使用前请确认授权。`:`分享稿已省略项目名、具体台词、运营数字和读者回答。复制前请自行复核。`}</p>
      <div data-questions></div>
      <textarea class="textarea w-full text-sm leading-relaxed" id="zb-gb-draft" aria-label="复盘草稿" rows="15">${G(r)}</textarea>
      <div class="flex flex-wrap gap-2 items-center justify-between">
        <a class="text-primary text-xs" target="_blank" rel="noopener noreferrer" href="https://www.zhihu.com/search?type=content&amp;q=%E7%9F%AD%E5%89%A7%E5%87%BA%E6%B5%B7%20%E5%AD%97%E5%B9%95%20%E6%9C%AC%E5%9C%B0%E5%8C%96">查看知乎相关讨论 ↗</a>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-gb-toggle>${t?`切回分享稿`:`查看含原句的内部稿`}</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
    </div>`,`max-w-2xl`));let i=document.querySelector(`#zb-gb-draft`);e===`heir-gate`&&o(document.querySelector(`[data-questions]`)),document.querySelector(`[data-gb-toggle]`)?.addEventListener(`click`,()=>{(i.value===i.defaultValue||window.confirm(`切换会放弃对本次复盘的修改，继续吗？`))&&window.zbDramaRecap(e,!t)})},window.zbZhihuGiveBack=async e=>{let t=V.list().find(t=>t.id===e);if(!t)return;if(t.scenario===`drama`){window.zbDramaRecap(e,!1);return}let n=`写回知乎`,r=`从知乎来，回知乎去：把这次的改写经验整理成回答，留给下一个出海团队`;if(t.zhihuFeedback?.draft){vt(je(n,r,yt(t,`ready`,t.zhihuFeedback),`max-w-2xl`));return}vt(je(n,r,yt(t,`loading`),`max-w-2xl`));let{insights:i,complianceFixes:a,decisions:o}=_t(t),s=await ve({projectId:t.id,productName:t.name.replace(/\s*·\s*短剧字幕\s*$/,``),market:t.market,decisions:o,insights:i,complianceFixes:a,redteamFindings:[],scenario:t.scenario});!s.ok||!s.draft?vt(je(n,r,`<p class="text-sm text-muted-foreground">暂时没能生成草稿，请稍后再试。</p>`,`max-w-2xl`)):(t.zhihuFeedback={mode:s.mode??`seed`,questions:s.questions??[],draft:s.draft},V.save(t.id),document.getElementById(`modal-root`)?.childElementCount&&vt(je(n,r,yt(t,`ready`,t.zhihuFeedback),`max-w-2xl`)))},window.zbZhihuCopyDraft=()=>void st(`zb-gb-draft`,`草稿已复制，请在发布前核对授权与内容。`);function bt(){let e=[1,121,243,365,489,613,737,861,985,1107,1229,1349],t=[{cy:96,bend:-76,colStart:1,colEnd:10},{cy:184,bend:-38,colStart:2,colEnd:9},{cy:270,bend:-8,colStart:3,colEnd:8},{cy:356,bend:7,colStart:4,colEnd:7},{cy:440,bend:12,colStart:5,colEnd:6},{cy:524,bend:6,colStart:5,colEnd:6}],n=(e,n)=>{let r=(n-675)/674;return+(t[e].cy+t[e].bend*r*r).toFixed(1)},r=(t,r)=>{let i=e[r],a=e[r+1],o=(i+a)/2,s=n(t,i),c=n(t,o),l=n(t,a),u=n(t+1,i),d=n(t+1,o),f=n(t+1,a);return{d:`M${i} ${s} Q${o} ${+(2*c-.5*(s+l)).toFixed(1)} ${a} ${l} L${a} ${f} Q${o} ${+(2*d-.5*(u+f)).toFixed(1)} ${i} ${u} Z`,cx:Math.round(o),cy:Math.round((c+d)/2)}},i=[],a=[[1,10],[2,9],[3,8],[4,7],[5,6]],o=0;a.forEach(([e,t],n)=>{for(let a=e;a<t;a++){let{d:s,cx:c,cy:l}=r(n,a),u=a===e||a===t-1||n===0,d=o*137%900;i.push(`<path d="${s}" data-tile-idx="${o}" data-cx="${c}" data-cy="${l}" data-outer="${u?`1`:`0`}" class="zb-grid-tile${u?` zb-grid-tile-outer`:``}" style="transition-delay:${d%180}ms" />`),o++}});let s=[];[[0,11],[1,10],[2,9],[3,8],[4,7],[5,6]].forEach(([t,r],i)=>{let a=e[t],o=e[r],c=(a+o)/2,l=n(i,a),u=n(i,c),d=n(i,o),f=+(2*u-.5*(l+d)).toFixed(1);s.push(`<path d="M${a} ${l} Q${c} ${f} ${o} ${d}" />`)});let c=[],l=[0,1,2,3,4,5,5,4,3,2,1,0];for(let t=1;t<=10;t++){let r=e[t],i=n(0,r),a=n(l[t],r);c.push(`<line x1="${r}" y1="${i}" x2="${r}" y2="${a}" />`)}return`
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
  `}function xt(){return`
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
            ${Pe(`header`)}
            <button type="button" class="btn" data-assistant-trigger data-variant="ghost" data-size="icon-sm"
              aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${s(`sparkles`,`size-4`)}</button>
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${u()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn zb-btn-glow" data-variant="primary" data-size="sm">
              <span><span class="max-[370px]:sr-only">进入</span>工作台</span>${s(`arrowRight`,`size-3.5`)}
            </button>
          </div>
        </div>
      </header>

      <section id="hero-interactive-zone" class="scroll-mt-28 px-3 pt-3 sm:px-5 sm:pt-5">
        <div class="zb-hero cut-hero">
          ${bt()}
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
                    <button type="button" class="cut-start" data-direct="25">体验剧本改编 ${s(`arrowRight`,`size-4`)}</button>
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML">
                      ${s(`upload`,`size-4`)} 上传我的剧本
                    </button>
                  </div>
                </section>
                <section aria-label="科技产品出海" class="cut-business">
                  <h2><small>02</small>科技产品出海</h2>
                  <p>对照规格书，核实广告承诺，生成英文海报。</p>
                  <div class="cut-actions">
                    <button type="button" class="cut-start" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view">体验合规对账 ${s(`arrowRight`,`size-4`)}</button>
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=product" hx-target="#modal-root" hx-swap="innerHTML">
                      ${s(`upload`,`size-4`)} 上传产品资料
                    </button>
                  </div>
                </section>
              </div>
            </div>
            <div class="cut-previews">
              <button type="button" class="cut-product" data-release="product">
                <img src="/assets/landing-poster-dingtalk.webp" width="880" height="1100" alt="钉钉 AI 录音卡海外合规海报示例">
                <span class="cut-watch">核对广告承诺 ${s(`arrowRight`,`size-4`)}</span>
              </button>
              ${ht()}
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
                <span>上传剧本 / SRT</span>${s(`arrowRight`,`size-3.5`)}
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
                <span>上传产品资料</span>${s(`arrowRight`,`size-3.5`)}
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
                  <span>进入项目看板</span>${s(`arrowRight`,`size-3.5`)}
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
                <span class="zb-chip zb-chip-mono zb-tone-info">${s(`shield`,`size-3`)}${e.code}</span>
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
                  <span>进入项目看板</span>${s(`arrowRight`,`size-4`)}
                </button>
                <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.65rem] bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/18">
                  ${s(`plus`,`size-4`)}<span>直接新建项目</span>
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
  `}function St(t,n){return e(t)||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(n)}`}function K(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function Ct(e,t){if(!t)return p(e);let n=e.indexOf(t);return n<0?p(e):`${p(e.slice(0,n))}<mark class="zb-term-mark">${p(t)}</mark>${p(e.slice(n+t.length))}`}var wt=t=>!!e(t);function Tt(e,t){let n=V.getTargetLang(e),r=I[n],i=V.getCharacters(e),a=[`冷静克制·果断护母`,`朴实隐忍·温厚善良`,`强势锋利·重利施压`,`尖酸虚荣·排外傲慢`,`公正稳重·气场从容`],o=[`深色利落西装裙·低马尾`,`素雅保洁工装·温厚神态`,`深灰高定西装·背头倨傲`,`华服珠宝礼裙·妆容冷艳`,`正装院徽·金丝眼镜`];return`
    <section class="surface-card rounded-2xl p-4 sm:p-5 space-y-4" data-character-studio>
      <div class="flex flex-wrap items-start justify-between gap-2.5">
        <div class="space-y-0.5 min-w-0">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-bold text-foreground">② 角色身份、性格与形象设定</h2>
            <span class="zb-chip zb-tone-info">已生成 <span class="zb-num">${i.length}</span> 位角色</span>
            <span class="zb-chip zb-tone-ok">离线可编辑 · 全流程同步</span>
          </div>
          <p class="text-[11px] text-muted-foreground">根据剧情身份自动梳理核心角色；无需联网即可自由修改性格特质、形象造型与目标语译名，改动会实时同步至后续步骤。</p>
        </div>
        <button
          type="button"
          hx-post="/hx/workbench/${e.id}/characters/generate?step=${t}"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
          class="btn shrink-0 whitespace-nowrap"
          data-variant="outline"
          data-size="xs"
        >${s(`sparkles`,`size-3`)}<span>离线补全角色卡</span></button>
      </div>

      <div class="grid gap-3 @2xl:grid-cols-2">
        ${i.map((n,i)=>{let c=`char-card-${t}-${i}`,l=n.avatarTone||`#056DE8`;return`
            <form
              id="${c}"
              hx-post="/hx/workbench/${e.id}/characters/save?step=${t}"
              hx-target="#main-view"
              hx-swap="innerHTML show:none"
              class="rounded-xl border border-border bg-card/85 p-3.5 space-y-2.5 text-xs transition-colors hover:border-primary/40"
            >
              <input type="hidden" name="speaker" value="${p(n.speaker)}" />
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span aria-hidden="true" class="grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white shadow-xs" style="background:${p(l)}">${p(n.speaker.slice(0,1))}</span>
                  <div class="min-w-0">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-sm font-bold text-foreground">${p(n.speaker)}</span>
                      <span class="zb-chip zb-tone-neutral font-mono text-[10px]">${p(n.targetName)}</span>
                      <span class="text-[10px] text-muted-foreground">${n.lineCount?`${n.lineCount} 句台词`:`自定义角色`}</span>
                    </div>
                    <p class="mt-0.5 text-[11px] text-muted-foreground truncate" title="${p(n.roleIdentity??``)}">${p(n.roleIdentity||`核心剧情角色`)}</p>
                  </div>
                </div>
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/characters/delete?step=${t}&speaker=${encodeURIComponent(n.speaker)}"
                  hx-confirm="确认移除角色「${p(n.speaker)}」吗？移除后可重新点击「离线补全角色卡」恢复。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive shrink-0"
                  data-variant="ghost"
                  data-size="icon-xs"
                  title="移除该角色"
                  aria-label="移除角色 ${p(n.speaker)}"
                >${s(`trash`,`size-3.5`)}</button>
              </div>

              <div class="grid gap-2 sm:grid-cols-2">
                <label class="space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">${r.short}固定译名</span>
                  <input name="targetName" type="text" value="${p(n.targetName)}" class="input h-7 w-full text-xs" />
                </label>
                <label class="space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">身份定位</span>
                  <input name="roleIdentity" type="text" value="${p(n.roleIdentity??``)}" placeholder="如：女主 / 保洁养母" class="input h-7 w-full text-xs" />
                </label>
              </div>

              <label class="block space-y-1">
                <span class="flex items-center justify-between gap-2 text-[10.5px] font-medium text-muted-foreground">
                  <span>性格设定（点击右侧标签可快填）</span>
                </span>
                <input name="personality" type="text" value="${p(n.personality??``)}" placeholder="描述角色性格特质与情绪反应" class="input h-7 w-full text-xs" />
                <div class="flex flex-wrap gap-1 pt-0.5">
                  ${a.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('input[name=personality]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                </div>
              </label>

              <label class="block space-y-1">
                <span class="text-[10.5px] font-medium text-muted-foreground">形象与造型（妆造 / 服饰 / 气场）</span>
                <input name="appearance" type="text" value="${p(n.appearance??``)}" placeholder="描述角色外观、服饰与镜头形象" class="input h-7 w-full text-xs" />
                <div class="flex flex-wrap gap-1 pt-0.5">
                  ${o.map(e=>`<button type="button" onclick="var i=this.closest('form')?.querySelector('input[name=appearance]'); if(i){i.value='${e}';i.focus();}" class="cursor-pointer rounded-md border border-border/80 bg-muted/40 px-1.5 py-0.5 text-[10px] text-muted-foreground hover:border-primary/50 hover:text-primary">${e}</button>`).join(``)}
                </div>
              </label>

              <div class="flex items-end gap-2 pt-0.5">
                <label class="min-w-0 flex-1 space-y-1">
                  <span class="text-[10.5px] font-medium text-muted-foreground">台词口吻</span>
                  <input name="voiceStyle" type="text" value="${p(n.voiceStyle)}" placeholder="角色说话语气与节奏" class="input h-7 w-full text-xs" />
                </label>
                <button type="submit" class="btn h-7 shrink-0 whitespace-nowrap" data-variant="primary" data-size="xs">保存角色</button>
              </div>
            </form>`}).join(``)}
      </div>

      <details class="rounded-xl border border-dashed border-border bg-muted/20 px-3.5 py-2.5 text-xs">
        <summary class="cursor-pointer font-semibold text-primary">+ 新增自定义角色（离线可用）</summary>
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
            <button type="submit" class="btn" data-variant="outline" data-size="xs">${s(`plus`,`size-3`)}<span>添加到角色表</span></button>
          </div>
        </form>
      </details>
    </section>`}function Et(e){let t=e.facts.filter(e=>e.status===`confirmed`).length,n=e.facts.length-t,r=(e.dramaCues??[]).length,i=e.culturalFindings.filter(t=>t.market===e.market),a=e.adLawFindings.filter(t=>t.market===e.market),o=e.insights.filter(e=>e.id.startsWith(`rs-`)),c=i.length+a.length+o.length,l=i.filter(e=>!e.selectedOption).length+a.filter(e=>!e.selectedOption).length+o.filter(e=>!e.enabled).length,u=[K(`zb-tone-info`,`已解析素材`,String(e.sources.length),r?`${r} 句字幕台词`:`等待导入台词`),K(n?`zb-tone-warn`:`zb-tone-ok`,`待确认设定`,String(n),n?`已确认 ${t}/${e.facts.length}`:`已全部确认`),K(l?`zb-tone-danger`:c?`zb-tone-info`:`zb-tone-ok`,`复核标记`,String(c),l?`${l} 处待处理`:c?`已处理现有标记`:`暂无标记`)],d=n?`<div class="zb-guide zb-tone-warn">${s(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>先确认 ${n} 条剧情与角色设定</strong>，再核对人名、称谓与口吻是否一致。</span></div>`:`<div class="zb-guide zb-tone-ok">${s(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>剧情与核心设定已全部确认</strong>：点击底部「下一步」，进入知乎语境转译与时间轴体检。</span></div>`;return`
    <div class="space-y-5">
      <div class="space-y-2.5">
        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${u.join(``)}</div>
        ${e.isDemo?``:`<p class="text-xs text-muted-foreground" data-drama-privacy>${e.browserOnly?`仅保存在此浏览器，请及时导出备份`:`已启用工作台后端同步`} · ${U(e.id)?`已允许自动分析，刷新后关闭`:`自动分析已关闭，可手动调用 AI 或检索知乎`}</p>`}
        ${d}
        ${!e.isDemo&&r&&V.getTargetLang(e)===`en`?`<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
          <span class="text-sm"><strong>先试改一场戏</strong>　用自己的台词试读，比较英文稿，再做宣发海报。</span>
          <button type="button" data-cut-upload="${p(e.id)}" class="btn" data-variant="primary" data-size="sm">改戏试映室 ${s(`arrowRight`,`size-4`)}</button>
        </div>`:``}
      </div>

      ${ge(e)}
      <div class="grid gap-5 @3xl:grid-cols-12">
        <aside class="min-w-0 @3xl:col-span-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">原始素材</h2>
              <span class="zb-chip zb-tone-info">${e.sources.length} 份</span>
            </div>
            <label class="btn cursor-pointer whitespace-nowrap" data-variant="outline" data-size="xs">
              ${s(`plus`,`size-3`)}
              <span class="text-primary">追加文件</span>
              <input
                type="file"
                multiple
                accept=".srt,.md,.txt,.csv"
                class="sr-only"
                onchange="window.zbAppendProjectFiles?.('${e.id}', this)"
              />
            </label>
          </div>
          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${e.sources.map(e=>`
              <div class="flex items-center gap-3 p-3.5">
                <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--navy)] font-mono text-[10px] font-bold text-white dark:bg-secondary dark:text-secondary-foreground">
                  ${p(e.type)}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="truncate text-[13px] font-semibold text-foreground" title="${p(e.name)}">${p(e.name)}</div>
                  <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span class="font-mono">${p(e.size)}</span>
                    <span class="zb-chip zb-tone-ok">已解析</span>
                  </div>
                </div>
              </div>`).join(``)}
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
                ${s(`sparkles`,`size-3`)}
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
                      ${s(`check`,`size-3`)}
                      <span>一键全部确认</span>
                    </button>`:`<span class="zb-chip zb-tone-ok">${s(`check`,`size-3`)}已全部确认</span>`}
            </div>
          </div>



          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${e.facts.map(t=>{let n=t.status===`confirmed`;return`
                <div class="p-4 space-y-2.5 transition-colors hover:bg-muted/20" data-fact-row="${t.id}" ${n?``:`data-fact-pending="1"`}>
                  <div id="fact-view-${t.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div class="space-y-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-bold text-foreground">${p(t.label)}</span>
                        <span class="zb-chip ${t.source.includes(`AI`)?`zb-tone-info`:`zb-tone-neutral`}">${p(t.source)}</span>
                      </div>
                      <p class="text-[13px] leading-relaxed text-muted-foreground break-words">${p(t.value)}</p>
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
                        ${n?`${s(`check`,`size-3.5`)}<span>已确认</span>`:`<span class="text-primary">确认</span>`}
                      </button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/facts/${t.id}/delete"
                        hx-confirm="确认删除核心设定「${p(t.label)}」吗？删除后将不再作为翻译与改编依据。"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn text-muted-foreground hover:text-destructive"
                        data-variant="ghost"
                        data-size="icon-xs"
                        title="删除"
                        aria-label="删除事实"
                      >${s(`trash`,`size-3.5`)}</button>
                    </div>
                  </div>

                  <!-- Inline Fact Correction Form -->
                  <form
                    id="fact-edit-${t.id}"
                    hx-post="/hx/workbench/${e.id}/facts/${t.id}/update"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="hidden space-y-2.5 rounded-xl border border-primary/35 bg-[var(--info-soft)]/45 p-3"
                  >
                    <div class="grid gap-2 sm:grid-cols-12">
                      <input
                        name="label"
                        type="text"
                        required
                        value="${p(t.label)}"
                        placeholder="项名称"
                        class="input sm:col-span-4 text-sm"
                      />
                      <input
                        name="value"
                        type="text"
                        required
                        value="${p(t.value)}"
                        placeholder="矫正后的事实或设定内容"
                        class="input sm:col-span-8 text-sm"
                      />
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
              ${s(`plus`,`size-3.5`)}
              <span>添加设定</span>
            </button>
          </form>
        </section>
      </div>

      ${Tt(e,`materials`)}
    </div>
  `}function Dt(e,t,n,r,i,a,o){let s=e?`多集拼接时间码归零撞车`:`相邻两条字幕时间轴重叠`,c=e?`为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`:`为什么会冲突？上一条字幕（${n.label}）尚未消失，下一条（${r.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;return`
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${e?`1`:`0`}"
      data-has-short="${t?`1`:`0`}"
      data-sample-a="${p(n.label)}"
      data-sample-b="${p(r.label)}"
      data-sample-short="${p(i.label)}"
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
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${p(n.label)}</span>
                <span class="text-[11px] text-foreground truncate">${p(n.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${e?`6%`:`36%`}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${p(r.label)}</span>
                <span class="text-[11px] text-foreground truncate">${p(r.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${p(i.label)}：${p(i.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${p(i.label)}</span>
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
              >${p(n.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${p(r.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${p(c)}
      </div>
    </div>
  `}function Ot(t){let r=V.getTargetLang(t),i=I[r],a=t.insights.filter(e=>e.enabled).length,o=new Set(t.insights.map(e=>e.term)),c=t.scenario===`drama`,u=t.dramaCues??[],d=c?l(u):[],f=new Set(t.ignoredAuditIds??[]),m=d.filter(e=>!f.has(e.id)),h=d.length-m.length,g=c?y(u,`overlaps`):[],_=c?y(u,`all`):[],v=t.lastTimelineFixes??[],b=t.timelineHistory??{},x=c?V.getCharacters(t):[],S=new Map(g.map(e=>[e.cueIndex,e])),C=new Map(_.map(e=>[e.cueIndex,e])),w=Array.from(new Set([...g.map(e=>e.cueIndex),..._.map(e=>e.cueIndex),...Object.keys(b).map(Number),...m.flatMap(e=>e.cueIndexes)])).filter(e=>u.some(t=>t.index===e)).sort((e,t)=>e-t),T=m.some(e=>e.type.includes(`归零`)||e.summary.includes(`多集`)),E=m.some(e=>e.type.includes(`过短`)||e.summary.includes(`短轴`)),D=g[0],O=_.find(e=>e.actionLabel.includes(`拉长`)||e.actionLabel.includes(`补齐`)),k=D?u.find(e=>e.index===Math.max(1,D.cueIndex-+!!T))??u[0]:u[0],A=D?u.find(e=>e.index===D.cueIndex+ +!T)??u[1]??u[0]:u[1]??u[0],j=O?u.find(e=>e.index===O.cueIndex):u.find(e=>e.durationSec<.8),M={label:k?`#${String(k.index).padStart(2,`0`)}`:`#01`,text:k?.zh?.slice(0,18)||`上一句台词尚未结束…`},ee={label:A?`#${String(A.index).padStart(2,`0`)}`:`#02`,text:A?.zh?.slice(0,18)||`下一句台词提前撞入！`},te={label:j?`#${String(j.index).padStart(2,`0`)}`:`短轴`,text:j?.zh?.slice(0,12)||`嗯！`},N=e=>e.length===0?`<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`:e.slice(0,6).map(e=>`
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(e.cueIndex).padStart(2,`0`)}</span>
                <span class="font-sans text-foreground truncate">${p(e.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${e.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${p(e.beforeTimecode)} (${e.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${p(e.afterTimecode)} (${e.newDurationSec}s)</span>
            </div>
          </div>`).join(``)+(e.length>6?`<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${e.length-6} 条按相同规则一并校准…</div>`:``),P=new Set(t.insights.map(t=>e(t.zhihuUrl)).filter(Boolean)).size,F=[[String(u.length),`句中文台词`,`已解析`],[String(t.insights.length),`条转译建议`,`整理`],[String(P),`篇知乎原帖`,P?`相关线索`:`待检索`],[String(a),`条生效规则`,`已启用`]];return`
    <div class="space-y-4">
      <div class="zb-banner px-5 py-4 sm:px-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1 basis-72 space-y-1.5">
            <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu · ${p(z[t.market].short)} · ${p(i.short)}</span>
            <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">哪些知乎经验适用于这段戏？</p>
            <p class="zb-banner-muted max-w-2xl text-[12.5px] leading-relaxed">先从台词里找出容易误读的动作和称谓。原帖标题只作线索，进入场景改编后可以核对摘录，记录支持或反对的理由。</p>
          </div>
          <span class="zb-chip shrink-0 border-white/20 bg-white/12 text-white">已启用 <span class="zb-num">${a}/${t.insights.length}</span> 条</span>
        </div>
        <ol class="mt-3.5 grid grid-cols-2 gap-2 @2xl:grid-cols-4" aria-label="短剧转译工作量">
          ${F.map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
            <span class="block text-[10.5px] font-semibold text-[#9cc6ff] whitespace-nowrap">${r+1} · ${n}</span>
            <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold whitespace-nowrap">${t}</span></span>
            ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${s(`arrowRight`,`size-3.5`)}</span>`:``}
          </li>`).join(``)}
        </ol>
      </div>

      ${c?`
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Mixed Solution A/B/Ignore/Delete -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${m.length>0||t.lastTimelineFixNote||Object.keys(b).length>0||h>0?`open`:``}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${m.length===0?`secondary`:`destructive`}">
                ${m.length===0?`已实测 ${u.length} 条时间戳 · 0 处待处理`:`实测检出 ${m.length} 处时间戳异常`}
              </span>
              ${h>0?`<span class="badge" data-variant="outline">已忽略 ${h} 处</span>`:``}
              ${Object.keys(b).length>0?`<span class="badge" data-variant="outline">已校准 ${Object.keys(b).length} 条</span>`:``}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${h>0?`<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/30 px-3 py-2 text-xs">
                    <span class="text-muted-foreground">已手动忽略 <strong>${h}</strong> 处时长或时间轴提示，不再阻断下一步流程。</span>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${t.id}/timeline/ignore-restore"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
                      class="btn shrink-0"
                      data-variant="outline"
                      data-size="xs"
                    >恢复已忽略提示</button>
                  </div>`:``}
            ${t.lastTimelineFixNote||Object.keys(b).length>0?`<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${s(`check`,`size-3.5`)}</span>
                        <span>${p(t.lastTimelineFixNote||`已逐条调整 ${Object.keys(b).length} 条时间轴，右侧放映厅与字幕总表已同步更新`)}</span>
                      </div>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${t.id}/timeline/undo"
                        hx-confirm="确认撤销全部时间轴校准，恢复到原始时间码吗？"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn shrink-0"
                        data-variant="outline"
                        data-size="xs"
                      >撤销全部修改</button>
                    </div>
                    ${v.length>0?`<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${v.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${N(v)}
                            </div>
                          </details>`:``}
                  </div>`:``}
            ${m.length===0&&w.length===0?`<p class="text-xs text-muted-foreground">已逐条核对全部 ${u.length} 条字幕的起止时间戳：当前无待处理异常，可进入下一步。</p>`:`
                  ${m.length>0?Dt(T,E,M,ee,te,g.length,_.length):``}

                  ${m.length>0?`<div class="space-y-2">
                    ${m.slice(0,8).map(e=>{let n=e.cueIndexes[0],r=u.find(e=>e.index===n),i=e.type===`时长异常`?`planB`:`planA`,a=e.type===`时长异常`?`补足时长（方案 B）`:`修复冲突（方案 A）`;return`
                      <div class="rounded-lg border ${e.severity===`error`?`border-destructive/35 bg-destructive/5`:`border-amber-500/40 bg-amber-500/5`} px-3 py-2.5 text-xs flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                        <div class="min-w-0 space-y-0.5">
                          <div class="flex flex-wrap items-center gap-2">
                            <span class="badge" data-variant="${e.severity===`error`?`destructive`:`outline`}">${e.type}</span>
                            <span class="font-medium text-foreground">${p(e.summary)}</span>
                          </div>
                          <span class="block text-[11px] text-muted-foreground">${p(e.detail)}</span>
                        </div>
                        <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                          ${r?`<button
                            type="button"
                            hx-post="/hx/workbench/${t.id}/timeline/cue/${r.index}?action=${i}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="primary"
                            data-size="xs"
                          >${a}</button>`:``}
                          <button
                            type="button"
                            hx-post="/hx/workbench/${t.id}/timeline/ignore?id=${encodeURIComponent(e.id)}"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap"
                            data-variant="outline"
                            data-size="xs"
                          >忽略此条</button>
                          ${r?`<button
                            type="button"
                            hx-post="/hx/workbench/${t.id}/drama/${r.id}/delete?step=insights"
                            hx-confirm="确认永久删除第 #${String(r.index).padStart(2,`0`)} 条字幕「${p(r.zh.slice(0,18))}」吗？删除后将同步重排全集编号与放映厅预览。"
                            hx-target="#main-view"
                            hx-swap="innerHTML show:none"
                            class="btn whitespace-nowrap text-destructive hover:bg-destructive/10"
                            data-variant="ghost"
                            data-size="xs"
                          >${s(`trash`,`size-3`)}删除条目</button>`:``}
                        </div>
                      </div>`}).join(``)}
                  </div>`:``}

                  <!-- Batch Quick-Apply Plan A / Plan B Cards -->
                  ${g.length>0||_.length>0?`
                  <div class="grid gap-3 @2xl:grid-cols-2">
                    <div class="rounded-lg border ${g.length>0?`border-primary/40 bg-secondary/15`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${g.length>0?`secondary`:`outline`}">涉及 ${g.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠与多集归零问题，严格保留原单句时长，不改动短轴。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${N(g)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${g.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${t.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${g.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${g.length>0?`整批应用方案 A（${g.length} 条）`:`当前无重叠冲突`}</button>
                      </div>
                    </div>

                    <div class="rounded-lg border ${_.length>0?`border-border bg-card/60`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${_.length>0?`secondary`:`outline`}">涉及 ${_.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外将 &lt;0.8s 极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-40 overflow-y-auto bg-card/40">
                          ${N(_)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${_.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${t.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${g.length===0&&_.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${_.length>0?`整批应用方案 B（${_.length} 条）`:`当前无需调整`}</button>
                      </div>
                    </div>
                  </div>`:``}

                  <!-- Per-Cue Mixed Selector (Pick A for some, B for others, Ignore, or Delete with Confirmation) -->
                  ${w.length>0?`
                  <div class="rounded-xl border border-border bg-card overflow-hidden">
                    <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-muted/35 px-3.5 py-2">
                      <span class="text-xs font-semibold text-foreground">逐条混选处理（支持部分选方案 A、部分选方案 B、忽略或删除条目）</span>
                      <span class="text-[11px] text-muted-foreground">共 ${w.length} 条可调 · 改动实时同步放映厅</span>
                    </div>
                    <div class="divide-y divide-border max-h-72 overflow-y-auto">
                      ${w.map(e=>{let n=u.find(t=>t.index===e);if(!n)return``;let r=S.get(e),i=C.get(e),a=b[e],o=m.find(t=>t.cueIndexes.includes(e));return`
                          <div data-tl-cue-row="${e}" class="px-3.5 py-2.5 flex flex-col gap-2 @2xl:flex-row @2xl:items-center @2xl:justify-between text-xs">
                            <div class="min-w-0 space-y-0.5">
                              <div class="flex flex-wrap items-center gap-1.5">
                                <span class="font-mono font-bold text-primary">#${String(e).padStart(2,`0`)}</span>
                                <span class="font-medium text-foreground truncate">${p(n.zh)}</span>
                                <span class="font-mono text-[10px] text-muted-foreground">${p(n.timecode)} (${n.durationSec}s)</span>
                                ${a?`<span class="zb-chip zb-tone-ok text-[10px]">已选${a.plan===`planA`?`方案 A`:`方案 B`}</span>`:``}
                              </div>
                              <div class="flex flex-wrap items-center gap-2 text-[10.5px] text-muted-foreground font-mono">
                                ${r?`<span>A: ${p(r.afterTimecode)} (${r.newDurationSec}s)</span>`:``}
                                ${i?`<span>B: ${p(i.afterTimecode)} (${i.newDurationSec}s)</span>`:``}
                                ${a&&!r&&!i?`<span>原轴: ${p(a.beforeTimecode)} (${a.beforeDurationSec}s)</span>`:``}
                              </div>
                            </div>
                            <div class="flex flex-wrap items-center gap-1.5 shrink-0">
                              ${r||a?.plan===`planB`?`<button
                                type="button"
                                hx-post="/hx/workbench/${t.id}/timeline/cue/${e}?action=planA"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${a?.plan===`planA`?`primary`:`outline`}"
                                data-size="xs"
                              >方案 A</button>`:``}
                              ${i||a?.plan===`planA`?`<button
                                type="button"
                                hx-post="/hx/workbench/${t.id}/timeline/cue/${e}?action=planB"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="${a?.plan===`planB`?`primary`:`outline`}"
                                data-size="xs"
                              >方案 B</button>`:``}
                              ${a?`<button
                                type="button"
                                hx-post="/hx/workbench/${t.id}/timeline/cue/${e}?action=restore"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="ghost"
                                data-size="xs"
                              >撤回原轴</button>`:``}
                              ${o?`<button
                                type="button"
                                hx-post="/hx/workbench/${t.id}/timeline/ignore?id=${encodeURIComponent(o.id)}"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn"
                                data-variant="outline"
                                data-size="xs"
                              >忽略</button>`:``}
                              <button
                                type="button"
                                hx-post="/hx/workbench/${t.id}/drama/${n.id}/delete?step=insights"
                                hx-confirm="确认永久删除第 #${String(e).padStart(2,`0`)} 条字幕「${p(n.zh.slice(0,18))}」吗？删除后将从全集字幕与放映厅同步移除。"
                                hx-target="#main-view"
                                hx-swap="innerHTML show:none"
                                class="btn text-muted-foreground hover:text-destructive"
                                data-variant="ghost"
                                data-size="xs"
                              >${s(`trash`,`size-3`)}删除</button>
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
              <span class="badge" data-variant="outline">共 ${x.length} 位角色（与第 1 步同步）</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开编辑角色 ${i.short} 译名、性格、形象与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">此处与第 01 步角色设定双向同步；修改性格、形象或固定译名后，离线工作台各步骤将保持完全一致。</p>
            <div class="divide-y divide-border rounded-lg border border-border overflow-hidden">
              ${x.map(e=>`
                <form
                  hx-post="/hx/workbench/${t.id}/characters/save?step=insights"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-3 space-y-2 bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${p(e.speaker)}" />
                  <div class="grid gap-2 sm:grid-cols-12 items-center">
                    <div class="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                      <span class="font-semibold text-foreground truncate">${p(e.speaker)}</span>
                      <span class="text-[10px] text-muted-foreground shrink-0">${e.lineCount}句</span>
                    </div>
                    <input name="targetName" type="text" value="${p(e.targetName)}" placeholder="${i.short}固定译名" class="input h-7 sm:col-span-3 text-xs" />
                    <input name="voiceStyle" type="text" value="${p(e.voiceStyle)}" placeholder="角色口吻" class="input h-7 sm:col-span-4 text-xs" />
                    <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="xs">保存同步</button>
                  </div>
                  <div class="grid gap-2 sm:grid-cols-2">
                    <input name="personality" type="text" value="${p(e.personality??``)}" placeholder="性格设定" class="input h-7 text-xs" />
                    <input name="appearance" type="text" value="${p(e.appearance??``)}" placeholder="形象造型" class="input h-7 text-xs" />
                  </div>
                </form>`).join(``)}
            </div>
          </div>
        </details>
      `:``}

      ${ye(t)}

      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${a===t.insights.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${a}/${t.insights.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 本地化改法</p>
      </header>

      <!-- Active Translation & Idiom Rules (Unified 4-Part Evidence Card) -->
      <div class="grid gap-3.5">
        ${t.insights.map(e=>{let a=e.origin!==`ai`&&e.origin!==`manual`?n.find(t=>t.term===e.term||t.pattern.test(e.term)):void 0,o=a&&a.literalByLang[r]||e.literal,c=a&&a.localizedByLang[r]||e.localized,l=e.sourceQuote?u.find(t=>t.zh===e.sourceQuote):u.find(t=>t.zh.includes(e.term)),d=e.sourceQuote||l?.zh||``,f=l?`字幕 #${String(l.index).padStart(2,`0`)} · ${l.speaker}`:e.sourceFile||`剧集台词`,m=e.origin===`ai`?`<span class="zb-chip zb-tone-info">AI 检索生成</span>`:e.origin===`corpus`?`<span class="zb-chip zb-tone-neutral">语料库选用</span>`:e.origin===`manual`?`<span class="zb-chip zb-tone-neutral">手动添加</span>`:`<span class="zb-chip zb-tone-ok">知乎实检</span>`,h=e.origin===`ai`&&e.lang&&e.lang!==r?`<span class="zb-chip zb-tone-warn">原语种：${I[e.lang].short}</span>`:``,g=St(e.zhihuUrl,`${e.term} ${i.short} 本地化 翻译`),_=e.zhihuTitle||e.zhihuCite.split(`·`)[0].trim()||`在知乎检索「${e.term}」`,v=wt(e.zhihuUrl),y=r===`ar`;return`
          <article class="zb-ev-card ${e.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}">
            <div class="zb-ev-card-head">
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <h3 class="text-base font-bold text-foreground">${p(e.term)}</h3>
                <span class="zb-chip ${e.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${e.enabled?s(`check`,`size-3`):``}${e.enabled?`已启用`:`已停用`}</span>
                ${m}
                ${h}
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  hx-post="/hx/workbench/${t.id}/insights/${e.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="xs"
                >${e.enabled?`停用`:`启用`}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${t.id}/insights/${e.id}/delete"
                  hx-confirm="确认删除转译规则「${p(e.term)}」吗？删除后将不再应用到后续字幕转译。"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${s(`trash`,`size-3.5`)}</button>
              </div>
            </div>

            <div class="zb-ev-flow">
              ${d?`
                <div class="zb-ev-step is-source">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文台词</span></span>
                    <span class="text-[11px] font-mono text-muted-foreground">${p(f)}</span>
                  </div>
                  <p class="text-[13.5px] font-medium leading-relaxed text-foreground">${Ct(d,e.term)}</p>
                </div>`:``}

              <div class="zb-ev-step is-issue">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 常见直译（${i.short}易失真）</span></div>
                <p class="zb-ev-literal-strike">${p(o||`—`)}</p>
                ${e.misread?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外观众会误读成：${p(e.misread)}</p>`:``}
                ${e.reason?`<p class="mt-1 text-xs leading-relaxed text-muted-foreground">${p(e.reason)}</p>`:``}
              </div>

              <div class="zb-ev-step is-evidence">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${v?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
                <a
                  href="${p(g)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zb-ev-cite-row"
                  title="${p(e.zhihuCite)}"
                >
                  <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                  <span class="min-w-0 flex-1 truncate">${p(_)}</span>
                  ${s(`external`,`size-3.5 shrink-0 opacity-75`)}
                </a>
              </div>

              <div class="zb-ev-step is-fix">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 推荐本地化表达（${i.short}）</span></div>
                <p class="text-sm font-bold leading-snug text-foreground" ${y?`dir="rtl"`:``}>${p(c)}</p>
              </div>
            </div>
          </article>`}).join(``)}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${i.label}）</span>
            <span class="badge" data-variant="outline">${n.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${i.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${n.map(e=>{let n=o.has(e.term),i=e.localizedByLang[r]||e.localized;return`
                <div class="rounded-lg border ${n?`border-primary/40 bg-secondary/35`:`border-border bg-muted/20`} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${p(e.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${e.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${p(i)}</div>
                  </div>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${t.id}/insights/entry?entry=${e.id}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="btn shrink-0"
                    data-variant="${n?`secondary`:`outline`}"
                    data-size="xs"
                  >${n?`已选用`:`+ 选用`}</button>
                </div>`}).join(``)}
          </div>
        </div>
      </details>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${t.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML show:none"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐${i.short}表达" class="input text-sm" />
        </div>
        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input name="reason" type="text" placeholder="改写原因说明（选填）" class="input flex-1 text-sm" />
          <button type="submit" class="btn shrink-0" data-variant="outline" data-size="sm">
            ${s(`plus`,`size-3.5`)}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `}function kt(e){let t=V.getTargetLang(e),n=I[t],r=t===`ar`,i=e.dramaMaxCpl??n.maxCpl,a=e.dramaMaxCps??n.maxCps,o=t===`ja`?{min:12,max:56,compact:20,standard:32,relaxed:42}:t===`ar`?{min:20,max:90,compact:34,standard:58,relaxed:72}:{min:20,max:96,compact:36,standard:64,relaxed:78},c=e.dramaCues??[],l,u=c.map(e=>{let n=N(e,l,t,{maxCpl:i,maxCps:a});return l=n.endSec,{cue:e,metrics:n}}),d=u.filter(e=>!e.metrics.needsFix).length,f=u.length-d,m=u.filter(e=>!e.metrics.cplOk||!e.metrics.cpsOk).length,h=e.insights.filter(e=>e.enabled).length;return`
    <div class="space-y-3.5">
      ${Ee(e)}
      <!-- Top Studio Header: Diagnostics + AI Glossary Translate + Multi-Format Export + Character Budget -->
      <div class="surface-card rounded-2xl px-4 py-3 space-y-3">
        <div class="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div class="space-y-0.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">双语字幕（中文 + ${n.label}）</h2>
              <span class="zb-chip zb-tone-info">已关联 <span class="zb-num">${h}</span> 条术语</span>
              <span class="zb-chip ${f===0?`zb-tone-ok`:`zb-tone-danger`}">
                ${f===0?`${c.length} 句节奏达标`:`${f} 条偏长或过短`}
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
              ${s(`sparkles`,`size-3.5`)}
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
            ${m>0?`<button
                    type="button"
                    onclick="window.zbBatchCondenseDrama?.('${e.id}', 'overlimit')"
                    class="btn"
                    data-variant="secondary"
                    data-size="xs"
                    title="使用 AI 将全部超出上限的字幕自动压缩至 ≤ ${i} 字符"
                  >
                    ${s(`sparkles`,`size-3`)}
                    <span>AI 压缩超长字幕 (${m})</span>
                  </button>`:``}
            <button
              type="button"
              onclick="window.zbBatchCondenseDrama?.('${e.id}', 'all')"
              class="btn"
              data-variant="${m>0?`outline`:`secondary`}"
              data-size="xs"
              title="使用 AI 按当前单条上限（≤ ${i} 字符）精简全集字幕字数"
            >
              ${s(`sparkles`,`size-3`)}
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
            <span class="text-xs text-muted-foreground">共 ${c.length} 句 · 选中可定位放映厅，保存后更新交付稿</span>
          </div>
        </div>

        <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
          ${u.map(({cue:t,metrics:o},c)=>`
              <form
                id="drama-cue-card-${t.id}"
                data-cue-index="${c}"
                hx-post="/hx/workbench/${e.id}/drama/${t.id}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                onclick="window.zbDramaSelectCue?.(${c})"
                class="p-4 space-y-3 transition-colors hover:bg-muted/20 ${c===0?`bg-secondary/20`:``}"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="font-mono font-semibold text-primary">#${String(t.index).padStart(2,`0`)}</span>
                    <button type="button" class="zb-th-pill-btn" onclick="event.stopPropagation();window.zbEditScene?.(${c})">改编这句</button>
                    <input aria-label="第 ${t.index} 句时间码" name="timecode" type="text" value="${p(t.timecode)}" class="input h-7 w-56 max-w-full font-mono text-[11px]" />
                    <input aria-label="第 ${t.index} 句角色" name="speaker" type="text" value="${p(t.speaker)}" class="input h-7 w-28 text-xs" />
                    <span class="text-[11px] font-mono text-muted-foreground">${o.durationSec}s</span>
                  </div>

                  <div class="flex flex-wrap items-center gap-1.5">
                    <span id="cue-cps-${c}" data-max-cps="${a}" class="text-xs font-medium ${o.cpsOk?`text-primary`:`text-destructive`}">
                      ${o.cps} CPS
                    </span>
                    <span id="cue-cpl-${c}" data-max-cpl="${i}" class="text-[11px] ${o.cplOk?`text-muted-foreground`:`text-destructive font-medium`}">
                      · ${o.cpl} 字符
                    </span>
                    ${o.overlap?`<span class="badge" data-variant="destructive">时间轴重叠</span>`:``}
                    ${o.tooShort?`<span class="badge" data-variant="outline">时长 &lt; 0.8s</span>`:``}
                    ${t.complianceTag?`<span class="badge" data-variant="secondary">${p(t.complianceTag)}</span>`:``}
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
                    >${s(`trash`,`size-3.5`)}</button>
                  </div>
                </div>

                <div class="grid gap-2.5 sm:grid-cols-2">
                  <div class="rounded-lg bg-muted/60 px-3 py-2">
                    <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                    <textarea
                      name="zh" aria-label="第 ${t.index} 句中文原台词"
                      rows="2"
                      oninput="window.zbDramaLiveEdit?.(${c}, 'zh', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${p(t.zh)}</textarea>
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
                      oninput="window.zbDramaLiveEdit?.(${c}, 'en', this.value)"
                      class="w-full bg-transparent text-sm leading-relaxed font-medium text-foreground focus-visible:outline-2 focus-visible:outline-primary"
                    >${p(t.en)}</textarea>
                  </div>
                </div>
                ${t.note?`<div class="text-[11px] text-muted-foreground">${p(t.note)}</div>`:``}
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
            ${s(`plus`,`size-3.5`)}
            <span>新增字幕</span>
          </button>
        </form>
      </div>
    </div>
  `}function At(e,t=`adlaw`){let n=V.getTargetLang(e),r=I[n],i=n===`ar`,a=V.getAdLawFindings(e),o=V.getCulturalFindings(e),c=[...a,...o],l=a.filter(e=>!e.selectedOption).length,u=o.filter(e=>!e.selectedOption).length,d=c.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,f=l+u,m=Math.max(0,f-d),h=c.length-f,g=c.length,_=e=>g?(e/g*100).toFixed(2)+`%`:`0%`,v=z[e.market],y=L[e.platform??`general`],x=t===`adlaw`?a:o,C=`<div class="zb-guide zb-tone-ok">${s(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>已处理当前排查项</strong>：点击底部「下一步」，进入场景改编，复核上下文与镜头。</span></div>`;d?C=`<div class="zb-guide zb-tone-danger">${s(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先复核 ${d} 项重点提示</strong>：先核对上下文和原始资料，再选择改写方案。</span></div>`:m&&(C=`<div class="zb-guide zb-tone-warn">${s(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${m} 项建议处理</strong>：请检查改稿是否保留原意。${t===`adlaw`?`可同时切到「当地礼节习俗排查」复核`:`可切回「法规与平台限流」复核`}。</span></div>`);let w=[K(d?`zb-tone-danger`:`zb-tone-ok`,`待优先复核`,String(d),d?`必须先处理`:`暂无待处理项`),K(l?`zb-tone-warn`:`zb-tone-ok`,`投放待处理`,`${l}/${a.length}`,`条款与限流词`),K(u?`zb-tone-warn`:`zb-tone-ok`,`礼节风俗待处理`,`${u}/${o.length}`,`五维礼节`),K(`zb-tone-ok`,`已处理`,`${h}/${g}`,`已选定方案`)],T=(t,a)=>{let o=!!t.selectedOption,c=t.severity===`blocker`&&!o,l=c?`zb-tone-danger`:o?`zb-tone-ok`:`zb-tone-warn`,u=t.options.some(e=>e.id.startsWith(`opt-`)),d=c?`优先复核`:o?u?`已记录方向`:`已选方案`:a===`adlaw`?`投放提醒`:`习俗建议`,f=`clause`in t?t.clause:t.dimension,m=St(t.zhihuUrl,`${v.short} ${f} ${t.excerpt}`),h=t.zhihuCite?t.zhihuCite.trim():a===`adlaw`?`查看知乎合规讨论`:`查看知乎礼节踩坑回答`,g=wt(t.zhihuUrl);return`
      <article class="zb-ev-card ${l}" ${o?``:`data-finding-open="1"`}>
        <div class="zb-ev-card-head">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <span class="zb-chip"${c?` style="background:var(--danger);color:#fff"`:``}>${s(c?`alert`:o?`check`:`shield`,`size-3`)}<span>${d}</span></span>
            <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${p(f)}"><span>${p(f)}</span></span>
            <span class="min-w-0 truncate text-xs text-muted-foreground">${p(t.location)}</span>
          </div>
        </div>

        <div class="zb-ev-flow">
          <div class="zb-ev-step is-source">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中台词</span></div>
            <p class="text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${o?`zb-tone-ok`:l}">${p(t.excerpt)}</mark></p>
          </div>

          <div class="zb-ev-step is-issue ${c?``:`is-warn`}">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
            <h3 class="text-sm font-bold text-foreground">${p(t.title)}</h3>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${p(t.reason)}</p>
          </div>

          <div class="zb-ev-step is-evidence">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${g?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
            <a
              href="${p(m)}"
              target="_blank"
              rel="noopener noreferrer"
              class="zb-ev-cite-row"
              title="${p(h)}"
            >
              <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
              <span class="min-w-0 flex-1 truncate">${p(h)}</span>
              ${s(`external`,`size-3.5 shrink-0 opacity-75`)}
            </a>
          </div>

          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>${u?`词库示例 · 仅记录处理方向，不替换整句`:`选择处理方案（支持随时切换，字幕与预览实时更新）`}（${p(r.short)}）</span></div>
            <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
              ${t.options.map(r=>{let o=t.selectedOption===r.id,s=r.preview?S(r.id,r.preview,n):``;return`
                  <button
                    type="button"
                    aria-pressed="${o}"
                    hx-post="/hx/workbench/${e.id}/review/${a}/${t.id}?option=${encodeURIComponent(r.id)}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="zb-option"
                  >
                    <span aria-hidden="true" class="zb-radio"></span>
                    <span class="min-w-0 flex-1 break-words">
                      <span class="block text-sm font-semibold text-foreground">${p(r.label)}</span>
                      ${s?`<span ${i?`dir="rtl"`:``} class="mt-1 block text-xs leading-relaxed text-muted-foreground ${i?`text-right`:``}">${p(s)}</span>`:``}
                    </span>
                  </button>`}).join(``)}
            </div>
          </div>
        </div>
      </article>`};return`
    <section class="space-y-4">
      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">${w.join(``)}</div>
        <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${d}，待处理 ${m}，已处理 ${h}">
          <span style="width:${_(d)};background:var(--danger)"></span>
          <span style="width:${_(m)};background:var(--warn)"></span>
          <span style="width:${_(h)};background:var(--ok)"></span>
        </div>
        ${C}
        ${ye(e)}
      </div>

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="surface-card rounded-2xl overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-muted/25 transition-colors">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="zb-chip zb-tone-info">${p(y.label)}</span>
            <span class="zb-chip zb-tone-neutral">目标语种：${p(r.label)}</span>
            <span class="text-foreground/90">${p(y.policyHint)}</span>
          </div>
          <span class="text-[11px] font-semibold text-primary shrink-0 whitespace-nowrap">展开平台防限流词库 / 收起</span>
        </summary>
        <div class="border-t border-border/70 px-4 py-3 space-y-2">
          ${b.filter(t=>(e.platform??`general`)===`general`||t.platforms.includes(e.platform??`general`)).slice(0,6).map(e=>{let t=e.options[0],a=t?S(t.id,t.preview,n):``;return`
            <div class="rounded-xl border border-border/80 bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="zb-chip zb-tone-neutral">${p(e.badge)}</span>
                  <span class="font-semibold text-foreground">${p(e.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">
                  推荐安全热词（${p(r.short)}）：<span ${i?`dir="rtl" class="inline-block font-medium text-foreground/90"`:`class="font-medium text-foreground/90"`}>${p(a)}</span>
                </div>
              </div>
              <a
                href="${p(St(void 0,e.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline whitespace-nowrap"
              >知乎讨论 ${s(`external`,`size-3`)}</a>
            </div>`}).join(``)}
        </div>
      </details>

      <div id="review-tabs-anchor" class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${t===`adlaw`}"
            class="zb-seg-tab"
          >法规与平台限流 (${a.length})${l?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${t===`customs`}"
            class="zb-seg-tab"
          >当地礼节习俗排查 (${o.length})${u?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
        </div>

        <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${p(v.lawFramework)}"><span>适用 · ${p(v.lawFramework)}</span></span>
          ${f>0?`<button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/review/apply-best?tab=${t}"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="primary"
                  data-size="sm"
                >
                  ${s(`sparkles`,`size-3.5`)}
                  <span>批量记录推荐方案 (${f})</span>
                </button>`:`<span class="zb-chip zb-tone-ok">${s(`check`,`size-3`)}已全部选定方案</span>`}
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${e.id}', '${t}')"
            class="btn whitespace-nowrap"
            data-variant="outline"
            data-size="sm"
          >
            ${s(`refresh`,`size-3.5`)}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      <div class="space-y-3.5">
        ${x.map(e=>T(e,t===`adlaw`?`adlaw`:`customs`)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${s(`check`,`size-4 text-[var(--ok)]`)}当前剧集内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${me.map(e=>{let t=o.filter(t=>t.dimension===e),n=t.filter(e=>!e.selectedOption).length;return`<li class="${n?`zb-tone-warn`:t.length?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 truncate">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length?` · 已处理`:``}</span></span></li>`}).join(``)}
      </ul>
    </section>
  `}var jt=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}],Mt=[`US`,`GCC`,`JP`,`EU`],Nt=[`克制专业`,`强冲突快节奏`,`高转化口播`,`自然生活化`];function q(e,t,n){let r=V.get(e),i=r.scenario===`drama`,a=e===`heir-gate`&&t===`content`&&!!n?.films,o=i&&t===`content`&&!!n?.remake,c=oe(r),l=n?.cue||(e===`heir-gate`?k(e):0),u=r.scenario===`product`&&t===`materials`,d=u?r.facts.filter(h).length:V.openCount(r),f=!a&&!o&&r.scenario===`drama`&&t===`content`?A(r).filter(e=>e.severity===`stop`).length:0,m=f?`交付冲突 ${f}`:d?`待处理 ${d}`:`可导出`;u&&!d&&(m=`资料已核验`,!r.sources.length&&r.facts.every(e=>e.source===`项目配置`)?m=`待添加资料`:r.sources.some(e=>e.status&&e.status!==`parsed`)&&(m=`待补录素材`));let g=jt[jt.findIndex(e=>e.key===t)+1],v=ie[r.scenario],y=r.scenario===`drama`&&U(r.id),b=g?.key===`content`?i?c===`films`?`场景改编 · 中美成片`:c===`remake`?`场景改编 · 海外翻拍`:`场景改编 · 原片译制`:`文案与海报`:g?.label,x=``;if(t===`materials`)x=r.scenario===`product`?Ue(r):Et(r);else if(t===`insights`)x=r.scenario===`product`?We(r):Ot(r);else if(t===`content`)x=a?`<div id="gate-films"></div>`:o?`<div id="rm" data-project="${p(r.id)}"></div>`:i?kt(r):at(r);else{let e=n?.reviewTab??`adlaw`;x=r.scenario===`product`?Ye(r,e):At(r,e)}let S=r.scenario===`product`||t!==`content`,C=r.scenario===`product`?ze(r,t,n?.reviewTab??`adlaw`):t===`content`?void 0:De(r,t),w=V.getStepBlockers(r,t),T=w.blocked||d||f?`zb-tone-warn`:`zb-tone-ok`,E=w.blocked?w.reason:d?`${m}`:m===`可导出`?`本步已完成，可进入下一步`:m,O=g?`
    <div data-step-footer class="sticky bottom-0 z-10 border-t border-border bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-4 py-3 backdrop-blur-md sm:px-6 ${S?`sm:pr-44 xl:pr-6`:`sm:pr-44`}">
      <div class="flex items-center justify-between gap-3">
        <p class="zb-chip ${w.blocked?`zb-tone-danger`:T} min-w-0 max-sm:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="truncate">${p(E)}</span></p>
        <button
          type="button"
          data-step-next
          ${w.blocked?`data-step-blocked="1"`:``}
          onclick="window.zbAdvanceStep?.('${r.id}', '${g.key}', '${t}')"
          class="btn ${w.blocked?`opacity-85`:`zb-btn-glow`} max-sm:w-full whitespace-nowrap"
          data-variant="${w.blocked?`outline`:`primary`}"
        >
          <span>${w.blocked?`待处理 ${w.count} 项 · `:``}下一步：${b}</span>
          ${s(w.blocked?`lock`:`arrowRight`,`size-4`)}
        </button>
      </div>
    </div>`:``,j=`
    <form
      hx-post="/hx/workbench/${r.id}/settings?step=${t}&reviewTab=${n?.reviewTab??`adlaw`}"
      hx-trigger="change"
      hx-target="#main-view"
      hx-swap="innerHTML"
      aria-label="出海策略配置"
      id="zb-current-strategy" class="zb-strategy-bar shrink-0"
    >
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">市场</span>
        <select name="market" aria-label="目标市场" class="select zb-strategy-select w-[5.6rem]">
          ${Mt.map(e=>`<option value="${e}" ${r.market===e?`selected`:``}>${z[e].short}</option>`).join(``)}
        </select>
      </label>
      ${r.scenario===`drama`?`
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">语种</span>
          <select name="targetLang" aria-label="目标语种" class="select zb-strategy-select w-[5.8rem]">
            ${Object.entries(I).map(([e,t])=>`<option value="${e}" ${e===V.getTargetLang(r)?`selected`:``}>${t.label}</option>`).join(``)}
          </select>
        </label>
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">平台</span>
          <select name="platform" aria-label="发布平台" class="select zb-strategy-select w-[5.4rem]">
            ${Object.entries(L).map(([e,t])=>`<option value="${e}" ${e===(r.platform??`general`)?`selected`:``}>${t.short}</option>`).join(``)}
          </select>
        </label>`:``}
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">语气</span>
        <select name="tone" aria-label="语气风格" class="select zb-strategy-select w-[6.5rem]">
          ${Nt.map(e=>`<option value="${e}" ${r.tone===e?`selected`:``}>${e}</option>`).join(``)}
        </select>
      </label>
    </form>`,M=r.scenario===`drama`&&t===`content`,ee=a?`films`:o?R(r.id):t,N=e=>e===`content`&&M?ee:te(r,e),P=M?`<div class="zb-drama-modes" role="group" aria-label="场景改编方式">
    ${r.id===`heir-gate`?`<button type="button" aria-label="中美成片" aria-pressed="${a}" ${a?`disabled`:`hx-get="/hx/workbench/heir-gate/films" hx-target="#main-view"`}><span>中美</span>成片</button>`:``}
    <button type="button" aria-label="原片译制" aria-pressed="${!o&&!a}" ${!o&&!a?`disabled`:`hx-get="/hx/workbench/${r.id}/content" hx-target="#main-view"`}><span>原片</span>译制</button>
    <button type="button" aria-label="海外翻拍" aria-pressed="${o}" ${o?`disabled`:`hx-get="/hx/workbench/${r.id}/${R(r.id)}" hx-target="#main-view"`}><span>海外</span>翻拍</button>
  </div>`:``,F=`
      <!-- Row 2: Unified Step Rail + Same-Position Strategy Controls -->
      <div class="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/60 py-1.5 lg:flex-nowrap">
        <div class="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${jt.map((e,n)=>{let i=e.key===t,a=V.isStepUnlocked(r,e.key),o=jt[n+1],c=a&&!i&&!!(o&&V.isStepUnlocked(r,o.key)),l=e.key===`content`?r.scenario===`drama`?`场景改编<span class="sr-only">与双语字幕</span>`:`文案与海报`:e.label,u=n?jt[n-1]:void 0,d=!!(u&&V.isStepUnlocked(r,u.key)&&V.isStepUnlocked(r,e.key)),f=n?`<span class="zb-step-link ${d?`is-done`:``}" aria-hidden="true"></span>`:``;if(!a)return`${f}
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
                  <span>${l}</span>
                  ${s(`lock`,`size-3 opacity-70`)}
                </button>`;let p=i?`active`:c?`done`:`open`;return`${f}
              <button
                type="button"
                role="tab"
                aria-selected="${i}"
                data-state="${p}"
                hx-get="/hx/workbench/${r.id}/${N(e.key)}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="zb-step cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span class="zb-step-num">${p===`done`?`${s(`check`,`size-3`)}<span class="sr-only">${e.num}</span>`:e.num}</span>
                <span>${l}</span>
              </button>`}).join(``)}
        </div>
        ${i&&!o&&!a?`<button type="button" class="zb-strategy-toggle" aria-expanded="false" aria-controls="zb-current-strategy" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">
          <span>${z[r.market].short} · ${I[V.getTargetLang(r)].label} · ${L[r.platform??`general`].short}</span><strong>出海设置 ${s(`chevronDown`,`size-3.5`)}</strong></button>`:``}
        ${a?`<span class="text-xs text-muted-foreground max-sm:hidden">普通话 / English · AI 短剧</span>`:o?`<div class="gate-market"><span data-rm-market></span><span data-rm-progress>翻拍稿仅存本机</span></div>`:j}
      </div>

      <!-- Row 3: Unified Zhihu Loop Bar (从知乎来 → 用在判断里 → 回知乎去) -->
      ${a?``:o?`<div class="gate-loop">
        <strong>知</strong><span data-rm-notes></span><span class="gate-hint">${r.id===`heir-gate`?`编辑只改变预览字幕，保留成片原声`:`原帖观点需结合剧情核对`}</span>
        <button class="btn" data-size="sm" data-variant="outline" data-rm="tab-2">核对依据</button>
        <button class="btn" data-size="sm" data-variant="primary" data-rm="recap">写知乎复盘</button>
      </div>`:_(r)}`,ne=`
    <div class="px-4 sm:px-6 ${r.scenario===`drama`?`zb-drama-head`:``}">
      <!-- Row 1: Unified Title & Primary Actions -->
      <div class="flex h-14 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${ke()}
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="min-w-0 truncate text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg" title="${p(r.name)}">${r.id===`heir-gate`?`<span class="hidden sm:inline">${p(r.name)}</span><span class="sm:hidden">《豪门认亲》</span>`:p(r.name)}</h1>
            <span class="zb-chip zb-tone-info shrink-0 max-lg:hidden">${v.short}</span>
            <span ${o?`data-rm-status`:M&&!a?`data-delivery-status`:``} class="zb-chip ${o||a?`zb-tone-info`:T} shrink-0 max-lg:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span data-count>${a?`双版成片`:m}</span></span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${P}
          ${i&&!M&&V.isStepUnlocked(r,`content`)?`<button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${r.id}/${R(r.id)}" hx-target="#main-view"><span class="max-sm:hidden">海外</span>翻拍</button>`:``}
          ${r.scenario===`drama`?`<button type="button" class="btn" data-variant="outline" data-size="sm" data-assistant-trigger aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${s(`sparkles`,`size-4`)} <span class="max-lg:hidden">小助手</span></button>`:``}
          ${S?r.scenario===`drama`?`<button type="button" class="btn" data-size="sm" data-variant="outline" data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
              <span data-right-panel-label class="max-sm:sr-only">展开预览</span><span aria-hidden="true" class="sm:hidden">预览</span>
            </button>`:ot():``}
          ${i&&!o&&!a?`<button
                  type="button"
                  hx-get="/hx/modal/drama-cover/${r.id}"
                  hx-target="#modal-root"
                  hx-swap="innerHTML"
                  class="btn whitespace-nowrap"
                  data-variant="outline"
                  data-size="sm"
                  title="切换短剧默认封面皮肤或上传本地封面"
                >
                  ${s(`upload`,`size-3.5`)}
                  <span class="sr-only sm:not-sr-only">封面设置</span>
                </button>`:``}
          <button
            type="button"
            ${a?`data-film-download aria-label="下载成片与字幕"`:o?`data-rm="export"`:`hx-get="/hx/modal/export/${r.id}" hx-target="#modal-root" hx-swap="innerHTML"`}
            class="btn whitespace-nowrap ${g?``:`zb-btn-glow`}"
            data-variant="${g?`outline`:`primary`}"
            data-size="sm"
          >
            ${s(`download`,`size-3.5`)}
            <span class="sr-only sm:not-sr-only">${a?`下载成片`:o?`导出制作稿`:`导出交付包`}</span>
          </button>
        </div>
      </div>

      ${r.scenario===`drama`?``:F}
    </div>`;return qe({activeProjectId:r.id,step:ee,header:ne,body:`${r.scenario===`drama`?`<div class="zb-header zb-drama-head zb-studio-flow shrink-0 px-4 sm:px-6">${F}</div>`:``}
      <section ${y&&t===`materials`&&r.needsAiFactExtraction?`data-auto-extract-facts="${r.id}"`:``}
        ${y&&n?.autoTranslate?`data-auto-translate-drama="${r.id}"`:``}
        ${!a&&!o&&y&&!r.isDemo&&(r.dramaCues?.length??0)>0&&!r.riskScan&&r.riskScanKey!==D(r)?`data-auto-risk-scan="${r.id}"`:``}
        ${!a&&M&&l?`data-initial-cue="${l}"`:``}
        role="tabpanel" class="@container flex-[1_0_auto] ${o||a?`gate-panel`:`px-4 py-5 sm:px-6 sm:py-6`}">${x}</section>`,footer:O||void 0,rightPanel:C,rightPanelLabel:r.scenario===`product`?`海报实时预览`:`放映厅实时预览`})}var Pt=[`materials`,`insights`,`content`,`review`];function Ft(e,t,n){let o=new URL(t,`http://localhost`),s=o.pathname,l=o.searchParams;if(e===`GET`&&(s===`/hx/landing`||s===`/hx/home`))return{html:xt()};if(e===`GET`&&(s===`/hx/projects`||s===`/hx/home/projects`)){let e=l.get(`filter`);return{html:W(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&s===`/hx/modal/close`)return{html:``};if(e===`GET`&&s===`/hx/modal/new-project`){let e=l.get(`scenario`)===`product`?`product`:`drama`;return{html:Me(e)}}if(e===`GET`&&s===`/hx/modal/architecture`)return{html:it()};let u=s.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&u){let e=l.get(`tab`);if(V.get(u[1]).scenario===`product`)return{html:Ae(u[1],e)};let t=e===`compliance`||e===`glossary`?e:`primary`;return{html:Ie(u[1],t)}}let f=s.match(/^\/hx\/modal\/drama-cover\/([^/]+)$/);if(e===`GET`&&f)return{html:Oe(f[1])};if(e===`POST`&&s===`/hx/projects/reset`)return V.resetDefaults(),{html:W(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&s===`/hx/projects/create`){let e=n.get(`scenario`)===`drama`?`drama`:`product`,t=n.get(`market`),r=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=[],o=[];try{i=JSON.parse(n.get(`filesJson`)??`[]`)}catch{i=[]}try{o=JSON.parse(n.get(`draftFilesJson`)??`[]`)}catch{o=[]}let s=n.get(`draftText`)??``,c=n.get(`mockPreset`)??void 0,l=V.createProject(n.get(`name`)??``,e,r,n.get(`rawText`)??``,Array.isArray(i)?i:[],s,Array.isArray(o)?o:[],e===`drama`?{productionStage:a.find(e=>e.id===n.get(`productionStage`))?.id,sync:n.get(`dramaSync`)===`yes`,lang:Object.keys(I).find(e=>e===n.get(`targetLang`)),platform:Object.keys(L).find(e=>e===n.get(`platform`)),tone:n.get(`tone`)??void 0,mockPreset:c}:{mockPreset:c});e===`drama`&&we(l.id,n.get(`automaticDrama`)===`yes`);let u=Array.isArray(o)&&o.length>0||!!s.trim();return{html:q(l.id,`materials`),toast:e===`product`?`已创建「${l.name}」（${u?`文案审核修改模式`:`从原始素材生成文案模式`} · 共 ${l.sources.length} 份文件）`:`已创建项目「${l.name}」（共 ${l.sources.length} 份素材，请先核验事实）`,closeModal:!0}}let p=s.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&p)return V.deleteProject(p[1]),{html:W(`all`),toast:`已删除项目`};let m=s.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&m){let[,e,t]=m,n=Pt.includes(t)?t:`materials`,r=V.list().find(t=>t.id===e);if(!r&&e===`heir-gate`)return{html:W(`all`),openModalHtml:Me(`drama`),toast:`《豪门认亲：别动我保洁养母》为新建项目离线案例，请先点击「一键载入」创建项目`};if(!r&&e===`dingtalk-a1`)return{html:W(`all`),openModalHtml:Me(`product`),toast:`钉钉 DingTalk A1 为新建项目离线案例，请先点击「一键载入」创建项目`};if(!r)return{html:W(),toast:`找不到项目`};if(t===`films`&&r.id===`heir-gate`)return{html:q(r.id,`content`,{films:!0})};if((t===`remake`||t===`retell`)&&r.scenario===`drama`)return{html:q(e===`heir-ep01`&&t===`remake`&&V.list().some(e=>e.id===`heir-gate`)?ne:e,`content`,{remake:!0})};let i=V.isStepUnlocked(r,n)?n:`materials`,a=l.get(`tab`),o=a===`customs`?`customs`:`adlaw`;if(!a&&i===`review`){let e=V.getAdLawFindings(r).filter(e=>!e.selectedOption).length,t=V.getCulturalFindings(r).filter(e=>!e.selectedOption).length;e===0&&t>0&&(o=`customs`)}return{html:q(e,i,{reviewTab:o,cue:Number(l.get(`cue`))||void 0}),...i===n?{}:{toast:`请先点击底部「下一步」由 AI 生成本步骤内容`}}}let h=s.match(/^\/hx\/workbench\/([^/]+)\/sources\/paste-new$/);if(e===`POST`&&h){let e=h[1],t=n.get(`role`)===`draft`?`draft`:`evidence`,r=V.addPastedProductSource(e,n.get(`title`)??``,n.get(`text`)??``,t,n.get(`category`)??void 0);return{html:q(e,`materials`),toast:r?t===`draft`?`已添加宣传推广文案，已切换为「审核修改模式」并提取冲突`:`已添加原始产品素材并重新提取事实`:`请输入有效正文内容后再保存`}}let _=s.match(/^\/hx\/workbench\/([^/]+)\/(sources|facts)\/([^/]+)\/(paste|decide|delete|role)$/);if(e===`POST`&&_){let[,e,t,r,i]=_;if(!V.list(`product`).find(t=>t.id===e))return{html:W(`all`),toast:`找不到产品项目`};let a=(t===`sources`&&i===`paste`?V.pasteProductSource(e,r,n.get(`text`)??``):t===`sources`&&i===`delete`?V.deleteProductSource(e,r):t===`sources`&&i===`role`?V.toggleProductSourceRole(e,r):t===`facts`&&i===`decide`&&V.decideProductFact(e,r,n.get(`optionId`)??``,n.get(`customValue`)??``))?i===`paste`?`已补录正文并重新提取事实`:i===`delete`?`已移除该文件并重新计算工作模式`:i===`role`?`已切换文件归属（原始素材 ⇄ 宣传推广文案）`:n.get(`optionId`)===`restore-original`?`已撤回，录音时长待核对`:`已保存拍板`:`提交未保存，请检查内容后重试`;return{html:q(e,`materials`),toast:a}}let v=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&v)return V.confirmAllFacts(v[1]),{html:q(v[1],`materials`),toast:V.get(v[1]).scenario===`product`?`已确认全部明确规格`:`已一键确认全部事实与设定`};let y=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&y)return V.addFact(y[1],n.get(`label`)??``,n.get(`value`)??``),{html:q(y[1],`materials`),toast:`已新增核验项`};let b=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&b)return V.toggleFact(b[1],b[2]),{html:q(b[1],`materials`),toast:`已更新核验状态`};let S=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/update$/);if(e===`POST`&&S)return V.updateFact(S[1],S[2],n.get(`label`)??``,n.get(`value`)??``),{html:q(S[1],`materials`),toast:`已保存核心事实矫正并确认`};let w=s.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&w)return V.deleteFact(w[1],w[2]),{html:q(w[1],`materials`),toast:`已删除该项`};let T=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/entry$/);if(e===`POST`&&T){let e=l.get(`entry`)??``,t=V.toggleCorpusEntry(T[1],e);return{html:q(T[1],`insights`),toast:t.term?t.added?`已选用语料「${t.term}」（不影响已有 AI 检索结果）`:`已取消选用「${t.term}」`:`语料未变更`}}let E=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/generate$/);if(e===`POST`&&E){let e=l.get(`step`)===`insights`?`insights`:`materials`,t=V.generateOfflineCharacters(E[1]);return{html:q(E[1],e),toast:`已离线生成 ${t.characters?.length??0} 位角色设定，可直接调整性格与形象`}}let D=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/save$/);if(e===`POST`&&D){let e=l.get(`step`)===`materials`?`materials`:`insights`;return V.updateCharacter(D[1],n.get(`speaker`)??``,n.get(`targetName`)??``,n.get(`voiceStyle`)??``,{roleIdentity:n.get(`roleIdentity`)??void 0,personality:n.get(`personality`)??void 0,appearance:n.get(`appearance`)??void 0}),{html:q(D[1],e),toast:`已保存角色设定并同步至全集工作台`}}let k=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/add$/);if(e===`POST`&&k){let e=l.get(`step`)===`insights`?`insights`:`materials`;return V.addCharacter(k[1],n.get(`speaker`)??``,n.get(`targetName`)??``,n.get(`roleIdentity`)??``,n.get(`personality`)??``,n.get(`appearance`)??``,n.get(`voiceStyle`)??``),{html:q(k[1],e),toast:`已新增角色并同步至人物表`}}let A=s.match(/^\/hx\/workbench\/([^/]+)\/characters\/delete$/);if(e===`POST`&&A){let e=l.get(`step`)===`insights`?`insights`:`materials`,t=n.get(`speaker`)??l.get(`speaker`)??``;return V.deleteCharacter(A[1],t),{html:q(A[1],e),toast:`已移除角色「${t}」`}}let j=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/cue\/(\d+)$/);if(e===`POST`&&j){let e=Number(j[2]),t=l.get(`action`);if(t===`restore`){let t=V.restoreSingleTimelineFix(j[1],e);return{html:q(j[1],`insights`),toast:t?`已恢复第 #${e} 条原始时间轴`:`该条目暂无可撤回修改`}}let n=t===`planB`?`planB`:`planA`,r=V.applySingleTimelineFix(j[1],e,n);return{html:q(j[1],`insights`),toast:r.message}}let M=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore$/);if(e===`POST`&&M){let e=l.get(`id`)??n.get(`id`)??``;return V.ignoreAuditIssue(M[1],e),{html:q(M[1],`insights`),toast:`已忽略该时间轴异常提示（可随时恢复）`}}let te=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/ignore-restore$/);if(e===`POST`&&te)return V.restoreAllIgnoredAudits(te[1]),{html:q(te[1],`insights`),toast:`已恢复全部被忽略的时间轴提示`};let N=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/undo$/);if(e===`POST`&&N){let e=V.undoTimelineFix(N[1]);return{html:q(N[1],`insights`),toast:e>0?`已撤销本次修改，恢复 ${e} 条原始时间轴`:`暂无可撤销的时间轴记录`}}let P=s.match(/^\/hx\/workbench\/([^/]+)\/timeline\/fix$/);if(e===`POST`&&P){let e=l.get(`mode`)===`all`?`all`:`overlaps`,t=V.fixTimelineOverlaps(P[1],e);return{html:q(P[1],`insights`),toast:t.count>0?t.summary:`当前时间轴无需调整`}}let F=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/pack$/);if(e===`POST`&&F){let e=l.get(`pack`),t=[`idioms`,`drama_tropes`,`platform_redlines`,`pr_customs`].includes(e)?e:`idioms`,n=V.applyCorpusPack(F[1],t);return{html:q(F[1],`insights`),toast:n>0?`已挂载 ${n} 条预置语料规则（可在下方自由停用或编辑）`:`该语料包中的规则已全部挂载`}}let re=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&re)return V.addInsight(re[1],n.get(`term`)??``,n.get(`literal`)??``,n.get(`localized`)??``,n.get(`reason`)??``),{html:q(re[1],`insights`),toast:`已添加自定义转译规则`};let ie=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&ie)return V.toggleInsight(ie[1],decodeURIComponent(ie[2])),{html:q(ie[1],`insights`),toast:`已更新规则状态`};let oe=s.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&oe)return V.deleteInsight(oe[1],decodeURIComponent(oe[2])),{html:q(oe[1],`insights`),toast:`已删除规则`};let se=s.match(/^\/hx\/workbench\/([^/]+)\/product\/(save|poster|sync|guard\/fix|image\/clear)$/);if(e===`POST`&&se){let[,e,t]=se,i=V.list(`product`).find(t=>t.id===e);if(!i)return{html:W(),toast:`找不到产品项目`};let a=t===`poster`||t===`image/clear`,o=l.get(`step`)??`content`,s=Pt.includes(o)&&V.isStepUnlocked(i,o)?o:`materials`,u=l.get(`tab`)===`customs`?`customs`:`adlaw`;if(!i.productCopy||!a&&!V.isStepUnlocked(i,`content`))return{html:q(e,s,{reviewTab:u}),toast:`请先进入产品成品工作台`};let f;if(t===`save`){let t=Object.fromEntries(C.flatMap(e=>{let t=n.get(e.replace(`:`,``));return t===null?[]:[[e,t]]}));V.updateProductCopy(e,r(i.productCopy,t)),f=`已保存文案并重绘海报`}else if(t===`poster`){let t=O.find(([e])=>e===l.get(`ratio`))?.[0],n=ee.find(([e])=>e===l.get(`theme`))?.[0],r=ae.find(([e])=>e===l.get(`layout`))?.[0],a=d.find(([e])=>e===l.get(`template`))?.[0],o=l.get(`source`)===`ai`||l.get(`source`)===`vector`?l.get(`source`):void 0;V.updateProductCopy(e,{...t?{posterRatio:t}:{},...n?{posterTheme:n}:{},...r?{posterLayout:r,posterSource:`vector`}:{},...a?{aiPosterTemplate:a}:{},...o?{posterSource:o}:{}});let s=V.get(e)?.productCopy??i.productCopy,c=O.find(([e])=>e===s.posterRatio)?.[1]??`当前画幅`,u=s.aiPosters?.[s.posterRatio],p=e=>d.find(([t])=>t===e)?.[1]??e??``,m=s.aiPosterTemplate??`spotlight`;o===`vector`?f=`已切换到矢量版式 · 文字与核验文案实时同步`:o===`ai`?f=u?u.template===m?`已切换到 AI 商业海报 · 显示已生成的「${p(u.template)}」`:`已切换到 AI 商业海报 · 画面仍是「${p(u.template)}」，「${p(m)}」还没有生成`:`已切换到 AI 商业海报 · ${c}还没有生成，选好模板后点「生成商业海报」`:a&&(f=u?u.template===a?`已切回「${p(a)}」· 显示已生成的海报`:`已选「${p(a)}」· 画面仍是「${p(u.template)}」，点「生成商业海报」生成新风格`:`已选「${p(a)}」· 点「生成商业海报」生成`)}else if(t===`sync`)V.updateProductCopy(e,g(i,{preserveUserEdits:l.get(`regenerate`)!==`1`})),f=`已按最新上游规则同步文案`;else if(t===`guard/fix`){let t=x(i,l.get(`id`)??n.get(`id`)??``);if(t){let{copy:n,warning:r}=t;V.updateProductCopy(e,n),V.recordProductGuard(i,[{field:r.fieldKey,excerpt:r.excerpt,replacement:c(n,r.fieldKey)}])}f=t?`已换回安全表达`:`这条告警已更新`}else f=V.setProductImage(e)?`已移除产品图`:`浏览器存储空间不足`;return{html:q(e,a?s:`content`,{reviewTab:u}),toast:f}}let ce=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&ce){let e=n.get(`zh`)??``,t=(n.get(`en`)??``).trim();return V.addDramaCue(ce[1],n.get(`speaker`)??``,e,t),{html:q(ce[1],`content`),toast:`已新增字幕条`}}let le=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&le){let e=l.get(`step`),t=e===`insights`||e===`materials`||e===`review`?e:`content`;return V.deleteDramaCue(le[1],le[2]),{html:q(le[1],t),toast:`已删除该字幕条并同步更新全集时间轴`}}let R=s.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&R)return V.updateDramaCue(R[1],R[2],{timecode:n.get(`timecode`)??void 0,speaker:n.get(`speaker`)??void 0,zh:n.get(`zh`)??void 0,en:n.get(`en`)??void 0}),{html:q(R[1],`content`),toast:`已保存字幕并重算语速`};let z=s.match(/^\/hx\/workbench\/([^/]+)\/review\/apply-best$/);if(e===`POST`&&z){let e=l.get(`tab`)===`customs`?`customs`:`adlaw`,{applied:t}=V.applyBestCompliance(z[1]);return{html:q(z[1],`review`,{reviewTab:e}),toast:t>0?`已记录 ${t} 项推荐方案，请在场景改编复核完整台词`:`没有新的可应用方案，已确认的片段不会被覆盖`}}let ue=s.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&ue){let e=l.get(`tab`)===`customs`?`customs`:`adlaw`;return V.rescanProject(ue[1]),{html:q(ue[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let de=s.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&de){let e=V.resolveAdLaw(de[1],de[2],l.get(`option`)??``);return{html:q(de[1],`review`,{reviewTab:`adlaw`}),toast:e.scenario===`product`?`已保存合规处理方案`:e.updatedAt}}let fe=s.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&fe){let e=V.resolveCultural(fe[1],fe[2],l.get(`option`)??``);return{html:q(fe[1],`review`,{reviewTab:`customs`}),toast:e.scenario===`product`?`已保存礼节处理方案`:e.updatedAt}}let B=s.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&B){let e=l.get(`step`)??`materials`,t=Pt.includes(e)?e:`materials`,r=l.get(`reviewTab`)===`customs`?`customs`:`adlaw`,a=V.get(B[1]),o=a.market,s=a.platform??`general`,c=V.getTargetLang(a),u=n.get(`market`),d=u===`US`||u===`GCC`||u===`JP`||u===`EU`?u:void 0;if(a.scenario===`product`)return V.updateSettings(B[1],d,n.get(`tone`)??void 0),{html:q(B[1],t,{reviewTab:r}),toast:d?`已切换目标市场为 ${d}，规则已同步`:`已更新语气配置`};let f=n.get(`targetLang`),p=f===`en`||f===`ja`||f===`ar`||f===`es`?f:void 0,m=n.get(`platform`),h=m===`general`||m===`tiktok`||m===`youtube`||m===`bilibili`||m===`meta`?m:void 0,g=p&&p!==c?p:void 0;V.updateSettings(B[1],d,n.get(`tone`)??void 0,h,g);let _=V.getTargetLang(V.get(B[1])),v=V.get(B[1]),y=_!==c&&t===`content`&&v.scenario===`drama`&&U(v.id)&&i()&&!!v.dramaCues?.some(e=>e.translations?.[_]===void 0),b=g?y?`已切换为「${I[g].label}」，正在并发精译全集字幕…`:`已切换目标语种为「${I[g].label}」，请核对该语种的译稿与依据`:h&&h!==s?`已切换发布平台为「${L[h].label}」，请按新渠道复核投放条件`:d&&d!==o?`已切换目标市场为 ${d}（语种同步为 ${I[_].short}），请按新市场复核`:`已更新语气配置（点击 AI 精译即可按新语气重译）`;return{html:q(B[1],t,{reviewTab:r,autoTranslate:y}),toast:b}}return{html:xt()}}function It(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
`:super.getAllResponseHeaders()}getResponseHeader(e){return this._isMock?e.toLowerCase()===`content-type`?`text/html; charset=utf-8`:null:super.getResponseHeader(e)}send(t){if(!this._isMock){super.send(t);return}let n=new URLSearchParams;if(typeof t==`string`)for(let[e,r]of new URLSearchParams(t).entries())n.append(e,r);else t instanceof FormData&&t.forEach((e,t)=>{typeof e==`string`&&n.append(t,e)});let r=Ft(this._mockMethod,this._mockUrl,n);queueMicrotask(()=>{Object.defineProperty(this,"readyState",{value:4,configurable:!0}),Object.defineProperty(this,"status",{value:200,configurable:!0}),Object.defineProperty(this,"statusText",{value:`OK`,configurable:!0}),Object.defineProperty(this,"responseText",{value:r.html,configurable:!0}),Object.defineProperty(this,"response",{value:r.html,configurable:!0}),Object.defineProperty(this,"responseURL",{value:new URL(this._mockUrl,window.location.origin).href,configurable:!0}),this.dispatchEvent(new Event(`readystatechange`)),this.dispatchEvent(new ProgressEvent(`load`)),this.dispatchEvent(new ProgressEvent(`loadend`)),r.closeModal&&e.onCloseModal(),r.openModalHtml&&e.onOpenModal?.(r.openModalHtml),r.toast&&e.onToast(r.toast)})}}window.XMLHttpRequest=n}function Lt(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function Rt(e){return Lt(e).replace(/\*\*(.+?)\*\*/g,`<strong class='font-semibold text-foreground'>$1</strong>`).replace(/`([^`]+)`/g,`<code class='rounded bg-muted px-1 py-0.5 font-mono text-[11px]'>$1</code>`).replace(/\n/g,`<br />`)}function zt(){let e=window.location.hash||`#/landing`,t=e.match(/^#\/workbench\/([^/?]+)\/([^/?]+)/);if(t){let[,e,n]=t,r=n===`retell`?`remake`:n,i=V.get(e),a={materials:`01 资料与设定（核验核心事实与人物背景）`,insights:`02 知乎转译（时间轴体检、人物称谓一致与知乎语境语义规则）`,review:`03 法规与礼节排查（目标地区法规、平台防限流敏感词、5维文化礼节）`,remake:`04 海外翻拍（拆解剧情、比较原剧和翻拍、核对跨集影响与试读反馈）`,content:i.scenario===`drama`?`04 双语字幕成品工作台（目标语精译、排版预览与导出）`:`04 英文广告与海报工作台`},o=I[V.getTargetLang(i)],s=z[i.market],c=L[i.platform??`general`];return{badge:`${a[r]?.split(`（`)[0]??r} · ${s.short} · ${o.short}`,summary:[`当前项目：${i.name}（类型：${i.scenario===`drama`?`AI短剧`:`产品广告与海报`}）`,`当前步骤：${a[r]??r}`,`策略设置：目标地区=${s.label}，目标语种=${o.label}，发布平台=${c.label}，语气=${i.tone}`,`核心事实数：${i.facts.length}，转译规则数：${i.insights.length}${i.dramaCues?`，字幕条数：${i.dramaCues.length}`:``}`].join(`
`)}}return e.startsWith(`#/projects`)?{badge:`项目进度看板`,summary:`当前页面：项目进度看板（优先引导新建 AI短剧项目，也可新建产品广告海报，支持一次上传多份 .srt/.md/.txt 文件）。`}:{badge:`产品概览页`,summary:`当前页面：Zhihu Bridge 产品概览首页（点击「进入工作台」可开始四步本地化流程）。`}}function Bt(e){return new Promise((t,n)=>{let r=new FileReader;r.onerror=()=>n(Error(`图片读取失败`)),r.onload=()=>{let e=typeof r.result==`string`?r.result:``;if(!e)return n(Error(`空图片数据`));let i=new Image;i.onload=()=>{let n=Math.min(1,1280/Math.max(i.width||1,i.height||1)),r=Math.max(1,Math.round(i.width*n)),a=Math.max(1,Math.round(i.height*n)),o=document.createElement(`canvas`);o.width=r,o.height=a;let s=o.getContext(`2d`);if(!s)return t(e);s.drawImage(i,0,0,r,a),t(o.toDataURL(`image/jpeg`,.84))},i.onerror=()=>t(e),i.src=e},r.readAsDataURL(e)})}function Vt(e={}){if(document.getElementById(`zb-assistant-root`))return;let t=!1,n=!1,r=``,a=``,o=``,s=[{role:`assistant`,text:`你好！我是 **Zhihu Bridge AI 小助手**。
你可以在页面**任意划选文本**、或**上传/粘贴截图（⌘V）**放进对话框，随时向我咨询：
• **平台流程指引**：当前步骤该怎么操作
• **进一步翻译与差异对比**：拆解不同英文/日文/阿语译法的细微语气差别
• **合规与防限流答疑**：解释 TikTok / YouTube / B站 / 地区礼节红线`}],c=document.createElement(`button`);c.id=`zb-assistant-sel-pill`,c.type=`button`,c.className=`fixed z-[65] items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground shadow-lg hover:opacity-95 transition-transform cursor-pointer`,c.style.display=`none`,c.innerHTML=`<span>✨ 问 AI 小助手</span>`,document.body.appendChild(c);let l=()=>{c.style.display=`none`},u=(e,t)=>{c.style.top=`${e}px`,c.style.left=`${t}px`,c.style.display=`inline-flex`},d=document.createElement(`div`);d.id=`zb-assistant-root`,d.className=`fixed bottom-[76px] right-3 sm:bottom-4 sm:right-4 z-[60] flex flex-col items-end gap-2.5`,d.innerHTML=`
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
  `,document.body.appendChild(d);let f=document.getElementById(`zb-assistant-panel`),p=document.getElementById(`zb-assistant-toggle`),m=document.getElementById(`zb-assistant-close`),h=document.getElementById(`zb-assistant-clear`),g=document.getElementById(`zb-assistant-arrow`),_=document.getElementById(`zb-assistant-ctx-badge`),v=document.getElementById(`zb-assistant-messages`),y=document.getElementById(`zb-assistant-attachments`),b=document.getElementById(`zb-assistant-form`),x=document.getElementById(`zb-assistant-input`),S=document.getElementById(`zb-assistant-send`),C=document.getElementById(`zb-assistant-grab-sel`),w=document.getElementById(`zb-assistant-file`);function E(){_.textContent=zt().badge}function D(){!r&&!a?(y.classList.add(`hidden`),y.innerHTML=``):(y.classList.remove(`hidden`),y.innerHTML=`
      ${r?`<div class="flex items-start justify-between gap-2 rounded-lg border border-primary/25 bg-secondary/40 px-2.5 py-1.5 text-[11px]">
              <div class="min-w-0">
                <span class="font-semibold text-primary">引用文本：</span>
                <span class="text-foreground/90 break-words">${Lt(r.slice(0,140))}${r.length>140?`…`:``}</span>
              </div>
              <button type="button" id="zb-rm-quote" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
      ${a?`<div class="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px]">
              <div class="flex items-center gap-2 min-w-0">
                <img src="${a}" alt="待提问图片" class="size-9 rounded object-cover border border-border shrink-0" />
                <span class="text-muted-foreground truncate">已附带图片（将连同问题一并解析）</span>
              </div>
              <button type="button" id="zb-rm-image" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
    `,document.getElementById(`zb-rm-quote`)?.addEventListener(`click`,()=>{r=``,D()}),document.getElementById(`zb-rm-image`)?.addEventListener(`click`,()=>{a=``,D()}))}function O(){v.innerHTML=s.map(e=>e.role===`user`?`
            <div class="flex justify-end">
              <div class="max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-xs text-primary-foreground space-y-1.5 shadow-xs">
                ${e.quote?`<div class="rounded-md bg-white/15 px-2 py-1 text-[11px] leading-snug border-l-2 border-white/60">“${Lt(e.quote.slice(0,160))}${e.quote.length>160?`…`:``}”</div>`:``}
                ${e.imageDataUrl?`<img src="${e.imageDataUrl}" alt="提问截图" class="max-h-36 rounded-lg border border-white/25 object-contain" />`:``}
                <div class="leading-relaxed whitespace-pre-wrap break-words">${Lt(e.text)}</div>
              </div>
            </div>`:`
          <div class="flex justify-start">
            <div class="max-w-[92%] rounded-2xl rounded-bl-sm border ${e.isError?`border-destructive/40 bg-destructive/10 text-destructive`:`border-border bg-card text-foreground`} px-3.5 py-2.5 text-xs leading-relaxed break-words shadow-xs">
              ${Rt(e.text)}
            </div>
          </div>`).join(``),n&&(v.innerHTML+=`
        <div class="flex justify-start">
          <div class="rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground inline-flex items-center gap-2">
            <span class="inline-block size-2 rounded-full bg-primary animate-pulse"></span>
            <span>AI 小助手正在结合当前项目思考…</span>
          </div>
        </div>`),v.scrollTop=v.scrollHeight}function k(){document.querySelectorAll(`[aria-controls="zb-assistant-panel"]`).forEach(e=>{e.setAttribute(`aria-expanded`,String(t))})}function A(e){if(t=e,f.style.display=t?`flex`:`none`,f.classList.toggle(`hidden`,!t),f.classList.toggle(`flex`,t),k(),g.style.transform=t?`rotate(180deg)`:`rotate(0deg)`,t)l(),E(),O(),x.focus({preventScroll:!0});else{let e=document.querySelector(`[data-assistant-trigger]`);(e?.getClientRects().length?e:p).focus({preventScroll:!0})}}async function j(t){if(n)return;let o=(t??x.value).trim();if(!o&&!r&&!a)return;let c=o||(a?`请帮我分析这张图片里的内容，并结合当前出海本地化流程给出建议。`:`请帮我详细解释并进一步翻译这段选中内容，给出不同风格的对比和中文差异说明。`),l=r,u=a;s.push({role:`user`,text:c,...l?{quote:l}:{},...u?{imageDataUrl:u}:{}}),t||(x.value=``),r=``,a=``,D(),n=!0,S.disabled=!0,O();try{if(!i())throw Error(`当前未连接实时 AI 引擎，请检查本地 Codex CLI 或顶栏 AI 引擎配置。`);let e=zt(),t=s.slice(-6,-1).map(e=>`${e.role===`user`?`用户`:`助手`}: ${e.quote?`[引用:${e.quote.slice(0,80)}] `:``}${e.text}`).join(`
`),n=[`【当前网页上下文】\n${e.summary}`,t?`【最近对话】\n${t}`:``,l?`【用户在网页上划选引用的内容】\n${l}`:``,`【用户本次提问】\n${c}`].filter(Boolean).join(`

`),r=await T(`你是 Zhihu Bridge（短剧出海改编工作台，也支持产品广告与海报）内置的右下角 AI 小助手。
你的三大核心职责：
1) 平台流程指引：用简洁中文告诉创作者 01资料与设定 -> 02知乎转译(含时间轴体检/人物一致) -> 03法规与礼节排查(含一键最佳方案与平台防限流) -> 04双语字幕成品工作台 的操作要点。
2) 进一步翻译与风格对比：当用户引用或贴出句子时，给出 2-3 种不同语气/平台风格的译法，并用中文讲清每一种之间的细微差别。
3) 自由答疑与看图解答：结合用户附带的文字或截图，精准、简洁、友好地解答（回答控制在 220 字以内，条理分明，使用中文）。`,n,900,{task:`ai-assistant`,imageDataUrl:u||void 0});if(!r)throw Error(`AI 小助手返回了空回复`);s.push({role:`assistant`,text:r})}catch(t){e.onDevError?.(`AI 小助手对话`,t)||t instanceof Error&&t.message,s.push({role:`assistant`,text:`抱歉，AI 小助手暂时开小差了，请稍后重试。`,isError:!0})}finally{n=!1,S.disabled=!1,O()}}p.addEventListener(`click`,()=>A(!t)),document.addEventListener(`click`,e=>{e.target instanceof Element&&e.target.closest(`[data-assistant-trigger]`)&&A(!t)}),d.addEventListener(`keydown`,e=>{e.key===`Escape`&&t&&!e.isComposing&&(e.preventDefault(),e.stopPropagation(),A(!1))}),m.addEventListener(`click`,()=>A(!1)),h.addEventListener(`click`,()=>{s.splice(1),r=``,a=``,D(),O(),e.onToast?.(`已清空小助手对话记录`)}),b.addEventListener(`submit`,e=>{e.preventDefault(),j()}),x.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),j())}),d.querySelectorAll(`[data-zb-quick]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.zbQuick;t===`guide`?j(`请结合我当前所在页面和项目设置，给我清晰的操作流程指引和下一步建议。`):t===`translate`?r?j(`请把这段引用内容进一步精译，给出 3 种不同风格（自然口语 / 爆款网感 / 商战正剧），并用中文解释它们的区别。`):(x.value=`请帮我把这句话进一步精译并对比不同风格（附中文差异说明）：`,x.focus()):t===`compliance`&&j(`请解释当前目标地区和发布平台最容易踩坑的限流/法规/礼节红线，以及怎么安全改写？`)})}),document.addEventListener(`mouseup`,e=>{let t=e.target;!t||d.contains(t)||c.contains(t)||(t.closest(`input, textarea, select, [contenteditable='true']`)?l():window.setTimeout(()=>{let e=window.getSelection(),t=e?.toString().trim()||``;if(t.length>=2&&t.length<=600&&e&&e.rangeCount>0){o=t;let n=e.getRangeAt(0).getBoundingClientRect();if(n.width>0||n.height>0){let e=Math.max(12,n.top-36),t=Math.min(window.innerWidth-150,Math.max(12,n.left+n.width/2-64));u(e,t);return}}l()},10))}),document.addEventListener(`mousedown`,e=>{c.contains(e.target)||l()}),document.addEventListener(`scroll`,l,!0),document.addEventListener(`keydown`,l),c.addEventListener(`click`,()=>{o&&(r=o,D(),A(!0),l(),e.onToast?.(`已将选中文本放入 AI 小助手对话框`))}),C.addEventListener(`click`,()=>{let t=window.getSelection()?.toString().trim()||o;t?(r=t,D(),x.focus(),e.onToast?.(`已引用选中文本`)):e.onToast?.(`请先用鼠标在页面上划选一段文字，再点击引用`)}),w.addEventListener(`change`,async()=>{let t=w.files?.[0];if(w.value=``,t)try{a=await Bt(t),D(),e.onToast?.(`已添加图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败，请换一张 PNG/JPG 试试`)}}),f.addEventListener(`paste`,async t=>{let n=t.clipboardData?.items;if(n){for(let r of Array.from(n))if(r.type.startsWith(`image/`)){let n=r.getAsFile();if(n){t.preventDefault();try{a=await Bt(n),D(),e.onToast?.(`已粘贴截图至 AI 小助手`)}catch{e.onToast?.(`粘贴图片读取失败`)}return}}}}),f.addEventListener(`dragover`,e=>{e.preventDefault()}),f.addEventListener(`drop`,async t=>{let n=t.dataTransfer?.files?.[0];if(n&&n.type.startsWith(`image/`)){t.preventDefault();try{a=await Bt(n),D(),e.onToast?.(`已拖入图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败`)}}}),window.addEventListener(`hashchange`,()=>{l(),E()}),document.body.addEventListener(`htmx:afterSwap`,()=>{l(),k(),E()}),O()}window.htmx=H;var Ht;function J(e){let t=document.getElementById(`toast-root`);if(!t)return;Ht&&window.clearTimeout(Ht),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),Ht=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=J,window.zbConfirm=(e,t,n=`确认删除`)=>{if(typeof HTMLDialogElement>`u`||!HTMLDialogElement.prototype.showModal)return Promise.resolve(window.confirm(`${e}\n\n${t}`));let r=document.getElementById(`zb-confirm-dialog`);r&&r.remove();let i=document.createElement(`dialog`);return i.id=`zb-confirm-dialog`,i.setAttribute(`aria-labelledby`,`zb-confirm-title`),i.className=`m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45 backdrop:backdrop-blur-[2px]`,i.innerHTML=`
    <div class="space-y-2">
      <h2 id="zb-confirm-title" class="text-base font-bold text-foreground">${p(e)}</h2>
      <p class="text-xs leading-relaxed text-muted-foreground">${p(t)}</p>
    </div>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button type="submit" value="cancel" autofocus class="btn" data-variant="outline" data-size="sm">取消</button>
      <button type="submit" value="confirm" class="btn bg-destructive text-white hover:opacity-90" data-size="sm">${p(n)}</button>
    </form>`,document.body.append(i),new Promise(e=>{i.addEventListener(`close`,()=>{e(i.returnValue===`confirm`),i.remove()},{once:!0}),i.showModal()})},document.addEventListener(`htmx:confirm`,e=>{let t=e.detail;if(!t?.question)return;e.preventDefault();let n=/重置/.test(t.question),r=/撤销/.test(t.question),i=n?`确认重置示例数据`:r?`确认撤销修改`:`确认删除操作`,a=n?`确认重置`:r?`确认撤销`:`确认删除`;window.zbConfirm(i,t.question,a).then(e=>{e&&t.issueRequest(!0)})}),window.zbCopyPreview=e=>void st(`export-preview`,e?`已复制审阅内容，仍有交付冲突。`:`已复制导出内容。`),he(),mt(),Ne();function Ut(e){let t=document.getElementById(`zb-reconcile`);if(!t)return;let n=t.querySelector(`details.zb-rc-more`)?.hasAttribute(`open`);t.outerHTML=f(V.get(e)),n&&document.querySelector(`#zb-reconcile details.zb-rc-more`)?.setAttribute(`open`,``)}window.zbReconcileTry=(e,t)=>{let n=decodeURIComponent(e);m(V.get(n),t),Ut(n)},window.zbReconcileGuideDismiss=()=>{ce(),document.querySelector(`#zb-reconcile .zb-rc-guide`)?.remove()},window.zbReconcileLaw=(e,n)=>{let r=decodeURIComponent(e);t(V.get(r),n,()=>Ut(r))},window.zbReconcileZhihu=(e,t)=>{let n=decodeURIComponent(e);se(V.get(n),t,()=>Ut(n))},window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),J(`已下载 ${e}`)},window.zbDownloadPosterSvg=async(e,t)=>{try{w(e,new Blob([await F(t)],{type:`image/svg+xml;charset=utf-8`})),J(`已下载 ${e}`)}catch{J(`SVG 导出失败，请确认后端服务在运行`)}},window.zbDownloadPosterPng=async(e,t)=>{try{w(e,await le(t)),J(`已导出高清海报 ${e}`)}catch{J(`PNG 渲染失败，请改用 SVG 下载`)}},window.zbDownloadPosterPdf=async(e,t,n)=>{try{w(e,await B(t,n)),J(`已导出高清海报 ${e}`)}catch{J(`PDF 导出失败，请重试`)}};async function Wt(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}function Y(e,t){let n=document.getElementById(e===`draft`?`proj-draft-file-list`:`proj-file-list`);n&&(n.innerHTML=t.map((t,n)=>`<span class="inline-flex items-center gap-1 rounded-md ${e===`draft`?`bg-primary/15 text-primary`:`bg-secondary text-secondary-foreground`} px-2 py-0.5 text-[11px] font-medium">${t.category?`<span class="opacity-70">[${p(t.category)}]</span> `:``}${p(t.name)} (${p(t.size)})${t.status&&t.status!==`parsed`?` <span title="${p(t.note??``)}" class="text-destructive">无法读出文字</span>`:``}<button type="button" class="ml-0.5 cursor-pointer opacity-70 hover:opacity-100" aria-label="移除 ${p(t.name)}" onclick="window.zbRemoveModalFile?.('${e}',${n})">×</button></span>`).join(``))}window.zbSyncModalModeBadge=()=>{let e=document.getElementById(`proj-mode-badge`);if(!e)return;let t=document.getElementById(`proj-draft-files-json`),n=document.getElementById(`proj-draft-text`),r=0;try{let e=JSON.parse(t?.value||`[]`);Array.isArray(e)&&(r=e.length)}catch{r=0}let i=r>0||!!n?.value.trim();e.className=`zb-chip ${i?`zb-tone-info`:`zb-tone-ok`} text-[10px]`,e.textContent=i?`审核修改模式 · 将审改您的推广文案`:`留空 = 根据原始素材生成文案`},window.zbPickModalFiles=(e,t,n)=>{let r=document.getElementById(e===`draft`?`proj-draft-file-input`:`proj-file-input`);r&&(r.dataset.uploadCategory=n,r.dataset.uploadRole=e,r.accept=t||`.srt,.md,.txt,.csv,.docx,.pdf`,r.click())},window.zbRemoveModalFile=(e,t)=>{let n=document.getElementById(e===`draft`?`proj-draft-files-json`:`proj-files-json`);if(!n)return;let r=[];try{r=JSON.parse(n.value||`[]`)}catch{r=[]}if(r.splice(t,1),n.value=JSON.stringify(r),Y(e,r),e===`evidence`){let e=document.getElementById(`proj-file-label`);e&&(e.textContent=r.length?`已选择 ${r.length} 份文件（可继续点击追加）`:`点击选择一份或多份 .pdf / .csv / .md / .txt / .docx 原始素材`)}window.zbSyncModalModeBadge?.()},window.zbChangeUploadScenario=e=>{let t=e.form?.querySelector(`#proj-name`);t&&(t.placeholder=e.value===`drama`?`例如：《逆袭千金》第 2 集`:`例如：DJI Osmo Action 5 Pro 北美投放`);let n=e.value===`drama`,r=e.form?.querySelector(`#proj-source-heading`),i=e.form?.querySelector(`#proj-format-note`),a=e.form?.querySelector(`label[for="proj-text"]`);r&&(r.textContent=n?`上传剧本或字幕（可多选或追加）`:`① 原始产品素材`),i&&(i.textContent=n?`支持中文或双语字幕，已有译文会保留`:`支持 .pdf / .docx / .md / .txt / .csv`),a&&(a.textContent=n?`短剧字幕 / 剧本内容`:`或直接粘贴原始产品资料（可选）`);let o=e.form?.querySelector(`#proj-drama-settings`);o&&(o.disabled=e.value!==`drama`,o.classList.toggle(`hidden`,o.disabled));let s=e.form?.querySelector(`#proj-file-input`);s&&(s.accept=e.value===`drama`?`.srt,.md,.txt,.csv`:Le);let c=e.form?.querySelector(`#proj-file-label`),l=e.form?.querySelector(`#proj-files-json`);c&&l?.value===`[]`&&(c.textContent=`点击选择文件（`+s?.accept+`）`)},window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=n?.querySelector(`#proj-scenario`),i=r?.value===`product`,a=document.getElementById(`proj-files-json`),o=document.getElementById(`proj-file-label`),s=document.getElementById(`proj-text`),c=e.dataset.uploadCategory||``,l=e.dataset.uploadRole===`evidence`?`evidence`:void 0;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,i&&(e.accept=Le);let u=n?.querySelector(`#proj-name`);u&&!u.value.trim()&&(u.value=t[0].name.replace(/\.[^.]+$/,``).replace(/[_-]+/g,` `).trim());let d=[];try{d=JSON.parse(a?.value||`[]`)}catch{d=[]}let f;if(i){let i=n?.querySelector(`button[type="submit"]`);e.disabled=!0,i&&(i.disabled=!0),r&&(r.disabled=!0),o&&(o.textContent=`正在读取素材…`);try{f=(await rt(t,d)).map(e=>({...e,...l?{role:l}:{},...c?{category:c}:{}}))}catch(e){o&&(o.textContent=`点击选择文件（可继续追加）`),J(e instanceof Error?e.message:`无法读取文件`);return}finally{e.disabled=!1,i&&(i.disabled=!1),r&&(r.disabled=!1),e.value=``}if(!e.isConnected)return}else f=await Wt(e.files);let p=[...d,...f];if(a&&(a.value=JSON.stringify(p)),o&&(o.textContent=`已选择 ${p.length} 份文件（可继续点击追加）`),Y(`evidence`,p),s&&!i){let e=p.map(e=>e.content).filter(Boolean).join(`

`);e&&(s.value=e.slice(0,1e4))}e.value=``,J(`已读取 ${f.length} 份原始素材（共 ${p.length} 份）`)},window.zbReadDraftFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=document.getElementById(`proj-draft-files-json`),i=e.dataset.uploadCategory||`待审宣传文案`;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,e.accept=Le;let a=[];try{a=JSON.parse(r?.value||`[]`)}catch{a=[]}let o=n?.querySelector(`button[type="submit"]`);e.disabled=!0,o&&(o.disabled=!0),J(`正在解析宣传推广文案…`);let s;try{s=(await rt(t,a)).map(e=>({...e,role:`draft`,category:i}))}catch(e){J(e instanceof Error?e.message:`无法读取推广文案文件`);return}finally{e.disabled=!1,o&&(o.disabled=!1),e.value=``}if(!e.isConnected)return;let c=[...a,...s];r&&(r.value=JSON.stringify(c)),Y(`draft`,c),window.zbSyncModalModeBadge?.(),J(`已读取 ${s.length} 份宣传推广文案（将进入审核修改模式）`)},window.zbTriggerWorkbenchUpload=(e,t,n,r)=>{let i=document.getElementById(`wb-upload-input`);i&&(i.dataset.uploadRole=t,i.dataset.uploadCategory=r,i.accept=n||`.srt,.md,.txt,.csv,.docx,.pdf`,i.click())},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=V.get(e).scenario===`product`,r=t.dataset.uploadRole===`draft`?`draft`:`evidence`,i=t.dataset.uploadCategory||(r===`draft`?`待审宣传文案`:``);t.dataset.uploadRole=`evidence`,t.dataset.uploadCategory=``,n&&(t.accept=Le);let a;if(n){t.disabled=!0,J(r===`draft`?`正在解析宣传推广文案…`:`正在解析原始素材…`);try{a=(await rt(Array.from(t.files))).map(e=>({...e,role:r,...i?{category:i}:{}}))}catch(e){J(e instanceof Error?e.message:`无法读取文件`);return}finally{t.disabled=!1,t.value=``}if(!V.list(`product`).some(t=>t.id===e))return}else a=await Wt(t.files);if(V.appendSources(e,a),t.value=``,(!n||t.isConnected)&&H.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML`}),!n){J(`已追加短剧素材`);return}let o=a.filter(e=>e.status&&e.status!==`parsed`).length;J(o?`已追加 ${a.length} 份文件，${o} 份需要补录`:r===`draft`?`已上传 ${a.length} 份宣传推广文案，进入「审核修改模式」`:`已上传 ${a.length} 份原始素材并提取新事实`)},window.zbApplyGateDramaPreset=()=>{let e=ue(),t=(e,t)=>{let n=document.getElementById(e);n&&(n.value=t)};t(`proj-name`,pe),t(`proj-market`,`US`),t(`proj-lang`,`en`),t(`proj-platform`,`tiktok`),t(`proj-tone`,`强冲突快节奏`),t(`proj-stage`,`overseas_remake`),t(`proj-mock-preset`,`gate`);let n=[...e.sources.map(e=>({name:e.name,size:e.size,type:e.type.toUpperCase(),content:e.content??``,category:e.name.endsWith(`.srt`)?`原片字幕`:`跨集大纲`})),{name:`正门_中式原片_cn.mp4`,size:`9.5 MB`,type:`MP4`,content:``,category:`原片视频轨`}],r=document.getElementById(`proj-files-json`);r&&(r.value=JSON.stringify(n));let i=document.getElementById(`proj-file-label`);i&&(i.textContent=`已载入离线案例：46 句原片字幕 + 跨集大纲 + 原片视频轨（可继续追加）`),Y(`evidence`,n);let a=document.getElementById(`proj-text`);a&&(a.value=e.sources[0]?.content??``),document.querySelectorAll(`[data-drama-sample]`).forEach(e=>{e.classList.remove(`border-primary`,`ring-1`,`ring-primary/35`,`bg-secondary/45`)});let o=document.querySelector(`[data-featured-preset="gate"]`);o?.classList.add(`border-primary`,`ring-2`,`ring-primary/35`,`bg-secondary/45`);let s=o?.querySelector(`[data-preset-cta]`);s&&(s.textContent=`已载入 ✓`),J(`已载入离线案例《豪门认亲：别动我保洁养母》，点击「创建并进入工作台」开始体验`)},window.zbApplyDingtalkPreset=()=>{let e=(e,t)=>{let n=document.getElementById(e);n&&(n.value=t)};e(`proj-name`,be.name),e(`proj-market`,`US`),e(`proj-mock-preset`,`dingtalk-a1`);let t=M.filter(e=>e.role!==`draft`).map(e=>({name:e.name,size:e.size,type:e.type,content:e.content??``,status:`parsed`,role:`evidence`,category:e.category??`原始产品素材`})),n=M.filter(e=>e.role===`draft`).map(e=>({name:e.name,size:e.size,type:e.type,content:e.content??``,status:`parsed`,role:`draft`,category:e.category??`待审宣传文案`})),r=document.getElementById(`proj-files-json`);r&&(r.value=JSON.stringify(t));let i=document.getElementById(`proj-draft-files-json`);i&&(i.value=JSON.stringify(n));let a=document.getElementById(`proj-file-label`);a&&(a.textContent=`已载入 ${t.length} 份钉钉官方原始文档（可继续追加本地文件）`),Y(`evidence`,t),Y(`draft`,n),window.zbSyncModalModeBadge?.();let o=document.querySelector(`[data-featured-preset="dingtalk-a1"]`);o?.classList.add(`border-primary`,`ring-2`,`ring-primary/35`,`bg-secondary/45`);let s=o?.querySelector(`[data-preset-cta]`);s&&(s.textContent=`已载入 ✓`),J(`已载入离线案例「钉钉 DingTalk A1」，点击「创建并进入工作台」开始体验`)},window.zbCreateProject=async(e,t)=>{e.preventDefault();let n=new FormData(t),r=String(n.get(`name`)??``).trim();if(!r){t.reportValidity();return}let i=n.get(`scenario`)===`drama`?`drama`:`product`,o=String(n.get(`market`)??`US`),s=o===`GCC`||o===`JP`||o===`EU`?o:`US`,c=String(n.get(`rawText`)??``),l=String(n.get(`draftText`)??``),u=String(n.get(`mockPreset`)??``).trim()||void 0,d=[],f=[];try{let e=JSON.parse(String(n.get(`filesJson`)??`[]`));Array.isArray(e)&&(d=e)}catch{d=[]}try{let e=JSON.parse(String(n.get(`draftFilesJson`)??`[]`));Array.isArray(e)&&(f=e)}catch{f=[]}let p=[r,c.slice(0,600),l.slice(0,400),...d.map(e=>e.name),...f.map(e=>e.name)].join(`
`),m=i===`drama`&&(u===`gate`||/豪门认亲|保洁养母|陈秀兰|正门\s*[·_-]\s*第\s*8\s*集|\bcn\.srt\b/i.test(p)),h=i===`product`&&(u===`dingtalk-a1`||/dingtalk[\s_-]*a1|钉钉.{0,8}a1|BES2800|录音卡/i.test(p)),g=document.getElementById(`modal-root`);g&&(g.innerHTML=``);let _=m?{title:`正在解析短剧剧本与视频素材…`,subtitle:`短剧出海工作台 · 素材解析与设定整理`,stages:[`解析原始字幕时间轴与剧情大纲`,`绑定原片视频轨并抽取场景关键帧`,`梳理人物关系、身份设定与剧情主线`,`装配资料与设定核验工作台`],minStepMs:740}:h?{title:`正在解析产品原始素材与待审文案…`,subtitle:`产品出海工作台 · 官方原件与初稿对账`,stages:[`读取已提交的原始产品文档与宣传文案`,`比对核心规格口径并识别潜在冲突`,`筛查未证实宣称与目标市场合规风险`,`载入产品视觉素材并装配核验工作台`],minStepMs:740}:i===`drama`?{title:`正在解析短剧《${r}》素材与设定…`,subtitle:`短剧出海工作台 · 素材解析引擎`,stages:[`读取上传字幕与剧本文本并校验时间码`,`提取角色关系与核心剧情设定`,`装配资料与设定核验清单`],minStepMs:600}:{title:`正在解析「${r}」原始产品素材…`,subtitle:`产品出海工作台 · 规格提取与对账引擎`,stages:[`读取已上传原始文档与推广文案`,`提取可核验规格参数并检查口径冲突`,`装配事实核验与实时海报工作台`],minStepMs:600},v=await Se(_.title,_.stages,async()=>{let e=V.createProject(r,i,s,c,d,l,f,i===`drama`?{productionStage:a.find(e=>e.id===String(n.get(`productionStage`)??``))?.id,sync:n.get(`dramaSync`)===`yes`,lang:Object.keys(I).find(e=>e===String(n.get(`targetLang`)??``)),platform:Object.keys(L).find(e=>e===String(n.get(`platform`)??``)),tone:String(n.get(`tone`)??``)||void 0,mockPreset:u}:{mockPreset:u});return i===`drama`&&we(e.id,n.get(`automaticDrama`)===`yes`),e},{minStepMs:_.minStepMs,subtitle:_.subtitle});H.ajax(`get`,`/hx/workbench/${v.id}/materials`,{target:`#main-view`,swap:`innerHTML`});let y=f.length>0||!!l.trim()||v.sources.some(e=>e.role===`draft`);J(i===`product`?`已创建「${v.name}」（${y?`文案审核修改模式`:`从原始素材生成文案模式`} · 共 ${v.sources.length} 份文件）`:`已创建项目「${v.name}」（共 ${v.sources.length} 份素材，请先核验事实后进入下一步）`)},window.zbAdvanceStep=async(e,t,n)=>{let r=V.get(e),a=[`materials`,`insights`,`review`,`content`],o=n??a[Math.max(0,a.indexOf(t)-1)]??`materials`,s=V.getStepBlockers(r,o);if(s.blocked){if(J(s.reason),s.focusSelector){let e=document.querySelector(s.focusSelector);e&&(e instanceof HTMLDetailsElement&&(e.open=!0),e.scrollIntoView({behavior:`smooth`,block:`center`}),e.classList.add(`ring-2`,`ring-destructive`,`ring-offset-2`),window.setTimeout(()=>e.classList.remove(`ring-2`,`ring-destructive`,`ring-offset-2`),2e3))}return}let c=r.id===ne,l=r.id===`dingtalk-a1`,u={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`],minStepMs:560},insights:c?{title:`正在分析知乎跨文化语境与时间轴…`,subtitle:`知乎跨文化语境转译`,stages:[`汇总已核验人物设定与原片台词`,`检索知乎短剧出海相关语境讨论`,`执行字幕时间轴健康体检与角色称谓整理`,`生成本地化转译策略与原帖线索`],minStepMs:660}:l?{title:`正在分析知乎跨文化语境…`,subtitle:`知乎社区共识 · 出海语境转译`,stages:[`汇总已确认的产品事实与原始资料`,`按核心术语检索知乎出海实操讨论`,`生成本地化转译策略与证据卡`],minStepMs:700}:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,r.scenario===`product`?`按术语检索知乎讨论`:`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`],minStepMs:620},review:{title:`正在执行 ${z[r.market].short} 合规与礼节排查…`,subtitle:r.scenario===`drama`?`平台规范与文化语境双引擎体检`:`广告法规与当地礼节双引擎体检`,stages:[`加载 ${z[r.market].short} 目标市场监管与平台规则`,`扫描文案与台词中的合规红线及文化礼节风险`,`整理待处理项并生成可选改写方案`],minStepMs:680},content:c?{title:`正在生成场景改编与双语成片工作台…`,subtitle:`场景改编 · 字幕与双版成片同步`,stages:[`应用已启用的知乎转译规则与排查方案`,`优化目标语台词节奏、读速与前后伏笔衔接`,`同步双版视频轨道与逐句时间轴`,`装配成片放映厅与场景改编工作台`],minStepMs:800}:l?{title:`正在生成英文广告文案与商业海报…`,subtitle:`成稿守门 · 多画幅海报实时渲染`,stages:[`融合已核验规格事实、知乎转译与合规改写方案`,`生成目标市场英文广告文案与免责声明`,`载入产品视觉素材并渲染多画幅商业海报`,`执行成稿风控守门并准备交付包`],minStepMs:760}:{title:r.scenario===`drama`?`正在生成海外双语字幕与放映厅预览…`:`正在生成英文广告文案与海报…`,stages:r.scenario===`drama`?[`应用启用中的知乎语境规则与排查方案`,`优化海外台词节奏与字幕读速`,`同步匹配竖屏放映厅场景预览`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`],minStepMs:700}}[t],d=``;await Se(u.title,u.stages,async()=>{if(t===`insights`&&r.scenario===`product`)await P(r),V.save();else if(t===`insights`){let t=V.getTargetLang(r),n=I[t];if(V.syncCorpusInsights(e),!c&&U(e)&&i())try{let t=(r.dramaCues??[]).slice(0,8).map(e=>e.zh).join(` / `),i=await T(`Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 28 chars) translating into ${n.englishName} (${n.label}) for ${z[r.market].label} based on an actual idiom/slang in the input. IMPORTANT: "localized" MUST be written in ${n.englishName}.`,`Project: ${r.name}, Target Language: ${n.englishName}, Facts: ${r.facts.map(e=>e.value).filter(Boolean).join(`; `).slice(0,220)}, Sample lines: ${t.slice(0,320)}`,200,{jsonMode:!0});if(i){let a=JSON.parse(i.match(/\{[\s\S]*\}/)?.[0]??i);a.term&&a.localized&&t.includes(a.term)&&!r.insights.some(e=>e.term===a.term)&&(V.addInsight(e,a.term,a.literal||a.term,a.localized,a.reason??`基于台词提炼的 ${n.short} 语境表达`,`AI 候选 · 待核对原帖`,void 0,`ai`),d=`（已用 AI 提炼 ${n.short} 转译建议）`)}}catch{}}else if(t===`review`){if(r.scenario===`drama`&&!r.isDemo&&U(e)&&i()&&!r.riskScan&&r.riskScanKey!==D(r)){let t=await j(e);t.ok?t.count&&(d=`（AI 标记 ${t.count} 处待核对项）`):d=`（扫描未完成，可重试未完成批次）`}V.rescanProject(e)}else t===`content`&&r.scenario===`product`&&!V.isStepUnlocked(r,`content`)&&V.updateProductCopy(e,g(r,{preserveUserEdits:!0}));if(t===`content`&&r.scenario===`drama`&&!V.isStepUnlocked(r,`content`)){if(c)d=`（已同步中美双版成片与 46 句逐句对照）`;else if(U(e)&&i()){let[e,t]=await Promise.all([xe(r),Ce(r)]);e&&t.generatedCount>0?d=`（已精译双语字幕并 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`:e?d=`（已调用 AI 精译双语字幕并匹配 9:16 视频示意图）`:t.generatedCount>0&&(d=`（已同步 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`)}}V.unlockStep(e,t)},{minStepMs:u.minStepMs,subtitle:u.subtitle}),H.ajax(`get`,`/hx/workbench/${e}/${te(r,t)}`,{target:`#main-view`,swap:`innerHTML`}),J(`已进入下一步${d}`)},window.zbRescanWithAi=async(e,t)=>{let n=V.get(e),r=0;await Se(`正在按 ${z[n.market].short} 规则重新扫描当前内容…`,[`读取当前最新文案与字幕`,`校验目标市场法规与平台要求`,`更新礼节与风俗排查清单`],async()=>{if(n.scenario===`drama`&&i()){let t=await j(e);t.ok&&(r=t.count)}V.rescanProject(e)}),H.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),J(r>0?`AI 已重新扫描并检出 ${r} 处高风险/转译项`:`已完成最新内容合规与礼节扫描`)},document.addEventListener(`input`,Ve),window.zbUploadProductImage=(e,t)=>Qe(e,t,J),window.zbAiRewriteProduct=e=>He(e,J),window.zbGenerateAiPoster=(e,t,n)=>tt(e,t,n,J),window.zbSaveAiPosterText=e=>Xe(e),window.zbGenerateHeroImage=(e,t,n)=>Je(e,t,n,J),window.zbCutoutProductImage=(e,t,n)=>Be(e,t,n,J),window.zbRunZhihuConsensus=e=>et(e,J),window.zbRunProductRedTeam=e=>Ze(e,J),window.zbAiGenerateOrAuditProduct=e=>nt(e,J),window.zbApplyRedTeamFix=(e,t)=>$e(e,t,J),window.zbQueueZhihuTopic=(e,t)=>Re(e,t,J),window.zbGenerateZhihuFeedback=e=>Ge(e,J);var Gt;function Kt(e){let t=e.querySelector(`svg`);if(!t||document.getElementById(`poster-zoom-dialog`))return;let n=Number(t.getAttribute(`width`))||720,r=Number(t.getAttribute(`height`))||900,i=t.outerHTML;for(let e of new Set([...i.matchAll(/\bid="([^"]+)"/g)].map(e=>e[1])))i=i.split(`"${e}"`).join(`"zoom-${e}"`).split(`#${e}"`).join(`#zoom-${e}"`).split(`#${e})`).join(`#zoom-${e})`);let a=document.createElement(`dialog`);a.id=`poster-zoom-dialog`,a.setAttribute(`aria-label`,`海报放大预览`),a.className=`m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#04070d]/88 backdrop:backdrop-blur-sm`,a.innerHTML=`
    <div data-zoom-stage class="flex h-full w-full cursor-zoom-out flex-col items-center justify-center gap-3 p-4">
      <div data-zoom-frame class="cursor-default overflow-hidden rounded-lg shadow-[0_30px_80px_rgba(0,0,0,.55)] [&>svg]:block">${i}</div>
      <p class="text-xs text-white/70">${window.matchMedia(`(pointer: coarse)`).matches?`点击空白处或右上角 × 关闭`:`Esc 或点击空白处关闭`}</p>
    </div>
    <button type="button" data-zoom-close aria-label="关闭放大预览" autofocus
      class="absolute right-4 top-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">
      <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>`,document.body.append(a);let o=a.querySelector(`[data-zoom-frame] svg`),s=()=>{let e=Math.min((window.innerWidth-32)/n,(window.innerHeight-80)/r);o.setAttribute(`width`,String(Math.round(n*e))),o.setAttribute(`height`,String(Math.round(r*e)))};s(),Gt=s,window.addEventListener(`resize`,s),a.addEventListener(`click`,e=>{let t=e.target;(t.closest(`[data-zoom-close]`)||!t.closest(`[data-zoom-frame]`))&&a.close()}),a.addEventListener(`close`,()=>{Gt&&window.removeEventListener(`resize`,Gt),Gt=void 0,a.remove()},{once:!0}),a.showModal()}document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`[data-poster-zoom-open]`);if(n){let e=document.getElementById(n.getAttribute(`data-poster-zoom-open`)??``);e&&Kt(e);return}let r=t?.closest?.(`[data-poster-zoom]`);r&&r.id!==`live-poster-canvas`&&Kt(r)}),document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`#live-poster-canvas`);if(!n)return;let r=(t?.closest?.(`[data-poster-field]`))?.getAttribute(`data-poster-field`);if(!r){Kt(n);return}let i=document.querySelector(`[data-product-field="${CSS.escape(r)}"]`);if(i){i.scrollIntoView({behavior:`smooth`,block:`center`}),i.focus({preventScroll:!0}),i.classList.add(`ring-2`,`ring-primary`,`ring-offset-1`),window.setTimeout(()=>i.classList.remove(`ring-2`,`ring-primary`,`ring-offset-1`),1600);let e=i.closest(`[data-trace-group]`)?.querySelector(`details`)??(r===`subheadline`?i.closest(`form`)?.querySelector(`details`):null);e instanceof HTMLDetailsElement&&(e.open=!0),J(`已反查定位至「${r}」对应字段与证据溯源`)}else document.getElementById(`live-tab-changes`)?.click(),J(`已切换至「改动留痕」查看该海报文案的事实、知乎与法规出处`)});var qt,Jt=!1;function Yt(e,t=!1){let n=document.getElementById(`live-poster-canvas`);if(!n)return;window.clearTimeout(qt),Jt=!1,n.classList.remove(`zb-poster-focus`),n.querySelectorAll(`.zb-poster-hit`).forEach(e=>e.classList.remove(`zb-poster-hit`));let r=e?n.querySelector(`[data-poster-field="${CSS.escape(e)}"]`):null;r&&(r.classList.add(`zb-poster-hit`),n.classList.add(`zb-poster-focus`),t&&(Jt=!0,qt=window.setTimeout(()=>Yt(Xt?.getAttribute(`data-poster-target`)||void 0),1800)))}var Xt=null,Zt=e=>{let t=e.target?.closest?.(`[data-poster-target]`)??null;t!==Xt&&(Xt=t,Jt||Yt(t?.getAttribute(`data-poster-target`)||void 0))};document.addEventListener(`mouseover`,Zt),document.addEventListener(`focusin`,Zt);var Qt;document.addEventListener(`click`,e=>{let t=e.target?.closest?.(`[data-rule-toggle]`)?.closest(`[data-rule-id]`);t&&(Qt={ruleId:t.getAttribute(`data-rule-id`)??``,before:t.getAttribute(`data-poster-target`)??``})},!0),document.addEventListener(`htmx:afterSwap`,e=>{if(!Qt||e.target?.id!==`main-view`)return;let{ruleId:t,before:n}=Qt;Qt=void 0,Xt=null;let r=document.querySelector(`[data-rule-id="${CSS.escape(t)}"]`);requestAnimationFrame(()=>Yt(r?.getAttribute(`data-poster-target`)||n,!0))});function $t(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}var en=window.matchMedia(`(min-width: 64rem)`),tn=!1;function nn(e){let t=e.querySelector(`[data-workspace-collapse]`);e.toggleAttribute(`data-sidebar-collapsed`,tn);let n=tn?`展开侧边栏`:`折叠侧边栏`;t?.setAttribute(`aria-label`,n),t?.setAttribute(`aria-expanded`,String(!tn)),t&&(t.title=n)}function rn(e,t){let n=e.querySelector(`[data-workspace-main]`),r=e.querySelector(`[data-workspace-drawer-open]`);e.toggleAttribute(`data-drawer-open`,t),n&&(n.inert=t),r?.setAttribute(`aria-expanded`,String(t)),t?window.requestAnimationFrame(()=>{e.hasAttribute(`data-drawer-open`)&&e.querySelector(`button[data-workspace-drawer-close]`)?.focus({preventScroll:!0})}):en.matches||r?.focus({preventScroll:!0})}en.addEventListener(`change`,()=>{let e=document.querySelector(`[data-workspace-shell][data-drawer-open]`);e&&rn(e,!1)});var X=document.getElementById(`main-view`),Z=window.matchMedia(`(min-width: 80rem)`),Q=`poster`,an=!0;try{an=localStorage.getItem(`zb-right-panel`)!==`closed`,Q=localStorage.getItem(`zb-right-panel-tab`)===`changes`?`changes`:`poster`}catch{}var on=()=>document.getElementById(`workspace-right-panel`),sn=()=>document.getElementById(`workspace-right-scroll`),cn={poster:0,changes:0};function ln(){let e=sn();e?.getClientRects().length&&(cn[Q]=e.scrollTop)}function un(e){for(let t of e.querySelectorAll(`[data-live-tab]`)){let e=t.dataset.liveTab===Q;t.setAttribute(`aria-selected`,String(e)),t.tabIndex=e?0:-1;let n=document.getElementById(t.getAttribute(`aria-controls`)??``);n&&(n.hidden=!e)}let t=sn();t&&(t.scrollTop=cn[Q])}function dn(e){let t=e.querySelector(`.zb-studio-flow`),n=e.querySelector(Z.matches?`[data-workspace-header]`:`#workspace-scroll`);if(!t||!n||t.parentElement===n)return;let r=document.activeElement;Z.matches?n.append(t):n.prepend(t),r instanceof HTMLElement&&t.contains(r)&&r.focus({preventScroll:!0})}function fn(e,t,n=!1){let r=on();if(!r)return;let i=t&&!Z.matches;e.toggleAttribute(`data-right-panel-open`,t),e.toggleAttribute(`data-right-panel-enter`,i&&n),i?(r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`)):(r.removeAttribute(`role`),r.removeAttribute(`aria-modal`));for(let t of e.querySelectorAll(`#workspace-sidebar, [data-workspace-header], #workspace-scroll`))t.inert=i;for(let n of e.querySelectorAll(`[data-right-panel-toggle]`)){n.setAttribute(`aria-expanded`,String(t)),n.hasAttribute(`data-right-panel-open-only`)&&(n.hidden=t);let e=n.querySelector(`[data-right-panel-label]`);e&&(e.textContent=t?`收起预览`:`展开预览`)}t&&un(r)}function pn(e){ln(),fn(e,!1),e.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}function mn(e,t=!1){let n=on();if(n){ln(),Q=e;try{localStorage.setItem(`zb-right-panel-tab`,e)}catch{}un(n),t&&document.getElementById(`live-tab-`+e)?.focus({preventScroll:!0})}}Z.addEventListener(`change`,()=>{let e=on(),t=X.querySelector(`[data-workspace-shell]`);if(!t||(dn(t),!e))return;let n=e.contains(document.activeElement);ln(),!Z.matches&&n?pn(t):fn(t,Z.matches&&an)});var hn=new WeakMap,gn=()=>document.getElementById(`workspace-scroll`),_n=()=>document.getElementById(`workspace-projects`),vn=()=>X.querySelector(`[data-workspace-header] [role='tablist'],.zb-studio-flow [role='tablist']`);function yn(e=vn()){let t=e?.querySelector(`[aria-selected="true"]`);if(!e||!t)return;let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();r.right>n.right?e.scrollLeft+=r.right-n.right:r.left<n.left&&(e.scrollLeft+=r.left-n.left)}window.addEventListener(`resize`,()=>yn()),history.scrollRestoration=`manual`,X.addEventListener(`htmx:beforeSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==X)return;let r=X.firstElementChild;ln();let i=document.activeElement;hn.set(n,{route:r?.dataset.viewRoute,windowY:window.scrollY,workspaceY:gn()?.scrollTop??0,sidebarY:_n()?.scrollTop??0,tabsX:vn()?.scrollLeft??0,openDramaDrawers:[...X.querySelectorAll(`details[data-drawer-id][open]`)].map(e=>e.dataset.drawerId??``),drawerOpen:r?.hasAttribute(`data-drawer-open`)??!1,rightOpen:r?.hasAttribute(`data-right-panel-open`)??!1,rightFocus:i&&on()?.contains(i)?i.id:void 0})}),X.addEventListener(`htmx:afterSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==X)return;let r=hn.get(n);hn.delete(n);let i=X.firstElementChild,a=i?.dataset.viewRoute;if(!i||!a)return;let o=`#/${a}`,s=a===r?.route;location.hash!==o&&(!r?.route||s?history.replaceState(null,``,o):history.pushState(null,``,o));let c=gn();if(c){nn(i),dn(i),s||a.startsWith(`workbench/`)&&a.split(`/`)[1]===r?.route?.split(`/`)[1]||(cn={poster:0,changes:0});let e=Z.matches?an:s&&r.rightOpen;if(fn(i,e),e&&s&&r.rightFocus!==void 0){let e=document.getElementById(r.rightFocus)??document.getElementById(`workspace-right-dismiss`);e?.getClientRects().length&&e.focus({preventScroll:!0})}c.scrollTop=s?r.workspaceY:0;let t=_n();t&&(t.scrollTop=r?.sidebarY??0);let n=vn();s&&n?n.scrollLeft=r.tabsX:yn(n),r?.drawerOpen&&i.querySelector(`[data-workspace-drawer-open]`)?.focus({preventScroll:!0})}if(s)for(let e of i.querySelectorAll(`details[data-drawer-id]`))r.openDramaDrawers.includes(e.dataset.drawerId??``)&&(e.open=!0);window.scrollTo({top:s?r.windowY:0,behavior:`instant`}),Te(i,s);let[,l,u]=a.split(`/`),d=u===`retell`?`remake`:u;(d===`content`||d===`remake`||d===`films`)&&i.querySelector(`.zb-studio-flow`)&&de(l,d),d===`remake`&&ct(async()=>{let{mountRemake:e}=await import(`./drama-remake-kBodv9p1.js`).then(e=>e.n);return{mountRemake:e}},__vite__mapDeps([0,1,2])).then(({mountRemake:e})=>e(i)),d===`films`&&ct(async()=>{let{mountFilms:e}=await import(`./drama-remake-kBodv9p1.js`).then(e=>e.t);return{mountFilms:e}},__vite__mapDeps([0,1,2])).then(({mountFilms:e})=>e(i))}),It({onToast:J,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)},onOpenModal:e=>{let t=document.getElementById(`modal-root`);t&&(t.innerHTML=e,H.process(t))}}),window.addEventListener(`hashchange`,()=>{H.ajax(`get`,$t(location.hash),{target:`#main-view`,swap:`innerHTML`})}),X.addEventListener(`click`,e=>{let t=e.target;if(t.closest(`[data-theme-toggle]`)){let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}return}let n=t.closest(`[data-landing-section]`)?.dataset.landingSection,r=t.closest(`[data-cut-upload]`)?.dataset.cutUpload;if(r){ct(async()=>{let{openUploaded:e}=await import(`./drama-remake-kBodv9p1.js`).then(e=>e.r);return{openUploaded:e}},__vite__mapDeps([0,1,2])).then(({openUploaded:e})=>e(r));return}let i=t.closest(`[data-release]`);if(i){let e=i.dataset.release===`product`||i.dataset.release===`context`;ct(async()=>{let{openRelease:e}=await import(`./release-Nru3CdHO.js`);return{openRelease:e}},__vite__mapDeps([3,1,4])).then(({openRelease:t})=>t(e?`product`:`drama`,void 0,27,i.dataset.release===`context`));return}let a=t.closest(`[data-direct],[data-cut-reference]`);if(a){let e=Number(a.dataset.direct??22),t=a.hasAttribute(`data-cut-reference`);ct(async()=>{let{openSample:e}=await import(`./drama-remake-kBodv9p1.js`).then(e=>e.r);return{openSample:e}},__vite__mapDeps([0,1,2])).then(({openSample:n})=>n(e,t));return}if(n){document.getElementById(n)?.scrollIntoView({block:`start`});return}let o=t.closest(`[data-workspace-shell]`);if(o){if(t.closest(`[data-right-panel-toggle]`)){ln();let e=!o.hasAttribute(`data-right-panel-open`);if(Z.matches){an=e;try{localStorage.setItem(`zb-right-panel`,e?`open`:`closed`)}catch{}}fn(o,e,!0),e&&!Z.matches?document.getElementById(`workspace-right-dismiss`)?.focus({preventScroll:!0}):t.closest(`[data-right-panel-open-only]`)&&o.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}else t.closest(`[data-right-panel-close], [data-right-panel-backdrop]`)||!Z.matches&&t.closest(`[data-right-panel-jump]`)?pn(o):t.closest(`[data-live-tab]`)?mn(t.closest(`[data-live-tab="changes"]`)?`changes`:`poster`):t.closest(`[data-workspace-collapse]`)?(tn=!tn,nn(o),yn()):t.closest(`[data-workspace-drawer-open]`)?rn(o,!0):(t.closest(`[data-workspace-drawer-close]`)||o.hasAttribute(`data-drawer-open`)&&t.closest(`[hx-target="#modal-root"]`))&&rn(o,!1)}}),X.addEventListener(`keydown`,e=>{let t=on();if(e.target.closest(`[data-live-tab]`)&&[`ArrowLeft`,`ArrowRight`,`Home`,`End`].includes(e.key)){e.preventDefault(),mn(e.key===`Home`?`poster`:e.key===`End`||Q===`poster`?`changes`:`poster`,!0);return}if(t?.getAttribute(`aria-modal`)===`true`){if(e.key===`Escape`){e.stopPropagation();let n=t.closest(`[data-workspace-shell]`);n&&pn(n)}else if(e.key===`Tab`){let n=[...t.querySelectorAll(`button, a[href], [tabindex]`)].filter(e=>e.tabIndex>=0&&!e.hasAttribute(`disabled`)&&e.getClientRects().length);document.activeElement===(e.shiftKey?n[0]:n.at(-1))&&(e.preventDefault(),(e.shiftKey?n.at(-1):n[0])?.focus())}return}let n=X.querySelector(`[data-workspace-shell][data-drawer-open]`);if(n){if(e.key===`Escape`)e.stopPropagation(),rn(n,!1);else if(e.key===`Tab`){let t=Array.from(n.querySelectorAll(`#workspace-sidebar a, #workspace-sidebar button`)).filter(e=>e.getClientRects().length>0),r=e.shiftKey?t[0]:t.at(-1);document.activeElement===r&&(e.preventDefault(),(e.shiftKey?t.at(-1):t[0])?.focus())}}}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{let t=e.target;if(Fe(e,J),t.hasAttribute(`data-modal-backdrop`)||t.closest(`[data-product-export] [data-export-fix]`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var bn=[{act:`left`,duration:3400},{act:`center`,duration:850},{act:`right`,duration:3400},{act:`center`,duration:850}],xn=0,Sn=!1,Cn=0,wn=0,Tn=0,$=0;function En(e){let t=document.getElementById(`hero-story-stage`);if(!t||t.dataset.heroAct===e)return;t.dataset.heroAct=e;let n=document.getElementById(`kanshan-f-left`),r=document.getElementById(`kanshan-f-center`),i=document.getElementById(`kanshan-f-right`),a=document.getElementById(`hero-tap-ripple`);n&&(n.style.opacity=e===`left`?`1`:`0`),r&&(r.style.opacity=e===`center`?`1`:`0`),i&&(i.style.opacity=e===`right`?`1`:`0`),a&&(a.style.display=e===`left`?`block`:`none`)}function Dn(){let e=bn[xn%bn.length];!Sn&&document.getElementById(`hero-story-stage`)&&En(e.act),xn=(xn+1)%bn.length,window.setTimeout(Dn,e.duration)}window.setTimeout(Dn,300);function On(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function kn(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=new Set;for(;e.size<Math.min(7,t.length);)e.add(Math.floor(Math.random()*t.length));t.forEach((t,n)=>{let r=e.has(n),i=Math.floor(Math.random()*480);window.setTimeout(()=>{t.dataset.ambient=r?`1`:`0`,Sn||(r?(t.classList.add(n%3==0?`is-lit`:`is-open`),n%3==0?t.classList.remove(`is-open`):t.classList.remove(`is-lit`)):t.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(kn,1650)}window.setTimeout(kn,260),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){Sn=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(Sn=!0,Cn=Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),wn=Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1)),En(Cn<-.22?`left`:Cn>.22?`right`:`center`),On(e.clientX,e.clientY)):(Sn&&On(null,null),Sn=!1,Cn=0,wn=0)});function An(){Tn+=(Cn-Tn)*.12,$+=(wn-$)*.12;let e=document.getElementById(`hero-3d-rig`);if(e){let t=+(Tn*16).toFixed(2),n=+(-$*10).toFixed(2),r=+(Tn*16).toFixed(2),i=+($*9).toFixed(2);e.style.transform=`translate3d(${r}px, ${i}px, 0) rotateY(${t}deg) rotateX(${n}deg)`;let a=document.getElementById(`hero-prop-left`),o=document.getElementById(`hero-prop-right`);a&&(a.style.transform=`translate3d(${(Tn*6).toFixed(1)}px, calc(-50% + ${($*5).toFixed(1)}px), 24px)`),o&&(o.style.transform=`translate3d(${(Tn*6).toFixed(1)}px, calc(-50% + ${($*5).toFixed(1)}px), 24px)`)}window.requestAnimationFrame(An)}window.requestAnimationFrame(An);var jn=$t(window.location.hash);H.ajax(`get`,jn,{target:`#main-view`,swap:`innerHTML`}),Vt({onToast:J});var Mn=()=>{let e=v();return[e.siliconflowConfigured,e.arkPosterConfigured,e.zhihuLive,e.zhihuSearchLeft].join(`|`)},Nn=Mn();Promise.all([_e(),V.hydrateFromBackend()]).then(([,e])=>{if(Mn()===Nn&&!e&&!document.getElementById(`ai-poster-panel`))return;let t=$t(window.location.hash);(t.startsWith(`/hx/projects`)||t.startsWith(`/hx/workbench/`))&&H.ajax(`get`,t,{target:`#main-view`,swap:`innerHTML`})});