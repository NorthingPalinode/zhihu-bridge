import { readFile } from "node:fs/promises";
/** Run in app/web. All model and search responses here are fixtures, never network calls. */
import assert from "node:assert/strict";
import { createServer } from "vite";

const vite = await createServer({configFile:false,server:{middlewareMode:true,watch:null,hmr:false},appType:"custom",logLevel:"error"});
const oldFetch = globalThis.fetch;
try {
  const load = name => vite.ssrLoadModule("/src/"+name+".ts");
  const {store} = await load("mock/store");
  const {buildHeirDemo, refreshHeirDemo} = await load("drama/demoHeir");
  const {sceneFor,sceneNotes,applyChoice,undoDecision,lastReversible,pictureWarning,MODES,postUrl,linkedCues,adaptation,isPlaceholder,currentOffer,fingerprint} = await load("drama/adaptation/model");
  const {baseAnalysis,offerLine,parseAnalysis,analysisFor,adaptationPrompt,numberedLines} = await load("drama/adaptation/analysis");
  const {inspectDelivery,promiseConflict,decisionIsCurrent,handoff,shotListMarkdown} = await load("drama/adaptation/delivery");
  const {editorialRecap} = await load("drama/adaptation/recap");
  const {parseSrtOrScript,buildDramaExport,localTranslateLine,scanComplianceRules} = await load("engine/parser");
  const {dramaLoopStats} = await load("zhihu/loopBar");
  const {parseRisks,runDramaRiskScan,riskScanKey,renderRiskScanBar} = await load("drama/riskScan");
  const {hydrateBackendCapabilities} = await load("engine/llm");

  const gate=(await load("drama/remake/project")).gateProject()
  const {demo}=await load("drama/remake/story")
  assert.equal(demo.length,50)
  const source=JSON.parse(await readFile("src/drama/remake/films.json","utf8"))
  const {upgradeGate}=await load("drama/remake/project")
  const masked="A hospital cleaner named {{PERSON_example42}} took me in."
  const original=gate.dramaCues[1].en
  assert.equal(original,"A hospital cleaner named "+["Chen","Xiulan"].join(" ")+" took me in.")
  assert.ok(gate.dramaCues.every(c=>!isPlaceholder(c.en)))
  const legacy=structuredClone(gate),cue2=legacy.dramaCues[1]
  cue2.en=cue2.literal=cue2.translations.en=masked
  cue2.approvedText={en:masked}
  const independent=structuredClone(legacy)
  independent.isDemo=false
  assert.equal(upgradeGate(independent).dramaCues[1].en,masked)
  independent.isDemo=true
  independent.dramaCues[1].zh="改过的原文"
  assert.equal(upgradeGate(independent).dramaCues[1].en,masked)
  upgradeGate(legacy)
  assert.deepEqual([cue2.en,cue2.literal,cue2.translations.en,cue2.approvedText.en],[original,original,original,undefined])
  cue2.en=masked
  cue2.translations.en="An editor's translation."
  assert.equal(upgradeGate(legacy).dramaCues[1].en,"An editor's translation.")
  const {initialDraft,brokenChains,parseChain,pasted,change}=await load("drama/remake/model")
  assert.deepEqual(dramaLoopStats(gate),{posts:3,lines:8,reviewed:0})
  const draft=initialDraft(gate)
  assert.deepEqual(brokenChains(draft),[])
  change(draft,21,{...draft.beats[21],target:"Take a picture."})
  assert.deepEqual(brokenChains(draft)[0].affected,[41,43,45])
  const small=pasted("A\nB","test","US")
  const row={role:"R",function:"F",keep:"K",anchors:["stock"],links:[2],scene:1}
  for(const variant of [{scene:2},{links:[1]},{links:[3]},{links:[2,2]},{anchors:[null]},{keep:" "},{extra:1}]){
    assert.throws(()=>parseChain(JSON.stringify({scenes:[{...row,...variant}]}),small,[1]))
  }
  small.beats[0]=parseChain(JSON.stringify({scenes:[row]}),small,[1])[0]
  small.beats[0].target="Sold."
  small.beats[1].target="The stock is ours."
  assert.deepEqual(brokenChains(small)[0].affected,[1])
  const gateStops=()=>inspectDelivery(gate).filter(i=>i.severity==="stop")
  for(const [offer,stops] of [[{kind:"unknown"},1],[{kind:"paid"},1],[{kind:"all"},1],[{kind:"first",episodes:3},0],[{kind:"first",episodes:2},1]]){
    adaptation(gate).offer=offer
    assert.equal(gateStops().length,stops)
  }
  assert.equal(gate.dramaCues.length,46)
  console.log("PASS · 全家福与自定义锚点、场号与字段校验、知乎线索及四种收费范围")
  let changed=0
  for(const [i,{cn,us}] of source.lines.entries()){
    const scene=sceneFor(gate,i,1),{variants}=baseAnalysis(scene)
    const local=variants.local.lines[0]
    assert.equal(demo[i].target,us.en)
    assert.equal(variants.remake.lines[0],us.en)
    if(local!==demo[i].literal)changed++
    assert.ok(Array.from(local).length*1000/(cn.endMs-cn.startMs)<=22,"CPS "+(i+1))
    if(i===22){
      const body=JSON.parse(adaptationPrompt(gate,scene).user)
      assert.ok(body.context.some(c=>c.index===37))
      assert.equal(local,"Then use the back door.")
      assert.equal(variants.faithful.lines[0],"Use the back door on your way out.")
    }
  }
  assert.equal(changed,28)
  console.log("PASS · 正门 46 句保留美版原文，28 处口语调整，全部符合原片 22 字符/秒预算，关联进入 AI 上下文")

  for (const s of ["1. One","1. One\n1. Other","1. One\n3. Two","Intro\n1. One\n2. Two","Lost label\nSecond","1. TODO\n2. Ready"]) {
    assert.equal(numberedLines(s,2).size,0,s);
  }
  const arabic = numberedLines("٢. شاهد ٣ حلقات\n１．「こんにちは」",2);
  assert.equal(arabic.get(0),"こんにちは");
  assert.equal(arabic.get(1),"شاهد ٣ حلقات");
  assert.equal(numberedLines("1. 'Tis the season.",1).get(0),"'Tis the season.");
  const p = store.get("heir-ep01");
  const rows = p.dramaCues;
  const blocks = () => inspectDelivery(p).filter(i => i.severity === "stop");
  assert.deepEqual(blocks(),[]);
  assert.deepEqual(dramaLoopStats(p),{posts:11,lines:13,reviewed:0});
  assert.match(rows[12].en,/betrothal gifts/i);
  assert.equal(rows.length,34);
  const previous = rows.map(c => c.en);
  const pair = sceneFor(p,2,2);
  const a = baseAnalysis(pair);
  assert.equal(a.origin,"sample");
  assert.equal(a.variants.faithful.lines.length,2);
  assert.equal(baseAnalysis(sceneFor(p,12,1)).title,"他们究竟图什么？");
  assert.ok(linkedCues(p,sceneFor(p,12,1)).some(item => item.cue.index === 12));
  assert.equal(baseAnalysis(sceneFor(p,33,1)).origin,"rules");
  assert.equal(baseAnalysis(sceneFor(p,7,3)).origin,"manual");
  for (const idx of [2,5,6,21]) {
    const sample = sceneFor(p,idx-1,1);
    const example = baseAnalysis(sample);
    assert.equal(example.origin,"sample",String(idx));
    assert.equal(new Set(MODES.map(m => example.variants[m].lines[0])).size,3);
    assert.equal(baseAnalysis({...sample,heirDemo:false}).origin,"manual");
    assert.equal(baseAnalysis({...sample,lang:"ja"}).origin,"manual");
  }
  const offline = [
    ["还不快跪下磕头认错！",/Kneel and apologize/],
    ["三年之期已到，恭迎大小姐回府！",/Welcome home/],
    ["连一分钱彩礼都没给，也配进我们顾家的门？",/betrothal gifts/],
    ["这栋庄园归我管，你们搬出去。",/run this estate/],
    ["点击下方链接免费看全集，解锁大结局反转！",/Keep watching/],
  ];
  for (const [zh,expected] of offline) {
    assert.match(localTranslateLine(zh),expected);
    assert.doesNotMatch(localTranslateLine(zh),/prenup|pre-nup|settlement|ten minutes|\bmine\b|1–5|free|estate is hers/i);
  }
  assert.equal(isPlaceholder(localTranslateLine("三年之期已到，今天你必须交出持股证明。")),true);
  assert.equal(isPlaceholder(localTranslateLine("我是说不用跪下磕头认错！")),true);
  const {localizeCompliancePreview} = await load("engine/complianceI18n");
  for (const platform of ["general","tiktok","meta"]) {
    const scan = scanComplianceRules("还不快跪下磕头认错！点击下方链接免费看全集。","US","试片","drama",platform);
    for (const f of [...scan.cultural,...scan.adLaw]) {
      for (const o of f.options) for (const lang of ["en","ja","ar","es"]) {
        assert.doesNotMatch(localizeCompliancePreview(o.id,o.preview,lang),/sign the settlement|和解契約|1[–〜]5|prenup|pre-nup|婚前契約/i);
      }
    }
  }
  assert.throws(()=>applyChoice(p,pair,a,"local",["One"],true));
  assert.throws(()=>applyChoice(p,pair,a,"remake",a.variants.remake.lines,false));
  assert.deepEqual(rows.map(c => c.en),previous);
  const entry = applyChoice(p,pair,a,"faithful",a.variants.faithful.lines,true);
  assert.throws(()=>applyChoice(p,pair,a,"faithful",a.variants.faithful.lines,true));
  assert.equal(decisionIsCurrent(p,entry),true);
  assert.equal(rows[2].en,a.variants.faithful.lines[0]);
  assert.equal(rows[3].en,a.variants.faithful.lines[1]);
  const sheet = handoff(p);
  assert.equal(sheet.shots[2].subtitle,rows[2].en);
  assert.equal(sheet.cuts.length,11);
  assert.equal(sheet.totalSec,148.5);
  assert.equal(new Set(sheet.cuts.map(c=>c.image)).size,10);
  assert.deepEqual(sheet.cuts.flatMap(c=>c.cueNumbers),rows.map(c=>c.index));
  assert.equal(sheet.cuts[0].startSec,0);
  assert.equal(sheet.cuts.at(-1).endSec,148.5);
  assert.ok(sheet.cuts.every((c,i)=>!i || c.startSec === sheet.cuts[i-1].endSec));
  const crossed = structuredClone(p);
  crossed.dramaCues[2].timecode="00:00:08,000 --> 00:00:12,020";
  const crossedSheet = handoff(crossed);
  assert.deepEqual(crossedSheet.shots[2].clipNumbers,[2,3]);
  assert.deepEqual(crossedSheet.cuts[2].continuesFromPrevious,[3]);
  assert.match(shotListMarkdown(p),/Kneel and apologize/);
  assert.match(store.buildComplianceReport(p),/Kneel and apologize/);
  assert.ok(!editorialRecap(p).includes(rows[2].en));
  assert.ok(editorialRecap(p,true).includes(rows[2].en));
  store.resolveCultural(p.id,"h-cul-1","hc-1a");
  assert.equal(rows[2].en,a.variants.faithful.lines[0],"Step 3 must preserve an approved pair");
  store.updateSettings(p.id,undefined,undefined,undefined,"ja");
  assert.match(rows[2].en,/謝/);
  assert.throws(()=>undoDecision(p));
  store.updateSettings(p.id,undefined,undefined,undefined,"en");
  assert.equal(rows[2].en,a.variants.faithful.lines[0]);
  undoDecision(p);
  assert.deepEqual(rows.map(c => c.en),previous);
  store.resolveCultural(p.id,"h-cul-1","hc-1b");
  assert.match(rows[3].en,/Kneel\?/);
  store.resolveCultural(p.id,"h-cul-1","hc-1a");
  assert.match(rows[3].en,/Apologize\?/);
  assert.ok(inspectDelivery(p,new Map([["c4","Kneel?"]])).some(i => i.severity === "stop" && i.index === 4));
  const linked = applyChoice(p,pair,a,"remake",a.variants.remake.lines,true);
  assert.ok(inspectDelivery(p).some(i => i.severity === "check" && i.index === 3));
  store.updateDramaCue(p.id,"c4",{en:"My call.\nMine alone."});
  assert.throws(()=>undoDecision(p));
  assert.equal(decisionIsCurrent(p,linked),false);
  assert.equal(handoff(p).shots[3].subtitle,"My call.\nMine alone.");
  assert.doesNotMatch(shotListMarkdown(p),/补拍名单特写/);
  assert.match(editorialRecap(p,true),/Mine alone/);
  assert.equal(refreshHeirDemo(p).dramaCues[3].en,"My call.\nMine alone.");
  const old = buildHeirDemo();
  delete old.demoRevision;
  old.dramaCues[12].en = "An editor's version.";
  old.dramaCues[13].en = "First line.\nSecond.";
  refreshHeirDemo(old);
  assert.equal(old.dramaCues[12].en,"An editor's version.");
  assert.match(old.dramaCues[13].en,/Second/);

  for (const v of ["", "  ","1–N","Episodes 1-X free","Localized English line 3","(Pending AI translation)","（日本語訳待ち：例）","（بانتظار الترجمة العربية）","(Pendiente de traducción)","TBD","{COUNT}"]) {
    assert.equal(isPlaceholder(v),true,v);
  }
  for(const raw of ["N","Watch the first N episodes free.","Episode X","第N話","Episodios N","أول N حلقات"]) assert.ok(isPlaceholder(raw),raw);
  for(const raw of ["I have no doubts.","Todo está bien.","The X Factor"]) assert.ok(!isPlaceholder(raw),raw);
  const offers = [{kind:"unknown"},{kind:"paid"},{kind:"all"},{kind:"first",episodes:1},{kind:"first",episodes:3}];
  for (const lang of ["en","ja","ar","es"]) {
    const sample = buildHeirDemo();
    sample.targetLang = lang;
    for (const c of sample.dramaCues) c.en = c.translations[lang];
    for (const offer of offers) {
      const line = offerLine(offer,lang);
      assert.equal(promiseConflict(line,offer),"",lang+" "+line);
      if (offer.kind === "first") {
        assert.ok(promiseConflict(line,{kind:"first",episodes:2}),lang+" stale episode count");
        assert.ok(promiseConflict(offerLine({kind:"all"},lang),offer),lang+" false free promise");
      }
    }
    for (const mode of MODES) {
      const samplePair = sceneFor(sample,2,2);
      const result = baseAnalysis(samplePair);
      applyChoice(sample,samplePair,result,mode,result.variants[mode].lines,true);
      assert.deepEqual(inspectDelivery(sample).filter(i => i.severity === "stop"),[],lang+" "+mode);
    }
    const srt = buildDramaExport(sample.dramaCues,"srt-bi","test").content;
    const parsed = parseSrtOrScript(srt,lang);
    assert.equal(parsed.length,34);
    for (const index of [2,3,12,33]) {
      assert.equal(parsed[index].en,sample.dramaCues[index].en,lang+" "+index);
      assert.equal(parsed[index].zh,sample.dramaCues[index].zh);
      assert.equal(parsed[index].timecode,sample.dramaCues[index].timecode);
    }
  }
  assert.equal(parseSrtOrScript(Array.from({length:107},(_,i)=>"林晚：第"+i+"句话").join("\n")).length,107);
  const multi = parseSrtOrScript("1\n00:00:01,100 --> 00:00:04,000\nHello.\nWho are you?\n你好。\n你是谁？");
  assert.deepEqual([multi[0].en,multi[0].zh],["Hello.\nWho are you?","你好。\n你是谁？"]);
  const promo = sceneFor(p,33,1);
  assert.ok(promiseConflict(baseAnalysis(promo).variants.faithful.lines[0],{kind:"unknown"}));
  assert.equal(promiseConflict(baseAnalysis(promo).variants.faithful.lines[0],{kind:"all"}),"");
  adaptation(p).offer = {kind:"first",episodes:3};
  const active = sceneFor(p,33,1);
  const terms = baseAnalysis(active);
  const partial = {...active,cues:[{...active.cues[0],zh:"前3集免费，后续按集付费。",en:"Watch the first three for free."}]};
  assert.equal(baseAnalysis(partial).variants.faithful.lines[0],partial.cues[0].en);
  assert.equal(baseAnalysis(partial).variants.local.lines[0],offerLine(active.offer,active.lang));
  assert.equal(baseAnalysis({...partial,cues:[{...partial.cues[0],zh:"这次不能免费看全集。"}]}).origin,"manual");
  assert.equal(baseAnalysis({...partial,cues:[{...partial.cues[0],speaker:"编剧",zh:"你以为可以免费看全集？"}]}).origin,"manual");
  applyChoice(p,active,terms,"local",terms.variants.local.lines,true);
  assert.deepEqual(blocks(),[]);
  adaptation(p).offer = {kind:"first",episodes:2};
  assert.ok(blocks().some(i => i.index === 34));
  assert.throws(()=>applyChoice(p,active,terms,"local",terms.variants.local.lines,true));
  assert.equal(handoff(p).shots[33].mode,undefined);
  assert.match(handoff(p).status,/审阅稿/);
  adaptation(p).offerRecord = {platform:"tiktok",market:"JP"};
  assert.equal(currentOffer(p).kind,"unknown");

  assert.equal(postUrl("https://www.zhihu.com/question/123?utm=abc"),"https://www.zhihu.com/question/123");
  for (const url of ["https://www.zhihu.com/search?q=x","https://fakezhihu.com/question/1","javascript:void(0)","https://zhihu.com.evil.example/p/10","https://www.zhihu.com:8080/question/1"]) assert.equal(postUrl(url),"");
  const review = {mode:"faithful",verdict:"against",note:"需要画面核对",title:"fixture",url:"https://www.zhihu.com/question/123",origin:"manual",excerpt:"需要核对具体镜头"};
  sceneNotes(p,pair).reviews = [review];
  const withReview = sceneFor(p,2,2);
  assert.equal(dramaLoopStats(p).reviewed,1);
  assert.throws(()=>applyChoice(p,withReview,a,"faithful",a.variants.faithful.lines,false));
  assert.ok(JSON.parse(adaptationPrompt(p,withReview).user).reviewed[0].excerpt.includes("核对"));
  const bad = structuredClone(a);
  bad.variants.faithful.citation = {source:1,quote:"未经提供的引文"};
  assert.throws(()=>parseAnalysis(JSON.stringify(bad),p,withReview));
  bad.variants.faithful.citation.quote = "具体镜头";
  const generated = parseAnalysis(JSON.stringify(bad),p,withReview);
  assert.equal(generated.origin,"ai");
  sceneNotes(p,withReview).proposal = {fingerprint:fingerprint(p,withReview),analysis:generated};
  assert.equal(analysisFor(p,withReview).origin,"ai");
  rows[1].zh += "新台词";
  assert.equal(analysisFor(p,withReview).origin,"sample");
  bad.variants.remake.lines = [];
  assert.throws(()=>parseAnalysis(JSON.stringify(bad),p,withReview));
  console.log("PASS · 场景、撤销、审批保护、证据、四语种收费、SRT 回读、旧稿迁移");

  // Production imports must not borrow characters or story facts from the showcase.
  const copy = buildHeirDemo();
  copy.id = "independent";
  copy.isDemo = false;
  assert.equal(baseAnalysis(sceneFor(copy,2,2)).origin,"manual");
  assert.equal(baseAnalysis(sceneFor(copy,12,1)).origin,"manual");
  const frame = buildHeirDemo();
  const originalPair = sceneFor(frame,2,2);
  Object.assign(sceneNotes(frame,originalPair),{picture:"kneel",shotNote:"保留台阶和反打",reviews:[review]});
  const known = sceneFor(frame,2,2);
  const proposed = baseAnalysis(known);
  assert.equal(pictureWarning(known,"faithful",proposed.variants.faithful.lines),"");
  assert.ok(pictureWarning(known,"local",proposed.variants.local.lines));
  assert.throws(()=>applyChoice(frame,known,proposed,"local",proposed.variants.local.lines,false));
  const confirmed = applyChoice(frame,known,proposed,"faithful",proposed.variants.faithful.lines,true);
  assert.equal(handoff(frame).shots[3].shotNote,"保留台阶和反打");
  assert.match(editorialRecap(frame,true),/需要画面核对/);
  assert.doesNotMatch(editorialRecap(frame),/保留台阶和反打|需要画面核对/);
  sceneNotes(frame,originalPair).reviews = [];
  assert.equal(decisionIsCurrent(frame,confirmed),false);
  assert.equal(handoff(frame).shots[3].references,undefined);
  assert.doesNotMatch(editorialRecap(frame,true),/需要画面核对/);
  assert.ok(inspectDelivery(frame).some(i=>i.index===3 && i.message.includes("依据")));
  const price = sceneFor(frame,33,1);
  applyChoice(frame,price,baseAnalysis(price),"local",baseAnalysis(price).variants.local.lines,true);
  adaptation(frame).offer = {kind:"paid"};
  assert.equal(lastReversible(frame),confirmed);
  undoDecision(frame,confirmed);
  assert.equal(frame.dramaCues[2].en,previous[2]);
  assert.ok(promiseConflict("Watch episodes 2–3 free. Pay for the rest.",{kind:"first",episodes:3}));
  assert.ok(promiseConflict("Watch episodes 11–3 free. Pay for the rest.",{kind:"first",episodes:3}));
  const long = buildHeirDemo();
  long.dramaCues = Array.from({length:65},(_,i)=>({...long.dramaCues[0],id:"long-"+i,index:i+1,zh:"台词 "+(i+1),en:"Line "+(i+1),translations:{}}));
  for (let i=0;i<long.dramaCues.length;i++) {
    const part = sceneFor(long,i,1);
    const candidate = baseAnalysis(part);
    applyChoice(long,part,candidate,"faithful",candidate.variants.faithful.lines,true);
  }
  assert.equal(handoff(long).shots.filter(s=>s.mode).length,65,"old approvals must keep their shot notes");
  assert.ok(fingerprint(long,sceneFor(long,0,2)).length<60,"cache key must not contain a duplicate script");
  const sourceChange = store.get("heir-ep01");
  store.updateSettings(sourceChange.id,undefined,undefined,undefined,"ja");
  store.updateDramaCue(sourceChange.id,"c2",{en:"日本語の校正済み台詞です。"});
  store.updateSettings(sourceChange.id,undefined,undefined,undefined,"en");
  store.updateDramaCue(sourceChange.id,"c2",{zh:"第二句已经改写"});
  store.updateSettings(sourceChange.id,undefined,undefined,undefined,"ja");
  assert.equal(sourceChange.dramaCues[1].en,"日本語の校正済み台詞です。");
  assert.ok(inspectDelivery(sourceChange).some(i=>i.index===2 && i.message.includes("沿用旧稿")));
  store.updateSettings(sourceChange.id,undefined,undefined,undefined,"en");
  assert.ok(inspectDelivery(sourceChange).some(i=>i.index===2 && i.message.includes("沿用旧稿")));
  const newScene = sceneFor(sourceChange,1,1);
  applyChoice(sourceChange,newScene,baseAnalysis(newScene),"faithful",[newScene.cues[0].en],true);
  assert.ok(!inspectDelivery(sourceChange).some(i=>i.index===2 && i.message.includes("沿用旧稿")));
  undoDecision(sourceChange);
  assert.ok(inspectDelivery(sourceChange).some(i=>i.index===2 && i.message.includes("沿用旧稿")));
  console.log("PASS · 原片条件、撤回证据、历史隔离、长剧 65 次确认、变更原文与恢复复核状态");

  const upload = buildHeirDemo();
  const line = "还不快跪下磕头认错，否则我不会让你进门！";
  const scan = scanComplianceRules(line,"US","审片","drama","general");
  Object.assign(upload,{id:"test-upload",isDemo:false,dramaCues:parseSrtOrScript("1\n00:00:01,000 --> 00:00:04,000\n"+line+"\nKneel and apologize, or stay out!"),adLawFindings:scan.adLaw,culturalFindings:scan.cultural});
  store.projects.push(upload);
  store.applyBestCompliance(upload.id);
  assert.equal(upload.dramaCues[0].en,"Kneel and apologize, or stay out!");
  assert.equal(upload.dramaCues[0].complianceOptionPreview,undefined);
  // Audit the independent authoring fixtures through the same parser and delivery checks as an upload.
  const briefs = {9:{kind:"unknown"},10:{kind:"first",episodes:2},11:{kind:"all"},12:{kind:"paid"}};
  let sampleLines = 0;
  for (let n=1;n<=12;n++) {
    const src = (await readFile(new URL("../../../sample_inputs/review-trials/"+String(n).padStart(2,"0")+".srt",import.meta.url),"utf8")).trim().replaceAll("\r","");
    const test = parseSrtOrScript(src,"en");
    const input = src.split("\n\n");
    assert.equal(test.length,input.length);
    assert.ok(test.length>=2 && test.length<=4);
    for (const [i,cue] of test.entries()) {
      const [idx,time,original,translation] = input[i].split("\n");
      assert.equal(cue.index,Number(idx));
      assert.equal(cue.timecode,time);
      assert.equal(cue.speaker+"："+cue.zh,original);
      assert.equal(cue.en,translation);
    }
    const roundtrip = parseSrtOrScript(buildDramaExport(test,"srt-bi","Review").content);
    assert.deepEqual(roundtrip.map(c=>[c.zh,c.en,c.timecode]),test.map(c=>[c.zh,c.en,c.timecode]));
    sampleLines+=test.length;
    const real = {...upload,id:"trial-"+n,dramaCues:test,adLawFindings:[],culturalFindings:[],insights:[],adaptation:undefined,dramaScenes:undefined};
    if (n>=9) {
      assert.ok(inspectDelivery(real).some(it=>it.severity==="stop"),"Unknown promise "+n);
      adaptation(real).offer=briefs[n];
    }
    const issues=inspectDelivery(real);
    assert.equal(issues.some(it=>it.severity==="stop"),[9,10,12].includes(n),"trial "+n);
    if (n===5) assert.ok(issues.some(it=>it.message.includes("超过项目预算")));
    if ([3,8,11].includes(n)) assert.deepEqual(issues,[]);
    assert.ok(handoff(real).cuts.every(c=>!c.image));
  }
  console.log("PASS · 12 段独立练习，"+sampleLines+" 句回读，三组保留对照、读速与已知收费冲突");
  const scanProject = buildHeirDemo();
  Object.assign(scanProject,{id:"test-scan",isDemo:false,insights:[],adLawFindings:[],culturalFindings:[]});
  store.projects.push(scanProject);
  const risk = (i,term) => ({i,term,literal:"literal",localized:"translation",reason:"reason",dim:"成语俚语",severity:"medium",q:"fixture"});
  const first = risk(3,"跪下");
  const last = risk(34,"免费");
  assert.equal(parseRisks("[]",scanProject.dramaCues).status,"ok");
  assert.equal(parseRisks("[]invalid",scanProject.dramaCues).status,"failed");
  assert.equal(parseRisks("[{}]",scanProject.dramaCues).status,"failed");
  assert.equal(parseRisks("["+JSON.stringify(first)+",",scanProject.dramaCues).status,"partial");
  const replies = ["[]","bad","["+JSON.stringify(last)+",",JSON.stringify([last,last])];
  const calls = [];
  globalThis.fetch = async (url,opts) => {
    if (url === "/api/health") return Response.json({ok:true,siliconflowConfigured:true});
    if (url === "/api/ai/chat") {
      calls.push(JSON.parse(opts.body).userPrompt);
      const response = replies.shift();
      return Response.json({ok:true,...(typeof response==="string" ? {content:response} : response)});
    }
    if (url === "/api/zhihu-search") return Response.json({ok:true,items:[{title:"fixture",url:review.url,excerpt:review.excerpt,source:"zhihu_cache"}]});
    throw Error("unexpected external call: "+url);
  };
  await hydrateBackendCapabilities();
  const work = runDramaRiskScan(scanProject.id);
  assert.equal(work,runDramaRiskScan(scanProject.id));
  const one = await work;
  assert.equal(one.ok,false);
  assert.match(one.error,/#31–34/);
  assert.equal(scanProject.riskScanKey,undefined);
  assert.equal(calls.length,2);
  const two = await runDramaRiskScan(scanProject.id);
  assert.equal(two.ok,false);
  assert.equal(two.count,1);
  assert.equal(scanProject.riskScan.parts[1].status,"partial");
  assert.equal(scanProject.insights[0].enabled,false);
  assert.equal(scanProject.insights[0].sourceMode,"cache");
  assert.equal(calls.length,3);
  const three = await runDramaRiskScan(scanProject.id);
  assert.deepEqual([three.ok,three.count],[true,1]);
  assert.equal(calls.length,4);
  assert.ok(calls.slice(2).every(line => line.includes("#31 ") && !line.includes("#30 ")));
  assert.equal(scanProject.riskScan.parts[1].attempts,3);
  assert.equal(scanProject.riskScanKey,riskScanKey(scanProject));
  replies.push("[]",{content:"[]",mode:"truncated"},{content:JSON.stringify([last]),mode:"truncated"},"[]");
  assert.equal((await runDramaRiskScan(scanProject.id)).ok,false);
  assert.match(renderRiskScanBar(scanProject),/已完成 30\/34 句。#31–34 输出被截断/);
  assert.equal(scanProject.riskScanKey,undefined);
  assert.equal((await runDramaRiskScan(scanProject.id)).ok,false);
  assert.equal(scanProject.riskScan.parts[1].status,"partial");
  assert.equal((await runDramaRiskScan(scanProject.id)).ok,true);
  assert.ok(!scanProject.insights.some(i=>i.id.startsWith("rs-")));
  assert.equal(calls.length,8);
  replies.push(JSON.stringify([first]),"[]");
  const stale = runDramaRiskScan(scanProject.id);
  scanProject.dramaCues[0].zh = "换了剧本";
  assert.equal((await stale).ok,false);
  assert.notEqual(scanProject.riskScanKey,riskScanKey(scanProject));
  store.save(scanProject.id);
  assert.equal(scanProject.riskScan,undefined);
  assert.ok(!scanProject.insights.some(i=>i.id.startsWith("rs-")));
  assert.ok(!scanProject.dramaCues.some(c=>c.scanLiteral));
  assert.ok(!scanProject.culturalFindings.some(f=>f.id.startsWith("rs-")));
  console.log("PASS · 30+4 分批扫描、部分返回、去重、仅重试失败批、过期输入保护（模拟接口）");
} finally {
  globalThis.fetch = oldFetch;
  await vite.close();
}
