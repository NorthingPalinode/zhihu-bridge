const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/drama-remake-Cv-UMfro.js","assets/drama-adaptation-C9e8IRxs.js","assets/drama-remake-aoBt1nk2.css","assets/release-DEfMNxEu.js","assets/release-wdc0WA5B.css"])))=>i.map(i=>d[i]);
import{An as e,Bn as t,Bt as n,Ct as r,Dn as i,En as a,Ft as o,Gn as s,It as c,Jt as l,Kn as u,Lt as d,On as f,Qt as p,S as m,Un as h,Ut as g,Wn as _,X as v,Xt as y,Yt as b,Zn as x,_t as S,an as C,at as w,b as T,cn as E,ct as D,fr as O,ft as k,ht as A,in as j,kn as M,ln as ee,mn as te,mt as N,nn as P,nr as F,pr as I,pt as L,qn as R,qt as z,rr as B,t as ne,tn as V,ut as re,v as ie,vt as H,wn as ae,y as oe,zn as se,zt as ce}from"./drama-adaptation-C9e8IRxs.js";import{a as le,d as ue,f as U,i as de,n as fe,o as pe,r as me,s as he,t as ge,u as _e}from"./drama-core-Bk8RjrtD.js";import{A as ve,C as ye,D as be,E as xe,F as Se,M as Ce,N as we,O as Te,P as Ee,S as De,T as Oe,_ as ke,a as Ae,b as je,c as Me,d as Ne,f as Pe,g as Fe,h as Ie,i as Le,j as Re,k as W,l as ze,m as Be,n as Ve,o as He,p as Ue,r as We,s as Ge,t as Ke,u as qe,v as Je,w as Ye,x as Xe,y as Ze}from"./product-workbench-Xwz1KOrR.js";import{a as Qe,i as $e}from"./drama-remake-Cv-UMfro.js";import{_ as et,c as tt,f as nt,l as rt,n as it,p as at,u as ot}from"./product-poster-CcKDhza9.js";(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var st=26,{cn:ct,us:lt}=F.lines[25],ut={zh:ct.zh,literal:`If you want to join the Lin family, cut ties with her!`,localized:lt.en,scene:`${x}landing-us-${st}.webp`},dt=`hx-get="/hx/workbench/${t}/films" hx-target="#main-view" data-gate-line="${st}"`;function ft(){document.addEventListener(`click`,e=>{let n=e.target.closest(`[data-gate-line]`)?.dataset.gateLine;n&&_(t,Number(n))},!0)}function pt(){return`
  <div class="zb-duo-phone">
    <button type="button" class="zb-duo-screen zb-films-open" ${dt} aria-label="播放中美成片第 26 句，父亲逼女儿做选择">
      <span class="zb-duo-device">
        <img src="${ut.scene}" alt="" width="540" height="960" loading="eager" decoding="async" />
        <span class="zb-duo-island" aria-hidden="true"></span>
        <span class="zb-duo-subs">
          <span class="zh">${I(ut.zh)}</span>
          <s class="lit" lang="en">${I(ut.literal).replace(`, `,`,<br>`)}</s>
          <span class="loc" lang="en">${I(ut.localized).replace(` or `,`<br>or `)}</span>
        </span>
      </span>
      <span class="zb-duo-play"><svg viewBox="0 0 16 16" width="13" aria-hidden="true"><path d="M2 1.5v13l12-6.5Z" fill="currentColor"/></svg>看中美成片 <time datetime="PT1M59S">01:59</time></span>
    </button>
  </div>`}var G=e=>e.replace(/[&<>"']/g,e=>`&#${e.charCodeAt(0)};`),mt=e=>/zhihu\.com\/question\/\d+/.test(e);function ht(e){return{insights:e.insights.filter(e=>e.enabled).slice(0,8).map(e=>`「${e.term}」直译 ${e.literal||`（无）`} → 改为 ${e.localized.replace(/\n/g,` `)}${e.reason?`（${e.reason}）`:``}`),complianceFixes:[...e.culturalFindings,...e.adLawFindings].slice(0,8).map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`${e.title}：${t?`采用「${t.preview}」`:`待决定`}${e.reason?`（${e.reason}）`:``}`}),decisions:e.facts.filter(e=>e.status===`confirmed`).slice(0,6).map(e=>`${e.label}：${e.value}`)}}function gt(e){let t=document.getElementById(`modal-root`);t&&(t.innerHTML=e,window.htmx?.process(t))}function _t(e,t,n){let r=Ce(),i=r?`<p class="text-xs text-muted-foreground">已用知乎账号「${G(r.name)}」登录：草稿按你的身份整理，仍需你确认后在知乎发布。</p>`:`<p class="text-xs text-muted-foreground">草稿只基于本项目真实的改写与排查记录生成，不会自动发布，由你确认后在知乎发布。</p>`;return t===`loading`?`${i}<div class="zb-gb-loading"><span class="zb-gb-spin" aria-hidden="true"></span>正在匹配知乎上的相关问题，并整理复盘草稿…</div>`:`
    ${i}
    <section class="mt-3 space-y-2">
      <h3 class="text-sm font-semibold text-foreground">适合回答的知乎问题</h3>
      <ul class="space-y-1.5">
        ${(n?.questions??[]).map(e=>`<li><a class="zb-gb-q" href="${G(e.url)}" target="_blank" rel="noopener noreferrer">
          <span class="zb-gb-q-mark">${mt(e.url)?`问`:`搜`}</span><span class="min-w-0 truncate">${G(e.title)}</span></a></li>`).join(``)}
      </ul>
    </section>
    <section class="mt-4 space-y-2">
      <div class="flex items-center justify-between gap-2">
        <h3 class="text-sm font-semibold text-foreground">复盘回答草稿（可直接修改）</h3>
        <button type="button" class="btn" data-variant="primary" data-size="xs" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
      <textarea id="zb-gb-draft" class="textarea w-full font-mono text-xs leading-relaxed" rows="14">${G(n?.draft??``)}</textarea>
      <p class="text-[11px] text-muted-foreground">${G(e.name)} · 草稿已保存到项目，可在导出交付包中再次找到。</p>
    </section>`}window.zbDramaRecap=(e,t)=>{let n=H.list(`drama`).find(t=>t.id===e);if(!n)return;let r=ne(n,t);gt(Te(`审片复盘`,`根据当前交付稿在本机整理。内容可编辑，不会自动发布。`,`
    <div class="space-y-3">
      <p class="text-sm ${t?`text-destructive`:`text-muted-foreground`}">${t?`内部稿含原句、改编台词和编辑备注。对外使用前请确认授权。`:`分享稿已省略项目名、具体台词、运营数字和读者回答。复制前请自行复核。`}</p>
      <div data-questions></div>
      <textarea class="textarea w-full text-sm leading-relaxed" id="zb-gb-draft" aria-label="复盘草稿" rows="15">${G(r)}</textarea>
      <div class="flex flex-wrap gap-2 items-center justify-between">
        <a class="text-primary text-xs" target="_blank" rel="noopener noreferrer" href="https://www.zhihu.com/search?type=content&amp;q=%E7%9F%AD%E5%89%A7%E5%87%BA%E6%B5%B7%20%E5%AD%97%E5%B9%95%20%E6%9C%AC%E5%9C%B0%E5%8C%96">查看知乎相关讨论 ↗</a>
        <button type="button" class="btn" data-size="sm" data-variant="outline" data-gb-toggle>${t?`切回分享稿`:`查看含原句的内部稿`}</button>
        <button type="button" class="btn" data-size="sm" data-variant="primary" onclick="window.zbZhihuCopyDraft()">复制草稿</button>
      </div>
    </div>`,`max-w-2xl`));let i=document.querySelector(`#zb-gb-draft`);e===`heir-gate`&&p(document.querySelector(`[data-questions]`)),document.querySelector(`[data-gb-toggle]`)?.addEventListener(`click`,()=>{(i.value===i.defaultValue||window.confirm(`切换会放弃对本次复盘的修改，继续吗？`))&&window.zbDramaRecap(e,!t)})},window.zbZhihuGiveBack=async e=>{let t=H.list().find(t=>t.id===e);if(!t)return;if(t.scenario===`drama`){window.zbDramaRecap(e,!1);return}let n=`写回知乎`,r=`从知乎来，回知乎去：把这次的改写经验整理成回答，留给下一个出海团队`;if(t.zhihuFeedback?.draft){gt(Te(n,r,_t(t,`ready`,t.zhihuFeedback),`max-w-2xl`));return}gt(Te(n,r,_t(t,`loading`),`max-w-2xl`));let{insights:i,complianceFixes:a,decisions:o}=ht(t),s=await z({projectId:t.id,productName:t.name.replace(/\s*·\s*短剧字幕\s*$/,``),market:t.market,decisions:o,insights:i,complianceFixes:a,redteamFindings:[],scenario:t.scenario});!s.ok||!s.draft?gt(Te(n,r,`<p class="text-sm text-muted-foreground">暂时没能生成草稿，请稍后再试。</p>`,`max-w-2xl`)):(t.zhihuFeedback={mode:s.mode??`seed`,questions:s.questions??[],draft:s.draft},H.save(t.id),document.getElementById(`modal-root`)?.childElementCount&&gt(Te(n,r,_t(t,`ready`,t.zhihuFeedback),`max-w-2xl`)))},window.zbZhihuCopyDraft=()=>void Qe(`zb-gb-draft`,`草稿已复制，请在发布前核对授权与内容。`);function vt(){let e=[1,121,243,365,489,613,737,861,985,1107,1229,1349],t=[{cy:96,bend:-76,colStart:1,colEnd:10},{cy:184,bend:-38,colStart:2,colEnd:9},{cy:270,bend:-8,colStart:3,colEnd:8},{cy:356,bend:7,colStart:4,colEnd:7},{cy:440,bend:12,colStart:5,colEnd:6},{cy:524,bend:6,colStart:5,colEnd:6}],n=(e,n)=>{let r=(n-675)/674;return+(t[e].cy+t[e].bend*r*r).toFixed(1)},r=(t,r)=>{let i=e[r],a=e[r+1],o=(i+a)/2,s=n(t,i),c=n(t,o),l=n(t,a),u=n(t+1,i),d=n(t+1,o),f=n(t+1,a);return{d:`M${i} ${s} Q${o} ${+(2*c-.5*(s+l)).toFixed(1)} ${a} ${l} L${a} ${f} Q${o} ${+(2*d-.5*(u+f)).toFixed(1)} ${i} ${u} Z`,cx:Math.round(o),cy:Math.round((c+d)/2)}},i=[],a=[[1,10],[2,9],[3,8],[4,7],[5,6]],o=0;a.forEach(([e,t],n)=>{for(let a=e;a<t;a++){let{d:s,cx:c,cy:l}=r(n,a),u=a===e||a===t-1||n===0,d=o*137%900;i.push(`<path d="${s}" data-tile-idx="${o}" data-cx="${c}" data-cy="${l}" data-outer="${u?`1`:`0`}" class="zb-grid-tile${u?` zb-grid-tile-outer`:``}" style="transition-delay:${d%180}ms" />`),o++}});let s=[];[[0,11],[1,10],[2,9],[3,8],[4,7],[5,6]].forEach(([t,r],i)=>{let a=e[t],o=e[r],c=(a+o)/2,l=n(i,a),u=n(i,c),d=n(i,o),f=+(2*u-.5*(l+d)).toFixed(1);s.push(`<path d="M${a} ${l} Q${c} ${f} ${o} ${d}" />`)});let c=[],l=[0,1,2,3,4,5,5,4,3,2,1,0];for(let t=1;t<=10;t++){let r=e[t],i=n(0,r),a=n(l[t],r);c.push(`<line x1="${r}" y1="${i}" x2="${r}" y2="${a}" />`)}return`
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
  `}function yt(){return`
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
            ${Ee(`header`)}
            <button type="button" class="btn" data-assistant-trigger data-variant="ghost" data-size="icon-sm"
              aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${V(`sparkles`,`size-4`)}</button>
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${P()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn zb-btn-glow" data-variant="primary" data-size="sm">
              <span><span class="max-[370px]:sr-only">进入</span>工作台</span>${V(`arrowRight`,`size-3.5`)}
            </button>
          </div>
        </div>
      </header>

      <section id="hero-interactive-zone" class="scroll-mt-28 px-3 pt-3 sm:px-5 sm:pt-5">
        <div class="zb-hero cut-hero">
          ${vt()}
          <div class="cut-lead">
            <div class="cut-copy">
              <div class="cut-eyebrow"><i></i> ZhihuBridge · 出海交付安检舱</div>
              <h1>让故事动人，<br><span>让卖点可信。</span></h1>
              <p>通用大模型能把中文翻顺，却拦不住跨文化翻车与海外法规红线。ZhihuBridge 以<strong>知乎一线出海经验 + 确定性规则核验</strong>，为 AI 短剧与硬件品牌把好出海交付的最后一关。</p>
              <div class="cut-switch" role="group" aria-label="选择出海业务">
                <button type="button" aria-pressed="true" data-branch="drama">AI 短剧出海</button>
                <button type="button" aria-pressed="false" data-branch="product">科技产品出海</button>
              </div>
              ${[`drama`,`product`].map(e=>{let t=e===`drama`,n=t?[[`输入`,`中文剧本 / SRT`],[`核验`,`伏笔 · 读速 · 镜头`],[`交付`,`审片 SRT / 分镜单`]]:[[`输入`,`规格书 / 推广初稿`],[`核验`,`参数对账 · 法规红线`],[`交付`,`合规广告 / 海报`]];return`<div data-branch-pane="${e}" ${t?``:`hidden`}>
                  <div class="cut-actions">
                    ${t?`<button type="button" class="cut-start" data-direct="25">体验剧本改编 ${V(`arrowRight`,`size-5`)}</button>`:`<button type="button" class="cut-start" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view">体验合规对账 ${V(`arrowRight`,`size-5`)}</button>`}
                    <button type="button" class="zb-secondary-open" hx-get="/hx/modal/new-project?scenario=${e}" hx-target="#modal-root" hx-swap="innerHTML">
                      ${V(`upload`,`size-4`)} ${t?`上传我的剧本`:`上传产品资料`}</button>
                  </div>
                  <dl>${n.map(([e,t])=>`<div><dt>${e}</dt><dd><span>${t}</span></dd></div>`).join(``)}</dl>
                </div>`}).join(``)}
            </div>
            <div data-branch-pane="drama">${pt()}</div>
            <div data-branch-pane="product" hidden>
              <button type="button" class="cut-product" data-release="product">
                <img src="/assets/landing-poster-dingtalk.webp" width="880" height="1100" alt="钉钉 AI 录音卡海外合规海报示例">
                <span class="cut-watch">核对广告承诺 ${V(`arrowRight`,`size-4`)}</span>
              </button>
            </div>
          </div>
          <div class="cut-choices" data-branch-pane="drama" aria-label="选一场戏试改">
            ${[[25,4,`人物动机`,`换到北美语境，父亲拿什么逼女儿选边？`],[22,3,`伏笔与反转`,`压短一句台词，结尾反转还接得上吗？`],[43,8,`台词与镜头`,`镜头动作变了，台词要不要跟着改？`]].map(([e,t,n,r])=>`
              <button type="button" data-direct="${e}">
                <img alt="" src="/assets/drama/remake/films/us-${t}.webp">
                <span><small>#${Number(e)+1}</small> <b>${n}</b><em>${r}</em></span>
                ${V(`arrowRight`,`size-4`)}
              </button>`).join(``)}
          </div>
          <div class="cut-choices cut-product-steps" data-branch-pane="product" aria-label="产品出海示例" hidden>
            ${[[`materials`,`逐句参数对账`,`初稿 100 小时 vs 官方参数 45 小时，实时拦截`],[`insights`,`海外法规与知乎经验`,`「无感记录」触碰加州刑法典 §632 录音同意法`],[`content`,`合规海报直出`,`三处口径一致才解锁 PNG / SVG / PDF 交付`]].map(([e,t,n],r)=>`
              <button type="button" ${e===`content`?`data-release="product"`:e===`insights`?`data-release="context"`:`hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view"`}>
                <span><small>0${r+1}</small> <b>${t}</b><em>${n}</em></span>
                ${V(`arrowRight`,`size-4`)}
              </button>`).join(``)}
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
                <span>上传剧本 / SRT</span>${V(`arrowRight`,`size-3.5`)}
              </button>
              <button type="button" hx-get="/hx/workbench/heir-gate/remake" hx-target="#main-view" hx-swap="innerHTML"
                class="btn zb-remake-open" data-variant="ghost" data-size="sm">《正门》翻拍工作台</button>
              <button type="button" class="btn zb-demo-open" data-variant="ghost" data-size="sm" hx-get="/hx/workbench/heir-ep01/content" hx-target="#main-view">34 句译制示例</button>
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
                <span>上传产品资料</span>${V(`arrowRight`,`size-3.5`)}
              </button>
              <button type="button" hx-get="/hx/workbench/dingtalk-a1/materials" hx-target="#main-view" hx-swap="innerHTML"
                class="btn" data-variant="ghost" data-size="sm">钉钉 A1 案例</button>
              <button type="button" hx-get="/hx/workbench/dji-osmo-action5/materials" hx-target="#main-view" hx-swap="innerHTML"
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
                  <span>进入项目看板</span>${V(`arrowRight`,`size-3.5`)}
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
                <span class="zb-chip zb-chip-mono zb-tone-info">${V(`shield`,`size-3`)}${e.code}</span>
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
                  <span>进入项目看板</span>${V(`arrowRight`,`size-4`)}
                </button>
                <button type="button" hx-get="/hx/modal/new-project?scenario=drama" hx-target="#modal-root" hx-swap="innerHTML"
                  class="inline-flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[0.65rem] bg-white/10 px-5 text-sm font-semibold text-white ring-1 ring-white/30 transition-colors hover:bg-white/18">
                  ${V(`plus`,`size-4`)}<span>直接新建项目</span>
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
  `}function bt(e,t){return se(e)||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t)}`}function K(e,t,n,r){return`<div class="zb-stat ${e} min-w-0">
    <div class="text-[11px] font-semibold leading-tight text-muted-foreground sm:text-xs">${t}</div>
    <div class="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
      <span class="zb-num text-[1.6rem] sm:text-[1.85rem]">${n}</span>
      <span class="text-[11px] font-medium text-[var(--tone-ink)]">${r}</span>
    </div>
  </div>`}function xt(e,t){if(!t)return I(e);let n=e.indexOf(t);return n<0?I(e):`${I(e.slice(0,n))}<mark class="zb-term-mark">${I(t)}</mark>${I(e.slice(n+t.length))}`}var St=e=>!!se(e);function Ct(e){let t=e.facts.filter(e=>e.status===`confirmed`).length,n=e.facts.length-t,r=(e.dramaCues??[]).length,i=e.culturalFindings.filter(t=>t.market===e.market),a=e.adLawFindings.filter(t=>t.market===e.market),o=e.insights.filter(e=>e.id.startsWith(`rs-`)),s=i.length+a.length+o.length,c=i.filter(e=>!e.selectedOption).length+a.filter(e=>!e.selectedOption).length+o.filter(e=>!e.enabled).length,l=[K(`zb-tone-info`,`已解析素材`,String(e.sources.length),r?`${r} 句字幕台词`:`等待导入台词`),K(n?`zb-tone-warn`:`zb-tone-ok`,`待确认设定`,String(n),n?`已确认 ${t}/${e.facts.length}`:`已全部确认`),K(c?`zb-tone-danger`:s?`zb-tone-info`:`zb-tone-ok`,`复核标记`,String(s),c?`${c} 处待处理`:s?`已处理现有标记`:`暂无标记`)],u=n?`<div class="zb-guide zb-tone-warn">${V(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>先确认 ${n} 条剧情与角色设定</strong>，再核对人名、称谓与口吻是否一致。</span></div>`:`<div class="zb-guide zb-tone-ok">${V(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>剧情与核心设定已全部确认</strong>：点击底部「下一步」，进入知乎语境转译与时间轴体检。</span></div>`;return`
    <div class="space-y-5">
      <div class="space-y-2.5">
        <div class="grid grid-cols-3 gap-2.5 sm:gap-3">${l.join(``)}</div>
        ${e.isDemo?``:`<p class="text-xs text-muted-foreground" data-drama-privacy>${e.browserOnly?`仅保存在此浏览器，请及时导出备份`:`已启用工作台后端同步`} · ${me(e.id)?`已允许自动分析，刷新后关闭`:`自动分析已关闭，可手动调用 AI 或检索知乎`}</p>`}
        ${u}
        ${!e.isDemo&&r&&H.getTargetLang(e)===`en`?`<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-3">
          <span class="text-sm"><strong>先试改一场戏</strong>　用自己的台词试读，比较英文稿，再做宣发海报。</span>
          <button type="button" data-cut-upload="${I(e.id)}" class="btn" data-variant="primary" data-size="sm">改戏试映室 ${V(`arrowRight`,`size-4`)}</button>
        </div>`:``}
      </div>

      ${B(e)}
      <div class="grid gap-5 @3xl:grid-cols-12">
        <aside class="min-w-0 @3xl:col-span-4 space-y-3">
          <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-bold text-foreground whitespace-nowrap">原始素材</h2>
              <span class="zb-chip zb-tone-info">${e.sources.length} 份</span>
            </div>
            <label class="btn cursor-pointer whitespace-nowrap" data-variant="outline" data-size="xs">
              ${V(`plus`,`size-3`)}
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
                  ${I(e.type)}
                </div>
                <div class="min-w-0 flex-1">
                  <div class="truncate text-[13px] font-semibold text-foreground" title="${I(e.name)}">${I(e.name)}</div>
                  <div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
                    <span class="font-mono">${I(e.size)}</span>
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
                ${V(`sparkles`,`size-3`)}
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
                      ${V(`check`,`size-3`)}
                      <span>一键全部确认</span>
                    </button>`:`<span class="zb-chip zb-tone-ok">${V(`check`,`size-3`)}已全部确认</span>`}
            </div>
          </div>



          <div class="surface-card divide-y divide-border/70 rounded-2xl overflow-hidden">
            ${e.facts.map(t=>{let n=t.status===`confirmed`;return`
                <div class="p-4 space-y-2.5 transition-colors hover:bg-muted/20" data-fact-row="${t.id}">
                  <div id="fact-view-${t.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div class="space-y-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="text-sm font-bold text-foreground">${I(t.label)}</span>
                        <span class="zb-chip ${t.source.includes(`AI`)?`zb-tone-info`:`zb-tone-neutral`}">${I(t.source)}</span>
                      </div>
                      <p class="text-[13px] leading-relaxed text-muted-foreground break-words">${I(t.value)}</p>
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
                        ${n?`${V(`check`,`size-3.5`)}<span>已确认</span>`:`<span class="text-primary">确认</span>`}
                      </button>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/facts/${t.id}/delete"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn text-muted-foreground hover:text-destructive"
                        data-variant="ghost"
                        data-size="icon-xs"
                        title="删除"
                        aria-label="删除事实"
                      >${V(`trash`,`size-3.5`)}</button>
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
                        value="${I(t.label)}"
                        placeholder="项名称"
                        class="input sm:col-span-4 text-sm"
                      />
                      <input
                        name="value"
                        type="text"
                        required
                        value="${I(t.value)}"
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
              ${V(`plus`,`size-3.5`)}
              <span>添加设定</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  `}function wt(e,t,n,r,i,a,o){let s=e?`多集拼接时间码归零撞车`:`相邻两条字幕时间轴重叠`,c=e?`为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`:`为什么会冲突？上一条字幕（${n.label}）尚未消失，下一条（${r.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;return`
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${e?`1`:`0`}"
      data-has-short="${t?`1`:`0`}"
      data-sample-a="${I(n.label)}"
      data-sample-b="${I(r.label)}"
      data-sample-short="${I(i.label)}"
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
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${I(n.label)}</span>
                <span class="text-[11px] text-foreground truncate">${I(n.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${e?`6%`:`36%`}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${I(r.label)}</span>
                <span class="text-[11px] text-foreground truncate">${I(r.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${I(i.label)}：${I(i.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${I(i.label)}</span>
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
              >${I(n.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${I(r.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${I(c)}
      </div>
    </div>
  `}function Tt(e){let t=H.getTargetLang(e),n=k[t],r=e.insights.filter(e=>e.enabled).length,i=new Set(e.insights.map(e=>e.term)),o=e.scenario===`drama`,s=e.dramaCues??[],c=o?f(s):[],l=o?M(s,`overlaps`):[],u=o?M(s,`all`):[],d=e.lastTimelineFixes??[],p=o?H.getCharacters(e):[],m=c.some(e=>e.type.includes(`归零`)||e.summary.includes(`多集`)),h=c.some(e=>e.type.includes(`过短`)||e.summary.includes(`短轴`)),g=l[0],_=u.find(e=>e.actionLabel.includes(`拉长`)||e.actionLabel.includes(`补齐`)),v=g?s.find(e=>e.index===Math.max(1,g.cueIndex-+!!m))??s[0]:s[0],y=g?s.find(e=>e.index===g.cueIndex+ +!m)??s[1]??s[0]:s[1]??s[0],b=_?s.find(e=>e.index===_.cueIndex):s.find(e=>e.durationSec<.8),x={label:v?`#${String(v.index).padStart(2,`0`)}`:`#01`,text:v?.zh?.slice(0,18)||`上一句台词尚未结束…`},S={label:y?`#${String(y.index).padStart(2,`0`)}`:`#02`,text:y?.zh?.slice(0,18)||`下一句台词提前撞入！`},C={label:b?`#${String(b.index).padStart(2,`0`)}`:`短轴`,text:b?.zh?.slice(0,12)||`嗯！`},w=e=>e.length===0?`<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`:e.slice(0,6).map(e=>`
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(e.cueIndex).padStart(2,`0`)}</span>
                <span class="font-sans text-foreground truncate">${I(e.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${e.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${I(e.beforeTimecode)} (${e.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${I(e.afterTimecode)} (${e.newDurationSec}s)</span>
            </div>
          </div>`).join(``)+(e.length>6?`<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${e.length-6} 条按相同规则一并校准…</div>`:``),T=new Set(e.insights.map(e=>se(e.zhihuUrl)).filter(Boolean)).size,E=[[String(s.length),`句中文台词`,`已解析`],[String(e.insights.length),`条转译建议`,`整理`],[String(T),`篇知乎原帖`,T?`相关线索`:`待检索`],[String(r),`条生效规则`,`已启用`]];return`
    <div class="space-y-4">
      <div class="zb-banner px-5 py-4 sm:px-6">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1 basis-72 space-y-1.5">
            <span class="zb-kicker zb-banner-muted inline-flex items-center gap-1.5"><span class="zb-live-dot" style="--dot:#4ade80" aria-hidden="true"></span>Zhihu · ${I(L[e.market].short)} · ${I(n.short)}</span>
            <p class="text-lg font-extrabold tracking-[-0.02em] text-white sm:text-xl">哪些知乎经验适用于这段戏？</p>
            <p class="zb-banner-muted max-w-2xl text-[12.5px] leading-relaxed">先从台词里找出容易误读的动作和称谓。原帖标题只作线索，进入场景改编后可以核对摘录，记录支持或反对的理由。</p>
          </div>
          <span class="zb-chip shrink-0 border-white/20 bg-white/12 text-white">已启用 <span class="zb-num">${r}/${e.insights.length}</span> 条</span>
        </div>
        <ol class="mt-3.5 grid grid-cols-2 gap-2 @2xl:grid-cols-4" aria-label="短剧转译工作量">
          ${E.map(([e,t,n],r)=>`<li class="relative rounded-xl bg-white/10 px-3 py-2 ring-1 ring-white/12">
            <span class="block text-[10.5px] font-semibold text-[#9cc6ff] whitespace-nowrap">${r+1} · ${n}</span>
            <span class="mt-0.5 flex items-baseline gap-1 text-white"><span class="zb-num text-xl">${e}</span><span class="text-xs font-semibold whitespace-nowrap">${t}</span></span>
            ${r<3?`<span aria-hidden="true" class="absolute -right-2 top-1/2 z-10 hidden -translate-y-1/2 text-[#9cc6ff] @2xl:block">${V(`arrowRight`,`size-3.5`)}</span>`:``}
          </li>`).join(``)}
        </ol>
      </div>

      ${o?`
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Side-by-Side Solution A & B Cards -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${c.length>0||e.lastTimelineFixNote?`open`:``}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${c.length===0?`secondary`:`destructive`}">
                ${c.length===0?`已实测 ${s.length} 条时间戳 · 0 处冲突`:`实测检出 ${c.length} 处时间戳异常`}
              </span>
              ${e.lastTimelineFixNote?`<span class="badge" data-variant="outline">已执行校准</span>`:``}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${e.lastTimelineFixNote?`<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${V(`check`,`size-3.5`)}</span>
                        <span>${I(e.lastTimelineFixNote)}</span>
                      </div>
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/timeline/undo"
                        hx-target="#main-view"
                        hx-swap="innerHTML show:none"
                        class="btn shrink-0"
                        data-variant="outline"
                        data-size="xs"
                      >撤销本次修改</button>
                    </div>
                    ${d.length>0?`<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${d.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${w(d)}
                            </div>
                          </details>`:``}
                  </div>`:``}
            ${c.length===0?`<p class="text-xs text-muted-foreground">已逐条核对全部 ${s.length} 条字幕的起止时间戳：无重叠冲突（≥50ms）、无起止倒挂、无空台词，无需改动。</p>`:`
                  <!-- Animated Interactive Timeline Conflict Visualizer -->
                  ${wt(m,h,x,S,C,l.length,u.length)}

                  <div class="space-y-2">
                    ${c.slice(0,6).map(e=>`
                      <div class="rounded-lg border ${e.severity===`error`?`border-destructive/35 bg-destructive/5`:`border-border bg-muted/35`} px-3 py-2 text-xs flex flex-col gap-0.5">
                        <div class="flex items-center gap-2">
                          <span class="badge" data-variant="${e.severity===`error`?`destructive`:`outline`}">${e.type}</span>
                          <span class="font-medium text-foreground">${I(e.summary)}</span>
                        </div>
                        <span class="text-[11px] text-muted-foreground">${I(e.detail)}</span>
                      </div>`).join(``)}
                    ${c.length>6?`<div class="text-[11px] text-muted-foreground px-1">其余 ${c.length-6} 处同类异常将在应用下方方案时一并处理。</div>`:``}
                  </div>

                  <!-- Side-by-Side Concrete Solution A vs Solution B Comparison Cards -->
                  <div class="grid gap-3 @2xl:grid-cols-2">
                    <!-- Solution A Card -->
                    <div class="rounded-lg border ${l.length>0?`border-primary/40 bg-secondary/15`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${l.length>0?`secondary`:`outline`}">涉及 ${l.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠（≥50ms）与多集归零问题，严格保留原单句时长，不改动短轴，最适合已对齐原片音画的工程。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${w(l)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${l.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${l.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${l.length>0?`应用方案 A（改 ${l.length} 条）`:`当前无重叠冲突`}</button>
                      </div>
                    </div>

                    <!-- Solution B Card -->
                    <div class="rounded-lg border ${u.length>0?`border-border bg-card/60`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${u.length>0?`secondary`:`outline`}">涉及 ${u.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外利用后方静音空隙将 &lt;0.8s 一闪而过的极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${w(u)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${u.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${l.length===0&&u.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${u.length>0?`应用方案 B（改 ${u.length} 条）`:`当前无需调整`}</button>
                      </div>
                    </div>
                  </div>
                `}
          </div>
        </details>

        <!-- Collapsible Module 2: Character Consistency Lock -->
        <details data-drawer-id="char-bible" class="surface-card rounded-xl overflow-hidden group">
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex items-center gap-2">
              <span class="text-xs font-semibold text-foreground">人物设定与全集称谓一致性</span>
              <span class="badge" data-variant="outline">共识别 ${p.length} 位角色</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开锁定角色 ${n.short} 译名与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">锁定角色译名与说话口吻后，AI 精译整集字幕时将严格保持同一人物称谓与语气一致，不漂移。</p>
            <div class="divide-y divide-border rounded-lg border border-border overflow-hidden">
              ${p.map(t=>`
                <form
                  hx-post="/hx/workbench/${e.id}/characters/save"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-2.5 grid gap-2 sm:grid-cols-12 items-center bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${I(t.speaker)}" />
                  <div class="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                    <span class="font-medium text-foreground truncate">${I(t.speaker)}</span>
                    <span class="text-[10px] text-muted-foreground shrink-0">${t.lineCount}句</span>
                  </div>
                  <input name="targetName" type="text" value="${I(t.targetName)}" placeholder="${n.short}固定译名" class="input h-7 sm:col-span-3 text-xs" />
                  <input name="voiceStyle" type="text" value="${I(t.voiceStyle)}" placeholder="角色口吻（如：冷峻/尖酸/礼貌）" class="input h-7 sm:col-span-4 text-xs" />
                  <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="xs">锁定</button>
                </form>`).join(``)}
            </div>
          </div>
        </details>
      `:``}

      ${oe(e)}

      <header class="flex flex-wrap items-center justify-between gap-2 pt-1">
        <div class="flex flex-wrap items-center gap-2">
          <h2 class="text-base font-bold tracking-[-0.01em] whitespace-nowrap">知乎语境转译规则</h2>
          <span class="zb-chip ${r===e.insights.length?`zb-tone-ok`:`zb-tone-info`}">已启用 <span class="zb-num">${r}/${e.insights.length}</span></span>
        </div>
        <p class="text-xs text-muted-foreground">统一四段证据：原句 → 问题/误读 → 知乎依据 → 本地化改法</p>
      </header>

      <!-- Active Translation & Idiom Rules (Unified 4-Part Evidence Card) -->
      <div class="grid gap-3.5">
        ${e.insights.map(r=>{let i=r.origin!==`ai`&&r.origin!==`manual`?a.find(e=>e.term===r.term||e.pattern.test(r.term)):void 0,o=i&&i.literalByLang[t]||r.literal,c=i&&i.localizedByLang[t]||r.localized,l=r.sourceQuote?s.find(e=>e.zh===r.sourceQuote):s.find(e=>e.zh.includes(r.term)),u=r.sourceQuote||l?.zh||``,d=l?`字幕 #${String(l.index).padStart(2,`0`)} · ${l.speaker}`:r.sourceFile||`剧集台词`,f=r.origin===`ai`?`<span class="zb-chip zb-tone-info">AI 检索生成</span>`:r.origin===`corpus`?`<span class="zb-chip zb-tone-neutral">语料库选用</span>`:r.origin===`manual`?`<span class="zb-chip zb-tone-neutral">手动添加</span>`:`<span class="zb-chip zb-tone-ok">知乎实检</span>`,p=r.origin===`ai`&&r.lang&&r.lang!==t?`<span class="zb-chip zb-tone-warn">原语种：${k[r.lang].short}</span>`:``,m=bt(r.zhihuUrl,`${r.term} ${n.short} 本地化 翻译`),h=r.zhihuTitle||r.zhihuCite.split(`·`)[0].trim()||`在知乎检索「${r.term}」`,g=St(r.zhihuUrl),_=t===`ar`;return`
          <article class="zb-ev-card ${r.enabled?`zb-tone-info`:`zb-tone-neutral opacity-65`}">
            <div class="zb-ev-card-head">
              <div class="flex min-w-0 flex-wrap items-center gap-2">
                <h3 class="text-base font-bold text-foreground">${I(r.term)}</h3>
                <span class="zb-chip ${r.enabled?`zb-tone-ok`:`zb-tone-neutral`}">${r.enabled?V(`check`,`size-3`):``}${r.enabled?`已启用`:`已停用`}</span>
                ${f}
                ${p}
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
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${V(`trash`,`size-3.5`)}</button>
              </div>
            </div>

            <div class="zb-ev-flow">
              ${u?`
                <div class="zb-ev-step is-source">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 中文台词</span></span>
                    <span class="text-[11px] font-mono text-muted-foreground">${I(d)}</span>
                  </div>
                  <p class="text-[13.5px] font-medium leading-relaxed text-foreground">${xt(u,r.term)}</p>
                </div>`:``}

              <div class="zb-ev-step is-issue">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读 · 常见直译（${n.short}易失真）</span></div>
                <p class="zb-ev-literal-strike">${I(o||`—`)}</p>
                ${r.misread?`<p class="mt-1.5 text-xs font-semibold leading-relaxed text-[var(--warn-ink)]">海外观众会误读成：${I(r.misread)}</p>`:``}
                ${r.reason?`<p class="mt-1 text-xs leading-relaxed text-muted-foreground">${I(r.reason)}</p>`:``}
              </div>

              <div class="zb-ev-step is-evidence">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${g?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
                <a
                  href="${I(m)}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="zb-ev-cite-row"
                  title="${I(r.zhihuCite)}"
                >
                  <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
                  <span class="min-w-0 flex-1 truncate">${I(h)}</span>
                  ${V(`external`,`size-3.5 shrink-0 opacity-75`)}
                </a>
              </div>

              <div class="zb-ev-step is-fix">
                <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>改法 · 推荐本地化表达（${n.short}）</span></div>
                <p class="text-sm font-bold leading-snug text-foreground" ${_?`dir="rtl"`:``}>${I(c)}</p>
              </div>
            </div>
          </article>`}).join(``)}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${n.label}）</span>
            <span class="badge" data-variant="outline">${a.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${n.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${a.map(n=>{let r=i.has(n.term),a=n.localizedByLang[t]||n.localized;return`
                <div class="rounded-lg border ${r?`border-primary/40 bg-secondary/35`:`border-border bg-muted/20`} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${I(n.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${n.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${I(a)}</div>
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
            ${V(`plus`,`size-3.5`)}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `}function Et(e){let t=H.getTargetLang(e),n=k[t],r=t===`ar`,i=e.dramaMaxCpl??n.maxCpl,a=e.dramaMaxCps??n.maxCps,o=t===`ja`?{min:12,max:56,compact:20,standard:32,relaxed:42}:t===`ar`?{min:20,max:90,compact:34,standard:58,relaxed:72}:{min:20,max:96,compact:36,standard:64,relaxed:78},s=e.dramaCues??[],c,l=s.map(e=>{let n=D(e,c,t,{maxCpl:i,maxCps:a});return c=n.endSec,{cue:e,metrics:n}}),u=l.filter(e=>!e.metrics.needsFix).length,d=l.length-u,f=l.filter(e=>!e.metrics.cplOk||!e.metrics.cpsOk).length,p=e.insights.filter(e=>e.enabled).length;return`
    <div class="space-y-3.5">
      ${he(e)}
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
              ${V(`sparkles`,`size-3.5`)}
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
                    ${V(`sparkles`,`size-3`)}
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
              ${V(`sparkles`,`size-3`)}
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
                    <input aria-label="第 ${t.index} 句时间码" name="timecode" type="text" value="${I(t.timecode)}" class="input h-7 w-56 max-w-full font-mono text-[11px]" />
                    <input aria-label="第 ${t.index} 句角色" name="speaker" type="text" value="${I(t.speaker)}" class="input h-7 w-28 text-xs" />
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
                    ${t.complianceTag?`<span class="badge" data-variant="secondary">${I(t.complianceTag)}</span>`:``}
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
                      hx-post="/hx/workbench/${e.id}/drama/${t.id}/delete"
                      hx-target="#main-view"
                      hx-swap="innerHTML"
                      onclick="event.stopPropagation()"
                      class="btn text-muted-foreground hover:text-destructive"
                      data-variant="ghost"
                      data-size="icon-xs"
                      aria-label="删除字幕"
                    >${V(`trash`,`size-3.5`)}</button>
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
                    >${I(t.zh)}</textarea>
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
                    >${I(t.en)}</textarea>
                  </div>
                </div>
                ${t.note?`<div class="text-[11px] text-muted-foreground">${I(t.note)}</div>`:``}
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
            ${V(`plus`,`size-3.5`)}
            <span>新增字幕</span>
          </button>
        </form>
      </div>
    </div>
  `}function Dt(t,n=`adlaw`){let r=H.getTargetLang(t),a=k[r],o=r===`ar`,s=H.getAdLawFindings(t),c=H.getCulturalFindings(t),l=[...s,...c],u=s.filter(e=>!e.selectedOption).length,d=c.filter(e=>!e.selectedOption).length,f=l.filter(e=>e.severity===`blocker`&&!e.selectedOption).length,p=u+d,m=Math.max(0,p-f),h=l.length-p,g=l.length,_=e=>g?(e/g*100).toFixed(2)+`%`:`0%`,v=L[t.market],y=N[t.platform??`general`],b=n===`adlaw`?s:c,x=`<div class="zb-guide zb-tone-ok">${V(`check`,`mt-0.5 size-4 shrink-0`)}<span><strong>已处理当前排查项</strong>：点击底部「下一步」，进入场景改编，复核上下文与镜头。</span></div>`;f?x=`<div class="zb-guide zb-tone-danger">${V(`alert`,`mt-0.5 size-4 shrink-0`)}<span><strong>先复核 ${f} 项重点提示</strong>：先核对上下文和原始资料，再选择改写方案。</span></div>`:m&&(x=`<div class="zb-guide zb-tone-warn">${V(`arrowRight`,`mt-0.5 size-4 shrink-0`)}<span><strong>还有 ${m} 项建议处理</strong>：请检查改稿是否保留原意。${n===`adlaw`?`可同时切到「当地礼节习俗排查」复核`:`可切回「法规与平台限流」复核`}。</span></div>`);let S=[K(f?`zb-tone-danger`:`zb-tone-ok`,`待优先复核`,String(f),f?`必须先处理`:`暂无待处理项`),K(u?`zb-tone-warn`:`zb-tone-ok`,`投放待处理`,`${u}/${s.length}`,`条款与限流词`),K(d?`zb-tone-warn`:`zb-tone-ok`,`礼节风俗待处理`,`${d}/${c.length}`,`五维礼节`),K(`zb-tone-ok`,`已处理`,`${h}/${g}`,`已选定方案`)],C=(n,i)=>{let s=!!n.selectedOption,c=n.severity===`blocker`&&!s,l=c?`zb-tone-danger`:s?`zb-tone-ok`:`zb-tone-warn`,u=n.options.some(e=>e.id.startsWith(`opt-`)),d=c?`优先复核`:s?u?`已记录方向`:`已选方案`:i===`adlaw`?`投放提醒`:`习俗建议`,f=`clause`in n?n.clause:n.dimension,p=bt(n.zhihuUrl,`${v.short} ${f} ${n.excerpt}`),m=n.zhihuCite?n.zhihuCite.trim():i===`adlaw`?`查看知乎合规讨论`:`查看知乎礼节踩坑回答`,h=St(n.zhihuUrl);return`
      <article class="zb-ev-card ${l}">
        <div class="zb-ev-card-head">
          <div class="flex min-w-0 flex-wrap items-center gap-2">
            <span class="zb-chip"${c?` style="background:var(--danger);color:#fff"`:``}>${V(c?`alert`:s?`check`:`shield`,`size-3`)}<span>${d}</span></span>
            <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${I(f)}"><span>${I(f)}</span></span>
            <span class="min-w-0 truncate text-xs text-muted-foreground">${I(n.location)}</span>
          </div>
        </div>

        <div class="zb-ev-flow">
          <div class="zb-ev-step is-source">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">1</span><span>原句 · 命中台词</span></div>
            <p class="text-[13.5px] leading-relaxed text-foreground"><mark class="zb-hit ${s?`zb-tone-ok`:l}">${I(n.excerpt)}</mark></p>
          </div>

          <div class="zb-ev-step is-issue ${c?``:`is-warn`}">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">2</span><span>问题 / 误读</span></div>
            <h3 class="text-sm font-bold text-foreground">${I(n.title)}</h3>
            <p class="mt-1 text-xs leading-relaxed text-muted-foreground">${I(n.reason)}</p>
          </div>

          <div class="zb-ev-step is-evidence">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">3</span><span>${h?`原帖线索 · 待核对`:`知乎检索入口`}</span></div>
            <a
              href="${I(p)}"
              target="_blank"
              rel="noopener noreferrer"
              class="zb-ev-cite-row"
              title="${I(m)}"
            >
              <span class="zb-ev-zhihu-mark" aria-hidden="true">知</span>
              <span class="min-w-0 flex-1 truncate">${I(m)}</span>
              ${V(`external`,`size-3.5 shrink-0 opacity-75`)}
            </a>
          </div>

          <div class="zb-ev-step is-fix">
            <div class="zb-ev-step-tag"><span class="zb-ev-step-num" aria-hidden="true">4</span><span>${u?`词库示例 · 仅记录处理方向，不替换整句`:`选择处理方案`}（${I(a.short)}）</span></div>
            <div class="mt-1.5 grid gap-2.5 @lg:grid-cols-2" role="group" aria-label="处理方案">
              ${n.options.map(a=>{let s=n.selectedOption===a.id,c=a.preview?e(a.id,a.preview,r):``;return`
                  <button
                    type="button"
                    aria-pressed="${s}"
                    hx-post="/hx/workbench/${t.id}/review/${i}/${n.id}?option=${encodeURIComponent(a.id)}"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
                    class="zb-option"
                  >
                    <span aria-hidden="true" class="zb-radio"></span>
                    <span class="min-w-0 flex-1 break-words">
                      <span class="block text-sm font-semibold text-foreground">${I(a.label)}</span>
                      ${c?`<span ${o?`dir="rtl"`:``} class="mt-1 block text-xs leading-relaxed text-muted-foreground ${o?`text-right`:``}">${I(c)}</span>`:``}
                    </span>
                  </button>`}).join(``)}
            </div>
          </div>
        </div>
      </article>`};return`
    <section class="space-y-4">
      <div class="space-y-3">
        <div class="grid grid-cols-2 gap-2.5 @2xl:grid-cols-4">${S.join(``)}</div>
        <div class="zb-meter" role="img" aria-label="风险雷达：阻断 ${f}，待处理 ${m}，已处理 ${h}">
          <span style="width:${_(f)};background:var(--danger)"></span>
          <span style="width:${_(m)};background:var(--warn)"></span>
          <span style="width:${_(h)};background:var(--ok)"></span>
        </div>
        ${x}
        ${oe(t)}
      </div>

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="surface-card rounded-2xl overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-muted/25 transition-colors">
          <div class="flex flex-wrap items-center gap-2 min-w-0">
            <span class="zb-chip zb-tone-info">${I(y.label)}</span>
            <span class="zb-chip zb-tone-neutral">目标语种：${I(a.label)}</span>
            <span class="text-foreground/90">${I(y.policyHint)}</span>
          </div>
          <span class="text-[11px] font-semibold text-primary shrink-0 whitespace-nowrap">展开平台防限流词库 / 收起</span>
        </summary>
        <div class="border-t border-border/70 px-4 py-3 space-y-2">
          ${i.filter(e=>(t.platform??`general`)===`general`||e.platforms.includes(t.platform??`general`)).slice(0,6).map(t=>{let n=t.options[0],i=n?e(n.id,n.preview,r):``;return`
            <div class="rounded-xl border border-border/80 bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="zb-chip zb-tone-neutral">${I(t.badge)}</span>
                  <span class="font-semibold text-foreground">${I(t.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">
                  推荐安全热词（${I(a.short)}）：<span ${o?`dir="rtl" class="inline-block font-medium text-foreground/90"`:`class="font-medium text-foreground/90"`}>${I(i)}</span>
                </div>
              </div>
              <a
                href="${I(bt(void 0,t.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline whitespace-nowrap"
              >知乎讨论 ${V(`external`,`size-3`)}</a>
            </div>`}).join(``)}
        </div>
      </details>

      <div id="review-tabs-anchor" class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="zb-seg-group">
          <button
            type="button"
            hx-get="/hx/workbench/${t.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${n===`adlaw`}"
            class="zb-seg-tab"
          >法规与平台限流 (${s.length})${u?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
          <button
            type="button"
            hx-get="/hx/workbench/${t.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            aria-pressed="${n===`customs`}"
            class="zb-seg-tab"
          >当地礼节习俗排查 (${c.length})${d?`<span aria-hidden="true" class="size-1.5 rounded-full bg-[var(--warn)]"></span>`:``}</button>
        </div>

        <div class="flex min-w-0 max-w-full flex-wrap items-center gap-2.5">
          <span class="zb-chip zb-chip-mono zb-tone-neutral max-w-full" title="${I(v.lawFramework)}"><span>适用 · ${I(v.lawFramework)}</span></span>
          ${p>0?`<button
                  type="button"
                  hx-post="/hx/workbench/${t.id}/review/apply-best?tab=${n}"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn whitespace-nowrap"
                  data-variant="primary"
                  data-size="sm"
                >
                  ${V(`sparkles`,`size-3.5`)}
                  <span>批量记录推荐方案 (${p})</span>
                </button>`:`<span class="zb-chip zb-tone-ok">${V(`check`,`size-3`)}已全部选定方案</span>`}
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${t.id}', '${n}')"
            class="btn whitespace-nowrap"
            data-variant="outline"
            data-size="sm"
          >
            ${V(`refresh`,`size-3.5`)}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      <div class="space-y-3.5">
        ${b.map(e=>C(e,n===`adlaw`?`adlaw`:`customs`)).join(``)||`<p class="surface-card flex items-center gap-2 rounded-2xl p-5 text-sm text-muted-foreground">${V(`check`,`size-4 text-[var(--ok)]`)}当前剧集内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="zb-header bottom-3 z-10 grid grid-cols-2 gap-1.5 rounded-2xl border border-border p-1.5 text-xs @2xl:grid-cols-5 lg:sticky">
        ${re.map(e=>{let t=c.filter(t=>t.dimension===e),n=t.filter(e=>!e.selectedOption).length;return`<li class="${n?`zb-tone-warn`:t.length?`zb-tone-ok`:`zb-tone-neutral`} flex min-w-0 items-center justify-center gap-1.5 rounded-xl bg-[var(--tone-soft)] px-2 py-1.5 text-center font-medium text-foreground"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span class="min-w-0 truncate">${e}<span class="text-[var(--tone-ink)]">${n?` · `+n+` 待处理`:t.length?` · 已处理`:``}</span></span></li>`}).join(``)}
      </ul>
    </section>
  `}var Ot=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}],kt=[`US`,`GCC`,`JP`,`EU`],At=[`克制专业`,`强冲突快节奏`,`高转化口播`,`自然生活化`];function q(e,t,n){let r=H.get(e),i=r.scenario===`drama`,a=e===`heir-gate`&&t===`content`&&!!n?.films,o=i&&t===`content`&&!!n?.remake,c=h(r),l=n?.cue||(e===`heir-gate`?_(e):0),u=r.scenario===`product`&&t===`materials`,d=u?r.facts.filter(ae).length:H.openCount(r),f=!a&&!o&&r.scenario===`drama`&&t===`content`?w(r).filter(e=>e.severity===`stop`).length:0,p=f?`交付冲突 ${f}`:d?`待处理 ${d}`:`可导出`;u&&!d&&(p=`资料已核验`,!r.sources.length&&r.facts.every(e=>e.source===`项目配置`)?p=`待添加资料`:r.sources.some(e=>e.status&&e.status!==`parsed`)&&(p=`待补录素材`));let g=Ot[Ot.findIndex(e=>e.key===t)+1],v=A[r.scenario],y=r.scenario===`drama`&&me(r.id),b=g?.key===`content`?i?c===`films`?`场景改编 · 中美成片`:c===`remake`?`场景改编 · 海外翻拍`:`场景改编 · 原片译制`:`文案与海报`:g?.label,x=``;if(t===`materials`)x=r.scenario===`product`?ke(r):Ct(r);else if(t===`insights`)x=r.scenario===`product`?Fe(r):Tt(r);else if(t===`content`)x=a?`<div id="gate-films"></div>`:o?`<div id="rm" data-project="${I(r.id)}"></div>`:i?Et(r):De(r);else{let e=n?.reviewTab??`adlaw`;x=r.scenario===`product`?Ie(r,e):Dt(r,e)}let C=r.scenario===`product`||t!==`content`,T=r.scenario===`product`?Xe(r,t,n?.reviewTab??`adlaw`):t===`content`?void 0:ge(r,t),E=d||f?`zb-tone-warn`:`zb-tone-ok`,D=d?`${p} · 也可带风险继续`:p===`可导出`?`本步已完成`:p,O=g?`
    <div data-step-footer class="sticky bottom-0 z-10 border-t border-border bg-[color-mix(in_srgb,var(--background)_88%,transparent)] px-4 py-3 backdrop-blur-md sm:px-6 ${C?`sm:pr-44 xl:pr-6`:`sm:pr-44`}">
      <div class="flex items-center justify-between gap-3">
        <p class="zb-chip ${E} min-w-0 max-sm:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span>${D}</span></p>
        <button
          type="button"
          onclick="window.zbAdvanceStep?.('${r.id}', '${g.key}')"
          class="btn zb-btn-glow max-sm:w-full whitespace-nowrap"
          data-variant="primary"
        >
          <span>下一步：${b}</span>
          ${V(`arrowRight`,`size-4`)}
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
          ${kt.map(e=>`<option value="${e}" ${r.market===e?`selected`:``}>${L[e].short}</option>`).join(``)}
        </select>
      </label>
      ${r.scenario===`drama`?`
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">语种</span>
          <select name="targetLang" aria-label="目标语种" class="select zb-strategy-select w-[5.8rem]">
            ${Object.entries(k).map(([e,t])=>`<option value="${e}" ${e===H.getTargetLang(r)?`selected`:``}>${t.label}</option>`).join(``)}
          </select>
        </label>
        <label class="zb-strategy-field">
          <span class="zb-strategy-label max-xl:sr-only">平台</span>
          <select name="platform" aria-label="发布平台" class="select zb-strategy-select w-[5.4rem]">
            ${Object.entries(N).map(([e,t])=>`<option value="${e}" ${e===(r.platform??`general`)?`selected`:``}>${t.short}</option>`).join(``)}
          </select>
        </label>`:``}
      <label class="zb-strategy-field">
        <span class="zb-strategy-label max-xl:sr-only">语气</span>
        <select name="tone" aria-label="语气风格" class="select zb-strategy-select w-[6.5rem]">
          ${At.map(e=>`<option value="${e}" ${r.tone===e?`selected`:``}>${e}</option>`).join(``)}
        </select>
      </label>
    </form>`,M=r.scenario===`drama`&&t===`content`,ee=a?`films`:o?s(r.id):t,te=e=>e===`content`&&M?ee:R(r,e),P=M?`<div class="zb-drama-modes" role="group" aria-label="场景改编方式">
    ${r.id===`heir-gate`?`<button type="button" aria-label="中美成片" aria-pressed="${a}" ${a?`disabled`:`hx-get="/hx/workbench/heir-gate/films" hx-target="#main-view"`}><span>中美</span>成片</button>`:``}
    <button type="button" aria-label="原片译制" aria-pressed="${!o&&!a}" ${!o&&!a?`disabled`:`hx-get="/hx/workbench/${r.id}/content" hx-target="#main-view"`}><span>原片</span>译制</button>
    <button type="button" aria-label="海外翻拍" aria-pressed="${o}" ${o?`disabled`:`hx-get="/hx/workbench/${r.id}/${s(r.id)}" hx-target="#main-view"`}><span>海外</span>翻拍</button>
  </div>`:``,F=`
      <!-- Row 2: Unified Step Rail + Same-Position Strategy Controls -->
      <div class="flex min-h-11 flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-border/60 py-1.5 lg:flex-nowrap">
        <div class="flex min-w-0 items-center gap-1 overflow-x-auto py-0.5 [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${Ot.map((e,n)=>{let i=e.key===t,a=H.isStepUnlocked(r,e.key),o=Ot[n+1],s=a&&!i&&!!(o&&H.isStepUnlocked(r,o.key)),c=e.key===`content`?r.scenario===`drama`?`场景改编<span class="sr-only">与双语字幕</span>`:`文案与海报`:e.label,l=n?Ot[n-1]:void 0,u=!!(l&&H.isStepUnlocked(r,l.key)&&H.isStepUnlocked(r,e.key)),d=n?`<span class="zb-step-link ${u?`is-done`:``}" aria-hidden="true"></span>`:``;if(!a)return`${d}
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
                  ${V(`lock`,`size-3 opacity-70`)}
                </button>`;let f=i?`active`:s?`done`:`open`;return`${d}
              <button
                type="button"
                role="tab"
                aria-selected="${i}"
                data-state="${f}"
                hx-get="/hx/workbench/${r.id}/${te(e.key)}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="zb-step cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              >
                <span class="zb-step-num">${f===`done`?`${V(`check`,`size-3`)}<span class="sr-only">${e.num}</span>`:e.num}</span>
                <span>${c}</span>
              </button>`}).join(``)}
        </div>
        ${i&&!o&&!a?`<button type="button" class="zb-strategy-toggle" aria-expanded="false" aria-controls="zb-current-strategy" onclick="this.setAttribute('aria-expanded',this.getAttribute('aria-expanded')!=='true')">
          <span>${L[r.market].short} · ${k[H.getTargetLang(r)].label} · ${N[r.platform??`general`].short}</span><strong>出海设置 ${V(`chevronDown`,`size-3.5`)}</strong></button>`:``}
        ${a?`<span class="text-xs text-muted-foreground max-sm:hidden">普通话 / English · AI 短剧</span>`:o?`<div class="gate-market"><span data-rm-market></span><span data-rm-progress>翻拍稿仅存本机</span></div>`:j}
      </div>

      <!-- Row 3: Unified Zhihu Loop Bar (从知乎来 → 用在判断里 → 回知乎去) -->
      ${a?``:o?`<div class="gate-loop">
        <strong>知</strong><span data-rm-notes></span><span class="gate-hint">${r.id===`heir-gate`?`编辑只改变预览字幕，保留成片原声`:`原帖观点需结合剧情核对`}</span>
        <button class="btn" data-size="sm" data-variant="outline" data-rm="tab-2">核对依据</button>
        <button class="btn" data-size="sm" data-variant="primary" data-rm="recap">写知乎复盘</button>
      </div>`:m(r)}`,z=`
    <div class="px-4 sm:px-6 ${r.scenario===`drama`?`zb-drama-head`:``}">
      <!-- Row 1: Unified Title & Primary Actions -->
      <div class="flex h-14 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${Re()}
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="min-w-0 truncate text-base font-extrabold tracking-[-0.02em] text-foreground sm:text-lg" title="${I(r.name)}">${r.id===`heir-gate`?`<span class="hidden sm:inline">${I(r.name)}</span><span class="sm:hidden">《豪门认亲》</span>`:I(r.name)}</h1>
            <span class="zb-chip zb-tone-info shrink-0 max-lg:hidden">${v.short}</span>
            <span ${o?`data-rm-status`:M&&!a?`data-delivery-status`:``} class="zb-chip ${o||a?`zb-tone-info`:E} shrink-0 max-lg:hidden"><span aria-hidden="true" class="size-1.5 shrink-0 rounded-full bg-[var(--tone)]"></span><span data-count>${a?`双版成片`:p}</span></span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${P}
          ${i&&!M?`<button type="button" class="btn" data-variant="outline" data-size="sm" hx-get="/hx/workbench/${r.id}/${s(r.id)}" hx-target="#main-view"><span class="max-sm:hidden">海外</span>翻拍</button>`:``}
          ${r.scenario===`drama`?`<button type="button" class="btn" data-variant="outline" data-size="sm" data-assistant-trigger aria-controls="zb-assistant-panel" aria-expanded="false" aria-label="AI 小助手" title="AI 小助手">${V(`sparkles`,`size-4`)} <span class="max-lg:hidden">小助手</span></button>`:``}
          ${C?r.scenario===`drama`?`<button type="button" class="btn" data-size="sm" data-variant="outline" data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
              <span data-right-panel-label class="max-sm:sr-only">展开预览</span><span aria-hidden="true" class="sm:hidden">预览</span>
            </button>`:je():``}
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
                  ${V(`upload`,`size-3.5`)}
                  <span class="sr-only sm:not-sr-only">封面设置</span>
                </button>`:``}
          <button
            type="button"
            ${a?`data-film-download aria-label="下载成片与字幕"`:o?`data-rm="export"`:`hx-get="/hx/modal/export/${r.id}" hx-target="#modal-root" hx-swap="innerHTML"`}
            class="btn whitespace-nowrap ${g?``:`zb-btn-glow`}"
            data-variant="${g?`outline`:`primary`}"
            data-size="sm"
          >
            ${V(`download`,`size-3.5`)}
            <span class="sr-only sm:not-sr-only">${a?`下载成片`:o?`导出制作稿`:`导出交付包`}</span>
          </button>
        </div>
      </div>

      ${r.scenario===`drama`?``:F}
    </div>`;return ve({activeProjectId:r.id,step:ee,header:z,body:`${r.scenario===`drama`?`<div class="zb-header zb-drama-head zb-studio-flow shrink-0 px-4 sm:px-6">${F}</div>`:``}
      <section ${y&&t===`materials`&&r.needsAiFactExtraction?`data-auto-extract-facts="${r.id}"`:``}
        ${y&&n?.autoTranslate?`data-auto-translate-drama="${r.id}"`:``}
        ${!a&&!o&&y&&!r.isDemo&&(r.dramaCues?.length??0)>0&&!r.riskScan&&r.riskScanKey!==S(r)?`data-auto-risk-scan="${r.id}"`:``}
        ${!a&&M&&l?`data-initial-cue="${l}"`:``}
        role="tabpanel" class="@container flex-[1_0_auto] ${o||a?`gate-panel`:`px-4 py-5 sm:px-6 sm:py-6`}">${x}</section>`,footer:O||void 0,rightPanel:T,rightPanelLabel:r.scenario===`product`?`海报实时预览`:`放映厅实时预览`})}var jt=[`materials`,`insights`,`content`,`review`];function Mt(e,n,r){let i=new URL(n,`http://localhost`),a=i.pathname,o=i.searchParams;if(e===`GET`&&(a===`/hx/landing`||a===`/hx/home`))return{html:yt()};if(e===`GET`&&(a===`/hx/projects`||a===`/hx/home/projects`)){let e=o.get(`filter`);return{html:W(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&a===`/hx/modal/close`)return{html:``};if(e===`GET`&&a===`/hx/modal/new-project`){let e=o.get(`scenario`)===`product`?`product`:`drama`;return{html:be(e)}}if(e===`GET`&&a===`/hx/modal/architecture`)return{html:Oe()};let s=a.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&s){let e=o.get(`tab`);if(H.get(s[1]).scenario===`product`)return{html:Ye(s[1],e)};let t=e===`compliance`||e===`glossary`?e:`primary`;return{html:xe(s[1],t)}}let c=a.match(/^\/hx\/modal\/drama-cover\/([^/]+)$/);if(e===`GET`&&c)return{html:_e(c[1])};if(e===`POST`&&a===`/hx/projects/reset`)return H.resetDefaults(),{html:W(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&a===`/hx/projects/create`){let e=r.get(`scenario`)===`drama`?`drama`:`product`,t=r.get(`market`),n=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=[],a=[];try{i=JSON.parse(r.get(`filesJson`)??`[]`)}catch{i=[]}try{a=JSON.parse(r.get(`draftFilesJson`)??`[]`)}catch{a=[]}let o=r.get(`draftText`)??``,s=H.createProject(r.get(`name`)??``,e,n,r.get(`rawText`)??``,Array.isArray(i)?i:[],o,Array.isArray(a)?a:[],e===`drama`?{productionStage:O.find(e=>e.id===r.get(`productionStage`))?.id,sync:r.get(`dramaSync`)===`yes`,lang:Object.keys(k).find(e=>e===r.get(`targetLang`)),platform:Object.keys(N).find(e=>e===r.get(`platform`)),tone:r.get(`tone`)??void 0}:void 0);e===`drama`&&fe(s.id,r.get(`automaticDrama`)===`yes`);let c=Array.isArray(a)&&a.length>0||!!o.trim();return{html:q(s.id,`materials`),toast:e===`product`?`已创建「${s.name}」（${c?`文案审核修改模式`:`从原始素材生成文案模式`} · 共 ${s.sources.length} 份文件）`:`已创建项目「${s.name}」（共 ${s.sources.length} 份素材，请先核验事实）`,closeModal:!0}}let l=a.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&l)return H.deleteProject(l[1]),{html:W(`all`),toast:`已删除项目`};let u=a.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&u){let[,e,n]=u,r=jt.includes(n)?n:`materials`,i=H.list().find(t=>t.id===e);if(!i)return{html:W(),toast:`找不到项目`};if(n===`films`&&i.id===`heir-gate`)return{html:q(i.id,`content`,{films:!0})};if((n===`remake`||n===`retell`)&&i.scenario===`drama`)return{html:q(e===`heir-ep01`&&n===`remake`&&H.list().some(e=>e.id===`heir-gate`)?t:e,`content`,{remake:!0})};let a=H.isStepUnlocked(i,r)?r:`materials`;return{html:q(e,a,{reviewTab:o.get(`tab`)===`customs`?`customs`:`adlaw`,cue:Number(o.get(`cue`))||void 0}),...a===r?{}:{toast:`请先点击底部「下一步」由 AI 生成本步骤内容`}}}let d=a.match(/^\/hx\/workbench\/([^/]+)\/sources\/paste-new$/);if(e===`POST`&&d){let e=d[1],t=r.get(`role`)===`draft`?`draft`:`evidence`,n=H.addPastedProductSource(e,r.get(`title`)??``,r.get(`text`)??``,t,r.get(`category`)??void 0);return{html:q(e,`materials`),toast:n?t===`draft`?`已添加宣传推广文案，已切换为「审核修改模式」并提取冲突`:`已添加原始产品素材并重新提取事实`:`请输入有效正文内容后再保存`}}let f=a.match(/^\/hx\/workbench\/([^/]+)\/(sources|facts)\/([^/]+)\/(paste|decide|delete|role)$/);if(e===`POST`&&f){let[,e,t,n,i]=f;if(!H.list(`product`).find(t=>t.id===e))return{html:W(`all`),toast:`找不到产品项目`};let a=(t===`sources`&&i===`paste`?H.pasteProductSource(e,n,r.get(`text`)??``):t===`sources`&&i===`delete`?H.deleteProductSource(e,n):t===`sources`&&i===`role`?H.toggleProductSourceRole(e,n):t===`facts`&&i===`decide`&&H.decideProductFact(e,n,r.get(`optionId`)??``,r.get(`customValue`)??``))?i===`paste`?`已补录正文并重新提取事实`:i===`delete`?`已移除该文件并重新计算工作模式`:i===`role`?`已切换文件归属（原始素材 ⇄ 宣传推广文案）`:r.get(`optionId`)===`restore-original`?`已撤回，录音时长待核对`:`已保存拍板`:`提交未保存，请检查内容后重试`;return{html:q(e,`materials`),toast:a}}let p=a.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&p)return H.confirmAllFacts(p[1]),{html:q(p[1],`materials`),toast:H.get(p[1]).scenario===`product`?`已确认全部明确规格`:`已一键确认全部事实与设定`};let m=a.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&m)return H.addFact(m[1],r.get(`label`)??``,r.get(`value`)??``),{html:q(m[1],`materials`),toast:`已新增核验项`};let h=a.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&h)return H.toggleFact(h[1],h[2]),{html:q(h[1],`materials`),toast:`已更新核验状态`};let g=a.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/update$/);if(e===`POST`&&g)return H.updateFact(g[1],g[2],r.get(`label`)??``,r.get(`value`)??``),{html:q(g[1],`materials`),toast:`已保存核心事实矫正并确认`};let _=a.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&_)return H.deleteFact(_[1],_[2]),{html:q(_[1],`materials`),toast:`已删除该项`};let v=a.match(/^\/hx\/workbench\/([^/]+)\/insights\/entry$/);if(e===`POST`&&v){let e=o.get(`entry`)??``,t=H.toggleCorpusEntry(v[1],e);return{html:q(v[1],`insights`),toast:t.term?t.added?`已选用语料「${t.term}」（不影响已有 AI 检索结果）`:`已取消选用「${t.term}」`:`语料未变更`}}let y=a.match(/^\/hx\/workbench\/([^/]+)\/characters\/save$/);if(e===`POST`&&y)return H.updateCharacter(y[1],r.get(`speaker`)??``,r.get(`targetName`)??``,r.get(`voiceStyle`)??``),{html:q(y[1],`insights`),toast:`已锁定该角色全集译名与口吻`};let x=a.match(/^\/hx\/workbench\/([^/]+)\/timeline\/undo$/);if(e===`POST`&&x){let e=H.undoTimelineFix(x[1]);return{html:q(x[1],`insights`),toast:e>0?`已撤销本次修改，恢复 ${e} 条原始时间轴`:`暂无可撤销的时间轴记录`}}let S=a.match(/^\/hx\/workbench\/([^/]+)\/timeline\/fix$/);if(e===`POST`&&S){let e=o.get(`mode`)===`all`?`all`:`overlaps`,t=H.fixTimelineOverlaps(S[1],e);return{html:q(S[1],`insights`),toast:t.count>0?t.summary:`当前时间轴无需调整`}}let w=a.match(/^\/hx\/workbench\/([^/]+)\/insights\/pack$/);if(e===`POST`&&w){let e=o.get(`pack`),t=[`idioms`,`drama_tropes`,`platform_redlines`,`pr_customs`].includes(e)?e:`idioms`,n=H.applyCorpusPack(w[1],t);return{html:q(w[1],`insights`),toast:n>0?`已挂载 ${n} 条预置语料规则（可在下方自由停用或编辑）`:`该语料包中的规则已全部挂载`}}let T=a.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&T)return H.addInsight(T[1],r.get(`term`)??``,r.get(`literal`)??``,r.get(`localized`)??``,r.get(`reason`)??``),{html:q(T[1],`insights`),toast:`已添加自定义转译规则`};let D=a.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&D)return H.toggleInsight(D[1],decodeURIComponent(D[2])),{html:q(D[1],`insights`),toast:`已更新规则状态`};let A=a.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&A)return H.deleteInsight(A[1],decodeURIComponent(A[2])),{html:q(A[1],`insights`),toast:`已删除规则`};let M=a.match(/^\/hx\/workbench\/([^/]+)\/product\/(save|poster|sync|guard\/fix|image\/clear)$/);if(e===`POST`&&M){let[,e,t]=M,n=H.list(`product`).find(t=>t.id===e);if(!n)return{html:W(),toast:`找不到产品项目`};let i=t===`poster`||t===`image/clear`,a=o.get(`step`)??`content`,s=jt.includes(a)&&H.isStepUnlocked(n,a)?a:`materials`,c=o.get(`tab`)===`customs`?`customs`:`adlaw`;if(!n.productCopy||!i&&!H.isStepUnlocked(n,`content`))return{html:q(e,s,{reviewTab:c}),toast:`请先进入产品成品工作台`};let l;if(t===`save`){let t=Object.fromEntries(E.flatMap(e=>{let t=r.get(e.replace(`:`,``));return t===null?[]:[[e,t]]}));H.updateProductCopy(e,j(n.productCopy,t)),l=`已保存文案并重绘海报`}else if(t===`poster`){let t=at.find(([e])=>e===o.get(`ratio`))?.[0],r=et.find(([e])=>e===o.get(`theme`))?.[0],i=nt.find(([e])=>e===o.get(`layout`))?.[0],a=it.find(([e])=>e===o.get(`template`))?.[0],s=o.get(`source`)===`ai`||o.get(`source`)===`vector`?o.get(`source`):void 0;H.updateProductCopy(e,{...t?{posterRatio:t}:{},...r?{posterTheme:r}:{},...i?{posterLayout:i,posterSource:`vector`}:{},...a?{aiPosterTemplate:a}:{},...s?{posterSource:s}:{}});let c=H.get(e)?.productCopy??n.productCopy,u=at.find(([e])=>e===c.posterRatio)?.[1]??`当前画幅`,d=c.aiPosters?.[c.posterRatio],f=e=>it.find(([t])=>t===e)?.[1]??e??``,p=c.aiPosterTemplate??`spotlight`;s===`vector`?l=`已切换到矢量版式 · 文字与核验文案实时同步`:s===`ai`?l=d?d.template===p?`已切换到 AI 商业海报 · 显示已生成的「${f(d.template)}」`:`已切换到 AI 商业海报 · 画面仍是「${f(d.template)}」，「${f(p)}」还没有生成`:`已切换到 AI 商业海报 · ${u}还没有生成，选好模板后点「生成商业海报」`:a&&(l=d?d.template===a?`已切回「${f(a)}」· 显示已生成的海报`:`已选「${f(a)}」· 画面仍是「${f(d.template)}」，点「生成商业海报」生成新风格`:`已选「${f(a)}」· 点「生成商业海报」生成`)}else if(t===`sync`)H.updateProductCopy(e,Se(n,{preserveUserEdits:o.get(`regenerate`)!==`1`})),l=`已按最新上游规则同步文案`;else if(t===`guard/fix`){let t=C(n,o.get(`id`)??r.get(`id`)??``);if(t){let{copy:r,warning:i}=t;H.updateProductCopy(e,r),H.recordProductGuard(n,[{field:i.fieldKey,excerpt:i.excerpt,replacement:ee(r,i.fieldKey)}])}l=t?`已换回安全表达`:`这条告警已更新`}else l=H.setProductImage(e)?`已移除产品图`:`浏览器存储空间不足`;return{html:q(e,i?s:`content`,{reviewTab:c}),toast:l}}let te=a.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&te){let e=r.get(`zh`)??``,t=(r.get(`en`)??``).trim();return H.addDramaCue(te[1],r.get(`speaker`)??``,e,t),{html:q(te[1],`content`),toast:`已新增字幕条`}}let P=a.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&P)return H.deleteDramaCue(P[1],P[2]),{html:q(P[1],`content`),toast:`已删除字幕条`};let F=a.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&F)return H.updateDramaCue(F[1],F[2],{timecode:r.get(`timecode`)??void 0,speaker:r.get(`speaker`)??void 0,zh:r.get(`zh`)??void 0,en:r.get(`en`)??void 0}),{html:q(F[1],`content`),toast:`已保存字幕并重算语速`};let I=a.match(/^\/hx\/workbench\/([^/]+)\/review\/apply-best$/);if(e===`POST`&&I){let e=o.get(`tab`)===`customs`?`customs`:`adlaw`,{applied:t}=H.applyBestCompliance(I[1]);return{html:q(I[1],`review`,{reviewTab:e}),toast:t>0?`已记录 ${t} 项推荐方案，请在场景改编复核完整台词`:`没有新的可应用方案，已确认的片段不会被覆盖`}}let L=a.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&L){let e=o.get(`tab`)===`customs`?`customs`:`adlaw`;return H.rescanProject(L[1]),{html:q(L[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let R=a.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&R){let e=H.resolveAdLaw(R[1],R[2],o.get(`option`)??``);return{html:q(R[1],`review`,{reviewTab:`adlaw`}),toast:e.scenario===`product`?`已保存合规处理方案`:e.updatedAt}}let z=a.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&z){let e=H.resolveCultural(z[1],z[2],o.get(`option`)??``);return{html:q(z[1],`review`,{reviewTab:`customs`}),toast:e.scenario===`product`?`已保存礼节处理方案`:e.updatedAt}}let B=a.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&B){let e=o.get(`step`)??`materials`,t=jt.includes(e)?e:`materials`,n=o.get(`reviewTab`)===`customs`?`customs`:`adlaw`,i=H.get(B[1]),a=i.market,s=i.platform??`general`,c=H.getTargetLang(i),l=r.get(`market`),u=l===`US`||l===`GCC`||l===`JP`||l===`EU`?l:void 0;if(i.scenario===`product`)return H.updateSettings(B[1],u,r.get(`tone`)??void 0),{html:q(B[1],t,{reviewTab:n}),toast:u?`已切换目标市场为 ${u}，规则已同步`:`已更新语气配置`};let d=r.get(`targetLang`),f=d===`en`||d===`ja`||d===`ar`||d===`es`?d:void 0,p=r.get(`platform`),m=p===`general`||p===`tiktok`||p===`youtube`||p===`bilibili`||p===`meta`?p:void 0,h=f&&f!==c?f:void 0;H.updateSettings(B[1],u,r.get(`tone`)??void 0,m,h);let g=H.getTargetLang(H.get(B[1])),_=H.get(B[1]),v=g!==c&&t===`content`&&_.scenario===`drama`&&me(_.id)&&b()&&!!_.dramaCues?.some(e=>e.translations?.[g]===void 0),y=h?v?`已切换为「${k[h].label}」，正在并发精译全集字幕…`:`已切换目标语种为「${k[h].label}」，请核对该语种的译稿与依据`:m&&m!==s?`已切换发布平台为「${N[m].label}」，请按新渠道复核投放条件`:u&&u!==a?`已切换目标市场为 ${u}（语种同步为 ${k[g].short}），请按新市场复核`:`已更新语气配置（点击 AI 精译即可按新语气重译）`;return{html:q(B[1],t,{reviewTab:n,autoTranslate:v}),toast:y}}return{html:yt()}}function Nt(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
`:super.getAllResponseHeaders()}getResponseHeader(e){return this._isMock?e.toLowerCase()===`content-type`?`text/html; charset=utf-8`:null:super.getResponseHeader(e)}send(t){if(!this._isMock){super.send(t);return}let n=new URLSearchParams;if(typeof t==`string`)for(let[e,r]of new URLSearchParams(t).entries())n.append(e,r);else t instanceof FormData&&t.forEach((e,t)=>{typeof e==`string`&&n.append(t,e)});let r=Mt(this._mockMethod,this._mockUrl,n);queueMicrotask(()=>{Object.defineProperty(this,"readyState",{value:4,configurable:!0}),Object.defineProperty(this,"status",{value:200,configurable:!0}),Object.defineProperty(this,"statusText",{value:`OK`,configurable:!0}),Object.defineProperty(this,"responseText",{value:r.html,configurable:!0}),Object.defineProperty(this,"response",{value:r.html,configurable:!0}),Object.defineProperty(this,"responseURL",{value:new URL(this._mockUrl,window.location.origin).href,configurable:!0}),this.dispatchEvent(new Event(`readystatechange`)),this.dispatchEvent(new ProgressEvent(`load`)),this.dispatchEvent(new ProgressEvent(`loadend`)),r.closeModal&&e.onCloseModal(),r.toast&&e.onToast(r.toast)})}}window.XMLHttpRequest=n}function Pt(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function Ft(e){return Pt(e).replace(/\*\*(.+?)\*\*/g,`<strong class='font-semibold text-foreground'>$1</strong>`).replace(/`([^`]+)`/g,`<code class='rounded bg-muted px-1 py-0.5 font-mono text-[11px]'>$1</code>`).replace(/\n/g,`<br />`)}function It(){let e=window.location.hash||`#/landing`,t=e.match(/^#\/workbench\/([^/?]+)\/([^/?]+)/);if(t){let[,e,n]=t,r=n===`retell`?`remake`:n,i=H.get(e),a={materials:`01 资料与设定（核验核心事实与人物背景）`,insights:`02 知乎转译（时间轴体检、人物称谓一致与知乎语境语义规则）`,review:`03 法规与礼节排查（目标地区法规、平台防限流敏感词、5维文化礼节）`,remake:`04 海外翻拍（拆解剧情、比较原剧和翻拍、核对跨集影响与试读反馈）`,content:i.scenario===`drama`?`04 双语字幕成品工作台（目标语精译、排版预览与导出）`:`04 英文广告与海报工作台`},o=k[H.getTargetLang(i)],s=L[i.market],c=N[i.platform??`general`];return{badge:`${a[r]?.split(`（`)[0]??r} · ${s.short} · ${o.short}`,summary:[`当前项目：${i.name}（类型：${i.scenario===`drama`?`AI短剧`:`产品广告与海报`}）`,`当前步骤：${a[r]??r}`,`策略设置：目标地区=${s.label}，目标语种=${o.label}，发布平台=${c.label}，语气=${i.tone}`,`核心事实数：${i.facts.length}，转译规则数：${i.insights.length}${i.dramaCues?`，字幕条数：${i.dramaCues.length}`:``}`].join(`
`)}}return e.startsWith(`#/projects`)?{badge:`项目进度看板`,summary:`当前页面：项目进度看板（优先引导新建 AI短剧项目，也可新建产品广告海报，支持一次上传多份 .srt/.md/.txt 文件）。`}:{badge:`产品概览页`,summary:`当前页面：Zhihu Bridge 产品概览首页（点击「进入工作台」可开始四步本地化流程）。`}}function Lt(e){return new Promise((t,n)=>{let r=new FileReader;r.onerror=()=>n(Error(`图片读取失败`)),r.onload=()=>{let e=typeof r.result==`string`?r.result:``;if(!e)return n(Error(`空图片数据`));let i=new Image;i.onload=()=>{let n=Math.min(1,1280/Math.max(i.width||1,i.height||1)),r=Math.max(1,Math.round(i.width*n)),a=Math.max(1,Math.round(i.height*n)),o=document.createElement(`canvas`);o.width=r,o.height=a;let s=o.getContext(`2d`);if(!s)return t(e);s.drawImage(i,0,0,r,a),t(o.toDataURL(`image/jpeg`,.84))},i.onerror=()=>t(e),i.src=e},r.readAsDataURL(e)})}function Rt(e={}){if(document.getElementById(`zb-assistant-root`))return;let t=!1,n=!1,r=``,i=``,a=``,o=[{role:`assistant`,text:`你好！我是 **Zhihu Bridge AI 小助手**。
你可以在页面**任意划选文本**、或**上传/粘贴截图（⌘V）**放进对话框，随时向我咨询：
• **平台流程指引**：当前步骤该怎么操作
• **进一步翻译与差异对比**：拆解不同英文/日文/阿语译法的细微语气差别
• **合规与防限流答疑**：解释 TikTok / YouTube / B站 / 地区礼节红线`}],s=document.createElement(`button`);s.id=`zb-assistant-sel-pill`,s.type=`button`,s.className=`fixed z-[65] items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-[11px] font-medium text-primary-foreground shadow-lg hover:opacity-95 transition-transform cursor-pointer`,s.style.display=`none`,s.innerHTML=`<span>✨ 问 AI 小助手</span>`,document.body.appendChild(s);let c=()=>{s.style.display=`none`},l=(e,t)=>{s.style.top=`${e}px`,s.style.left=`${t}px`,s.style.display=`inline-flex`},u=document.createElement(`div`);u.id=`zb-assistant-root`,u.className=`fixed bottom-[76px] right-3 sm:bottom-4 sm:right-4 z-[60] flex flex-col items-end gap-2.5`,u.innerHTML=`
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
  `,document.body.appendChild(u);let d=document.getElementById(`zb-assistant-panel`),f=document.getElementById(`zb-assistant-toggle`),p=document.getElementById(`zb-assistant-close`),m=document.getElementById(`zb-assistant-clear`),h=document.getElementById(`zb-assistant-arrow`),_=document.getElementById(`zb-assistant-ctx-badge`),v=document.getElementById(`zb-assistant-messages`),y=document.getElementById(`zb-assistant-attachments`),x=document.getElementById(`zb-assistant-form`),S=document.getElementById(`zb-assistant-input`),C=document.getElementById(`zb-assistant-send`),w=document.getElementById(`zb-assistant-grab-sel`),T=document.getElementById(`zb-assistant-file`);function E(){_.textContent=It().badge}function D(){!r&&!i?(y.classList.add(`hidden`),y.innerHTML=``):(y.classList.remove(`hidden`),y.innerHTML=`
      ${r?`<div class="flex items-start justify-between gap-2 rounded-lg border border-primary/25 bg-secondary/40 px-2.5 py-1.5 text-[11px]">
              <div class="min-w-0">
                <span class="font-semibold text-primary">引用文本：</span>
                <span class="text-foreground/90 break-words">${Pt(r.slice(0,140))}${r.length>140?`…`:``}</span>
              </div>
              <button type="button" id="zb-rm-quote" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
      ${i?`<div class="flex items-center justify-between gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-[11px]">
              <div class="flex items-center gap-2 min-w-0">
                <img src="${i}" alt="待提问图片" class="size-9 rounded object-cover border border-border shrink-0" />
                <span class="text-muted-foreground truncate">已附带图片（将连同问题一并解析）</span>
              </div>
              <button type="button" id="zb-rm-image" class="text-muted-foreground hover:text-foreground cursor-pointer shrink-0">✕</button>
            </div>`:``}
    `,document.getElementById(`zb-rm-quote`)?.addEventListener(`click`,()=>{r=``,D()}),document.getElementById(`zb-rm-image`)?.addEventListener(`click`,()=>{i=``,D()}))}function O(){v.innerHTML=o.map(e=>e.role===`user`?`
            <div class="flex justify-end">
              <div class="max-w-[88%] rounded-2xl rounded-br-sm bg-primary px-3.5 py-2.5 text-xs text-primary-foreground space-y-1.5 shadow-xs">
                ${e.quote?`<div class="rounded-md bg-white/15 px-2 py-1 text-[11px] leading-snug border-l-2 border-white/60">“${Pt(e.quote.slice(0,160))}${e.quote.length>160?`…`:``}”</div>`:``}
                ${e.imageDataUrl?`<img src="${e.imageDataUrl}" alt="提问截图" class="max-h-36 rounded-lg border border-white/25 object-contain" />`:``}
                <div class="leading-relaxed whitespace-pre-wrap break-words">${Pt(e.text)}</div>
              </div>
            </div>`:`
          <div class="flex justify-start">
            <div class="max-w-[92%] rounded-2xl rounded-bl-sm border ${e.isError?`border-destructive/40 bg-destructive/10 text-destructive`:`border-border bg-card text-foreground`} px-3.5 py-2.5 text-xs leading-relaxed break-words shadow-xs">
              ${Ft(e.text)}
            </div>
          </div>`).join(``),n&&(v.innerHTML+=`
        <div class="flex justify-start">
          <div class="rounded-2xl rounded-bl-sm border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground inline-flex items-center gap-2">
            <span class="inline-block size-2 rounded-full bg-primary animate-pulse"></span>
            <span>AI 小助手正在结合当前项目思考…</span>
          </div>
        </div>`),v.scrollTop=v.scrollHeight}function k(){document.querySelectorAll(`[aria-controls="zb-assistant-panel"]`).forEach(e=>{e.setAttribute(`aria-expanded`,String(t))})}function A(e){if(t=e,d.style.display=t?`flex`:`none`,d.classList.toggle(`hidden`,!t),d.classList.toggle(`flex`,t),k(),h.style.transform=t?`rotate(180deg)`:`rotate(0deg)`,t)c(),E(),O(),S.focus({preventScroll:!0});else{let e=document.querySelector(`[data-assistant-trigger]`);(e?.getClientRects().length?e:f).focus({preventScroll:!0})}}async function j(t){if(n)return;let a=(t??S.value).trim();if(!a&&!r&&!i)return;let s=a||(i?`请帮我分析这张图片里的内容，并结合当前出海本地化流程给出建议。`:`请帮我详细解释并进一步翻译这段选中内容，给出不同风格的对比和中文差异说明。`),c=r,l=i;o.push({role:`user`,text:s,...c?{quote:c}:{},...l?{imageDataUrl:l}:{}}),t||(S.value=``),r=``,i=``,D(),n=!0,C.disabled=!0,O();try{if(!b())throw Error(`当前未连接实时 AI 引擎，请检查本地 Codex CLI 或顶栏 AI 引擎配置。`);let e=It(),t=o.slice(-6,-1).map(e=>`${e.role===`user`?`用户`:`助手`}: ${e.quote?`[引用:${e.quote.slice(0,80)}] `:``}${e.text}`).join(`
`),n=[`【当前网页上下文】\n${e.summary}`,t?`【最近对话】\n${t}`:``,c?`【用户在网页上划选引用的内容】\n${c}`:``,`【用户本次提问】\n${s}`].filter(Boolean).join(`

`),r=await g(`你是 Zhihu Bridge（短剧出海改编工作台，也支持产品广告与海报）内置的右下角 AI 小助手。
你的三大核心职责：
1) 平台流程指引：用简洁中文告诉创作者 01资料与设定 -> 02知乎转译(含时间轴体检/人物一致) -> 03法规与礼节排查(含一键最佳方案与平台防限流) -> 04双语字幕成品工作台 的操作要点。
2) 进一步翻译与风格对比：当用户引用或贴出句子时，给出 2-3 种不同语气/平台风格的译法，并用中文讲清每一种之间的细微差别。
3) 自由答疑与看图解答：结合用户附带的文字或截图，精准、简洁、友好地解答（回答控制在 220 字以内，条理分明，使用中文）。`,n,900,{task:`ai-assistant`,imageDataUrl:l||void 0});if(!r)throw Error(`AI 小助手返回了空回复`);o.push({role:`assistant`,text:r})}catch(t){e.onDevError?.(`AI 小助手对话`,t)||t instanceof Error&&t.message,o.push({role:`assistant`,text:`抱歉，AI 小助手暂时开小差了，请稍后重试。`,isError:!0})}finally{n=!1,C.disabled=!1,O()}}f.addEventListener(`click`,()=>A(!t)),document.addEventListener(`click`,e=>{e.target instanceof Element&&e.target.closest(`[data-assistant-trigger]`)&&A(!t)}),u.addEventListener(`keydown`,e=>{e.key===`Escape`&&t&&!e.isComposing&&(e.preventDefault(),e.stopPropagation(),A(!1))}),p.addEventListener(`click`,()=>A(!1)),m.addEventListener(`click`,()=>{o.splice(1),r=``,i=``,D(),O(),e.onToast?.(`已清空小助手对话记录`)}),x.addEventListener(`submit`,e=>{e.preventDefault(),j()}),S.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.shiftKey&&!e.isComposing&&(e.preventDefault(),j())}),u.querySelectorAll(`[data-zb-quick]`).forEach(e=>{e.addEventListener(`click`,()=>{let t=e.dataset.zbQuick;t===`guide`?j(`请结合我当前所在页面和项目设置，给我清晰的操作流程指引和下一步建议。`):t===`translate`?r?j(`请把这段引用内容进一步精译，给出 3 种不同风格（自然口语 / 爆款网感 / 商战正剧），并用中文解释它们的区别。`):(S.value=`请帮我把这句话进一步精译并对比不同风格（附中文差异说明）：`,S.focus()):t===`compliance`&&j(`请解释当前目标地区和发布平台最容易踩坑的限流/法规/礼节红线，以及怎么安全改写？`)})}),document.addEventListener(`mouseup`,e=>{let t=e.target;!t||u.contains(t)||s.contains(t)||(t.closest(`input, textarea, select, [contenteditable='true']`)?c():window.setTimeout(()=>{let e=window.getSelection(),t=e?.toString().trim()||``;if(t.length>=2&&t.length<=600&&e&&e.rangeCount>0){a=t;let n=e.getRangeAt(0).getBoundingClientRect();if(n.width>0||n.height>0){let e=Math.max(12,n.top-36),t=Math.min(window.innerWidth-150,Math.max(12,n.left+n.width/2-64));l(e,t);return}}c()},10))}),document.addEventListener(`mousedown`,e=>{s.contains(e.target)||c()}),document.addEventListener(`scroll`,c,!0),document.addEventListener(`keydown`,c),s.addEventListener(`click`,()=>{a&&(r=a,D(),A(!0),c(),e.onToast?.(`已将选中文本放入 AI 小助手对话框`))}),w.addEventListener(`click`,()=>{let t=window.getSelection()?.toString().trim()||a;t?(r=t,D(),S.focus(),e.onToast?.(`已引用选中文本`)):e.onToast?.(`请先用鼠标在页面上划选一段文字，再点击引用`)}),T.addEventListener(`change`,async()=>{let t=T.files?.[0];if(T.value=``,t)try{i=await Lt(t),D(),e.onToast?.(`已添加图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败，请换一张 PNG/JPG 试试`)}}),d.addEventListener(`paste`,async t=>{let n=t.clipboardData?.items;if(n){for(let r of Array.from(n))if(r.type.startsWith(`image/`)){let n=r.getAsFile();if(n){t.preventDefault();try{i=await Lt(n),D(),e.onToast?.(`已粘贴截图至 AI 小助手`)}catch{e.onToast?.(`粘贴图片读取失败`)}return}}}}),d.addEventListener(`dragover`,e=>{e.preventDefault()}),d.addEventListener(`drop`,async t=>{let n=t.dataTransfer?.files?.[0];if(n&&n.type.startsWith(`image/`)){t.preventDefault();try{i=await Lt(n),D(),e.onToast?.(`已拖入图片至 AI 小助手`)}catch{e.onToast?.(`图片读取失败`)}}}),window.addEventListener(`hashchange`,()=>{c(),E()}),document.body.addEventListener(`htmx:afterSwap`,()=>{c(),k(),E()}),O()}window.htmx=U;var zt;function J(e){let t=document.getElementById(`toast-root`);if(!t)return;zt&&window.clearTimeout(zt),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),zt=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=J,window.zbCopyPreview=e=>void Qe(`export-preview`,e?`已复制审阅内容，仍有交付冲突。`:`已复制导出内容。`),ie(),ft(),we();function Bt(e){let t=document.getElementById(`zb-reconcile`);if(!t)return;let n=t.querySelector(`details.zb-rc-more`)?.hasAttribute(`open`);t.outerHTML=ce(H.get(e)),n&&document.querySelector(`#zb-reconcile details.zb-rc-more`)?.setAttribute(`open`,``)}window.zbReconcileTry=(e,t)=>{let r=decodeURIComponent(e);n(H.get(r),t),Bt(r)},window.zbReconcileGuideDismiss=()=>{o(),document.querySelector(`#zb-reconcile .zb-rc-guide`)?.remove()},window.zbReconcileLaw=(e,t)=>{let n=decodeURIComponent(e);c(H.get(n),t,()=>Bt(n))},window.zbReconcileZhihu=(e,t)=>{let n=decodeURIComponent(e);d(H.get(n),t,()=>Bt(n))},window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),J(`已下载 ${e}`)},window.zbDownloadPosterSvg=async(e,t)=>{try{v(e,new Blob([await tt(t)],{type:`image/svg+xml;charset=utf-8`})),J(`已下载 ${e}`)}catch{J(`SVG 导出失败，请确认后端服务在运行`)}},window.zbDownloadPosterPng=async(e,t)=>{try{v(e,await ot(t)),J(`已导出高清海报 ${e}`)}catch{J(`PNG 渲染失败，请改用 SVG 下载`)}},window.zbDownloadPosterPdf=async(e,t,n)=>{try{v(e,await rt(t,n)),J(`已导出高清海报 ${e}`)}catch{J(`PDF 导出失败，请重试`)}};async function Vt(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}function Ht(e,t){let n=document.getElementById(e===`draft`?`proj-draft-file-list`:`proj-file-list`);n&&(n.innerHTML=t.map((t,n)=>`<span class="inline-flex items-center gap-1 rounded-md ${e===`draft`?`bg-primary/15 text-primary`:`bg-secondary text-secondary-foreground`} px-2 py-0.5 text-[11px] font-medium">${t.category?`<span class="opacity-70">[${I(t.category)}]</span> `:``}${I(t.name)} (${I(t.size)})${t.status&&t.status!==`parsed`?` <span title="${I(t.note??``)}" class="text-destructive">无法读出文字</span>`:``}<button type="button" class="ml-0.5 cursor-pointer opacity-70 hover:opacity-100" aria-label="移除 ${I(t.name)}" onclick="window.zbRemoveModalFile?.('${e}',${n})">×</button></span>`).join(``))}window.zbSyncModalModeBadge=()=>{let e=document.getElementById(`proj-mode-badge`);if(!e)return;let t=document.getElementById(`proj-draft-files-json`),n=document.getElementById(`proj-draft-text`),r=0;try{let e=JSON.parse(t?.value||`[]`);Array.isArray(e)&&(r=e.length)}catch{r=0}let i=r>0||!!n?.value.trim();e.className=`zb-chip ${i?`zb-tone-info`:`zb-tone-ok`} text-[10px]`,e.textContent=i?`审核修改模式 · 将审改您的推广文案`:`留空 = 根据原始素材生成文案`},window.zbPickModalFiles=(e,t,n)=>{let r=document.getElementById(e===`draft`?`proj-draft-file-input`:`proj-file-input`);r&&(r.dataset.uploadCategory=n,r.dataset.uploadRole=e,r.accept=t||`.srt,.md,.txt,.csv,.docx,.pdf`,r.click())},window.zbRemoveModalFile=(e,t)=>{let n=document.getElementById(e===`draft`?`proj-draft-files-json`:`proj-files-json`);if(!n)return;let r=[];try{r=JSON.parse(n.value||`[]`)}catch{r=[]}if(r.splice(t,1),n.value=JSON.stringify(r),Ht(e,r),e===`evidence`){let e=document.getElementById(`proj-file-label`);e&&(e.textContent=r.length?`已选择 ${r.length} 份文件（可继续点击追加）`:`点击选择一份或多份 .pdf / .csv / .md / .txt / .docx 原始素材`)}window.zbSyncModalModeBadge?.()},window.zbChangeUploadScenario=e=>{let t=e.form?.querySelector(`#proj-name`);t&&(t.placeholder=e.value===`drama`?`例如：《逆袭千金》第 2 集`:`例如：DJI Osmo Action 5 Pro 北美投放`);let n=e.value===`drama`,r=e.form?.querySelector(`#proj-source-heading`),i=e.form?.querySelector(`#proj-format-note`),a=e.form?.querySelector(`label[for="proj-text"]`);r&&(r.textContent=n?`上传剧本或字幕（可多选或追加）`:`① 原始产品素材`),i&&(i.textContent=n?`支持中文或双语字幕，已有译文会保留`:`支持 .pdf / .docx / .md / .txt / .csv`),a&&(a.textContent=n?`短剧字幕 / 剧本内容`:`或直接粘贴原始产品资料（可选）`);let o=e.form?.querySelector(`#proj-drama-settings`);o&&(o.disabled=e.value!==`drama`,o.classList.toggle(`hidden`,o.disabled));let s=e.form?.querySelector(`#proj-file-input`);s&&(s.accept=e.value===`drama`?`.srt,.md,.txt,.csv`:Je);let c=e.form?.querySelector(`#proj-file-label`),l=e.form?.querySelector(`#proj-files-json`);c&&l?.value===`[]`&&(c.textContent=`点击选择文件（`+s?.accept+`）`)},window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=n?.querySelector(`#proj-scenario`),i=r?.value===`product`,a=document.getElementById(`proj-files-json`),o=document.getElementById(`proj-file-label`),s=document.getElementById(`proj-text`),c=e.dataset.uploadCategory||``,l=e.dataset.uploadRole===`evidence`?`evidence`:void 0;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,i&&(e.accept=Je);let u=n?.querySelector(`#proj-name`);u&&!u.value.trim()&&(u.value=t[0].name.replace(/\.[^.]+$/,``).replace(/[_-]+/g,` `).trim());let d=[];try{d=JSON.parse(a?.value||`[]`)}catch{d=[]}let f;if(i){let i=n?.querySelector(`button[type="submit"]`);e.disabled=!0,i&&(i.disabled=!0),r&&(r.disabled=!0),o&&(o.textContent=`正在读取素材…`);try{f=(await Ze(t,d)).map(e=>({...e,...l?{role:l}:{},...c?{category:c}:{}}))}catch(e){o&&(o.textContent=`点击选择文件（可继续追加）`),J(e instanceof Error?e.message:`无法读取文件`);return}finally{e.disabled=!1,i&&(i.disabled=!1),r&&(r.disabled=!1),e.value=``}if(!e.isConnected)return}else f=await Vt(e.files);let p=[...d,...f];if(a&&(a.value=JSON.stringify(p)),o&&(o.textContent=`已选择 ${p.length} 份文件（可继续点击追加）`),Ht(`evidence`,p),s&&!i){let e=p.map(e=>e.content).filter(Boolean).join(`

`);e&&(s.value=e.slice(0,1e4))}e.value=``,J(`已读取 ${f.length} 份原始素材（共 ${p.length} 份）`)},window.zbReadDraftFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=document.getElementById(`proj-draft-files-json`),i=e.dataset.uploadCategory||`待审宣传文案`;delete e.dataset.uploadCategory,delete e.dataset.uploadRole,e.accept=Je;let a=[];try{a=JSON.parse(r?.value||`[]`)}catch{a=[]}let o=n?.querySelector(`button[type="submit"]`);e.disabled=!0,o&&(o.disabled=!0),J(`正在解析宣传推广文案…`);let s;try{s=(await Ze(t,a)).map(e=>({...e,role:`draft`,category:i}))}catch(e){J(e instanceof Error?e.message:`无法读取推广文案文件`);return}finally{e.disabled=!1,o&&(o.disabled=!1),e.value=``}if(!e.isConnected)return;let c=[...a,...s];r&&(r.value=JSON.stringify(c)),Ht(`draft`,c),window.zbSyncModalModeBadge?.(),J(`已读取 ${s.length} 份宣传推广文案（将进入审核修改模式）`)},window.zbTriggerWorkbenchUpload=(e,t,n,r)=>{let i=document.getElementById(`wb-upload-input`);i&&(i.dataset.uploadRole=t,i.dataset.uploadCategory=r,i.accept=n||`.srt,.md,.txt,.csv,.docx,.pdf`,i.click())},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=H.get(e).scenario===`product`,r=t.dataset.uploadRole===`draft`?`draft`:`evidence`,i=t.dataset.uploadCategory||(r===`draft`?`待审宣传文案`:``);t.dataset.uploadRole=`evidence`,t.dataset.uploadCategory=``,n&&(t.accept=Je);let a;if(n){t.disabled=!0,J(r===`draft`?`正在解析宣传推广文案…`:`正在解析原始素材…`);try{a=(await Ze(Array.from(t.files))).map(e=>({...e,role:r,...i?{category:i}:{}}))}catch(e){J(e instanceof Error?e.message:`无法读取文件`);return}finally{t.disabled=!1,t.value=``}if(!H.list(`product`).some(t=>t.id===e))return}else a=await Vt(t.files);if(H.appendSources(e,a),t.value=``,(!n||t.isConnected)&&U.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML`}),!n){J(`已追加短剧素材`);return}let o=a.filter(e=>e.status&&e.status!==`parsed`).length;J(o?`已追加 ${a.length} 份文件，${o} 份需要补录`:r===`draft`?`已上传 ${a.length} 份宣传推广文案，进入「审核修改模式」`:`已上传 ${a.length} 份原始素材并提取新事实`)},window.zbAdvanceStep=async(e,t)=>{let n=H.get(e);if(n.scenario===`drama`&&(!me(e)||!b())){t===`insights`&&H.syncCorpusInsights(e),t===`review`&&H.rescanProject(e),H.unlockStep(e,t),U.ajax(`get`,`/hx/workbench/${e}/${R(n,t)}`,{target:`#main-view`,swap:`innerHTML`});return}if(n.scenario===`product`&&t===`content`){let e=te(n).length;if(e&&!await Be(e))return}let i={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`]},insights:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,n.scenario===`product`?`按术语检索知乎讨论`:`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`]},content:{title:n.scenario===`drama`?`正在生成海外双语 SRT 字幕与 9:16 视频示意图…`:`正在生成英文广告文案与海报…`,stages:n.scenario===`drama`?[`应用启用中的知乎语境规则与第 3 步改法`,`优化海外台词节奏与 CPS 语速`,`同步生成 / 匹配 9:16 放映厅视频示意图`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`]},review:{title:`正在执行 ${L[n.market].short} 双引擎合规排查…`,stages:[`加载 ${L[n.market].short} 当地广告法条款`,`执行 5 维礼节与风俗禁忌扫描`,`生成可一键应用的改写方案`]}}[t],a=``;await ue(i.title,i.stages,async()=>{if(t===`insights`&&n.scenario===`product`)await r(n),H.save();else if(t===`insights`){let t=H.getTargetLang(n),r=k[t];if(H.syncCorpusInsights(e),b())try{let t=(n.dramaCues??[]).slice(0,8).map(e=>e.zh).join(` / `),i=await g(`Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 28 chars) translating into ${r.englishName} (${r.label}) for ${L[n.market].label} based on an actual idiom/slang in the input. IMPORTANT: "localized" MUST be written in ${r.englishName}.`,`Project: ${n.name}, Target Language: ${r.englishName}, Facts: ${n.facts.map(e=>e.value).filter(Boolean).join(`; `).slice(0,220)}, Sample lines: ${t.slice(0,320)}`,200,{jsonMode:!0});if(i){let o=JSON.parse(i.match(/\{[\s\S]*\}/)?.[0]??i);o.term&&o.localized&&t.includes(o.term)&&!n.insights.some(e=>e.term===o.term)&&(H.addInsight(e,o.term,o.literal||o.term,o.localized,o.reason??`基于台词提炼的 ${r.short} 语境表达`,`AI 候选 · 待核对原帖`,void 0,`ai`),a=`（已用 AI 提炼 ${r.short} 转译建议）`)}}catch{}}else if(t===`review`){if(n.scenario===`drama`&&!n.isDemo&&b()&&!n.riskScan&&n.riskScanKey!==S(n)){let t=await T(e);t.ok?t.count&&(a=`（AI 标记 ${t.count} 处待核对项）`):a=`（扫描未完成，可重试未完成批次）`}H.rescanProject(e)}else t===`content`&&n.scenario===`product`&&!H.isStepUnlocked(n,`content`)&&H.updateProductCopy(e,Se(n,{preserveUserEdits:!0}));if(t===`content`&&n.scenario===`drama`&&!H.isStepUnlocked(n,`content`)){let[e,t]=await Promise.all([le(n),de(n)]);e&&t.generatedCount>0?a=`（已精译双语字幕并 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`:e?a=`（已调用 AI 精译双语字幕并匹配 9:16 视频示意图）`:t.generatedCount>0&&(a=`（已同步 AI 生成 ${t.generatedCount} 张 9:16 视频示意图）`)}H.unlockStep(e,t)}),U.ajax(`get`,`/hx/workbench/${e}/${R(n,t)}`,{target:`#main-view`,swap:`innerHTML`}),J(`已进入下一步${a}`)},window.zbRescanWithAi=async(e,t)=>{let n=H.get(e),r=0;await ue(`正在调用 AI 按 ${L[n.market].short} 规则深度重扫…`,[`读取当前最新文案与字幕`,`调用 AI 校验当地法规与平台红线`,`更新 5 维礼节习俗排查清单`],async()=>{if(n.scenario===`drama`&&b()){let t=await T(e);t.ok&&(r=t.count)}H.rescanProject(e)}),U.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),J(r>0?`AI 已重新扫描并检出 ${r} 处高风险/转译项`:`已完成最新内容合规与礼节扫描`)},document.addEventListener(`input`,Ne),window.zbUploadProductImage=(e,t)=>Ue(e,t,J),window.zbAiRewriteProduct=e=>Pe(e,J),window.zbGenerateAiPoster=(e,t,n)=>Ke(e,t,n,J),window.zbSaveAiPosterText=e=>Ve(e),window.zbGenerateHeroImage=(e,t,n)=>ze(e,t,n,J),window.zbCutoutProductImage=(e,t,n)=>Me(e,t,n,J),window.zbRunZhihuConsensus=e=>Ge(e,J),window.zbRunProductRedTeam=e=>He(e,J),window.zbAiGenerateOrAuditProduct=e=>qe(e,J),window.zbApplyRedTeamFix=(e,t)=>We(e,t,J),window.zbQueueZhihuTopic=(e,t)=>Ae(e,t,J),window.zbGenerateZhihuFeedback=e=>Le(e,J);var Ut;function Wt(e){let t=e.querySelector(`svg`);if(!t||document.getElementById(`poster-zoom-dialog`))return;let n=Number(t.getAttribute(`width`))||720,r=Number(t.getAttribute(`height`))||900,i=t.outerHTML;for(let e of new Set([...i.matchAll(/\bid="([^"]+)"/g)].map(e=>e[1])))i=i.split(`"${e}"`).join(`"zoom-${e}"`).split(`#${e}"`).join(`#zoom-${e}"`).split(`#${e})`).join(`#zoom-${e})`);let a=document.createElement(`dialog`);a.id=`poster-zoom-dialog`,a.setAttribute(`aria-label`,`海报放大预览`),a.className=`m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white backdrop:bg-[#04070d]/88 backdrop:backdrop-blur-sm`,a.innerHTML=`
    <div data-zoom-stage class="flex h-full w-full cursor-zoom-out flex-col items-center justify-center gap-3 p-4">
      <div data-zoom-frame class="cursor-default overflow-hidden rounded-lg shadow-[0_30px_80px_rgba(0,0,0,.55)] [&>svg]:block">${i}</div>
      <p class="text-xs text-white/70">${window.matchMedia(`(pointer: coarse)`).matches?`点击空白处或右上角 × 关闭`:`Esc 或点击空白处关闭`}</p>
    </div>
    <button type="button" data-zoom-close aria-label="关闭放大预览" autofocus
      class="absolute right-4 top-4 inline-flex size-10 cursor-pointer items-center justify-center rounded-full bg-white/12 text-white ring-1 ring-white/25 hover:bg-white/22 focus-visible:outline-2 focus-visible:outline-[#9cc6ff]">
      <svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
    </button>`,document.body.append(a);let o=a.querySelector(`[data-zoom-frame] svg`),s=()=>{let e=Math.min((window.innerWidth-32)/n,(window.innerHeight-80)/r);o.setAttribute(`width`,String(Math.round(n*e))),o.setAttribute(`height`,String(Math.round(r*e)))};s(),Ut=s,window.addEventListener(`resize`,s),a.addEventListener(`click`,e=>{let t=e.target;(t.closest(`[data-zoom-close]`)||!t.closest(`[data-zoom-frame]`))&&a.close()}),a.addEventListener(`close`,()=>{Ut&&window.removeEventListener(`resize`,Ut),Ut=void 0,a.remove()},{once:!0}),a.showModal()}document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`[data-poster-zoom-open]`);if(n){let e=document.getElementById(n.getAttribute(`data-poster-zoom-open`)??``);e&&Wt(e);return}let r=t?.closest?.(`[data-poster-zoom]`);r&&r.id!==`live-poster-canvas`&&Wt(r)}),document.addEventListener(`click`,e=>{let t=e.target,n=t?.closest?.(`#live-poster-canvas`);if(!n)return;let r=(t?.closest?.(`[data-poster-field]`))?.getAttribute(`data-poster-field`);if(!r){Wt(n);return}let i=document.querySelector(`[data-product-field="${CSS.escape(r)}"]`);if(i){i.scrollIntoView({behavior:`smooth`,block:`center`}),i.focus({preventScroll:!0}),i.classList.add(`ring-2`,`ring-primary`,`ring-offset-1`),window.setTimeout(()=>i.classList.remove(`ring-2`,`ring-primary`,`ring-offset-1`),1600);let e=i.closest(`[data-trace-group]`)?.querySelector(`details`)??(r===`subheadline`?i.closest(`form`)?.querySelector(`details`):null);e instanceof HTMLDetailsElement&&(e.open=!0),J(`已反查定位至「${r}」对应字段与证据溯源`)}else document.getElementById(`live-tab-changes`)?.click(),J(`已切换至「改动留痕」查看该海报文案的事实、知乎与法规出处`)});var Gt,Kt=!1;function qt(e,t=!1){let n=document.getElementById(`live-poster-canvas`);if(!n)return;window.clearTimeout(Gt),Kt=!1,n.classList.remove(`zb-poster-focus`),n.querySelectorAll(`.zb-poster-hit`).forEach(e=>e.classList.remove(`zb-poster-hit`));let r=e?n.querySelector(`[data-poster-field="${CSS.escape(e)}"]`):null;r&&(r.classList.add(`zb-poster-hit`),n.classList.add(`zb-poster-focus`),t&&(Kt=!0,Gt=window.setTimeout(()=>qt(Jt?.getAttribute(`data-poster-target`)||void 0),1800)))}var Jt=null,Yt=e=>{let t=e.target?.closest?.(`[data-poster-target]`)??null;t!==Jt&&(Jt=t,Kt||qt(t?.getAttribute(`data-poster-target`)||void 0))};document.addEventListener(`mouseover`,Yt),document.addEventListener(`focusin`,Yt);var Xt;document.addEventListener(`click`,e=>{let t=e.target?.closest?.(`[data-rule-toggle]`)?.closest(`[data-rule-id]`);t&&(Xt={ruleId:t.getAttribute(`data-rule-id`)??``,before:t.getAttribute(`data-poster-target`)??``})},!0),document.addEventListener(`htmx:afterSwap`,e=>{if(!Xt||e.target?.id!==`main-view`)return;let{ruleId:t,before:n}=Xt;Xt=void 0,Jt=null;let r=document.querySelector(`[data-rule-id="${CSS.escape(t)}"]`);requestAnimationFrame(()=>qt(r?.getAttribute(`data-poster-target`)||n,!0))});function Zt(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}var Qt=window.matchMedia(`(min-width: 64rem)`),$t=!1;function en(e){let t=e.querySelector(`[data-workspace-collapse]`);e.toggleAttribute(`data-sidebar-collapsed`,$t);let n=$t?`展开侧边栏`:`折叠侧边栏`;t?.setAttribute(`aria-label`,n),t?.setAttribute(`aria-expanded`,String(!$t)),t&&(t.title=n)}function tn(e,t){let n=e.querySelector(`[data-workspace-main]`),r=e.querySelector(`[data-workspace-drawer-open]`);e.toggleAttribute(`data-drawer-open`,t),n&&(n.inert=t),r?.setAttribute(`aria-expanded`,String(t)),t?window.requestAnimationFrame(()=>{e.hasAttribute(`data-drawer-open`)&&e.querySelector(`button[data-workspace-drawer-close]`)?.focus({preventScroll:!0})}):Qt.matches||r?.focus({preventScroll:!0})}Qt.addEventListener(`change`,()=>{let e=document.querySelector(`[data-workspace-shell][data-drawer-open]`);e&&tn(e,!1)});var Y=document.getElementById(`main-view`),X=window.matchMedia(`(min-width: 80rem)`),Z=`poster`,nn=!0;try{nn=localStorage.getItem(`zb-right-panel`)!==`closed`,Z=localStorage.getItem(`zb-right-panel-tab`)===`changes`?`changes`:`poster`}catch{}var rn=()=>document.getElementById(`workspace-right-panel`),an=()=>document.getElementById(`workspace-right-scroll`),on={poster:0,changes:0};function sn(){let e=an();e?.getClientRects().length&&(on[Z]=e.scrollTop)}function cn(e){for(let t of e.querySelectorAll(`[data-live-tab]`)){let e=t.dataset.liveTab===Z;t.setAttribute(`aria-selected`,String(e)),t.tabIndex=e?0:-1;let n=document.getElementById(t.getAttribute(`aria-controls`)??``);n&&(n.hidden=!e)}let t=an();t&&(t.scrollTop=on[Z])}function ln(e){let t=e.querySelector(`.zb-studio-flow`),n=e.querySelector(X.matches?`[data-workspace-header]`:`#workspace-scroll`);if(!t||!n||t.parentElement===n)return;let r=document.activeElement;X.matches?n.append(t):n.prepend(t),r instanceof HTMLElement&&t.contains(r)&&r.focus({preventScroll:!0})}function un(e,t,n=!1){let r=rn();if(!r)return;let i=t&&!X.matches;e.toggleAttribute(`data-right-panel-open`,t),e.toggleAttribute(`data-right-panel-enter`,i&&n),i?(r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`)):(r.removeAttribute(`role`),r.removeAttribute(`aria-modal`));for(let t of e.querySelectorAll(`#workspace-sidebar, [data-workspace-header], #workspace-scroll`))t.inert=i;for(let n of e.querySelectorAll(`[data-right-panel-toggle]`)){n.setAttribute(`aria-expanded`,String(t)),n.hasAttribute(`data-right-panel-open-only`)&&(n.hidden=t);let e=n.querySelector(`[data-right-panel-label]`);e&&(e.textContent=t?`收起预览`:`展开预览`)}t&&cn(r)}function dn(e){sn(),un(e,!1),e.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}function fn(e,t=!1){let n=rn();if(n){sn(),Z=e;try{localStorage.setItem(`zb-right-panel-tab`,e)}catch{}cn(n),t&&document.getElementById(`live-tab-`+e)?.focus({preventScroll:!0})}}X.addEventListener(`change`,()=>{let e=rn(),t=Y.querySelector(`[data-workspace-shell]`);if(!t||(ln(t),!e))return;let n=e.contains(document.activeElement);sn(),!X.matches&&n?dn(t):un(t,X.matches&&nn)});var pn=new WeakMap,mn=()=>document.getElementById(`workspace-scroll`),hn=()=>document.getElementById(`workspace-projects`),gn=()=>Y.querySelector(`[data-workspace-header] [role='tablist'],.zb-studio-flow [role='tablist']`);function _n(e=gn()){let t=e?.querySelector(`[aria-selected="true"]`);if(!e||!t)return;let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();r.right>n.right?e.scrollLeft+=r.right-n.right:r.left<n.left&&(e.scrollLeft+=r.left-n.left)}window.addEventListener(`resize`,()=>_n()),history.scrollRestoration=`manual`,Y.addEventListener(`htmx:beforeSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==Y)return;let r=Y.firstElementChild;sn();let i=document.activeElement;pn.set(n,{route:r?.dataset.viewRoute,windowY:window.scrollY,workspaceY:mn()?.scrollTop??0,sidebarY:hn()?.scrollTop??0,tabsX:gn()?.scrollLeft??0,openDramaDrawers:[...Y.querySelectorAll(`details[data-drawer-id][open]`)].map(e=>e.dataset.drawerId??``),drawerOpen:r?.hasAttribute(`data-drawer-open`)??!1,rightOpen:r?.hasAttribute(`data-right-panel-open`)??!1,rightFocus:i&&rn()?.contains(i)?i.id:void 0})}),Y.addEventListener(`htmx:afterSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==Y)return;let r=pn.get(n);pn.delete(n);let i=Y.firstElementChild,a=i?.dataset.viewRoute;if(!i||!a)return;let o=`#/${a}`,s=a===r?.route;location.hash!==o&&(!r?.route||s?history.replaceState(null,``,o):history.pushState(null,``,o));let c=mn();if(c){en(i),ln(i),s||a.startsWith(`workbench/`)&&a.split(`/`)[1]===r?.route?.split(`/`)[1]||(on={poster:0,changes:0});let e=X.matches?nn:s&&r.rightOpen;if(un(i,e),e&&s&&r.rightFocus!==void 0){let e=document.getElementById(r.rightFocus)??document.getElementById(`workspace-right-dismiss`);e?.getClientRects().length&&e.focus({preventScroll:!0})}c.scrollTop=s?r.workspaceY:0;let t=hn();t&&(t.scrollTop=r?.sidebarY??0);let n=gn();s&&n?n.scrollLeft=r.tabsX:_n(n),r?.drawerOpen&&i.querySelector(`[data-workspace-drawer-open]`)?.focus({preventScroll:!0})}if(s)for(let e of i.querySelectorAll(`details[data-drawer-id]`))r.openDramaDrawers.includes(e.dataset.drawerId??``)&&(e.open=!0);window.scrollTo({top:s?r.windowY:0,behavior:`instant`}),pe(i,s);let[,l,d]=a.split(`/`),f=d===`retell`?`remake`:d;(f===`content`||f===`remake`||f===`films`)&&i.querySelector(`.zb-studio-flow`)&&u(l,f),f===`remake`&&$e(async()=>{let{mountRemake:e}=await import(`./drama-remake-Cv-UMfro.js`).then(e=>e.n);return{mountRemake:e}},__vite__mapDeps([0,1,2])).then(({mountRemake:e})=>e(i)),f===`films`&&$e(async()=>{let{mountFilms:e}=await import(`./drama-remake-Cv-UMfro.js`).then(e=>e.t);return{mountFilms:e}},__vite__mapDeps([0,1,2])).then(({mountFilms:e})=>e(i))}),Nt({onToast:J,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}}),window.addEventListener(`hashchange`,()=>{U.ajax(`get`,Zt(location.hash),{target:`#main-view`,swap:`innerHTML`})}),Y.addEventListener(`click`,e=>{let t=e.target;if(t.closest(`[data-theme-toggle]`)){let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}return}let n=t.closest(`[data-landing-section]`)?.dataset.landingSection,r=t.closest(`[data-cut-upload]`)?.dataset.cutUpload;if(r){$e(async()=>{let{openUploaded:e}=await import(`./drama-remake-Cv-UMfro.js`).then(e=>e.r);return{openUploaded:e}},__vite__mapDeps([0,1,2])).then(({openUploaded:e})=>e(r));return}let i=t.closest(`[data-release]`);if(i){let e=i.dataset.release===`product`||i.dataset.release===`context`;$e(async()=>{let{openRelease:e}=await import(`./release-DEfMNxEu.js`);return{openRelease:e}},__vite__mapDeps([3,1,4])).then(({openRelease:t})=>t(e?`product`:`drama`,void 0,27,i.dataset.release===`context`));return}let a=t.closest(`[data-branch]`);if(a){Y.querySelectorAll(`[data-branch]`).forEach(e=>e.setAttribute(`aria-pressed`,String(e===a))),Y.querySelectorAll(`[data-branch-pane]`).forEach(e=>e.hidden=e.dataset.branchPane!==a.dataset.branch);return}let o=t.closest(`[data-direct],[data-cut-reference]`);if(o){let e=Number(o.dataset.direct??22),t=o.hasAttribute(`data-cut-reference`);$e(async()=>{let{openSample:e}=await import(`./drama-remake-Cv-UMfro.js`).then(e=>e.r);return{openSample:e}},__vite__mapDeps([0,1,2])).then(({openSample:n})=>n(e,t));return}if(n){document.getElementById(n)?.scrollIntoView({block:`start`});return}let s=t.closest(`[data-workspace-shell]`);if(s){if(t.closest(`[data-right-panel-toggle]`)){sn();let e=!s.hasAttribute(`data-right-panel-open`);if(X.matches){nn=e;try{localStorage.setItem(`zb-right-panel`,e?`open`:`closed`)}catch{}}un(s,e,!0),e&&!X.matches?document.getElementById(`workspace-right-dismiss`)?.focus({preventScroll:!0}):t.closest(`[data-right-panel-open-only]`)&&s.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}else t.closest(`[data-right-panel-close], [data-right-panel-backdrop]`)||!X.matches&&t.closest(`[data-right-panel-jump]`)?dn(s):t.closest(`[data-live-tab]`)?fn(t.closest(`[data-live-tab="changes"]`)?`changes`:`poster`):t.closest(`[data-workspace-collapse]`)?($t=!$t,en(s),_n()):t.closest(`[data-workspace-drawer-open]`)?tn(s,!0):(t.closest(`[data-workspace-drawer-close]`)||s.hasAttribute(`data-drawer-open`)&&t.closest(`[hx-target="#modal-root"]`))&&tn(s,!1)}}),Y.addEventListener(`keydown`,e=>{let t=rn();if(e.target.closest(`[data-live-tab]`)&&[`ArrowLeft`,`ArrowRight`,`Home`,`End`].includes(e.key)){e.preventDefault(),fn(e.key===`Home`?`poster`:e.key===`End`||Z===`poster`?`changes`:`poster`,!0);return}if(t?.getAttribute(`aria-modal`)===`true`){if(e.key===`Escape`){e.stopPropagation();let n=t.closest(`[data-workspace-shell]`);n&&dn(n)}else if(e.key===`Tab`){let n=[...t.querySelectorAll(`button, a[href], [tabindex]`)].filter(e=>e.tabIndex>=0&&!e.hasAttribute(`disabled`)&&e.getClientRects().length);document.activeElement===(e.shiftKey?n[0]:n.at(-1))&&(e.preventDefault(),(e.shiftKey?n.at(-1):n[0])?.focus())}return}let n=Y.querySelector(`[data-workspace-shell][data-drawer-open]`);if(n){if(e.key===`Escape`)e.stopPropagation(),tn(n,!1);else if(e.key===`Tab`){let t=Array.from(n.querySelectorAll(`#workspace-sidebar a, #workspace-sidebar button`)).filter(e=>e.getClientRects().length>0),r=e.shiftKey?t[0]:t.at(-1);document.activeElement===r&&(e.preventDefault(),(e.shiftKey?t.at(-1):t[0])?.focus())}}}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{let t=e.target;if(ye(e,J),t.hasAttribute(`data-modal-backdrop`)||t.closest(`[data-product-export] [data-export-fix]`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var vn=[{act:`left`,duration:3400},{act:`center`,duration:850},{act:`right`,duration:3400},{act:`center`,duration:850}],yn=0,Q=!1,bn=0,xn=0,$=0,Sn=0;function Cn(e){let t=document.getElementById(`hero-story-stage`);if(!t||t.dataset.heroAct===e)return;t.dataset.heroAct=e;let n=document.getElementById(`kanshan-f-left`),r=document.getElementById(`kanshan-f-center`),i=document.getElementById(`kanshan-f-right`),a=document.getElementById(`hero-tap-ripple`);n&&(n.style.opacity=e===`left`?`1`:`0`),r&&(r.style.opacity=e===`center`?`1`:`0`),i&&(i.style.opacity=e===`right`?`1`:`0`),a&&(a.style.display=e===`left`?`block`:`none`)}function wn(){let e=vn[yn%vn.length];!Q&&document.getElementById(`hero-story-stage`)&&Cn(e.act),yn=(yn+1)%vn.length,window.setTimeout(wn,e.duration)}window.setTimeout(wn,300);function Tn(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function En(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=new Set;for(;e.size<Math.min(7,t.length);)e.add(Math.floor(Math.random()*t.length));t.forEach((t,n)=>{let r=e.has(n),i=Math.floor(Math.random()*480);window.setTimeout(()=>{t.dataset.ambient=r?`1`:`0`,Q||(r?(t.classList.add(n%3==0?`is-lit`:`is-open`),n%3==0?t.classList.remove(`is-open`):t.classList.remove(`is-lit`)):t.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(En,1650)}window.setTimeout(En,260),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){Q=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(Q=!0,bn=Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),xn=Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1)),Cn(bn<-.22?`left`:bn>.22?`right`:`center`),Tn(e.clientX,e.clientY)):(Q&&Tn(null,null),Q=!1,bn=0,xn=0)});function Dn(){$+=(bn-$)*.12,Sn+=(xn-Sn)*.12;let e=document.getElementById(`hero-3d-rig`);if(e){let t=+($*16).toFixed(2),n=+(-Sn*10).toFixed(2),r=+($*16).toFixed(2),i=+(Sn*9).toFixed(2);e.style.transform=`translate3d(${r}px, ${i}px, 0) rotateY(${t}deg) rotateX(${n}deg)`;let a=document.getElementById(`hero-prop-left`),o=document.getElementById(`hero-prop-right`);a&&(a.style.transform=`translate3d(${($*6).toFixed(1)}px, calc(-50% + ${(Sn*5).toFixed(1)}px), 24px)`),o&&(o.style.transform=`translate3d(${($*6).toFixed(1)}px, calc(-50% + ${(Sn*5).toFixed(1)}px), 24px)`)}window.requestAnimationFrame(Dn)}window.requestAnimationFrame(Dn);var On=Zt(window.location.hash);U.ajax(`get`,On,{target:`#main-view`,swap:`innerHTML`}),Rt({onToast:J});var kn=()=>{let e=l();return[e.siliconflowConfigured,e.arkPosterConfigured,e.zhihuLive,e.zhihuSearchLeft].join(`|`)},An=kn();Promise.all([y(),H.hydrateFromBackend()]).then(([,e])=>{if(kn()===An&&!e&&!document.getElementById(`ai-poster-panel`))return;let t=Zt(window.location.hash);(t.startsWith(`/hx/projects`)||t.startsWith(`/hx/workbench/`))&&U.ajax(`get`,t,{target:`#main-view`,swap:`innerHTML`})});