(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var htmx=(function(){const htmx={onLoad:null,process:null,on:null,off:null,trigger:null,ajax:null,find:null,findAll:null,closest:null,values:function(e,t){return getInputValues(e,t||`post`).values},remove:null,addClass:null,removeClass:null,toggleClass:null,takeClass:null,swap:null,defineExtension:null,removeExtension:null,logAll:null,logNone:null,logger:null,config:{historyEnabled:!0,historyCacheSize:10,refreshOnHistoryMiss:!1,defaultSwapStyle:`innerHTML`,defaultSwapDelay:0,defaultSettleDelay:20,includeIndicatorStyles:!0,indicatorClass:`htmx-indicator`,requestClass:`htmx-request`,addedClass:`htmx-added`,settlingClass:`htmx-settling`,swappingClass:`htmx-swapping`,allowEval:!0,allowScriptTags:!0,inlineScriptNonce:``,inlineStyleNonce:``,attributesToSettle:[`class`,`style`,`width`,`height`],withCredentials:!1,timeout:0,wsReconnectDelay:`full-jitter`,wsBinaryType:`blob`,disableSelector:`[hx-disable], [data-hx-disable]`,scrollBehavior:`instant`,defaultFocusScroll:!1,getCacheBusterParam:!1,globalViewTransitions:!1,methodsThatUseUrlParams:[`get`,`delete`],selfRequestsOnly:!0,ignoreTitle:!1,scrollIntoViewOnBoost:!0,triggerSpecsCache:null,disableInheritance:!1,responseHandling:[{code:`204`,swap:!1},{code:`[23]..`,swap:!0},{code:`[45]..`,swap:!1,error:!0}],allowNestedOobSwaps:!0,historyRestoreAsHxRequest:!0,reportValidityOfForms:!1},parseInterval:null,location,_:null,version:`2.0.11`};htmx.onLoad=onLoadHelper,htmx.process=processNode,htmx.on=addEventListenerImpl,htmx.off=removeEventListenerImpl,htmx.trigger=triggerEvent,htmx.ajax=ajaxHelper,htmx.find=find,htmx.findAll=findAll,htmx.closest=closest,htmx.remove=removeElement,htmx.addClass=addClassToElement,htmx.removeClass=removeClassFromElement,htmx.toggleClass=toggleClassOnElement,htmx.takeClass=takeClassForElement,htmx.swap=swap,htmx.defineExtension=defineExtension,htmx.removeExtension=removeExtension,htmx.logAll=logAll,htmx.logNone=logNone,htmx.parseInterval=parseInterval,htmx._=internalEval;const internalAPI={addTriggerHandler,bodyContains,canAccessLocalStorage,findThisElement,filterValues,swap,hasAttribute,getAttributeValue,getClosestAttributeValue,getClosestMatch,getExpressionVars,getHeaders,getInputValues,getInternalData,getSwapSpecification,getTriggerSpecs,getTarget,makeFragment,mergeObjects,makeSettleInfo,oobSwap,querySelectorExt,settleImmediately,shouldCancel,triggerEvent,triggerErrorEvent,withExtensions},VERBS=[`get`,`post`,`put`,`delete`,`patch`],VERB_SELECTOR=VERBS.map(function(e){return`[hx-`+e+`], [data-hx-`+e+`]`}).join(`, `);function parseInterval(e){if(e==null)return;let t=NaN;return t=e.slice(-2)==`ms`?parseFloat(e.slice(0,-2)):e.slice(-1)==`s`?parseFloat(e.slice(0,-1))*1e3:e.slice(-1)==`m`?parseFloat(e.slice(0,-1))*1e3*60:parseFloat(e),isNaN(t)?void 0:t}function getRawAttribute(e,t){return e instanceof Element&&e.getAttribute(t)}function hasAttribute(e,t){return!!e.hasAttribute&&(e.hasAttribute(t)||e.hasAttribute(`data-`+t))}function getAttributeValue(e,t){return getRawAttribute(e,t)||getRawAttribute(e,`data-`+t)}function parentElt(e){let t=e.parentElement;return!t&&e.parentNode instanceof ShadowRoot?e.parentNode:t}function getDocument(){return document}function getRootNode(e,t){return e.getRootNode?e.getRootNode({composed:t}):getDocument()}function getClosestMatch(e,t){for(;e&&!t(e);)e=parentElt(e);return e||null}function getAttributeValueWithDisinheritance(e,t,n){let r=getAttributeValue(t,n),i=getAttributeValue(t,`hx-disinherit`);var a=getAttributeValue(t,`hx-inherit`);if(e!==t){if(htmx.config.disableInheritance)return a&&(a===`*`||a.split(` `).indexOf(n)>=0)?r:null;if(i&&(i===`*`||i.split(` `).indexOf(n)>=0))return`unset`}return r}function getClosestAttributeValue(e,t){let n=null;if(getClosestMatch(e,function(r){return!!(n=getAttributeValueWithDisinheritance(e,asElement(r),t))}),n!==`unset`)return n}function matches(e,t){return e instanceof Element&&e.matches(t)}function getStartTag(e){let t=/<([a-z][^\/\0>\x20\t\r\n\f]*)/i.exec(e);return t?t[1].toLowerCase():``}function parseHTML(e){return`parseHTMLUnsafe`in Document?Document.parseHTMLUnsafe(e):new DOMParser().parseFromString(e,`text/html`)}function takeChildrenFor(e,t){for(;t.childNodes.length>0;)e.append(t.childNodes[0])}function duplicateScript(e){let t=getDocument().createElement(`script`);return forEach(e.attributes,function(e){t.setAttribute(e.name,e.value)}),t.textContent=e.textContent,t.async=!1,htmx.config.inlineScriptNonce&&(t.nonce=htmx.config.inlineScriptNonce),t}function isJavaScriptScriptNode(e){return e.matches(`script`)&&(e.type===`text/javascript`||e.type===`module`||e.type===``)}function normalizeScriptTags(e){htmx.config.allowScriptTags?Array.from(e.querySelectorAll(`script`)).forEach(e=>{if(isJavaScriptScriptNode(e)){let t=duplicateScript(e),n=e.parentNode;try{n.insertBefore(t,e)}catch(e){logError(e)}finally{e.remove()}}}):e.querySelectorAll(`script`).forEach(e=>e.remove())}function makeFragment(e){e=e.replace(/<hx-([a-z]+)((?:\s[^>]*)?)>/gi,`<template hx type="$1"$2>`).replace(/<\/hx-[a-z]+>/gi,`</template>`);let t=e.replace(/<head(\s[^>]*)?>[\s\S]*?<\/head>/i,``),n=getStartTag(t),r;if(n===`html`){r=new DocumentFragment;let t=parseHTML(e);takeChildrenFor(r,t.body),r.title=t.title}else if(n===`body`){r=new DocumentFragment;let e=parseHTML(t);takeChildrenFor(r,e.body),r.title=e.title}else{let e=parseHTML(`<body><template class="internal-htmx-wrapper">`+t+`</template></body>`);r=e.querySelector(`template`).content,r.title=e.title;var i=r.querySelector(`title`);i&&i.parentNode===r&&(i.remove(),r.title=i.innerText)}return r&&normalizeScriptTags(r),r}function maybeCall(e){e&&e()}function isType(e,t){return Object.prototype.toString.call(e)===`[object `+t+`]`}function isFunction(e){return typeof e==`function`}function isRawObject(e){return isType(e,`Object`)}function getInternalData(e){let t=`htmx-internal-data`,n=e[t];return n||=e[t]={},n}function toArray(e){let t=[];if(e)for(let n=0;n<e.length;n++)t.push(e[n]);return t}function forEach(e,t){if(e)for(let n=0;n<e.length;n++)t(e[n])}function isScrolledIntoView(e){let t=e.getBoundingClientRect(),n=t.top,r=t.bottom;return n<window.innerHeight&&r>=0}function bodyContains(e){return e.getRootNode({composed:!0})===document}function splitOnWhitespace(e){return e.trim().split(/\s+/)}function mergeObjects(e,t){return Object.assign({},e,t)}function parseJSON(e){try{return JSON.parse(e)}catch(e){return logError(e),null}}function canAccessLocalStorage(){let e=`htmx:sessionStorageTest`;try{return sessionStorage.setItem(e,e),sessionStorage.removeItem(e),!0}catch{return!1}}function normalizePath(e){try{let t=new URL(e,window.location.href);e=t.pathname+t.search}catch{}return e!=`/`&&(e=e.replace(/\/+$/,``)),e}function internalEval(str){return maybeEval(getDocument().body,function(){return eval(str)})}function onLoadHelper(e){return htmx.on(`htmx:load`,function(t){e(t.detail.elt)})}function logAll(){htmx.logger=function(e,t,n){console&&console.log(t,e,n)}}function logNone(){htmx.logger=null}function find(e,t){return typeof e==`string`?find(getDocument(),e):e.querySelector(t)}function findAll(e,t){return typeof e==`string`?findAll(getDocument(),e):e.querySelectorAll(t)}function getWindow(){return window}function removeElement(e,t){e=resolveTarget(e),t?getWindow().setTimeout(function(){removeElement(e),e=null},t):parentElt(e).removeChild(e)}function asElement(e){return e instanceof Element?e:null}function asHtmlElement(e){return e instanceof HTMLElement?e:null}function asString(e){return typeof e==`string`?e:null}function asParentNode(e){return e instanceof Element||e instanceof Document||e instanceof DocumentFragment?e:null}function addClassToElement(e,t,n){e=asElement(resolveTarget(e)),e&&(n?getWindow().setTimeout(function(){addClassToElement(e,t),e=null},n):e.classList&&e.classList.add(t))}function removeClassFromElement(e,t,n){let r=asElement(resolveTarget(e));r&&(n?getWindow().setTimeout(function(){removeClassFromElement(r,t),r=null},n):r.classList&&(r.classList.remove(t),r.classList.length===0&&r.removeAttribute(`class`)))}function toggleClassOnElement(e,t){e=resolveTarget(e),e.classList.toggle(t)}function takeClassForElement(e,t){e=resolveTarget(e),forEach(e.parentElement.children,function(e){removeClassFromElement(e,t)}),addClassToElement(asElement(e),t)}function closest(e,t){return e=asElement(resolveTarget(e)),e?e.closest(t):null}function startsWith(e,t){return e.substring(0,t.length)===t}function endsWith(e,t){return e.substring(e.length-t.length)===t}function normalizeSelector(e){let t=e.trim();return startsWith(t,`<`)&&endsWith(t,`/>`)?t.substring(1,t.length-2):t}function querySelectorAllExt(e,t,n){if(t.indexOf(`global `)===0)return querySelectorAllExt(e,t.slice(7),!0);e=resolveTarget(e);let r=[];{let e=0,n=0;for(let i=0;i<t.length;i++){let a=t[i];a===`,`&&e===0?(r.push(t.substring(n,i)),n=i+1):a===`<`?e++:a===`/`&&i<t.length-1&&t[i+1]===`>`&&e--}n<t.length&&r.push(t.substring(n))}let i=[],a=[];for(;r.length>0;){let t=normalizeSelector(r.shift()),o;t.indexOf(`closest `)===0?o=closest(asElement(e),normalizeSelector(t.slice(8))):t.indexOf(`find `)===0?o=find(asParentNode(e),normalizeSelector(t.slice(5))):t===`next`||t===`nextElementSibling`?o=asElement(e).nextElementSibling:t.indexOf(`next `)===0?o=scanForwardQuery(e,normalizeSelector(t.slice(5)),!!n):t===`previous`||t===`previousElementSibling`?o=asElement(e).previousElementSibling:t.indexOf(`previous `)===0?o=scanBackwardsQuery(e,normalizeSelector(t.slice(9)),!!n):t===`document`?o=document:t===`window`?o=window:t===`body`?o=document.body:t===`root`?o=getRootNode(e,!!n):t===`host`?o=e.getRootNode().host:a.push(t),o&&i.push(o)}if(a.length>0){let t=a.join(`,`),r=asParentNode(getRootNode(e,!!n));i.push(...toArray(r.querySelectorAll(t)))}return i}var scanForwardQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=0;t<r.length;t++){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_PRECEDING)return n}},scanBackwardsQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=r.length-1;t>=0;t--){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_FOLLOWING)return n}};function querySelectorExt(e,t){return typeof e==`string`?querySelectorAllExt(getDocument().body,e)[0]:querySelectorAllExt(e,t)[0]}function resolveTarget(e,t){return typeof e==`string`?find(asParentNode(t)||document,e):e}function processEventArgs(e,t,n,r){return isFunction(t)?{target:getDocument().body,event:asString(e),listener:t,options:n}:{target:resolveTarget(e),event:asString(t),listener:n,options:r}}function addEventListenerImpl(e,t,n,r){return ready(function(){let i=processEventArgs(e,t,n,r);i.target.addEventListener(i.event,i.listener,i.options)}),isFunction(t)?t:n}function removeEventListenerImpl(e,t,n){return ready(function(){let r=processEventArgs(e,t,n);r.target.removeEventListener(r.event,r.listener)}),isFunction(t)?t:n}const DUMMY_ELT=getDocument().createElement(`output`);function findAttributeTargets(e,t){let n=getClosestAttributeValue(e,t);if(n){if(n===`this`)return[findThisElement(e,t)];{let r=querySelectorAllExt(e,n);if(/(^|,)(\s*)inherit(\s*)($|,)/.test(n)){let n=asElement(getClosestMatch(e,function(n){return n!==e&&hasAttribute(asElement(n),t)}));n&&r.push(...findAttributeTargets(n,t))}return r.length===0?(logError(`The selector "`+n+`" on `+t+` returned no matches!`),[DUMMY_ELT]):r}}}function findThisElement(e,t){return asElement(getClosestMatch(e,function(e){return getAttributeValue(asElement(e),t)!=null}))}function getTarget(e){let t=getClosestAttributeValue(e,`hx-target`);return t?t===`this`?findThisElement(e,`hx-target`):querySelectorExt(e,t):getInternalData(e).boosted?getDocument().body:e}function shouldSettleAttribute(e){return htmx.config.attributesToSettle.includes(e)}function cloneAttributes(e,t){forEach(Array.from(e.attributes),function(n){!t.hasAttribute(n.name)&&shouldSettleAttribute(n.name)&&e.removeAttribute(n.name)}),forEach(t.attributes,function(t){shouldSettleAttribute(t.name)&&e.setAttribute(t.name,t.value)})}function isInlineSwap(e,t){let n=getExtensions(t);for(let t=0;t<n.length;t++){let r=n[t];try{if(r.isInlineSwap(e))return!0}catch(e){logError(e)}}return e===`outerHTML`}function oobSwap(e,t,n,r){r||=getDocument();let i=`#`+CSS.escape(getRawAttribute(t,`id`)),a=`outerHTML`;e===`true`||(e.indexOf(`:`)>0?(a=e.substring(0,e.indexOf(`:`)),i=e.substring(e.indexOf(`:`)+1)):a=e),t.removeAttribute(`hx-swap-oob`),t.removeAttribute(`data-hx-swap-oob`);let o=querySelectorAllExt(r,i,!1);return o.length?(forEach(o,function(e){let r,i=t.cloneNode(!0);r=getDocument().createDocumentFragment(),r.appendChild(i),isInlineSwap(a,e)||(r=asParentNode(i));let o={shouldSwap:!0,target:e,fragment:r};triggerEvent(e,`htmx:oobBeforeSwap`,o)&&(e=o.target,o.shouldSwap&&(handlePreservedElements(r),swapWithStyle(a,e,e,r,n),restorePreservedElements()),forEach(n.elts,function(e){triggerEvent(e,`htmx:oobAfterSwap`,o)}))}),t.parentNode.removeChild(t)):(t.parentNode.removeChild(t),triggerErrorEvent(getDocument().body,`htmx:oobErrorNoTarget`,{content:t,target:i})),e}function restorePreservedElements(){let e=find(`#--htmx-preserve-pantry--`);if(e){for(let t of[...e.children]){let e=find(`#`+t.id);e.parentNode.moveBefore(t,e),e.remove()}e.remove()}}function handlePreservedElements(e){forEach(findAll(e,`[hx-preserve], [data-hx-preserve]`),function(e){let t=getAttributeValue(e,`id`),n=getDocument().getElementById(t);if(n!=null){if(e.moveBefore){let e=find(`#--htmx-preserve-pantry--`);e??=(getDocument().body.insertAdjacentHTML(`afterend`,`<div id='--htmx-preserve-pantry--'></div>`),find(`#--htmx-preserve-pantry--`)),e.moveBefore(n,null)}else e.parentNode.replaceChild(n,e)}})}function handleAttributes(e,t,n){forEach(t.querySelectorAll(`[id]`),function(t){let r=getRawAttribute(t,`id`);if(r&&r.length>0){let i=asParentNode(e),a=i&&i.querySelector(CSS.escape(t.tagName)+`#`+CSS.escape(r));if(a&&a!==i){let e=t.cloneNode();cloneAttributes(t,a),n.tasks.push(function(){cloneAttributes(t,e)})}}})}function makeAjaxLoadTask(e){return function(){removeClassFromElement(e,htmx.config.addedClass),processNode(asElement(e)),processFocus(asParentNode(e)),triggerEvent(e,`htmx:load`)}}function processFocus(e){let t=`[autofocus]`;asHtmlElement(matches(e,t)?e:e.querySelector(t))?.focus()}function insertNodesBefore(e,t,n,r){for(handleAttributes(e,n,r);n.childNodes.length>0;){let i=n.firstChild;addClassToElement(asElement(i),htmx.config.addedClass),e.insertBefore(i,t),i.nodeType!==Node.TEXT_NODE&&i.nodeType!==Node.COMMENT_NODE&&r.tasks.push(makeAjaxLoadTask(i))}}function stringHash(e,t){let n=0;for(;n<e.length;)t=(t<<5)-t+e.charCodeAt(n++)|0;return t}function attributeHash(e){let t=0;for(let n=0;n<e.attributes.length;n++){let r=e.attributes[n];r.value&&(t=stringHash(r.name,t),t=stringHash(r.value,t))}return t}function deInitOnHandlers(e){let t=getInternalData(e);if(t.onHandlers){for(let n=0;n<t.onHandlers.length;n++){let r=t.onHandlers[n];removeEventListenerImpl(e,r.event,r.listener)}delete t.onHandlers}}function deInitNode(e){let t=getInternalData(e);t.timeout&&clearTimeout(t.timeout),t.listenerInfos&&forEach(t.listenerInfos,function(e){e.on&&removeEventListenerImpl(e.on,e.trigger,e.listener)}),deInitOnHandlers(e),forEach(Object.keys(t),function(e){e!==`firstInitCompleted`&&delete t[e]})}function cleanUpElement(e){triggerEvent(e,`htmx:beforeCleanupElement`),deInitNode(e),forEach(e.children,function(e){cleanUpElement(e)})}function swapOuterHTML(e,t,n){if(e.tagName===`BODY`)return swapInnerHTML(e,t,n);let r,i=e.previousSibling,a=parentElt(e);if(a){for(insertNodesBefore(a,e,t,n),r=i==null?a.firstChild:i.nextSibling,n.elts=n.elts.filter(function(t){return t!==e});r&&r!==e;)r instanceof Element&&n.elts.push(r),r=r.nextSibling;cleanUpElement(e),e.remove()}}function swapAfterBegin(e,t,n){return insertNodesBefore(e,e.firstChild,t,n)}function swapBeforeBegin(e,t,n){return insertNodesBefore(parentElt(e),e,t,n)}function swapBeforeEnd(e,t,n){return insertNodesBefore(e,null,t,n)}function swapAfterEnd(e,t,n){return insertNodesBefore(parentElt(e),e.nextSibling,t,n)}function swapDelete(e){cleanUpElement(e);let t=parentElt(e);if(t)return t.removeChild(e)}function swapInnerHTML(e,t,n){let r=e.firstChild;if(insertNodesBefore(e,r,t,n),r){for(;r.nextSibling;)cleanUpElement(r.nextSibling),e.removeChild(r.nextSibling);cleanUpElement(r),e.removeChild(r)}}function swapWithStyle(e,t,n,r,i){switch(e){case`none`:return;case`outerHTML`:swapOuterHTML(n,r,i);return;case`afterbegin`:swapAfterBegin(n,r,i);return;case`beforebegin`:swapBeforeBegin(n,r,i);return;case`beforeend`:swapBeforeEnd(n,r,i);return;case`afterend`:swapAfterEnd(n,r,i);return;case`delete`:swapDelete(n);return;default:var a=getExtensions(t);for(let t=0;t<a.length;t++){let o=a[t];try{let t=o.handleSwap(e,n,r,i);if(t){if(Array.isArray(t))for(let e=0;e<t.length;e++){let n=t[e];n.nodeType!==Node.TEXT_NODE&&n.nodeType!==Node.COMMENT_NODE&&i.tasks.push(makeAjaxLoadTask(n))}return}}catch(e){logError(e)}}e===`innerHTML`?swapInnerHTML(n,r,i):swapWithStyle(htmx.config.defaultSwapStyle,t,n,r,i)}}function findAndSwapPartials(e,t,n){var r=findAll(e,`template[hx]`);return forEach(r,function(e){var r=getRawAttribute(e,`type`);if(r===`partial`){var i=getAttributeValue(e,`hx-target`)||(e.id?`#`+CSS.escape(e.id):null);if(i){var a=getSwapSpecification(e,getAttributeValue(e,`hx-swap`)),o=querySelectorAllExt(n||getDocument().body,i,!1);o.length===0&&triggerErrorEvent(getDocument().body,`htmx:partialErrorNoTarget`,{template:e,targetSelector:i,sourceElement:n}),forEach(o,function(n){if(n=asElement(n),n){var r=e.content.cloneNode(!0);normalizeScriptTags(r);var i={shouldSwap:!0,target:n,fragment:r};if(!triggerEvent(n,`htmx:partialBeforeSwap`,i))return;n=i.target,i.shouldSwap&&swap(n,i.fragment,a,{contextElement:n,afterSwapCallback:function(){forEach(t.elts,function(e){triggerEvent(e,`htmx:partialAfterSwap`,i)})}})}})}}else triggerEvent(getDocument().body,`htmx:processTemplate`,{type:r,template:e,settleInfo:t,sourceElement:n});e.parentNode.removeChild(e)}),r.length>0}function findAndSwapOobElements(e,t,n){var r=findAll(e,`[hx-swap-oob], [data-hx-swap-oob]`);return forEach(r,function(e){if(htmx.config.allowNestedOobSwaps||e.parentElement===null){let r=getAttributeValue(e,`hx-swap-oob`);r!=null&&oobSwap(r,e,t,n)}else e.removeAttribute(`hx-swap-oob`),e.removeAttribute(`data-hx-swap-oob`)}),r.length>0}function swap(e,t,n,r){r||={};let i=null,a=null,o=function(){maybeCall(r.beforeSwapCallback),e=resolveTarget(e);let a=r.contextElement&&r.contextElement.isConnected?getRootNode(r.contextElement,!1):getDocument(),o=document.activeElement,s={};s={elt:o,start:o?o.selectionStart:null,end:o?o.selectionEnd:null};let c=makeSettleInfo(e);if(n.swapStyle===`textContent`)e.textContent=t;else{let i=typeof t==`string`?makeFragment(t):t;if(c.title=r.title||i.title,r.historyRequest&&(i=i.querySelector(`[hx-history-elt],[data-hx-history-elt]`)||i),r.selectOOB){let e=r.selectOOB.split(`,`);for(let t=0;t<e.length;t++){let n=e[t].split(`:`,2),r=n[0].trim();r.indexOf(`#`)===0&&(r=r.substring(1));let o=n[1]||`true`,s=i.querySelector(`#`+r);s&&oobSwap(o,s,c,a)}}findAndSwapOobElements(i,c,a),forEach(findAll(i,`template`),function(e){e.content&&findAndSwapOobElements(e.content,c,a)&&e.remove()});var l=findAndSwapPartials(i,c,r.contextElement||asElement(e));if(r.select){let e=getDocument().createDocumentFragment();forEach(i.querySelectorAll(r.select),function(t){e.appendChild(t)}),i=e}handlePreservedElements(i),l&&!i.childElementCount&&!i.textContent.trim()?c.elts=[asElement(e)]:swapWithStyle(n.swapStyle,r.contextElement,e,i,c),restorePreservedElements()}if(s.elt&&!bodyContains(s.elt)&&getRawAttribute(s.elt,`id`)){let e=document.getElementById(getRawAttribute(s.elt,`id`)),t={preventScroll:n.focusScroll===void 0?!htmx.config.defaultFocusScroll:!n.focusScroll};if(e){if(s.start&&e.setSelectionRange)try{e.setSelectionRange(s.start,s.end)}catch{}e.focus(t)}}removeClassFromElement(e,htmx.config.swappingClass),forEach(c.elts,function(e){e.classList&&addClassToElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSwap`,r.eventInfo)}),maybeCall(r.afterSwapCallback),n.ignoreTitle||handleTitle(c.title);let u=function(){if(forEach(c.tasks,function(e){e.call()}),forEach(c.elts,function(e){e.classList&&removeClassFromElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSettle`,r.eventInfo)}),r.anchor){let e=asElement(resolveTarget(`#`+r.anchor));e&&e.scrollIntoView({block:`start`,behavior:`auto`})}updateScrollState(c.elts,n),maybeCall(r.afterSettleCallback),maybeCall(i)};n.settleDelay>0?getWindow().setTimeout(u,n.settleDelay):u()},s=htmx.config.globalViewTransitions;n.hasOwnProperty(`transition`)&&(s=n.transition);let c=r.contextElement||getDocument();if(s&&triggerEvent(c,`htmx:beforeTransition`,r.eventInfo)&&typeof Promise<`u`&&document.startViewTransition){let e=new Promise(function(e,t){i=e,a=t}),t=o;o=function(){document.startViewTransition(function(){return t(),e})}}try{n?.swapDelay&&n.swapDelay>0?getWindow().setTimeout(o,n.swapDelay):o()}catch(e){throw triggerErrorEvent(c,`htmx:swapError`,r.eventInfo),maybeCall(a),e}}function handleTriggerHeader(e,t,n){let r=e.getResponseHeader(t);if(r.indexOf(`{`)===0){let e=parseJSON(r)||{};for(let t of Object.keys(e)){let r=e[t];isRawObject(r)?n=r.target===void 0?n:r.target:r={value:r},triggerEvent(n,t,r)}}else{let e=r.split(`,`);for(let t=0;t<e.length;t++)triggerEvent(n,e[t].trim(),[])}}const WHITESPACE=/\s/,WHITESPACE_OR_COMMA=/[\s,]/,SYMBOL_START=/[_$a-zA-Z]/,SYMBOL_CONT=/[_$a-zA-Z0-9]/,STRINGISH_START=[`"`,`'`,`/`],NOT_WHITESPACE=/[^\s]/,COMBINED_SELECTOR_START=/[{(]/,COMBINED_SELECTOR_END=/[})]/;function tokenizeString(e){let t=[],n=0;for(;n<e.length;){if(SYMBOL_START.exec(e.charAt(n))){for(var r=n;SYMBOL_CONT.exec(e.charAt(n+1));)n++;t.push(e.substring(r,n+1))}else if(STRINGISH_START.indexOf(e.charAt(n))!==-1){let i=e.charAt(n);var r=n;for(n++;n<e.length&&e.charAt(n)!==i;)e.charAt(n)===`\\`&&n++,n++;t.push(e.substring(r,n+1))}else{let r=e.charAt(n);t.push(r)}n++}return t}function isPossibleRelativeReference(e,t,n){return SYMBOL_START.exec(e.charAt(0))&&e!==`true`&&e!==`false`&&e!==`this`&&e!==n&&t!==`.`}function maybeGenerateConditional(e,t,n){if(t[0]===`[`){t.shift();let r=1,i=` return (function(`+n+`){ return (`,a=null;for(;t.length>0;){let o=t[0];if(o===`]`){if(r--,r===0){a===null&&(i+=`true`),t.shift(),i+=`)})`;try{let t=maybeEval(e,function(){return Function(i)()},function(){return!0});return t.source=i,t}catch(e){return triggerErrorEvent(getDocument().body,`htmx:syntax:error`,{error:e,source:i}),null}}}else o===`[`&&r++;isPossibleRelativeReference(o,a,n)?i+=`((`+n+`.`+o+`) ? (`+n+`.`+o+`) : (window.`+o+`))`:i+=o,a=t.shift()}}}function consumeUntil(e,t){let n=``;for(;e.length>0&&!t.test(e[0]);)n+=e.shift();return n}function consumeCSSSelector(e){let t;return e.length>0&&COMBINED_SELECTOR_START.test(e[0])?(e.shift(),t=consumeUntil(e,COMBINED_SELECTOR_END).trim(),e.shift()):t=consumeUntil(e,WHITESPACE_OR_COMMA),t}const INPUT_SELECTOR=`input, textarea, select`;function parseAndCacheTrigger(e,t,n){let r=[],i=tokenizeString(t);do{consumeUntil(i,NOT_WHITESPACE);let t=i.length,n=consumeUntil(i,/[,\[\s]/);if(n!==``){if(n===`every`){let t={trigger:`every`};consumeUntil(i,NOT_WHITESPACE),t.pollInterval=parseInterval(consumeUntil(i,/[,\[\s]/)),consumeUntil(i,NOT_WHITESPACE);var a=maybeGenerateConditional(e,i,`event`);a&&(t.eventFilter=a),r.push(t)}else{let t={trigger:n};var a=maybeGenerateConditional(e,i,`event`);for(a&&(t.eventFilter=a),consumeUntil(i,NOT_WHITESPACE);i.length>0&&i[0]!==`,`;){let n=i.shift();if(n===`changed`)t.changed=!0;else if(n===`once`)t.once=!0;else if(n===`consume`)t.consume=!0;else if(n===`delay`&&i[0]===`:`)i.shift(),t.delay=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA));else if(n===`from`&&i[0]===`:`){if(i.shift(),COMBINED_SELECTOR_START.test(i[0]))var o=consumeCSSSelector(i);else{var o=consumeUntil(i,WHITESPACE_OR_COMMA);if(o===`closest`||o===`find`||o===`next`||o===`previous`){i.shift();let e=consumeCSSSelector(i);e.length>0&&(o+=` `+e)}}t.from=o}else n===`target`&&i[0]===`:`?(i.shift(),t.target=consumeCSSSelector(i)):n===`throttle`&&i[0]===`:`?(i.shift(),t.throttle=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA))):n===`queue`&&i[0]===`:`?(i.shift(),t.queue=consumeUntil(i,WHITESPACE_OR_COMMA)):n===`root`&&i[0]===`:`?(i.shift(),t[n]=consumeCSSSelector(i)):n===`threshold`&&i[0]===`:`?(i.shift(),t[n]=consumeUntil(i,WHITESPACE_OR_COMMA)):triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()});consumeUntil(i,NOT_WHITESPACE)}r.push(t)}}i.length===t&&triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()}),consumeUntil(i,NOT_WHITESPACE)}while(i[0]===`,`&&i.shift());return n&&(n[t]=r),r}function getTriggerSpecs(e){let t=getAttributeValue(e,`hx-trigger`),n=[];if(t){let r=htmx.config.triggerSpecsCache;n=r&&r[t]||parseAndCacheTrigger(e,t,r)}return n.length>0?n:matches(e,`form`)?[{trigger:`submit`}]:matches(e,`input[type="button"], input[type="submit"]`)?[{trigger:`click`}]:matches(e,INPUT_SELECTOR)?[{trigger:`change`}]:[{trigger:`click`}]}function cancelPolling(e){getInternalData(e).cancelled=!0}function processPolling(e,t,n){let r=getInternalData(e);r.timeout=getWindow().setTimeout(function(){bodyContains(e)&&r.cancelled!==!0&&(maybeFilterEvent(n,e,makeEvent(`hx:poll:trigger`,{triggerSpec:n,target:e}))||t(e),processPolling(e,t,n))},n.pollInterval)}function isLocalLink(e){return location.hostname===e.hostname&&getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)!==0}function eltIsDisabled(e){return closest(e,htmx.config.disableSelector)}function boostElement(e,t,n){if(e instanceof HTMLAnchorElement&&isLocalLink(e)&&(e.target===``||e.target===`_self`)||e.tagName===`FORM`&&String(getRawAttribute(e,`method`)).toLowerCase()!==`dialog`){t.boosted=!0;let r,i;if(e.tagName===`A`)r=`get`,i=getRawAttribute(e,`href`);else{let t=getRawAttribute(e,`method`);r=t?t.toLowerCase():`get`,i=getRawAttribute(e,`action`),(i==null||i===``)&&(i=location.href),r===`get`&&i.includes(`?`)&&(i=i.replace(/\?[^#]+/,``))}n.forEach(function(n){addEventListener(e,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(r,i,n,t)},t,n,!0)})}}function shouldCancel(e,t){if(e.type===`submit`&&t.tagName===`FORM`)return!0;if(e.type===`click`){let e=t.closest(`input[type="submit"], button`);if(e&&e.form&&e.type===`submit`)return!0;let n=t.closest(`a`);if(n&&n.href&&!/^#.+/.test(n.getAttribute(`href`)))return!0}return!1}function ignoreBoostedAnchorCtrlClick(e,t){return getInternalData(e).boosted&&e instanceof HTMLAnchorElement&&t.type===`click`&&(t.ctrlKey||t.metaKey)}function maybeFilterEvent(e,t,n){let r=e.eventFilter;if(r)try{return r.call(t,n)!==!0}catch(e){let t=r.source;return triggerErrorEvent(getDocument().body,`htmx:eventFilter:error`,{error:e,source:t}),!0}return!1}function addEventListener(e,t,n,r,i){let a=getInternalData(e),o;o=r.from?querySelectorAllExt(e,r.from):[e],r.changed&&(`lastValue`in a||(a.lastValue=new WeakMap),o.forEach(function(e){a.lastValue.has(r)||a.lastValue.set(r,new WeakMap),a.lastValue.get(r).set(e,e.value)})),forEach(o,function(o){let s=function(n){if(!bodyContains(e)){o.removeEventListener(r.trigger,s);return}if(ignoreBoostedAnchorCtrlClick(e,n)||((i||shouldCancel(n,o))&&n.preventDefault(),maybeFilterEvent(r,e,n)))return;let c=getInternalData(n);if(c.triggerSpec=r,c.handledFor??=[],c.handledFor.indexOf(e)<0){if(c.handledFor.push(e),r.consume&&n.stopPropagation(),r.target&&n.target&&!matches(asElement(n.target),r.target))return;if(r.once){if(a.triggeredOnce)return;a.triggeredOnce=!0}if(r.changed){let e=n.target,t=e.value,i=a.lastValue.get(r);if(i.has(e)&&i.get(e)===t)return;i.set(e,t)}if(a.delayed&&clearTimeout(a.delayed),a.throttle)return;r.throttle>0?a.throttle||=(triggerEvent(e,`htmx:trigger`),t(e,n),getWindow().setTimeout(function(){a.throttle=null},r.throttle)):r.delay>0?a.delayed=getWindow().setTimeout(function(){triggerEvent(e,`htmx:trigger`),t(e,n)},r.delay):(triggerEvent(e,`htmx:trigger`),t(e,n))}};n.listenerInfos??=[],n.listenerInfos.push({trigger:r.trigger,listener:s,on:o}),o.addEventListener(r.trigger,s)})}let windowIsScrolling=!1,scrollHandler=null;function initScrollHandler(){scrollHandler||(scrollHandler=function(){windowIsScrolling=!0},window.addEventListener(`scroll`,scrollHandler),window.addEventListener(`resize`,scrollHandler),setInterval(function(){windowIsScrolling&&(windowIsScrolling=!1,forEach(getDocument().querySelectorAll(`[hx-trigger*='revealed'],[data-hx-trigger*='revealed']`),function(e){maybeReveal(e)}))},200))}function maybeReveal(e){!hasAttribute(e,`data-hx-revealed`)&&isScrolledIntoView(e)&&(e.setAttribute(`data-hx-revealed`,`true`),getInternalData(e).initHash?triggerEvent(e,`revealed`):e.addEventListener(`htmx:afterProcessNode`,function(){triggerEvent(e,`revealed`)},{once:!0}))}function loadImmediately(e,t,n,r){let i=function(){n.loaded||(n.loaded=!0,triggerEvent(e,`htmx:trigger`),t(e))};r>0?getWindow().setTimeout(i,r):i()}function processVerbs(e,t,n){let r=!1;return forEach(VERBS,function(i){if(hasAttribute(e,`hx-`+i)){let a=getAttributeValue(e,`hx-`+i);r=!0,t.path=a,t.verb=i,n.forEach(function(n){addTriggerHandler(e,n,t,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(i,a,n,t)})})}}),r}function addTriggerHandler(e,t,n,r){if(t.trigger===`revealed`)initScrollHandler(),addEventListener(e,r,n,t),maybeReveal(asElement(e));else if(t.trigger===`intersect`){let i={};t.root&&(i.root=querySelectorExt(e,t.root)),t.threshold&&(i.threshold=parseFloat(t.threshold)),new IntersectionObserver(function(t){for(let n=0;n<t.length;n++)if(t[n].isIntersecting){triggerEvent(e,`intersect`);break}},i).observe(asElement(e)),addEventListener(asElement(e),r,n,t)}else!n.firstInitCompleted&&t.trigger===`load`?maybeFilterEvent(t,e,makeEvent(`load`,{elt:e}))||loadImmediately(asElement(e),r,n,t.delay):t.pollInterval>0?(n.polling=!0,processPolling(asElement(e),r,t)):addEventListener(e,r,n,t)}function shouldProcessHxOn(e){let t=asElement(e);if(!t)return!1;let n=t.attributes;for(let e=0;e<n.length;e++){let t=n[e].name;if(startsWith(t,`hx-on:`)||startsWith(t,`data-hx-on:`)||startsWith(t,`hx-on-`)||startsWith(t,`data-hx-on-`))return!0}return!1}const HX_ON_QUERY=new XPathEvaluator().createExpression(`.//*[@*[ starts-with(name(), "hx-on:") or starts-with(name(), "data-hx-on:") or starts-with(name(), "hx-on-") or starts-with(name(), "data-hx-on-") ]]`);function processHXOnRoot(e,t){shouldProcessHxOn(e)&&t.push(asElement(e));let n=HX_ON_QUERY.evaluate(e),r=null;for(;r=n.iterateNext();)t.push(asElement(r))}function findHxOnWildcardElements(e){let t=[];if(e instanceof DocumentFragment)for(let n of e.childNodes)processHXOnRoot(n,t);else processHXOnRoot(e,t);return t}function findElementsToProcess(e){if(e.querySelectorAll){let n=`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost]`,r=[];for(let e of Object.keys(extensions)){let n=extensions[e];if(n.getSelectors){var t=n.getSelectors();t&&r.push(t)}}return e.querySelectorAll(VERB_SELECTOR+`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost], form, [type='submit'], [hx-ext], [data-hx-ext], [hx-trigger], [data-hx-trigger]`+r.flat().map(e=>`, `+e).join(``))}return[]}function maybeSetLastButtonClicked(e){let t=getTargetButton(e.target),n=getRelatedFormData(e);n&&(n.lastButtonClicked=t)}function maybeUnsetLastButtonClicked(e){let t=getRelatedFormData(e);t&&(t.lastButtonClicked=null)}function getTargetButton(e){return closest(asElement(e),`button, input[type='submit']`)}function getRelatedForm(e){return e.form||closest(e,`form`)}function getRelatedFormData(e){let t=getTargetButton(e.target);if(!t)return;let n=getRelatedForm(t);if(n)return getInternalData(n)}function initButtonTracking(e){e.addEventListener(`click`,maybeSetLastButtonClicked),e.addEventListener(`focusin`,maybeSetLastButtonClicked),e.addEventListener(`focusout`,maybeUnsetLastButtonClicked)}function addHxOnEventHandler(e,t,n){let r=getInternalData(e);Array.isArray(r.onHandlers)||(r.onHandlers=[]);let i,a=function(t){maybeEval(e,function(){eltIsDisabled(e)||(i||=Function(`event`,n),i.call(e,t))})};e.addEventListener(t,a),r.onHandlers.push({event:t,listener:a})}function processHxOnWildcard(e){deInitOnHandlers(e);for(let t=0;t<e.attributes.length;t++){let n=e.attributes[t].name,r=e.attributes[t].value;if(startsWith(n,`hx-on`)||startsWith(n,`data-hx-on`)){let t=n.indexOf(`-on`)+3,i=n.slice(t,t+1);if(i===`-`||i===`:`){let i=n.slice(t+1);startsWith(i,`:`)?i=`htmx`+i:startsWith(i,`-`)?i=`htmx:`+i.slice(1):startsWith(i,`htmx-`)&&(i=`htmx:`+i.slice(5)),addHxOnEventHandler(e,i,r)}}}}function initNode(e){triggerEvent(e,`htmx:beforeProcessNode`);let t=getInternalData(e),n=getTriggerSpecs(e);processVerbs(e,t,n)||(getClosestAttributeValue(e,`hx-boost`)===`true`?boostElement(e,t,n):hasAttribute(e,`hx-trigger`)&&n.forEach(function(n){addTriggerHandler(e,n,t,function(){})})),(e.tagName===`FORM`||getRawAttribute(e,`type`)===`submit`&&hasAttribute(e,`form`))&&initButtonTracking(e),t.firstInitCompleted=!0,triggerEvent(e,`htmx:afterProcessNode`)}function maybeDeInitAndHash(e){if(!(e instanceof Element))return!1;let t=getInternalData(e),n=attributeHash(e);return t.initHash!==n&&(deInitNode(e),t.initHash=n,!0)}function processNode(e){if(e=resolveTarget(e),eltIsDisabled(e)){cleanUpElement(e);return}let t=[];maybeDeInitAndHash(e)&&t.push(e),forEach(findElementsToProcess(e),function(e){eltIsDisabled(e)?cleanUpElement(e):maybeDeInitAndHash(e)&&t.push(e)}),forEach(findHxOnWildcardElements(e),processHxOnWildcard),forEach(t,initNode)}function kebabEventName(e){return e.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase()}function makeEvent(e,t){return new CustomEvent(e,{bubbles:!0,cancelable:!0,composed:!0,detail:t})}function triggerErrorEvent(e,t,n){triggerEvent(e,t,mergeObjects({error:t},n))}function ignoreEventForLogging(e){return e===`htmx:afterProcessNode`}function withExtensions(e,t,n){forEach(getExtensions(e,[],n),function(e){try{t(e)}catch(e){logError(e)}})}function logError(e){console.error(e)}function triggerEvent(e,t,n){e=resolveTarget(e),n??={},n.elt=e;let r=makeEvent(t,n);htmx.logger&&!ignoreEventForLogging(t)&&htmx.logger(e,t,n),n.error&&(logError(n.error+(n.target?`, `+n.target:``)),triggerEvent(e,`htmx:error`,{errorInfo:n}));let i=e.dispatchEvent(r),a=kebabEventName(t);if(i&&a!==t){let t=makeEvent(a,r.detail);i&&=e.dispatchEvent(t)}return withExtensions(asElement(e),function(e){i=i&&e.onEvent(t,r)!==!1&&!r.defaultPrevented}),i}let currentPathForHistory;function setCurrentPathForHistory(e){currentPathForHistory=e,canAccessLocalStorage()&&sessionStorage.setItem(`htmx-current-path-for-history`,e)}setCurrentPathForHistory(location.pathname+location.search);function getHistoryElement(){return getDocument().querySelector(`[hx-history-elt],[data-hx-history-elt]`)||getDocument().body}function saveToHistoryCache(e,t){if(!canAccessLocalStorage())return;let n=cleanInnerHtmlForHistory(t),r=getDocument().title,i=window.scrollY;if(htmx.config.historyCacheSize<=0){sessionStorage.removeItem(`htmx-history-cache`);return}e=normalizePath(e);let a=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let t=0;t<a.length;t++)if(a[t].url===e){a.splice(t,1);break}let o={url:e,content:n,title:r,scroll:i};for(triggerEvent(getDocument().body,`htmx:historyItemCreated`,{item:o,cache:a}),a.push(o);a.length>htmx.config.historyCacheSize;)a.shift();for(;a.length>0;)try{sessionStorage.setItem(`htmx-history-cache`,JSON.stringify(a));break}catch(e){triggerErrorEvent(getDocument().body,`htmx:historyCacheError`,{cause:e,cache:a}),a.shift()}}function getCachedHistory(e){if(!canAccessLocalStorage())return null;e=normalizePath(e);let t=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let n=0;n<t.length;n++)if(t[n].url===e)return t[n];return null}function cleanInnerHtmlForHistory(e){let t=htmx.config.requestClass,n=e.cloneNode(!0);return forEach(findAll(n,`.`+t),function(e){removeClassFromElement(e,t)}),forEach(findAll(n,`[data-disabled-by-htmx]`),function(e){e.removeAttribute(`disabled`)}),n.innerHTML}function saveCurrentPageToHistory(){let e=getHistoryElement(),t=currentPathForHistory;canAccessLocalStorage()&&(t=sessionStorage.getItem(`htmx-current-path-for-history`)),t||=location.pathname+location.search,getDocument().querySelector(`[hx-history="false" i],[data-hx-history="false" i]`)||(triggerEvent(getDocument().body,`htmx:beforeHistorySave`,{path:t,historyElt:e}),saveToHistoryCache(t,e)),htmx.config.historyEnabled&&history.replaceState({htmx:!0},getDocument().title,location.href)}function pushUrlIntoHistory(e){htmx.config.getCacheBusterParam&&(e=e.replace(/org\.htmx\.cache-buster=[^&]*&?/,``),(endsWith(e,`&`)||endsWith(e,`?`))&&(e=e.slice(0,-1))),htmx.config.historyEnabled&&history.pushState({htmx:!0},``,e),setCurrentPathForHistory(e)}function replaceUrlInHistory(e){htmx.config.historyEnabled&&history.replaceState({htmx:!0},``,e),setCurrentPathForHistory(e)}function settleImmediately(e){forEach(e,function(e){e.call(void 0)})}function loadHistoryFromServer(e){let t=new XMLHttpRequest,n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0},r={path:e,xhr:t,historyElt:getHistoryElement(),swapSpec:n};t.open(`GET`,e,!0),htmx.config.historyRestoreAsHxRequest&&t.setRequestHeader(`HX-Request`,`true`),t.setRequestHeader(`HX-History-Restore-Request`,`true`),t.setRequestHeader(`HX-Current-URL`,location.href),t.onload=function(){this.status>=200&&this.status<400?(r.response=this.response,triggerEvent(getDocument().body,`htmx:historyCacheMissLoad`,r),swap(r.historyElt,r.response,n,{contextElement:r.historyElt,historyRequest:!0}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,{path:e,cacheMiss:!0,serverResponse:r.response})):triggerErrorEvent(getDocument().body,`htmx:historyCacheMissLoadError`,r)},triggerEvent(getDocument().body,`htmx:historyCacheMiss`,r)&&t.send()}function restoreHistory(e){saveCurrentPageToHistory(),e||=location.pathname+location.search;let t=getCachedHistory(e);if(t){let n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0,scroll:t.scroll},r={path:e,item:t,historyElt:getHistoryElement(),swapSpec:n};triggerEvent(getDocument().body,`htmx:historyCacheHit`,r)&&(swap(r.historyElt,t.content,n,{contextElement:r.historyElt,title:t.title}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,r))}else htmx.config.refreshOnHistoryMiss?htmx.location.reload(!0):loadHistoryFromServer(e)}function addRequestIndicatorClasses(e){let t=findAttributeTargets(e,`hx-indicator`);return t??=[e],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,addClassToElement(e,htmx.config.requestClass)}),t}function disableElements(e){let t=findAttributeTargets(e,`hx-disabled-elt`);return t??=[],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,e.hasAttribute(`disabled`)||(e.setAttribute(`disabled`,``),e.setAttribute(`data-disabled-by-htmx`,``))}),t}function removeRequestIndicators(e,t){forEach(e.concat(t),function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||1)-1}),forEach(e,function(e){getInternalData(e).requestCount===0&&removeClassFromElement(e,htmx.config.requestClass)}),forEach(t,function(e){getInternalData(e).requestCount===0&&e.hasAttribute(`data-disabled-by-htmx`)&&(e.removeAttribute(`disabled`),e.removeAttribute(`data-disabled-by-htmx`))})}function haveSeenNode(e,t){for(let n=0;n<e.length;n++)if(e[n].isSameNode(t))return!0;return!1}function shouldInclude(e){let t=e;return t.name===``||t.name==null||t.disabled||closest(t,`fieldset[disabled]`)||t.type===`button`||t.type===`submit`||t.tagName===`image`||t.tagName===`reset`||t.tagName===`file`?!1:t.type===`checkbox`||t.type===`radio`?t.checked:!0}function addValueToFormData(e,t,n){e!=null&&t!=null&&(Array.isArray(t)?t.forEach(function(t){n.append(e,t)}):n.append(e,t))}function removeValueFromFormData(e,t,n){if(e!=null&&t!=null){let r=n.getAll(e);r=Array.isArray(t)?r.filter(e=>t.indexOf(e)<0):r.filter(e=>e!==t),n.delete(e),forEach(r,t=>n.append(e,t))}}function getValueFromInput(e){return e instanceof HTMLSelectElement&&e.multiple?toArray(e.querySelectorAll(`option:checked`)).map(function(e){return e.value}):e instanceof HTMLInputElement&&e.files?toArray(e.files):e.value}function processInputValue(e,t,n,r,i){r==null||haveSeenNode(e,r)||(e.push(r),shouldInclude(r)&&(addValueToFormData(getRawAttribute(r,`name`),getValueFromInput(r),t),i&&validateElement(r,n)),r instanceof HTMLFormElement&&(forEach(r.elements,function(r){e.indexOf(r)>=0?removeValueFromFormData(r.name,getValueFromInput(r),t):e.push(r),i&&validateElement(r,n)}),new FormData(r).forEach(function(e,n){e instanceof File&&e.name===``||addValueToFormData(n,e,t)})))}function validateElement(e,t){let n=e;n.willValidate&&(triggerEvent(n,`htmx:validation:validate`),n.checkValidity()||(triggerEvent(n,`htmx:validation:failed`,{message:n.validationMessage,validity:n.validity})&&!t.length&&htmx.config.reportValidityOfForms&&n.reportValidity(),t.push({elt:n,message:n.validationMessage,validity:n.validity})))}function overrideFormData(e,t){for(let n of t.keys())e.delete(n);return t.forEach(function(t,n){e.append(n,t)}),e}function getInputValues(e,t){let n=[],r=new FormData,i=new FormData,a=[],o=getInternalData(e);o.lastButtonClicked&&!bodyContains(o.lastButtonClicked)&&(o.lastButtonClicked=null);let s=e instanceof HTMLFormElement&&e.noValidate!==!0||getAttributeValue(e,`hx-validate`)===`true`;if(o.lastButtonClicked&&(s&&=o.lastButtonClicked.formNoValidate!==!0),t!==`get`&&processInputValue(n,i,a,getRelatedForm(e),s),processInputValue(n,r,a,e,s),o.lastButtonClicked||e.tagName===`BUTTON`||e.tagName===`INPUT`&&getRawAttribute(e,`type`)===`submit`){let t=o.lastButtonClicked||e;addValueToFormData(getRawAttribute(t,`name`),t.value,i)}return forEach(findAttributeTargets(e,`hx-include`),function(e){processInputValue(n,r,a,asElement(e),s),matches(e,`form`)||forEach(asParentNode(e).querySelectorAll(INPUT_SELECTOR),function(e){processInputValue(n,r,a,e,s)})}),overrideFormData(r,i),{errors:a,formData:r,values:formDataProxy(r)}}function appendParam(e,t,n){e!==``&&(e+=`&`),String(n)===`[object Object]`&&(n=JSON.stringify(n));let r=encodeURIComponent(n);return e+=encodeURIComponent(t)+`=`+r,e}function urlEncode(e){e=formDataFromObject(e);let t=``;return e.forEach(function(e,n){t=appendParam(t,n,e)}),t}function getHeaders(e,t,n){let r={"HX-Request":`true`,"HX-Trigger":getRawAttribute(e,`id`),"HX-Trigger-Name":getRawAttribute(e,`name`),"HX-Target":getAttributeValue(t,`id`),"HX-Current-URL":location.href};return getValuesForElement(e,`hx-headers`,!1,r),n!==void 0&&(r[`HX-Prompt`]=n),getInternalData(e).boosted&&(r[`HX-Boosted`]=`true`),r}function filterValues(e,t){let n=getClosestAttributeValue(t,`hx-params`);if(n){if(n===`none`)return new FormData;if(n===`*`)return e;if(n.indexOf(`not `)===0)return forEach(n.slice(4).split(`,`),function(t){t=t.trim(),e.delete(t)}),e;{let t=new FormData;return forEach(n.split(`,`),function(n){n=n.trim(),e.has(n)&&e.getAll(n).forEach(function(e){t.append(n,e)})}),t}}return e}function isAnchorLink(e){return!!getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)>=0}function getSwapSpecification(e,t){let n=t||getClosestAttributeValue(e,`hx-swap`),r={swapStyle:getInternalData(e).boosted?`innerHTML`:htmx.config.defaultSwapStyle,swapDelay:htmx.config.defaultSwapDelay,settleDelay:htmx.config.defaultSettleDelay};if(htmx.config.scrollIntoViewOnBoost&&getInternalData(e).boosted&&!isAnchorLink(e)&&(r.show=`top`),n){let e=splitOnWhitespace(n);if(e.length>0)for(let t=0;t<e.length;t++){let n=e[t];if(n.indexOf(`swap:`)===0)r.swapDelay=parseInterval(n.slice(5));else if(n.indexOf(`settle:`)===0)r.settleDelay=parseInterval(n.slice(7));else if(n.indexOf(`transition:`)===0)r.transition=n.slice(11)===`true`;else if(n.indexOf(`ignoreTitle:`)===0)r.ignoreTitle=n.slice(12)===`true`;else if(n.indexOf(`scroll:`)===0){var i=n.slice(7).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.scroll=e,r.scrollTarget=a}else if(n.indexOf(`show:`)===0){var i=n.slice(5).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.show=e,r.showTarget=a}else n.indexOf(`focus-scroll:`)===0?r.focusScroll=n.slice(13)==`true`:t==0?r.swapStyle=n:logError(`Unknown modifier in hx-swap: `+n)}}return r}function usesFormData(e){return getClosestAttributeValue(e,`hx-encoding`)===`multipart/form-data`||matches(e,`form`)&&getRawAttribute(e,`enctype`)===`multipart/form-data`}function encodeParamsForBody(e,t,n){let r=null;return withExtensions(t,function(i){r??=i.encodeParameters(e,n,t)}),r??(usesFormData(t)?overrideFormData(new FormData,formDataFromObject(n)):urlEncode(n))}function makeSettleInfo(e){return{tasks:[],elts:[e]}}function updateScrollState(e,t){let n=e[0],r=e[e.length-1];if(t.scroll){var i=null;t.scrollTarget&&(i=asElement(querySelectorExt(n,t.scrollTarget))),t.scroll===`top`&&(n||i)&&(i||=n,i.scrollTop=0),t.scroll===`bottom`&&(r||i)&&(i||=r,i.scrollTop=i.scrollHeight),typeof t.scroll==`number`&&getWindow().setTimeout(function(){window.scrollTo(0,t.scroll)},0)}if(t.show){var i=null;if(t.showTarget){let e=t.showTarget;t.showTarget===`window`&&(e=`body`),i=asElement(querySelectorExt(n,e))}t.show===`top`&&(n||i)&&(i||=n,i.scrollIntoView({block:`start`,behavior:htmx.config.scrollBehavior})),t.show===`bottom`&&(r||i)&&(i||=r,i.scrollIntoView({block:`end`,behavior:htmx.config.scrollBehavior}))}}function getValuesForElement(e,t,n,r,i){if(r??={},e==null)return r;let a=getAttributeValue(e,t);if(a){let t=a.trim(),o=n;if(t===`unset`)return null;t.indexOf(`javascript:`)===0?(t=t.slice(11),o=!0):t.indexOf(`js:`)===0&&(t=t.slice(3),o=!0),t.indexOf(`{`)!==0&&(t=`{`+t+`}`);let s;s=o?maybeEval(e,function(){return i?Function(`event`,`return (`+t+`)`).call(e,i):Function(`return (`+t+`)`).call(e)},{}):parseJSON(t);for(let e of Object.keys(s))r[e]??(r[e]=s[e])}return getValuesForElement(asElement(parentElt(e)),t,n,r,i)}function maybeEval(e,t,n){return htmx.config.allowEval?t():(triggerErrorEvent(e,`htmx:evalDisallowedError`),n)}function getHXVarsForElement(e,t,n){return getValuesForElement(e,`hx-vars`,!0,n,t)}function getHXValsForElement(e,t,n){return getValuesForElement(e,`hx-vals`,!1,n,t)}function getExpressionVars(e,t){return mergeObjects(getHXVarsForElement(e,t),getHXValsForElement(e,t))}function safelySetHeaderValue(e,t,n){if(n!==null)try{e.setRequestHeader(t,n)}catch{e.setRequestHeader(t,encodeURIComponent(n)),e.setRequestHeader(t+`-URI-AutoEncoded`,`true`)}}function getPathFromResponse(e){if(e.responseURL)try{let t=new URL(e.responseURL);return t.pathname+t.search}catch{triggerErrorEvent(getDocument().body,`htmx:badResponseUrl`,{url:e.responseURL})}}function hasHeader(e,t){return e.getResponseHeader(t)!==null}function ajaxHelper(e,t,n){if(e=e.toLowerCase(),n){if(n instanceof Element||typeof n==`string`)return issueAjaxRequest(e,t,null,null,{targetOverride:resolveTarget(n)||DUMMY_ELT,returnPromise:!0});{let r=resolveTarget(n.target);return(n.target&&!r||n.source&&!r&&!resolveTarget(n.source))&&(r=DUMMY_ELT),issueAjaxRequest(e,t,resolveTarget(n.source),n.event,{handler:n.handler,headers:n.headers,values:n.values,targetOverride:r,swapOverride:n.swap,select:n.select,returnPromise:!0,push:n.push,replace:n.replace,selectOOB:n.selectOOB})}}return issueAjaxRequest(e,t,null,null,{returnPromise:!0})}function hierarchyForElt(e){let t=[];for(;e;)t.push(e),e=e.parentElement;return t}function verifyPath(e,t,n){let r=new URL(t,location.protocol===`about:`?window.origin:location.href),i=(location.protocol===`about:`?window.origin:location.origin)===r.origin;return htmx.config.selfRequestsOnly&&!i?!1:triggerEvent(e,`htmx:validateUrl`,mergeObjects({url:r,sameHost:i},n))}function formDataFromObject(e){if(e instanceof FormData)return e;let t=new FormData;for(let n of Object.keys(e))e[n]&&typeof e[n].forEach==`function`?e[n].forEach(function(e){t.append(n,e)}):typeof e[n]==`object`&&!(e[n]instanceof Blob)?t.append(n,JSON.stringify(e[n])):t.append(n,e[n]);return t}function formDataArrayProxy(e,t,n){return new Proxy(n,{get:function(n,r){return typeof r==`number`?n[r]:r===`length`?n.length:r===`push`?function(r){n.push(r),e.append(t,r)}:typeof n[r]==`function`?function(){n[r].apply(n,arguments),e.delete(t),n.forEach(function(n){e.append(t,n)})}:n[r]&&n[r].length===1?n[r][0]:n[r]},set:function(n,r,i){return n[r]=i,e.delete(t),n.forEach(function(n){e.append(t,n)}),!0}})}function formDataProxy(e){return new Proxy(e,{get:function(t,n){if(typeof n==`symbol`){let r=Reflect.get(t,n);return typeof r==`function`?function(){return r.apply(e,arguments)}:r}if(n===`toJSON`)return()=>Object.fromEntries(e);if(n in t&&typeof t[n]==`function`)return function(){return e[n].apply(e,arguments)};let r=e.getAll(n);if(r.length!==0)return r.length===1?r[0]:formDataArrayProxy(t,n,r)},set:function(e,t,n){return typeof t==`string`&&(e.delete(t),n&&typeof n.forEach==`function`?n.forEach(function(n){e.append(t,n)}):typeof n==`object`&&!(n instanceof Blob)?e.append(t,JSON.stringify(n)):e.append(t,n),!0)},deleteProperty:function(e,t){return typeof t==`string`&&e.delete(t),!0},ownKeys:function(e){return Reflect.ownKeys(Object.fromEntries(e))},getOwnPropertyDescriptor:function(e,t){return Reflect.getOwnPropertyDescriptor(Object.fromEntries(e),t)}})}function issueAjaxRequest(e,t,n,r,i,a){let o=null,s=null;if(i??={},i.returnPromise&&typeof Promise<`u`)var c=new Promise(function(e,t){o=e,s=t});n??=getDocument().body;let l=i.handler||handleAjaxResponse,u=i.select||null;if(!bodyContains(n))return maybeCall(o),c;let d=i.targetOverride||asElement(getTarget(n));if(d==null||d==DUMMY_ELT)return triggerErrorEvent(n,`htmx:targetError`,{target:getClosestAttributeValue(n,`hx-target`)}),maybeCall(s),c;let f=getInternalData(n),p=f.lastButtonClicked;if(p){let n=getRawAttribute(p,`formaction`);n!=null&&(t=n);let r=getRawAttribute(p,`formmethod`);if(r!=null){if(VERBS.includes(r.toLowerCase()))e=r;else return maybeCall(o),c}}let m=getClosestAttributeValue(n,`hx-confirm`);if(a===void 0&&triggerEvent(n,`htmx:confirm`,{target:d,elt:n,path:t,verb:e,triggeringEvent:r,etc:i,issueRequest:function(a){return issueAjaxRequest(e,t,n,r,i,!!a)},question:m})===!1)return maybeCall(o),c;let h=n,g=getClosestAttributeValue(n,`hx-sync`),_=null,v=!1;if(g){let e=g.split(`:`),t=e[0].trim();if(h=t===`this`?findThisElement(n,`hx-sync`):asElement(querySelectorExt(n,t)),g=(e[1]||`drop`).trim(),f=getInternalData(h),g===`drop`&&f.xhr&&f.abortable!==!0)return maybeCall(o),c;if(g===`abort`){if(f.xhr)return maybeCall(o),c;v=!0}else g===`replace`?triggerEvent(h,`htmx:abort`):g.indexOf(`queue`)===0&&(_=(g.split(` `)[1]||`last`).trim())}if(f.xhr){if(f.abortable)triggerEvent(h,`htmx:abort`);else{if(_==null){if(r){let e=getInternalData(r);e&&e.triggerSpec&&e.triggerSpec.queue&&(_=e.triggerSpec.queue)}_??=`last`}return f.queuedRequests??(f.queuedRequests=[]),_===`first`&&f.queuedRequests.length===0||_===`all`?f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)}):_===`last`&&(f.queuedRequests=[],f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)})),maybeCall(o),c}}let y=new XMLHttpRequest;f.xhr=y,f.abortable=v;let b=function(){f.xhr=null,f.abortable=!1,f.queuedRequests!=null&&f.queuedRequests.length>0&&f.queuedRequests.shift()()},x=getClosestAttributeValue(n,`hx-prompt`);if(x){var S=prompt(x);if(S===null||!triggerEvent(n,`htmx:prompt`,{prompt:S,target:d}))return maybeCall(o),b(),c}if(m&&!a&&!confirm(m))return maybeCall(o),b(),c;let C=getHeaders(n,d,S);e!==`get`&&!usesFormData(n)&&(C[`Content-Type`]=`application/x-www-form-urlencoded`),i.headers&&(C=mergeObjects(C,i.headers));let w=getInputValues(n,e),T=w.errors,E=w.formData;i.values&&overrideFormData(E,formDataFromObject(i.values));let D=overrideFormData(E,formDataFromObject(getExpressionVars(n,r))),O=filterValues(D,n);htmx.config.getCacheBusterParam&&e===`get`&&O.set(`org.htmx.cache-buster`,getRawAttribute(d,`id`)||`true`),(t==null||t===``)&&(t=location.href);let k=getValuesForElement(n,`hx-request`),A=getInternalData(n).boosted,j=htmx.config.methodsThatUseUrlParams.indexOf(e)>=0,M={boosted:A,useUrlParams:j,formData:O,parameters:formDataProxy(O),unfilteredFormData:D,unfilteredParameters:formDataProxy(D),headers:C,elt:n,target:d,verb:e,errors:T,withCredentials:i.credentials||k.credentials||htmx.config.withCredentials,timeout:i.timeout||k.timeout||htmx.config.timeout,path:t,triggeringEvent:r};if(!triggerEvent(n,`htmx:configRequest`,M))return maybeCall(o),b(),c;if(t=M.path,e=M.verb,C=M.headers,O=formDataFromObject(M.parameters),T=M.errors,j=M.useUrlParams,T&&T.length>0)return triggerEvent(n,`htmx:validation:halted`,M),maybeCall(o),b(),c;let N=t.split(`#`),P=N[0],F=N[1],I=t;if(j&&(I=P,O.keys().next().done||(I.indexOf(`?`)<0?I+=`?`:I+=`&`,I+=urlEncode(O),F&&(I+=`#`+F))),!verifyPath(n,I,M))return triggerErrorEvent(n,`htmx:invalidPath`,M),maybeCall(s),b(),c;if(y.open(e.toUpperCase(),I,!0),y.overrideMimeType(`text/html`),y.withCredentials=M.withCredentials,y.timeout=M.timeout,!k.noHeaders)for(let e of Object.keys(C))safelySetHeaderValue(y,e,C[e]);let L={xhr:y,target:d,requestConfig:M,etc:i,boosted:A,select:u,pathInfo:{requestPath:t,finalRequestPath:I,responsePath:null,anchor:F}};if(y.onload=function(){try{let e=hierarchyForElt(n);if(L.pathInfo.responsePath=getPathFromResponse(y),l(n,L),L.keepIndicators!==!0&&removeRequestIndicators(R,z),triggerEvent(n,`htmx:afterRequest`,L),triggerEvent(n,`htmx:afterOnLoad`,L),!bodyContains(n)){let t=null;for(;e.length>0&&t==null;){let n=e.shift();bodyContains(n)&&(t=n)}t&&(triggerEvent(t,`htmx:afterRequest`,L),triggerEvent(t,`htmx:afterOnLoad`,L))}maybeCall(o)}catch(e){throw triggerErrorEvent(n,`htmx:onLoadError`,mergeObjects({error:e},L)),e}finally{b()}},y.onerror=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendError`,L),maybeCall(s),b()},y.onabort=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendAbort`,L),maybeCall(s),b()},y.ontimeout=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:timeout`,L),maybeCall(s),b()},!triggerEvent(n,`htmx:beforeRequest`,L))return maybeCall(o),b(),c;var R=addRequestIndicatorClasses(n),z=disableElements(n);forEach([`loadstart`,`loadend`,`progress`,`abort`],function(e){forEach([y,y.upload],function(t){t.addEventListener(e,function(t){triggerEvent(n,`htmx:xhr:`+e,{lengthComputable:t.lengthComputable,loaded:t.loaded,total:t.total})})})}),triggerEvent(n,`htmx:beforeSend`,L);let B=j?null:encodeParamsForBody(y,n,O);return y.send(B),c}function determineHistoryUpdates(e,t){let n=t.xhr,r=null,i=null;if(hasHeader(n,`HX-Push`)?(r=n.getResponseHeader(`HX-Push`),i=`push`):hasHeader(n,`HX-Push-Url`)?(r=n.getResponseHeader(`HX-Push-Url`),i=`push`):hasHeader(n,`HX-Replace-Url`)&&(r=n.getResponseHeader(`HX-Replace-Url`),i=`replace`),r)return r===`false`?{}:{type:i,path:r};let a=t.pathInfo.finalRequestPath,o=t.pathInfo.responsePath,s=t.etc.push||getClosestAttributeValue(e,`hx-push-url`),c=t.etc.replace||getClosestAttributeValue(e,`hx-replace-url`);c===`false`&&(c=null);let l=getInternalData(e).boosted,u=null,d=null;return s?(u=`push`,d=s):c?(u=`replace`,d=c):l&&(u=`push`,d=o||a),d?d===`false`?{}:(d===`true`&&(d=o||a),t.pathInfo.anchor&&d.indexOf(`#`)===-1&&(d=d+`#`+t.pathInfo.anchor),{type:u,path:d}):{}}function codeMatches(e,t){return new RegExp(e.code).test(t.toString(10))}function resolveResponseHandling(e){for(var t=0;t<htmx.config.responseHandling.length;t++){var n=htmx.config.responseHandling[t];if(codeMatches(n,e.status))return n}return{swap:!1}}function handleTitle(e){if(e){let t=find(`title`);t?t.textContent=e:window.document.title=e}}function resolveRetarget(e,t){if(t===`this`)return e;let n=asElement(querySelectorExt(e,t));if(n==null)throw triggerErrorEvent(e,`htmx:targetError`,{target:t}),Error(`Invalid re-target ${t}`);return n}function handleAjaxResponse(e,t){let n=t.xhr,r=t.target,i=t.etc,a=t.select;if(!triggerEvent(e,`htmx:beforeOnLoad`,t))return;if(hasHeader(n,`HX-Trigger`)&&handleTriggerHeader(n,`HX-Trigger`,e),hasHeader(n,`HX-Location`)){let e=n.getResponseHeader(`HX-Location`);var o={};e.indexOf(`{`)===0&&(o=parseJSON(e),e=o.path,delete o.path),o.push=o.push??`true`,ajaxHelper(`get`,e,o);return}let s=hasHeader(n,`HX-Refresh`)&&n.getResponseHeader(`HX-Refresh`)===`true`;if(hasHeader(n,`HX-Redirect`)){t.keepIndicators=!0,htmx.location.href=n.getResponseHeader(`HX-Redirect`),s&&htmx.location.reload();return}if(s){t.keepIndicators=!0,htmx.location.reload();return}let c=determineHistoryUpdates(e,t),l=resolveResponseHandling(n),u=l.swap,d=!!l.error,f=htmx.config.ignoreTitle||l.ignoreTitle,p=l.select;l.target&&(t.target=resolveRetarget(e,l.target));var m=i.swapOverride;m==null&&l.swapOverride&&(m=l.swapOverride),hasHeader(n,`HX-Retarget`)&&(t.target=resolveRetarget(e,n.getResponseHeader(`HX-Retarget`))),hasHeader(n,`HX-Reswap`)&&(m=n.getResponseHeader(`HX-Reswap`));var h=n.response,g=mergeObjects({shouldSwap:u,serverResponse:h,isError:d,ignoreTitle:f,selectOverride:p,swapOverride:m},t);if((!l.event||triggerEvent(r,l.event,g))&&triggerEvent(r,`htmx:beforeSwap`,g)){if(r=g.target,h=g.serverResponse,d=g.isError,f=g.ignoreTitle,p=g.selectOverride,m=g.swapOverride,t.target=r,t.failed=d,t.successful=!d,g.shouldSwap){n.status===286&&cancelPolling(e),withExtensions(e,function(t){h=t.transformResponse(h,n,e)}),c.type&&saveCurrentPageToHistory();var _=getSwapSpecification(e,m);_.hasOwnProperty(`ignoreTitle`)||(_.ignoreTitle=f),addClassToElement(r,htmx.config.swappingClass),a&&(p=a),hasHeader(n,`HX-Reselect`)&&(p=n.getResponseHeader(`HX-Reselect`));let o=i.selectOOB||getClosestAttributeValue(e,`hx-select-oob`),s=getClosestAttributeValue(e,`hx-select`);swap(r,h,_,{select:p===`unset`?null:p||s,selectOOB:o,eventInfo:t,anchor:t.pathInfo.anchor,contextElement:e,afterSwapCallback:function(){if(hasHeader(n,`HX-Trigger-After-Swap`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Swap`,t)}},afterSettleCallback:function(){if(hasHeader(n,`HX-Trigger-After-Settle`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Settle`,t)}},beforeSwapCallback:function(){c.type&&(triggerEvent(getDocument().body,`htmx:beforeHistoryUpdate`,mergeObjects({history:c},t)),c.type===`push`?(pushUrlIntoHistory(c.path),triggerEvent(getDocument().body,`htmx:pushedIntoHistory`,{path:c.path})):(replaceUrlInHistory(c.path),triggerEvent(getDocument().body,`htmx:replacedInHistory`,{path:c.path})))}})}d&&triggerErrorEvent(e,`htmx:responseError`,mergeObjects({error:`Response Status Error Code `+n.status+` from `+t.pathInfo.requestPath},t))}}const extensions={};function extensionBase(){return{init:function(e){return null},getSelectors:function(){return null},onEvent:function(e,t){return!0},transformResponse:function(e,t,n){return e},isInlineSwap:function(e){return!1},handleSwap:function(e,t,n,r){return!1},encodeParameters:function(e,t,n){return null}}}function defineExtension(e,t){t.init&&t.init(internalAPI),extensions[e]=mergeObjects(extensionBase(),t)}function removeExtension(e){delete extensions[e]}function getExtensions(e,t,n){if(t??=[],e==null)return t;n??=[];let r=getAttributeValue(e,`hx-ext`);return r&&forEach(r.split(`,`),function(e){if(e=e.replace(/ /g,``),e.slice(0,7)==`ignore:`)n.push(e.slice(7));else if(n.indexOf(e)<0){let n=extensions[e];n&&t.indexOf(n)<0&&t.push(n)}}),getExtensions(asElement(parentElt(e)),t,n)}var isReady=!1;getDocument().addEventListener(`DOMContentLoaded`,function(){isReady=!0});function ready(e){isReady||getDocument().readyState===`complete`?e():getDocument().addEventListener(`DOMContentLoaded`,e)}function insertIndicatorStyles(){if(htmx.config.includeIndicatorStyles!==!1){let e=htmx.config.inlineStyleNonce?` nonce="${htmx.config.inlineStyleNonce}"`:``,t=htmx.config.indicatorClass,n=htmx.config.requestClass;getDocument().head.insertAdjacentHTML(`beforeend`,`<style${e}>.${t}{opacity:0;visibility: hidden} .${n} .${t}, .${n}.${t}{opacity:1;visibility: visible;transition: opacity 200ms ease-in}</style>`)}}function getMetaConfig(){let e=getDocument().querySelector(`meta[name="htmx-config"]`);return e?parseJSON(e.content):null}function mergeMetaConfig(){let e=getMetaConfig();e&&(htmx.config=mergeObjects(htmx.config,e))}return ready(function(){mergeMetaConfig(),insertIndicatorStyles();let e=getDocument().body;processNode(e);let t=getDocument().querySelectorAll(`[hx-trigger='restored'],[data-hx-trigger='restored']`);e.addEventListener(`htmx:abort`,function(e){let t=getInternalData(e.detail.elt||e.target);t&&t.xhr&&t.xhr.abort()});let n=window.onpopstate?window.onpopstate.bind(window):null;window.onpopstate=function(e){e.state&&e.state.htmx?(restoreHistory(),forEach(t,function(e){triggerEvent(e,`htmx:restored`,{document:getDocument(),triggerEvent})})):n&&n(e)},getWindow().setTimeout(function(){triggerEvent(e,`htmx:load`,{}),e=null},0)}),htmx})();async function searchZhihuInternal(e){let t=loadLlmConfig();try{let n=await fetch(`/api/zhihu-search`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({query:e,accessSecret:t.zhihuSecret||``})});if(!n.ok)return[];let r=await n.json();return r.ok&&Array.isArray(r.items)?r.items:[]}catch{return[]}}var STORAGE_KEY$1=`zb-llm-config-v3`;function loadLlmConfig(){try{let e=localStorage.getItem(STORAGE_KEY$1);if(e){let t=JSON.parse(e),n=t.provider===`gemini`||t.provider===`openai`?t.provider:`codex-cli`;return{provider:n,baseUrl:t.baseUrl??`https://generativelanguage.googleapis.com/v1beta`,apiKey:t.apiKey??``,model:t.model??(n===`codex-cli`?`codex-cli (本地后台)`:`gemini-2.5-flash`)}}}catch{}return{provider:`codex-cli`,baseUrl:`https://generativelanguage.googleapis.com/v1beta`,apiKey:``,model:`codex-cli (本地后台)`}}function saveLlmConfig(e){try{localStorage.setItem(STORAGE_KEY$1,JSON.stringify(e))}catch{}}function hasLiveLlm(){let e=loadLlmConfig();return e.provider===`codex-cli`||!!(e.apiKey.trim()&&e.model.trim())}function activeEngineLabel(){let e=loadLlmConfig();return e.provider===`codex-cli`?`Codex Agent · 本地后台 CLI`:e.apiKey.trim()?e.provider===`gemini`?`Gemini · ${e.model}`:`LLM · ${e.model}`:`本地智能规则引擎`}async function callLlmChat(e,t,n=320){let r=loadLlmConfig();if(r.provider===`codex-cli`){let n=await fetch(`/api/local-agent/chat`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemPrompt:e,userPrompt:t})});if(!n.ok)throw Error(`Codex Agent HTTP ${n.status}`);let r=await n.json();if(!r.ok||!r.content)throw Error(r.error||`Empty response`);return r.content.trim()}if(!r.apiKey.trim())return null;if(r.provider===`gemini`){let i=(r.baseUrl.trim()||`https://generativelanguage.googleapis.com/v1beta`).replace(/\/+$/,``),a=r.model.trim()||`gemini-2.5-flash`,o=`${i}/models/${encodeURIComponent(a)}:generateContent?key=${encodeURIComponent(r.apiKey.trim())}`,s=await fetch(o,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemInstruction:{parts:[{text:e}]},contents:[{role:`user`,parts:[{text:t}]}],generationConfig:{temperature:.3,maxOutputTokens:n}})});if(!s.ok)throw Error(`Gemini HTTP ${s.status}`);return(await s.json()).candidates?.[0]?.content?.parts?.[0]?.text?.trim()??null}let i=(r.baseUrl.trim()||`https://api.siliconflow.cn/v1`).replace(/\/+$/,``),a=await fetch(`${i}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${r.apiKey.trim()}`},body:JSON.stringify({model:r.model.trim(),temperature:.3,max_tokens:n,messages:[{role:`system`,content:e},{role:`user`,content:t}]})});if(!a.ok)throw Error(`API HTTP ${a.status}`);return(await a.json()).choices?.[0]?.message?.content?.trim()??null}var SCENARIO_META={product:{label:`产品广告与海报`,short:`广告与海报`,defaultChannel:`TikTok / Meta Ads & 海报`},drama:{label:`AI 短剧字幕`,short:`AI 短剧`,defaultChannel:`ReelShort / YouTube 短剧`}},MARKET_META={US:{label:`北美（US）`,short:`北美 US`,lawFramework:`美国 FTC §255 + FDA + Meta/TikTok 投流政策`},GCC:{label:`中东（GCC）`,short:`中东 GCC`,lawFramework:`阿联酋 UAE 媒体委员会广告准则 + GCC 宗教内容规范`},JP:{label:`日本（JP）`,short:`日本 JP`,lawFramework:`日本《景品表示法》+《药机法》广告审查标准`},EU:{label:`欧盟（EU）`,short:`欧盟 EU`,lawFramework:`欧盟 Omnibus 消费者指令 + CE/GDPR 宣称规范`}},CULTURAL_DIMS=[`宗教与节庆`,`价值观与 DEI`,`符号数字色彩`,`幽默与语境`,`度量衡习惯`],STORAGE_KEY=`zb-projects-v5`,INITIAL_PROJECTS=[{id:`pulsering-x1`,name:`PulseRing X1 智能戒指 · 出海广告与海报`,scenario:`product`,market:`US`,channel:`Kickstarter / Meta Ads`,tone:`克制专业`,updatedAt:`内置示例`,isDemo:!0,sources:[{id:`s1`,name:`PulseRing_X1_产品说明_v1.2.md`,size:`2.0 KB`,type:`MD`},{id:`s2`,name:`中文预热营销初稿.docx`,size:`1.3 KB`,type:`DOCX`}],facts:[{id:`f1`,label:`PCB 结构`,value:`定制 6 层高密度主板，五级钛合金外壳`,source:`产品说明 P1`,status:`confirmed`},{id:`f2`,label:`防水与续航`,value:`5 ATM 游泳级防水，实验室典型续航 5–7 天`,source:`硬件规格表`,status:`confirmed`},{id:`f3`,label:`认证边界`,value:`日常健康追踪（非 FDA 医疗诊断器械）`,source:`认证清单`,status:`pending`}],insights:[{id:`i1`,term:`高密度堆料主板`,literal:`High-density stacking motherboard`,localized:`Custom 6-layer PCB with curated components`,reason:`英文语境下 stacking 易产生歧义，改为具体层数与选型更可信。`,zhihuCite:`知乎硬件出海讨论 · 1.2k 赞同`,enabled:!0},{id:`i2`,term:`全天候医疗级预警`,literal:`24/7 medical-grade cardiac alert`,localized:`Continuous wellness insights (non-medical)`,reason:`避开 FDA 医疗器械审核红线，防止海外众筹与投流被下架。`,zhihuCite:`知乎跨境硬件合规帖 · 980 赞同`,enabled:!0}],productCopy:{brand:`PULSERING X1`,eyebrow:`Smart Health Ring · Kickstarter Launch`,headline:`Precision Wellness, Engineered on a 6-Layer PCB.`,subheadline:`Featherweight titanium shell with high-precision optical sensors for sleep, HRV, and daily recovery.`,bullets:[`Custom 6-layer PCB with curated low-power components`,`5 ATM water resistance (164 ft) for daily swim tracking`,`Up to 5–7 days lab-tested battery life without screens`],cta:`Reserve Early Bird`,posterRatio:`portrait`,posterTheme:`zhihu-blue`},adLawFindings:[{id:`p-law-1`,market:`US`,severity:`blocker`,clause:`FDA General Wellness Policy`,title:`初稿含“医疗级预警”，无 FDA 认证禁止投放`,location:`产品广告初稿 · 核心卖点`,excerpt:`全天候医疗级心电预警`,reason:`北美平台严格区分一般健康追踪（Wellness）与医疗器械，须改为日常健康洞察并补充免责。`,options:[{id:`pl-1a`,label:`改为日常健康追踪（推荐）`,preview:`High-precision optical sensors for daily wellness insights (not a medical device).`},{id:`pl-1b`,label:`仅陈述传感器规格`,preview:`Dual-wavelength optical PPG sensors for sleep and HRV tracking.`}],selectedOption:null}],culturalFindings:[{id:`p-cul-1`,market:`US`,dimension:`度量衡习惯`,severity:`medium`,title:`美区海报建议补充英制单位（oz / ft）`,location:`海报卖点第 2 条`,excerpt:`仅标注 3.8g / 50 米防水`,reason:`北美消费者对 50m 缺乏直观体感，补充 164 ft 更容易理解。`,zhihuCite:`知乎 Kickstarter 众筹复盘 · 860 赞同`,options:[{id:`pc-1a`,label:`采用美英双单位（推荐）`,preview:`5 ATM water resistance (164 ft) for daily swim tracking`},{id:`pc-1b`,label:`保持国际标准公制`,preview:`5 ATM (50 m) water resistance for daily swim tracking`}],selectedOption:`pc-1a`}]},{id:`heir-ep01`,name:`《豪门真千金归来》第 1 集 · 短剧字幕`,scenario:`drama`,market:`US`,channel:`ReelShort / YouTube 短剧`,tone:`强冲突快节奏`,updatedAt:`内置示例`,isDemo:!0,sources:[{id:`s1`,name:`EP01_原始时间轴.srt`,size:`18 KB`,type:`SRT`},{id:`s2`,name:`人物关系与人设表.csv`,size:`6 KB`,type:`CSV`}],facts:[{id:`f1`,label:`核心爽点`,value:`女主隐忍 3 年后以家族信托唯一受益人身份回归`,source:`剧本 S01`,status:`confirmed`},{id:`f2`,label:`字幕规范`,value:`单行 ≤ 42 字符，阅读速率 CPS ≤ 17 字符/秒`,source:`ReelShort 规范`,status:`confirmed`},{id:`f3`,label:`角色译名`,value:`林晚 → Evelyn；继母 → Victoria`,source:`人设表`,status:`pending`}],insights:[{id:`i1`,term:`三年之期已到，恭迎小姐回府`,literal:`The 3-year period has arrived, welcome Miss back to the mansion`,localized:`Three years are up. The estate is hers.`,reason:`直译节奏拖沓；压缩为短句更符合北美短剧前 3 秒钩子节奏。`,zhihuCite:`知乎海外短剧编剧讨论 · 2.4k 赞同`,enabled:!0},{id:`i2`,term:`还不快给老爷跪下磕头认错`,literal:`Kneel down and kowtow to the master to admit your mistake`,localized:`Drop the act and sign the settlement.`,reason:`欧美观众对“下跪磕头”极易产生封建压迫反感，改为签和解协议保留冲突张力。`,zhihuCite:`知乎短剧出海本土化专栏 · 1.8k 赞同`,enabled:!0}],dramaCues:[{id:`c1`,index:1,timecode:`00:00:01,200 --> 00:00:04,000`,durationSec:2.8,speaker:`管家 · Arthur`,zh:`三年之期已到，恭迎大小姐回府！`,en:`Three years are up. The estate is hers.`,note:`前 3 秒钩子 · 语速达标`},{id:`c2`,index:2,timecode:`00:00:04,300 --> 00:00:07,500`,durationSec:3.2,speaker:`继母 · Victoria`,zh:`一个被赶出门的野丫头，还不快跪下磕头认错！`,en:`Drop the act and sign the settlement now.`,note:`礼节适配 · 已去除下跪羞辱表述`},{id:`c3`,index:3,timecode:`00:00:07,800 --> 00:00:11,200`,durationSec:3.4,speaker:`女主 · Evelyn`,zh:`看清楚，这份家族信托的唯一签字人，是我。`,en:`Look closer. Only one name is on that trust—mine.`,note:`爽点反转 · Trust Fund 锚点`}],adLawFindings:[{id:`d-law-1`,market:`US`,severity:`high`,clause:`TikTok / YouTube Paid Drama Disclosure`,title:`切片投流结尾禁止使用“免费看全集”误导`,location:`EP01 结尾 00:58 引导贴片`,excerpt:`点击免费看全集！`,reason:`按集解锁的短剧在北美严禁宣称“免费看全集”，须标明试看集数。`,options:[{id:`dl-1a`,label:`改为试看引导（推荐）`,preview:`Watch Episodes 1–5 free. Unlock the full season in-app.`},{id:`dl-1b`,label:`强调立即追更`,preview:`Stream the next episode now in the app.`}],selectedOption:null}],culturalFindings:[{id:`d-cul-1`,market:`US`,dimension:`价值观与 DEI`,severity:`blocker`,title:`“跪下磕头”与羞辱女性台词易触发北美差评`,location:`EP01 · 字幕 #02`,excerpt:`一个被赶出门的野丫头，还不快跪下磕头认错！`,reason:`欧美女性向短剧观众对下跪顺从、人格羞辱高度敏感，易引发 Toxic 差评。`,zhihuCite:`知乎海外短剧复盘 · 1.8k 赞同`,options:[{id:`dc-1a`,label:`转为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement now.`},{id:`dc-1b`,label:`改为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}],selectedOption:`dc-1a`},{id:`d-cul-2`,market:`US`,dimension:`幽默与语境`,severity:`medium`,title:`“彩礼 / 过门”缺乏北美观众生活锚点`,location:`EP01 · 后续剧情`,excerpt:`连一分钱彩礼都没给就想进门？`,reason:`建议转为婚前协议（Pre-nup）或信托条款冲突，海外观众一秒看懂。`,zhihuCite:`知乎中美婚恋文化对比 · 940 赞同`,options:[{id:`dc-2a`,label:`改为婚前协议冲突（推荐）`,preview:`You expect to join this family without signing the pre-nup?`},{id:`dc-2b`,label:`改为家族董事会席位`,preview:`You think a ring alone earns you a seat on the board?`}],selectedOption:null}]}],ProjectStore=class{projects=[];constructor(){this.load()}load(){try{let e=localStorage.getItem(STORAGE_KEY);if(e){let t=JSON.parse(e);if(Array.isArray(t)&&t.length>0){this.projects=t;return}}}catch{}this.projects=structuredClone(INITIAL_PROJECTS)}save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(this.projects))}catch{}}resetDefaults(){this.projects=structuredClone(INITIAL_PROJECTS),this.save()}list(e=`all`){return e===`all`?this.projects:this.projects.filter(t=>t.scenario===e)}get(e){return this.projects.find(t=>t.id===e)??this.projects[0]}deleteProject(e){this.projects=this.projects.filter(t=>t.id!==e),this.projects.length===0&&(this.projects=structuredClone(INITIAL_PROJECTS)),this.save()}collectAllText(e){let t=[e.name];for(let n of e.facts)t.push(n.value);for(let n of e.sources)n.content&&t.push(n.content);if(e.productCopy&&t.push(e.productCopy.headline,e.productCopy.subheadline,...e.productCopy.bullets,e.productCopy.cta),e.dramaCues)for(let n of e.dramaCues)t.push(n.zh,n.en);return t.join(`
`)}getAdLawFindings(e){let t=e.adLawFindings.filter(t=>t.market===e.market);if(t.length>0)return t;let n=scanComplianceRules(this.collectAllText(e),e.market,e.name);return e.adLawFindings.push(...n.adLaw),this.save(),n.adLaw}getCulturalFindings(e){let t=e.culturalFindings.filter(t=>t.market===e.market);if(t.length>0)return t;let n=scanComplianceRules(this.collectAllText(e),e.market,e.name);return e.culturalFindings.push(...n.cultural),this.save(),n.cultural}rescanProject(e){let t=this.get(e),n=scanComplianceRules(this.collectAllText(t),t.market,t.name);return t.adLawFindings=[...t.adLawFindings.filter(e=>e.market!==t.market),...n.adLaw],t.culturalFindings=[...t.culturalFindings.filter(e=>e.market!==t.market),...n.cultural],t.updatedAt=`刚刚重新扫描`,this.save(),t}openCount(e){let t=e.facts.filter(e=>e.status===`pending`).length,n=this.getAdLawFindings(e).filter(e=>!e.selectedOption).length,r=this.getCulturalFindings(e).filter(e=>!e.selectedOption).length;return t+n+r}progressPct(e){let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e),r=e.facts.length+t.length+n.length;if(r===0)return 100;let i=e.facts.filter(e=>e.status===`confirmed`).length+t.filter(e=>!!e.selectedOption).length+n.filter(e=>!!e.selectedOption).length;return Math.round(i/r*100)}isStepUnlocked(e,t){return e.isDemo?!0:(e.unlockedSteps??[`materials`]).includes(t)}unlockStep(e,t){let n=this.get(e);return n.unlockedSteps||=[`materials`],n.unlockedSteps.includes(t)||n.unlockedSteps.push(t),this.save(),n}confirmAllFacts(e){let t=this.get(e);for(let e of t.facts)e.status=`confirmed`;return t.updatedAt=`已一键确认全部事实`,this.save(),t}attachZhihuToFindings(e,t,n){let r=this.get(e);for(let e of this.getAdLawFindings(r))e.zhihuUrl||=(e.zhihuCite=t,n);for(let e of this.getCulturalFindings(r))e.zhihuUrl||=n;this.save()}toggleFact(e,t){let n=this.get(e),r=n.facts.find(e=>e.id===t);return r&&(r.status=r.status===`confirmed`?`pending`:`confirmed`),this.save(),n}addFact(e,t,n){let r=this.get(e);return t.trim()&&n.trim()&&(r.facts.push({id:`f-${Date.now().toString(36)}`,label:t.trim(),value:n.trim(),source:`人工补充`,status:`confirmed`}),r.updatedAt=`刚刚更新`,this.save()),r}deleteFact(e,t){let n=this.get(e);return n.facts=n.facts.filter(e=>e.id!==t),this.save(),n}toggleInsight(e,t){let n=this.get(e),r=n.insights.find(e=>e.id===t);return r&&(r.enabled=!r.enabled),this.save(),n}addInsight(e,t,n,r,i,a,o){let s=this.get(e);return t.trim()&&r.trim()&&(s.insights.unshift({id:`ins-${Date.now().toString(36)}`,term:t.trim(),literal:n.trim()||t.trim(),localized:r.trim(),reason:i.trim()||`自定义本地化表达规则`,zhihuCite:a||`知乎跨文化转译讨论`,zhihuUrl:o||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t.trim()+` 出海 翻译`)}`,enabled:!0}),this.save()),s}deleteInsight(e,t){let n=this.get(e);return n.insights=n.insights.filter(e=>e.id!==t),this.save(),n}updateProductCopy(e,t){let n=this.get(e);return n.productCopy&&(n.productCopy={...n.productCopy,...t},n.updatedAt=`刚刚更新`,this.save()),n}updateDramaCue(e,t,n){let r=this.get(e),i=r.dramaCues?.find(e=>e.id===t);return i&&(Object.assign(i,n),r.updatedAt=`刚刚更新`,this.save()),r}addDramaCue(e,t,n,r){let i=this.get(e);i.dramaCues||=[];let a=i.dramaCues.length+1,o=a*3+1,s=e=>`00:00:${String(e).padStart(2,`0`)},000`;return i.dramaCues.push({id:`cue-${Date.now().toString(36)}`,index:a,timecode:`${s(o)} --> ${s(o+3)}`,durationSec:3,speaker:t.trim()||`角色 ${a}`,zh:n.trim()||`新增中文台词`,en:r.trim()||`New English subtitle line.`,note:`手动新增字幕`}),this.save(),i}deleteDramaCue(e,t){let n=this.get(e);return n.dramaCues&&(n.dramaCues=n.dramaCues.filter(e=>e.id!==t).map((e,t)=>({...e,index:t+1})),this.save()),n}resolveAdLaw(e,t,n){let r=this.get(e),i=this.getAdLawFindings(r).find(e=>e.id===t);if(i){i.selectedOption=n;let e=i.options.find(e=>e.id===n);e&&r.productCopy&&(r.productCopy.subheadline=e.preview),r.updatedAt=`已应用合规改写`,this.save()}return r}resolveCultural(e,t,n){let r=this.get(e),i=this.getCulturalFindings(r).find(e=>e.id===t);if(i){i.selectedOption=n;let e=i.options.find(e=>e.id===n);if(e&&r.dramaCues&&r.dramaCues.length>0){let t=r.dramaCues.find(e=>i.excerpt&&e.zh.includes(i.excerpt.slice(0,4)))??r.dramaCues[0];t.en=e.preview,t.note=`已应用风俗改写（${i.dimension}）`}else e&&r.productCopy&&r.productCopy.bullets.length>0&&(r.productCopy.bullets[1]=e.preview);r.updatedAt=`已应用风俗适配`,this.save()}return r}updateSettings(e,t,n){let r=this.get(e);return t&&MARKET_META[t]&&(r.market=t),n&&(r.tone=n),this.save(),r}appendSources(e,t){let n=this.get(e);if(!t.length)return n;for(let e of t){n.sources.push({id:`s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,5)}`,name:e.name,size:e.size,type:e.type,content:e.content});let t=extractStructuredFacts(e.content,e.name);for(let e of t)n.facts.some(t=>t.label===e.label)||n.facts.push(e);if(n.scenario===`drama`&&e.content.trim()){let t=parseSrtOrScript(e.content);n.dramaCues||=[];let r=n.dramaCues.length;n.dramaCues.push(...t.map((e,t)=>({...e,index:r+t+1})))}}return n.updatedAt=`已追加素材`,this.save(),n}createProject(e,t,n,r,i=[]){let a=`proj-${Date.now().toString(36)}`,o=e.trim()||(t===`drama`?`未命名短剧字幕`:`未命名产品广告`),s=SCENARIO_META[t],c=i.map(e=>e.content).filter(Boolean).join(`

`).trim(),l=(r.trim()||c).trim(),u=i.length>0?i.map((e,t)=>({id:`s-${a}-${t+1}`,name:e.name,size:e.size,type:e.type,content:e.content})):[{id:`s-${a}-1`,name:t===`drama`?`粘贴剧本字幕.srt`:`粘贴产品资料.md`,size:`${Math.max(1,Math.ceil((l.length||200)/1024))} KB`,type:t===`drama`?`SRT`:`MD`,content:l}],d=extractStructuredFacts(l,u[0]?.name??`初始输入`);d.push({id:`f-${a}-market`,label:`目标市场`,value:`${MARKET_META[n].label} · ${s.defaultChannel}`,source:`项目配置`,status:`confirmed`});let f=t===`drama`?parseSrtOrScript(l||`管家：三年之期已到，恭迎大小姐回府！
继母：还不快跪下磕头认错！`):void 0,p=t===`product`?buildProductCopyFromRaw(o,n,l,d):void 0,m=scanComplianceRules(`${o}\n${l}`,n,o),h={id:a,name:o,scenario:t,market:n,channel:s.defaultChannel,tone:t===`drama`?`强冲突快节奏`:`克制专业`,updatedAt:`刚刚创建`,unlockedSteps:[`materials`],sources:u,facts:d,insights:[{id:`i-${a}-1`,term:t===`drama`?`中式强冲突台词`:`国内爆款绝对化卖点`,literal:t===`drama`?`Direct word-for-word subtitle`:`No.1 medical-grade miracle product`,localized:t===`drama`?`Punchy, culturally adapted English dialogue`:`Verified, trustworthy benefit-led copy`,reason:`已按 ${MARKET_META[n].label} 受众认知与平台政策生成初步改写建议。`,zhihuCite:`知乎内容出海实操经验 · 1.2k 赞同`,enabled:!0}],productCopy:p,dramaCues:f,adLawFindings:m.adLaw,culturalFindings:m.cultural};return this.projects.unshift(h),this.save(),h}buildPrimaryExport(e){if(e.scenario===`drama`&&e.dramaCues)return{label:`双语 SRT 字幕`,ext:`srt`,content:e.dramaCues.map(e=>`${e.index}\n${e.timecode}\n${e.en}\n${e.zh}`).join(`

`)};let t=e.productCopy;return{label:`英文广告文案 (MD)`,ext:`md`,content:[`# ${e.name} (${MARKET_META[e.market].label})`,``,`**Brand**: ${t?.brand??e.name}`,`**Eyebrow**: ${t?.eyebrow??``}`,``,`## Headline`,t?.headline??``,``,`## Subheadline`,t?.subheadline??``,``,`## Key Selling Points`,...(t?.bullets??[]).map(e=>`- ${e}`),``,`**CTA**: ${t?.cta??``}`].join(`
`)}}buildComplianceReport(e){let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e);return[`# 合规与礼节习俗排查报告 · ${e.name}`,`适用市场：${MARKET_META[e.market].label}`,`法规框架：${MARKET_META[e.market].lawFramework}`,``,`## 一、当地广告法排查 (${t.length} 项)`,...t.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.clause}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`}),``,`## 二、当地礼节与风俗禁忌排查 (${n.length} 项)`,...n.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.dimension}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`})].join(`
`)}},store=new ProjectStore,SENTENCE_RULES=[[/三年之期已到.*回府/,`Three years are up. The estate is hers again.`],[/三年之期已到.*金丹/,`Three years are up—you've finally reached Golden Core.`],[/三年之期已到.*签字/,`Three years are up. Sign the buyout agreement tonight.`],[/跪下磕头认错/,`Drop the act and sign the settlement right now.`],[/家族信托.*唯一签字人/,`Look closer. Only one name is on that trust—mine.`],[/家族信托归我/,`This family trust belongs to me now.`],[/彩礼.*进.*门/,`You expect to join this family without signing the pre-nup?`],[/庄园归我管.*搬出去/,`This estate is mine now. You have ten minutes to leave.`],[/免费看全集/,`Watch Episodes 1–5 free. Unlock the full season in-app.`],[/欢迎各位来到.*晚宴/,`Welcome everyone to tonight's corporate gala.`],[/举起香槟庆祝/,`Raise your glasses to celebrate tonight's milestone.`],[/晚宴露肩礼服/,`She steps into the grand hall in a striking evening gown.`],[/顶级红酒.*敬酒/,`Pour a glass—I'm making a toast to the chairman.`],[/入内门.*旧账.*清算/,`Now that I'm in the inner sect, it's time to settle old scores.`],[/宗门大比.*擂台/,`Hold on. Sect rules stand—settle this in tomorrow's tournament.`],[/明日擂台.*真正.*实力/,`Tomorrow's arena will show everyone what I can truly do.`],[/2%\s*植物胜肽.*玻尿酸/,`2% plant peptides + hyaluronic acid, fragrance-free & alcohol-free`],[/28\s*天.*保湿提亮/,`28-day user-tested hydration and visibly brighter tone`],[/26g.*钛合金/,`26g featherweight titanium memory frame`],[/IP68.*防水.*32GB/,`IP68 swim-ready waterproofing with built-in 32GB offline storage`],[/10\s*小时.*续航/,`Up to 10 hours lab-tested battery life with magnetic fast charge`],[/20\s*Bar.*180\s*秒/,`20-bar stable extraction heating cold water to 92°C in 180 seconds`],[/0\.8\s*lbs.*5\s*杯/,`Lightweight 360g portable body, up to 5 espressos per USB-C charge`],[/6\s*层.*主板.*钛合金/,`Custom 6-layer PCB housed in a Grade-5 titanium chassis`],[/5\s*ATM.*防水/,`5 ATM water resistance (164 ft) for daily swim tracking`]];function localTranslateLine(e){let t=e.replace(/^[-*•\d.\s]+/,``).trim();if(!t)return``;if(!/[\u4e00-\u9fa5]/.test(t))return t;for(let[e,n]of SENTENCE_RULES)if(e.test(t))return n;let n=t.match(/[A-Za-z0-9][A-Za-z0-9.%/-]{1,24}/g)??[];return n.length>0?`Verified feature: ${n.join(` · `)} (ready for fine-tuning)`:`Localized English line ready for review and editing.`}function extractStructuredFacts(e,t){let n=e.replace(/\r\n/g,`
`).split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)),r=[],i=new Set;for(let e of n){let n=e.replace(/^[-*•]\s*/,``).trim().match(/^([^：:]{2,14})[：:]\s*(.{3,120})$/);if(n){let e=n[1].trim(),a=n[2].trim();!i.has(e)&&!/^(角色|台词|注)$/.test(e)&&(i.add(e),r.push({id:`f-${Date.now().toString(36)}-${r.length+1}`,label:e,value:a,source:t,status:`pending`}))}if(r.length>=6)break}if(r.length===0){let e=n.find(e=>e.length>4)??`已导入初始资料`;r.push({id:`f-${Date.now().toString(36)}-1`,label:`核心内容摘要`,value:e.replace(/^[-*•]\s*/,``).slice(0,90),source:t,status:`pending`})}return r}function buildProductCopyFromRaw(e,t,n,r){let i=(e.match(/[A-Za-z][A-Za-z0-9 ]{1,18}/)?.[0]||n.match(/[A-Za-z][A-Za-z0-9 ]{2,18}/)?.[0]||`ZHIHU BRIDGE`).trim().toUpperCase(),a=[];for(let e of r){if(e.label===`目标市场`||e.label===`产品名称`)continue;let t=localTranslateLine(e.value);if(t&&!a.includes(t)&&a.push(t),a.length>=3)break}for(;a.length<3;)a.push([`Verified specifications backed by real testing data`,`Culturally localized messaging aligned with target market standards`,`Compliance-checked copy ready for social ads and landing pages`][a.length]);let o=/精华|serum|护肤|胜肽/i.test(`${e} ${n}`)?`${i}: Gentle Peptide Hydration, Zero Irritation.`:/耳机|buds|声学|音频/i.test(`${e} ${n}`)?`${i}: Open-Ear Comfort Built for Every Mile.`:/咖啡|espresso|brew/i.test(`${e} ${n}`)?`${i}: Real 20-Bar Espresso, Anywhere Off the Grid.`:`${i}: Engineered for Everyday Clarity.`,s=a[0]&&a[1]?`${a[0]}. ${a[1]}.`:`Clean, compliance-ready English copy localized for your target market.`;return{brand:i,eyebrow:`${MARKET_META[t].short} Launch Campaign`,headline:o,subheadline:s,bullets:a.slice(0,3),cta:`Learn More`,posterRatio:`portrait`,posterTheme:`zhihu-blue`}}function parseSrtOrScript(e){let t=e.replace(/\r\n/g,`
`).trim();if(!t)return[];let n=/(\d+)\s*\n(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*\n([\s\S]*?)(?=\n\n|\n*$)/g,r=[],i,a=e=>{let[t,n,r]=e.replace(`,`,`.`).split(`:`);return Number(t)*3600+Number(n)*60+Number(r)};for(;(i=n.exec(t))!==null;){let e=r.length+1,t=i[2].replace(`.`,`,`),n=i[3].replace(`.`,`,`),o=Math.max(1.2,+(a(n)-a(t)).toFixed(1)),s=i[4].split(`
`).map(e=>e.trim()).filter(Boolean),c=s[0]??``,l=s[1]??localTranslateLine(c);r.push({id:`cue-${Date.now().toString(36)}-${e}`,index:e,timecode:`${t} --> ${n}`,durationSec:o,speaker:`角色 ${e}`,zh:c,en:l,note:`已从 SRT 时间轴自动解析`})}return r.length>0?r:t.split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)).slice(0,30).map((e,t)=>{let n=e.match(/^([^：:]{1,12})[：:]\s*(.+)$/),r=n?n[1].trim():`角色 ${t+1}`,i=n?n[2].trim():e,a=t*3+1,o=a+3,s=e=>`00:00:${String(e).padStart(2,`0`)},000`;return{id:`cue-${Date.now().toString(36)}-${t+1}`,index:t+1,timecode:`${s(a)} --> ${s(o)}`,durationSec:3,speaker:r,zh:i,en:localTranslateLine(i),note:`已从剧本文本自动拆句生成`}})}function scanComplianceRules(e,t,n){let r=[],i=[],a=Date.now().toString(36),o=e.replace(/[（(]注[：:][^）)]*[）)]/g,``),s=o.match(/(医疗级[^\n。！,，]{0,10}|medical[- ]?grade|clinical[- ]?grade|3\s*天抚平法令纹|逆转肌龄)/i);s&&r.push({id:`law-med-${a}`,market:t,severity:`blocker`,clause:t===`JP`?`日本《药机法》第 66 条`:`US FTC §255 & FDA Wellness Policy`,title:`越界医疗/速效宣称（无临床认证）`,location:`${n} · 检出正文`,excerpt:s[0],reason:`普通消费品与护肤品禁止宣称医疗诊断或改变生理结构，须限定在日常健康追踪或视觉保湿体验。`,options:[{id:`opt-med-a`,label:`改为日常健康/视觉体验（推荐）`,preview:`Helps visibly hydrate and smooth skin texture over 28 days.`},{id:`opt-med-b`,label:`仅保留温和实测参数描述`,preview:`Dermatologist-tested gentle formula for everyday comfort.`}],selectedOption:null});let c=o.match(/(全网最强|行业第一|吊打[^\n。！,，]{0,10}|100%\s*保证见效|guaranteed)/i);c&&r.push({id:`law-abs-${a}`,market:t,severity:t===`JP`?`blocker`:`high`,clause:t===`JP`?`日本《景品表示法》第 5 条 · 优良误认`:t===`GCC`?`UAE Media Council · Art. 19`:`US FTC Endorsement Guides §255`,title:`绝对化/贬损竞品宣称缺少第三方依据`,location:`${n} · 核心卖点`,excerpt:c[0],reason:`缺少独立第三方检测样本说明的绝对化用词与贬损对比，在欧美/日本极易触发监管处罚或拒审。`,options:[{id:`opt-abs-a`,label:`转为具体工艺与价值表达（推荐）`,preview:`Luxury-grade craft without the retail markup.`},{id:`opt-abs-b`,label:`补充测试条件边界`,preview:`Verified under standard internal lab testing conditions.`}],selectedOption:null});let l=o.match(/(你是不是也[^\n。？！]{0,14}|免费看全集|限时\s*50%\s*OFF|100%\s*Eco-friendly)/i);if(l){let e=/50%\s*OFF|Eco-friendly/i.test(l[0]);r.push({id:`law-attr-${a}`,market:t,severity:`blocker`,clause:e?`EU Omnibus Directive 2019/2161`:`Meta / TikTok Ads · Personal Attributes`,title:e?`限时折扣与泛化环保词缺少法定依据`:`触碰平台个人特征断言或诱导解锁红线`,location:`${n} · 钩子/引导文案`,excerpt:l[0],reason:e?`欧盟要求划线折扣标注近 30 天最低价，且禁止无认证的 100% Eco-friendly 洗绿宣称。`:`Meta/TikTok 严禁反问用户外貌缺陷，也禁止对付费解锁短剧使用「免费看全集」误导文案。`,options:e?[{id:`opt-eu-a`,label:`规范促销与认证材料表述（推荐）`,preview:`Launch offer valid through Sunday. FSC-certified packaging.`},{id:`opt-eu-b`,label:`聚焦 2 年欧盟法定质保`,preview:`Direct pricing with 2-year EU statutory warranty.`}]:[{id:`opt-attr-a`,label:`转为正向愿望/试看引导（推荐）`,preview:`Ready for a brighter daily routine? Watch Episodes 1–5 free.`},{id:`opt-attr-b`,label:`改为第一人称体验分享`,preview:`Why I upgraded my everyday routine—try it risk-free.`}],selectedOption:null})}r.length===0&&r.push({id:`law-ok-${a}`,market:t,severity:`medium`,clause:t===`GCC`?`UAE Media Council · Art. 19`:t===`JP`?`日本《景品表示法》合规建议`:t===`EU`?`EU Omnibus Directive 2019/2161`:`US FTC Truth-in-Advertising`,title:`未检出高危违禁词，建议保留标准免责声明`,location:`${n} · 全文扫描`,excerpt:`当前文案基础合规`,reason:`建议在发布页底部保留标准退换或免责声明，确保投放零拒审。`,options:[{id:`opt-ok-a`,label:`保持当前合规文案（推荐）`,preview:`Standard consumer terms and 30-day return policy apply.`},{id:`opt-ok-b`,label:`追加适用条件脚注`,preview:`Results may vary depending on individual usage.`}],selectedOption:`opt-ok-a`});let u=o.match(/(跪下磕头[^\n。！]{0,6}|野丫头|脸黄暗沉|白到发光|kowtow)/i);u&&i.push({id:`cul-dei-${a}`,market:t,dimension:`价值观与 DEI`,severity:`blocker`,title:/脸黄|白到发光/.test(u[0])?`肤色焦虑/美白表述易触碰欧美 Colorism 敏感线`:`下跪羞辱/封建压迫桥段易触发海外差评`,location:`${n} · 台词/文案`,excerpt:u[0],reason:/脸黄|白到发光/.test(u[0])?`欧美市场忌讳将“去黄/变白”等同于美，应改为提亮光泽（radiance / even tone）。`:`欧美观众对人格羞辱与下跪顺从高度反感，建议转为法律协议、资产控制权等现代冲突。`,zhihuCite:`知乎海外本地化踩坑复盘 · 1.8k 赞同`,options:/脸黄|白到发光/.test(u[0])?[{id:`opt-dei-a`,label:`改为透亮光泽表达（推荐）`,preview:`Supports a visibly brighter, more even-looking glow.`},{id:`opt-dei-b`,label:`聚焦水润通透感`,preview:`Deep hydration for a fresh, dewy finish.`}]:[{id:`opt-dei-a`,label:`改为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement right now.`},{id:`opt-dei-b`,label:`改为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}],selectedOption:null});let d=o.match(/(香槟[^\n。！]{0,6}|顶级红酒|晚宴露肩礼服|猪肉|champagne|wine)/i);(t===`GCC`||d)&&i.push({id:`cul-gcc-${a}`,market:t,dimension:`宗教与节庆`,severity:t===`GCC`?`blocker`:`medium`,title:`饮酒/着装画面在中东市场存在宗教与风俗禁忌`,location:`${n} · 场景/道具`,excerpt:d?.[0]??`社交宴会/饮品画面`,reason:`海湾地区（GCC）严禁酒精饮品、猪肉及暴露着装画面，需替换为无酒精饮品与得体着装。`,zhihuCite:`知乎中东出海避坑清单 · 1.6k 赞同`,options:[{id:`opt-gcc-a`,label:`替换为无酒精晚宴/阿拉伯咖啡（推荐）`,preview:`Sparkling date juice toast with modest evening attire.`},{id:`opt-gcc-b`,label:`使用中景人物对话规避道具`,preview:`Focus framing on facial expressions without drink props.`}],selectedOption:null});let f=o.match(/(4\s*大必买|不买就亏了|白菊)/i);return(t===`JP`||f)&&i.push({id:`cul-jp-${a}`,market:t,dimension:`符号数字色彩`,severity:`high`,title:`日本受众忌讳数字「4」与压迫式催单语气`,location:`${n} · 编号与 CTA`,excerpt:f?.[0]??`数字 4 / 强推销语气`,reason:`日本文化忌讳数字 4（谐音死），且受众反感压迫式催单，偏好克制礼貌的「ご提案」口吻。`,zhihuCite:`知乎日本跨境营销专栏 · 980 赞同`,options:[{id:`opt-jp-a`,label:`精简为 3 大亮点 + 礼貌引导（推荐）`,preview:`3 Key Features — Discover how it fits your daily run.`},{id:`opt-jp-b`,label:`取消数字编号改为场景展示`,preview:`Engineered for running, swimming, and everyday comfort.`}],selectedOption:null}),/(彩礼|过门|金丹期|宗门大比)/.test(o)&&i.push({id:`cul-ctx-${a}`,market:t,dimension:`幽默与语境`,severity:`medium`,title:`中式特定文化词（彩礼/修仙境界）需对齐海外认知锚点`,location:`${n} · 剧情台词`,excerpt:o.match(/(彩礼|金丹期|宗门大比)/)?.[0]??`中式文化词`,reason:`直接字面翻译易让海外观众一头雾水，建议转为婚前协议（Pre-nup）或海外网文通用境界词（Golden Core）。`,zhihuCite:`知乎跨文化影视/网文出海讨论 · 1.1k 赞同`,options:[{id:`opt-ctx-a`,label:`采用海外通用锚点词（推荐）`,preview:`Align with Pre-nup / Golden Core standard overseas terms.`},{id:`opt-ctx-b`,label:`保留原词并补充简短语境`,preview:`Keep original term with a brief contextual cue.`}],selectedOption:null}),/(lbs|oz|°F)/.test(o)&&t===`EU`&&i.push({id:`cul-eu-u-${a}`,market:t,dimension:`度量衡习惯`,severity:`medium`,title:`欧盟市场检测到英制单位（lbs/oz），需转为公制（g/ml）`,location:`${n} · 规格参数`,excerpt:o.match(/[0-9.]+\s*(lbs|oz)/i)?.[0]??`lbs / oz`,reason:`欧洲消费者习惯公制单位（g / kg / ml / °C），保留美式英制会显著降低本地信任感。`,zhihuCite:`知乎欧洲独立站本地化清单 · 640 赞同`,options:[{id:`opt-euu-a`,label:`自动换算为公制单位（推荐）`,preview:`Lightweight 360g portable body with USB-C fast charging.`},{id:`opt-euu-b`,label:`公英制双标兼容英国用户`,preview:`360g (0.8 lbs) portable body with USB-C fast charging.`}],selectedOption:null}),i.length===0&&i.push({id:`cul-unit-${a}`,market:t,dimension:`度量衡习惯`,severity:`medium`,title:t===`US`?`美区建议补充盎司/英尺等英制换算`:`建议统一目标地区度量衡与日期格式`,location:`${n} · 参数与时间`,excerpt:`公英制/日期格式校验`,reason:`符合当地日常度量衡习惯可显著提升海外用户的专业信任感。`,zhihuCite:`知乎出海本地化细节清单 · 860 赞同`,options:[{id:`opt-u-a`,label:`采用目标市场本地单位（推荐）`,preview:t===`US`?`Use US imperial + metric dual units (e.g. 0.13 oz / 3.8 g).`:`Use standard metric units and DD/MM/YYYY date format.`},{id:`opt-u-b`,label:`保持国际标准公制`,preview:`Keep clean international metric units.`}],selectedOption:`opt-u-a`}),{adLaw:r,cultural:i}}var PATHS={arrowLeft:`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`,arrowRight:`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,check:`<path d="M20 6 9 17l-5-5"/>`,file:`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>`,layers:`<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,globe:`<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>`,shield:`<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>`,download:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>`,alert:`<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>`,x:`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,chevronDown:`<path d="m6 9 6 6 6-6"/>`,copy:`<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`,plus:`<path d="M5 12h14"/><path d="M12 5v14"/>`,book:`<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>`,upload:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>`,trash:`<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>`,refresh:`<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>`,sparkles:`<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>`,sliders:`<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>`,lock:`<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,external:`<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`};function icon(e,t=`size-4`){return`<svg class="${t} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[e]}</svg>`}function escapeHtml(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}var STEP_LABELS=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function nextResumeStep(e){return e.facts.some(e=>e.status===`pending`)||!store.isStepUnlocked(e,`insights`)?`materials`:store.isStepUnlocked(e,`review`)?store.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function renderStepPills(e){return`
    <div class="flex flex-wrap items-center gap-1.5">
      ${STEP_LABELS.map(([t,n])=>{let r=store.isStepUnlocked(e,t);return`<span class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono ${r?`bg-secondary text-secondary-foreground font-medium`:`bg-muted text-muted-foreground/65`}">${icon(r?`check`:`lock`,`size-2.5`)}<span>${n}</span></span>`}).join(``)}
    </div>
  `}function renderProjectsPage(e=`all`){let t=store.list(e);return`
    <div id="project-board" class="mx-auto max-w-5xl border-x border-border min-h-[calc(100vh-4rem)]">
      <!-- Architectural Header Strip -->
      <section class="border-b border-border px-6 py-8 sm:px-10 sm:py-10">
        <div class="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div class="space-y-2">
            <div class="text-xs font-mono uppercase tracking-widest text-primary">Workspace · Projects</div>
            <h1 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">项目进度看板</h1>
            <p class="text-sm text-muted-foreground">选择任意项目继续四步惯用流程，或新建产品广告海报与 AI 短剧项目。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=product"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
              data-size="sm"
            >
              ${icon(`plus`,`size-3.5`)}
              <span>新建广告与海报</span>
            </button>
            <button
              type="button"
              hx-get="/hx/modal/new-project?scenario=drama"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="outline"
              data-size="sm"
            >
              ${icon(`plus`,`size-3.5`)}
              <span>新建 AI 短剧</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Filter Bar -->
      <section class="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-3.5 sm:px-10 bg-muted/25">
        <div class="inline-flex items-center rounded-lg bg-muted p-0.5">
          ${[[`all`,`全部项目`],[`product`,`产品广告与海报`],[`drama`,`AI 短剧字幕`]].map(([t,n])=>`
            <button
              type="button"
              hx-get="/hx/projects?filter=${t}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${e===t?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
            >${n}</button>`).join(``)}
        </div>

        <div class="flex items-center gap-3 text-xs text-muted-foreground">
          <span>共 ${t.length} 个项目</span>
          <span class="h-3 w-px bg-border"></span>
          <button
            type="button"
            hx-post="/hx/projects/reset"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="hover:text-primary transition-colors cursor-pointer"
          >重置示例数据</button>
        </div>
      </section>

      <!-- Architectural Project Rows -->
      ${t.length===0?`<div class="px-6 py-20 text-center space-y-3">
              <p class="text-sm text-muted-foreground">当前分类下暂无项目</p>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="sm"
              >${icon(`plus`,`size-3.5`)}<span>新建项目</span></button>
            </div>`:`<div class="divide-y divide-border">
              ${t.map(e=>{let t=store.progressPct(e),n=store.openCount(e),r=nextResumeStep(e);return`
                  <article class="px-6 py-5 sm:px-10 hover:bg-muted/25 transition-colors">
                    <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                      <div class="space-y-2.5 min-w-0 flex-1">
                        <div class="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            hx-get="/hx/workbench/${e.id}/${r}"
                            hx-target="#main-view"
                            hx-swap="innerHTML"
                            class="text-base font-semibold text-foreground hover:text-primary transition-colors text-left cursor-pointer"
                          >${escapeHtml(e.name)}</button>
                          <span class="badge" data-variant="secondary">${SCENARIO_META[e.scenario].short}</span>
                          <span class="badge" data-variant="outline">${MARKET_META[e.market].short}</span>
                          <span class="text-xs text-muted-foreground">${escapeHtml(e.updatedAt)}</span>
                        </div>
                        ${renderStepPills(e)}
                      </div>

                      <div class="flex flex-wrap items-center justify-between gap-4 lg:justify-end shrink-0">
                        <div class="flex items-center gap-2.5 w-32">
                          <div class="h-1.5 flex-1 rounded-full bg-muted overflow-hidden">
                            <div class="h-full rounded-full bg-primary transition-all" style="width:${t}%"></div>
                          </div>
                          <span class="text-xs font-mono tabular-nums text-muted-foreground w-8 text-right">${t}%</span>
                        </div>

                        <span class="badge" data-variant="${n===0?`secondary`:`outline`}">
                          ${n===0?`可导出`:`待处理 ${n}`}
                        </span>

                        <div class="flex items-center gap-1.5">
                          <button
                            type="button"
                            hx-get="/hx/workbench/${e.id}/${r}"
                            hx-target="#main-view"
                            hx-swap="innerHTML"
                            class="btn"
                            data-variant="outline"
                            data-size="sm"
                          >
                            <span>进入工作台</span>
                            ${icon(`arrowRight`,`size-3.5`)}
                          </button>
                          <button
                            type="button"
                            hx-post="/hx/projects/${e.id}/delete"
                            hx-target="#main-view"
                            hx-swap="innerHTML"
                            class="btn text-muted-foreground hover:text-destructive"
                            data-variant="ghost"
                            data-size="icon-sm"
                            title="删除项目"
                            aria-label="删除项目"
                          >${icon(`trash`,`size-3.5`)}</button>
                        </div>
                      </div>
                    </div>
                  </article>`}).join(``)}
            </div>`}
    </div>
  `}function renderCurvedSteppedArcSvg(){let e=[1,121,243,365,489,613,737,861,985,1107,1229,1349],t=[{cy:96,bend:-76,colStart:1,colEnd:10},{cy:184,bend:-38,colStart:2,colEnd:9},{cy:270,bend:-8,colStart:3,colEnd:8},{cy:356,bend:7,colStart:4,colEnd:7},{cy:440,bend:12,colStart:5,colEnd:6},{cy:524,bend:6,colStart:5,colEnd:6}],n=(e,n)=>{let r=(n-675)/674;return+(t[e].cy+t[e].bend*r*r).toFixed(1)},r=(t,r)=>{let i=e[r],a=e[r+1],o=(i+a)/2,s=n(t,i),c=n(t,o),l=n(t,a),u=n(t+1,i),d=n(t+1,o),f=n(t+1,a);return{d:`M${i} ${s} Q${o} ${+(2*c-.5*(s+l)).toFixed(1)} ${a} ${l} L${a} ${f} Q${o} ${+(2*d-.5*(u+f)).toFixed(1)} ${i} ${u} Z`,cx:Math.round(o),cy:Math.round((c+d)/2)}},i=[],a=[[1,10],[2,9],[3,8],[4,7],[5,6]],o=0;a.forEach(([e,t],n)=>{for(let a=e;a<t;a++){let{d:s,cx:c,cy:l}=r(n,a),u=a===e||a===t-1||n===0,d=o*137%900;i.push(`<path d="${s}" data-tile-idx="${o}" data-cx="${c}" data-cy="${l}" data-outer="${u?`1`:`0`}" class="zb-grid-tile${u?` zb-grid-tile-outer`:``}" style="transition-delay:${d%180}ms" />`),o++}});let s=[];[[0,11],[1,10],[2,9],[3,8],[4,7],[5,6]].forEach(([t,r],i)=>{let a=e[t],o=e[r],c=(a+o)/2,l=n(i,a),u=n(i,c),d=n(i,o),f=+(2*u-.5*(l+d)).toFixed(1);s.push(`<path d="M${a} ${l} Q${c} ${f} ${o} ${d}" />`)});let c=[],l=[0,1,2,3,4,5,5,4,3,2,1,0];for(let t=1;t<=10;t++){let r=e[t],i=n(0,r),a=n(l[t],r);c.push(`<line x1="${r}" y1="${i}" x2="${r}" y2="${a}" />`)}return`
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
      <g stroke="currentColor" class="text-border/90" stroke-width="1">
        ${s.join(`
        `)}
        ${c.join(`
        `)}
      </g>
    </svg>
  `}function renderLanding(){return`
    <div class="w-full overflow-hidden">
      <!-- 1. Tars.pro-Inspired Curved Architectural Arc Hero + Mouse-Following Liu Kanshan -->
      <section id="hero-interactive-zone" class="relative border-b border-border overflow-hidden">
        ${renderCurvedSteppedArcSvg()}

        <div class="relative z-10 mx-auto max-w-5xl px-6 pt-8 pb-12 sm:px-10 sm:pt-10 sm:pb-14">
          <!-- Top Eyebrow -->
          <div class="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <span>基于知乎社区语境</span>
            <span class="size-1 rounded-full bg-primary"></span>
            <span class="font-medium text-foreground">跨文化出海认知转译协议</span>
          </div>

          <!-- Centerpiece Mouse-Following 3D Stage (Arm-Reach Textless Micro-Props) -->
          <div
            id="hero-story-stage"
            data-hero-act="left"
            class="relative mx-auto my-5 sm:my-7 py-5 sm:py-7 flex items-center justify-center"
            style="perspective: 900px;"
          >
            <div id="hero-3d-rig" class="zb-hero-3d-stage relative h-52 w-[276px] sm:h-60 sm:w-[312px] flex items-center justify-center">
              <!-- LEFT: Tiny Handheld Phone Silhouette right at Liu Kanshan's left paw -->
              <div id="hero-prop-left" class="zb-hero-prop-left absolute left-3 sm:left-4 top-[42%] -translate-y-1/2 z-10">
                <div class="zb-left-screen relative w-[44px] h-[68px] sm:w-[48px] sm:h-[74px] overflow-hidden rounded-lg border border-border bg-card/95 backdrop-blur-sm transition-all duration-300 flex flex-col justify-between p-1.5 shadow-xs">
                  <div class="mx-auto h-0.5 w-3 rounded-full bg-border"></div>
                  <div class="space-y-1 my-auto">
                    <div class="zb-sub-line zb-sub-line-1 h-1 w-full rounded-full bg-primary/80"></div>
                    <div class="zb-sub-line zb-sub-line-2 h-1 w-4/5 rounded-full bg-primary/60"></div>
                    <div class="zb-sub-line zb-sub-line-3 h-1 w-3/5 rounded-full bg-primary"></div>
                  </div>
                  <div class="mx-auto h-0.5 w-2.5 rounded-full bg-border"></div>
                </div>
              </div>

              <!-- Tap ripple right where left paw touches the tiny phone -->
              <span id="hero-tap-ripple" class="pointer-events-none absolute left-[52px] sm:left-[58px] top-[44%] -translate-y-1/2 z-20 size-5 rounded-full border-2 border-primary/60 animate-ping"></span>

              <!-- CENTER: 3-Keyframe Mouse-Tracking Liu Kanshan -->
              <div class="relative h-52 w-48 sm:h-60 sm:w-56 flex items-center justify-center">
                <img
                  id="kanshan-f-left"
                  src="/assets/kanshan-frame-left.png"
                  alt="刘看山点击左侧悬浮屏"
                  class="zb-kanshan-left absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-100 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
                <img
                  id="kanshan-f-center"
                  src="/assets/kanshan-frame-center.png"
                  alt="刘看山居中正视"
                  class="absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-0 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
                <img
                  id="kanshan-f-right"
                  src="/assets/kanshan-frame-right.png"
                  alt="刘看山给右侧产品盒贴新标签"
                  class="zb-kanshan-right absolute inset-0 m-auto h-52 w-48 sm:h-60 sm:w-56 object-contain select-none transition-opacity duration-200 opacity-0 drop-shadow-[0_14px_24px_rgba(5,109,232,0.16)]"
                />
              </div>

              <!-- RIGHT: Tiny Handheld Cuboid Product Box right at Liu Kanshan's right paws -->
              <div id="hero-prop-right" class="zb-hero-prop-right absolute right-2 sm:right-3 top-[50%] -translate-y-1/2 z-10">
                <div class="w-[48px] sm:w-[52px]">
                  <div class="mx-1 h-1.5 rounded-t-[3px] border-x border-t border-border bg-muted/90"></div>
                  <div class="zb-right-box relative overflow-hidden rounded-[6px] border border-border bg-card h-[52px] sm:h-[58px] p-1.5 flex flex-col justify-between transition-all duration-300 shadow-xs">
                    <div class="h-0.5 w-4 rounded-full bg-border"></div>
                    <div class="zb-magic-label relative overflow-hidden rounded-[3px] bg-primary h-4 w-full flex items-center justify-center gap-0.5 px-1 shadow-xs">
                      <div class="zb-label-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-white/40"></div>
                      <span class="h-0.5 w-3 rounded-full bg-white/90"></span>
                      <span class="size-1 rounded-full bg-white"></span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Asymmetric Flanking Editorial Copy + Centered Primary CTA (Tars.pro Signature Layout) -->
          <div class="grid gap-8 md:grid-cols-12 md:items-end pt-4">
            <div class="md:col-span-4 space-y-2.5">
              <h1 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.025em] text-foreground leading-tight">
                中文内容出海的<br />认知转译工作台
              </h1>
              <p class="text-[13px] text-muted-foreground leading-relaxed">
                不止于字面翻译，把中文产品资料与短剧剧本转化为能过审、能转化的海外成品。
              </p>
            </div>

            <div class="md:col-span-4 flex flex-col items-start md:items-center justify-center gap-3">
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground px-6"
                data-size="lg"
              >
                <span>开始使用</span>
                ${icon(`arrowRight`,`size-4`)}
              </button>
              <span class="text-[11px] text-muted-foreground">已直连本机 Codex Agent · 免 Key 体验</span>
            </div>

            <div class="md:col-span-4 space-y-2.5 md:text-left">
              <h2 class="text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-foreground">
                双引擎合规交付
              </h2>
              <p class="text-[13px] text-muted-foreground leading-relaxed">
                内置产品广告海报与 AI 短剧字幕两条惯用流程，逐项附带可跳转的知乎高赞回答依据。
              </p>
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="inline-flex items-center gap-1.5 text-xs font-medium text-primary hover:underline cursor-pointer pt-0.5"
              >
                <span>查看所有项目进度</span>
                ${icon(`arrowRight`,`size-3.5`)}
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Framed Main Architectural Column -->
      <div class="mx-auto max-w-5xl border-x border-border">
        <!-- 2. Centered Section Headline -->
        <section class="border-b border-border px-6 py-16 sm:px-10 sm:py-20 text-center space-y-3">
          <div class="text-xs font-mono font-medium uppercase tracking-widest text-primary">Core Capabilities</div>
          <h2 class="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground">
            为两大出海核心载体而生
          </h2>
          <p class="mx-auto max-w-xl text-sm text-muted-foreground leading-relaxed">
            将功能概览与正式工作台彻底分离——选定业务场景，按标准四步流水线交付可直接上线的海外物料。
          </p>
        </section>

        <!-- 3. Feature Split Row 1: Functional Product Poster Illustration -->
        <section class="grid md:grid-cols-2 border-b border-border">
          <div class="p-8 sm:p-12 flex flex-col justify-center space-y-5 border-b md:border-b-0 md:border-r border-border">
            <span class="text-xs font-mono font-semibold text-primary">SCENARIO 01 · 产品广告与海报</span>
            <h3 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              中文产品资料<br />一键生成英文海报
            </h3>
            <p class="text-sm text-muted-foreground leading-relaxed">
              多选上传产品说明书或投放初稿，自动核验参数事实、排查北美/中东/日欧广告法红线，并在工作台内实时重绘 4:5、1:1、16:9 高清英文海报（支持 PNG / SVG 下载）。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
                data-size="sm"
              >
                <span>新建广告与海报项目</span>
                ${icon(`arrowRight`,`size-3.5`)}
              </button>
              <button
                type="button"
                hx-get="/hx/workbench/pulsering-x1/materials"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn"
                data-variant="ghost"
                data-size="sm"
              >体验示例</button>
            </div>
          </div>
          <div class="p-8 sm:p-10 flex items-center justify-center bg-muted/25">
            <img
              src="/assets/feature-poster-func.png"
              alt="中文规格表转化为英文智能戒指海报与合规核验功能示意"
              class="w-72 sm:w-80 h-auto object-contain drop-shadow-[0_14px_28px_rgba(5,109,232,0.14)]"
            />
          </div>
        </section>

        <!-- 4. Feature Split Row 2: Functional AI Short Drama Subtitle Illustration -->
        <section class="grid md:grid-cols-2 border-b border-border">
          <div class="order-2 md:order-1 p-8 sm:p-10 flex items-center justify-center bg-muted/25 border-t md:border-t-0 md:border-r border-border">
            <img
              src="/assets/feature-drama-func.png"
              alt="竖屏 AI 短剧画面、双语 SRT 字幕时间轴与礼节合规盾牌功能示意"
              class="w-72 sm:w-80 h-auto object-contain drop-shadow-[0_14px_28px_rgba(5,109,232,0.14)]"
            />
          </div>
          <div class="order-1 md:order-2 p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <span class="text-xs font-mono font-semibold text-primary">SCENARIO 02 · AI 短剧字幕</span>
            <h3 class="text-2xl sm:text-[28px] font-semibold tracking-[-0.02em] text-foreground leading-snug">
              短剧剧本与 SRT 字幕<br />文化爽点重构与礼节排雷
            </h3>
            <p class="text-sm text-muted-foreground leading-relaxed">
              上传标准 .srt 字幕或中文剧本，自动拆句并实时校验英文阅读速率（CPS ≤ 17 字符/秒），规避欧美下跪羞辱与中东宗教饮食禁忌，直接导出双语 SRT 文件。
            </p>
            <div class="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=drama"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground"
                data-size="sm"
              >
                <span>新建 AI 短剧项目</span>
                ${icon(`arrowRight`,`size-3.5`)}
              </button>
              <button
                type="button"
                hx-get="/hx/workbench/heir-ep01/materials"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn"
                data-variant="ghost"
                data-size="sm"
              >体验示例</button>
            </div>
          </div>
        </section>

        <!-- 5. Tars-Style "Frameworks" 2-Col Editorial List: 4-Step Pipeline -->
        <section class="border-b border-border">
          <div class="px-6 py-14 sm:px-10 text-center space-y-2 border-b border-border">
            <h2 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">标准四步惯用流程</h2>
            <p class="text-sm text-muted-foreground">每一步均由 AI 引擎与知乎站内检索驱动，未生成阶段严格锁定，确保交付可追溯。</p>
          </div>
          <div class="grid md:grid-cols-12">
            <div class="md:col-span-5 p-8 sm:p-10 border-b md:border-b-0 md:border-r border-border flex flex-col justify-between bg-muted/20">
              <div class="space-y-3">
                <div class="text-xs font-mono text-primary">WORKFLOW PROTOCOL</div>
                <h3 class="text-xl font-semibold text-foreground leading-snug">
                  从原始中文素材到合规海外成品的确定性流水线
                </h3>
                <p class="text-xs text-muted-foreground leading-relaxed">
                  新建项目后自动落入第一步，确认事实后点击右上角「下一步」依次解锁知乎转译、法规礼节排查与最终成品工作台。
                </p>
              </div>
              <div class="pt-6">
                <button
                  type="button"
                  hx-get="/hx/projects"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn"
                  data-variant="outline"
                  data-size="sm"
                >
                  <span>进入项目看板</span>
                  ${icon(`arrowRight`,`size-3.5`)}
                </button>
              </div>
            </div>

            <div class="md:col-span-7 divide-y divide-border">
              ${[{num:`01`,title:`资料与设定核验`,desc:`支持多份产品文档与 SRT 字幕一键上传，自动提取核心规格并支持一键全部确认。`},{num:`02`,title:`知乎语境转译`,desc:`结合知乎高赞海外实操回答，将中式黑话与文化梗重构为当地受众有共鸣的表达。`},{num:`03`,title:`当地法规与礼节排查`,desc:`调用知乎站内检索与四国合规规则，在成品生成前拦截广告法违禁词与风俗红线。`},{num:`04`,title:`英文海报与双语 SRT 交付`,desc:`实时渲染多比例高清英文海报（PNG/SVG）或校验 CPS 语速的双语 SRT 字幕包。`}].map(e=>`
                <div class="px-7 py-6 hover:bg-muted/30 transition-colors">
                  <div class="flex items-baseline gap-3">
                    <span class="font-mono text-xs font-semibold text-primary">${e.num}</span>
                    <h4 class="text-sm font-semibold text-foreground">${e.title}</h4>
                  </div>
                  <p class="mt-1.5 pl-7 text-xs text-muted-foreground leading-relaxed">${e.desc}</p>
                </div>`).join(``)}
            </div>
          </div>
        </section>

        <!-- 6. Tars-Style 3-Column Grid: Regional Compliance Coverage -->
        <section>
          <div class="px-6 py-14 sm:px-10 text-center space-y-2 border-b border-border">
            <h2 class="text-2xl sm:text-3xl font-semibold tracking-[-0.025em] text-foreground">四大目标市场双引擎排查</h2>
            <p class="text-sm text-muted-foreground">按目标地区动态切换广告法条款与 5 维文化礼节清单，并关联知乎原回答链接。</p>
          </div>
          <div class="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
            ${[{code:`US · 北美市场`,title:`FTC / FDA / Meta 合规引擎`,desc:`自动拦截医疗级越界宣称、Personal Attributes 封户红线与欧美 DEI 文化冲突。`},{code:`GCC · 中东市场`,title:`UAE 媒体准则与宗教风俗体检`,desc:`排查饮酒庆祝、暴露着装、绝对化承诺与当地社交礼节禁忌，一键替换得体表达。`},{code:`JP / EU · 日欧市场`,title:`景品表示法与 Omnibus 指令`,desc:`规避日本“行业第一”优良误认与数字 4 忌讳，自动对齐欧盟促销合规与公制单位。`}].map(e=>`
              <div class="p-8 space-y-3">
                <div class="text-xs font-mono font-medium text-primary">${e.code}</div>
                <h3 class="text-base font-semibold text-foreground">${e.title}</h3>
                <p class="text-xs text-muted-foreground leading-relaxed">${e.desc}</p>
              </div>`).join(``)}
          </div>

          <!-- Bottom Conversion Strip -->
          <div class="border-t border-border px-6 py-14 sm:px-10 text-center space-y-5 bg-muted/20">
            <h3 class="text-2xl font-semibold tracking-[-0.02em] text-foreground">准备好让你的下一份内容合规出海了吗？</h3>
            <div class="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                hx-get="/hx/projects"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="btn bg-foreground text-background hover:opacity-90 dark:bg-primary dark:text-primary-foreground px-6"
                data-size="lg"
              >
                <span>进入项目看板</span>
                ${icon(`arrowRight`,`size-4`)}
              </button>
              <button
                type="button"
                hx-get="/hx/modal/new-project?scenario=product"
                hx-target="#modal-root"
                hx-swap="innerHTML"
                class="btn"
                data-variant="outline"
                data-size="lg"
              >
                ${icon(`plus`,`size-4`)}
                <span>直接新建项目</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `}var RATIO_DIMS={portrait:{w:720,h:900,label:`4:5 竖版海报`},square:{w:800,h:800,label:`1:1 社媒方图`},landscape:{w:960,h:540,label:`16:9 横版 Banner`}},POSTER_RATIOS=[[`portrait`,RATIO_DIMS.portrait.label],[`square`,RATIO_DIMS.square.label],[`landscape`,RATIO_DIMS.landscape.label]],POSTER_THEMES=[[`zhihu-blue`,`知乎蓝`],[`clean-light`,`极简白`],[`dark-editorial`,`深空灰`]];function escXml(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&apos;`)}function wrapText(e,t,n){let r=e.trim().split(/\s+/),i=[],a=``;for(let e of r){let r=a?`${a} ${e}`:e;if(r.length<=t)a=r;else if(a&&i.push(a),a=e,i.length>=n-1)break}return a&&i.length<n&&i.push(a),i.length?i:[e.slice(0,t)]}function buildPosterSvg(e){let{w:t,h:n}=RATIO_DIMS[e.ratio],r=e.ratio===`landscape`,i=e.theme===`zhihu-blue`?{bg:`#056DE8`,card:`rgba(255,255,255,0.10)`,border:`rgba(255,255,255,0.22)`,fg:`#FFFFFF`,muted:`rgba(255,255,255,0.82)`,accent:`#FFFFFF`,ctaBg:`#FFFFFF`,ctaFg:`#056DE8`}:e.theme===`dark-editorial`?{bg:`#0B111E`,card:`#141D2F`,border:`#26334B`,fg:`#F8FAFC`,muted:`#94A3B8`,accent:`#3B8BFF`,ctaBg:`#3B8BFF`,ctaFg:`#FFFFFF`}:{bg:`#FFFFFF`,card:`#F5F8FD`,border:`#DDE5F0`,fg:`#111827`,muted:`#5B6576`,accent:`#056DE8`,ctaBg:`#056DE8`,ctaFg:`#FFFFFF`},a=r?56:54,o=wrapText(e.headline,r?34:24,3),s=wrapText(e.subheadline,r?56:40,2),c=r?42:46,l=Math.round(c*1.18),u=r?148:176,d=u+o.length*l+18,f=d+s.length*28+(r?24:40),p=n-(r?86:104),m=e.bullets.slice(0,3).map((e,t)=>{let n=f+t*(r?38:50),o=e.length>(r?62:46)?`${e.slice(0,r?60:44)}…`:e;return`
      <g transform="translate(${a}, ${n})">
        <circle cx="8" cy="-5" r="4" fill="${i.accent}" />
        <text x="24" y="0" fill="${i.fg}" font-size="${r?17:19}" font-weight="500" font-family="Inter, -apple-system, BlinkMacSystemFont, sans-serif">${escXml(o)}</text>
      </g>`});return`<svg xmlns="http://www.w3.org/2000/svg" width="${t}" height="${n}" viewBox="0 0 ${t} ${n}">
  <rect width="${t}" height="${n}" fill="${i.bg}" />
  <rect x="${a-18}" y="${a-18}" width="${t-(a-18)*2}" height="${n-(a-18)*2}" rx="20" fill="${i.card}" stroke="${i.border}" stroke-width="1.5" />

  <!-- Top Brand & Market Tag -->
  <text x="${a}" y="${a+24}" fill="${i.accent}" font-size="15" font-weight="700" letter-spacing="1.8" font-family="Inter, -apple-system, sans-serif">${escXml(e.brand.toUpperCase())}</text>
  <text x="${t-a}" y="${a+24}" text-anchor="end" fill="${i.muted}" font-size="14" font-weight="500" font-family="Inter, -apple-system, sans-serif">${escXml(e.marketLabel)}</text>
  <line x1="${a}" y1="${a+44}" x2="${t-a}" y2="${a+44}" stroke="${i.border}" stroke-width="1" />

  <!-- Eyebrow -->
  <text x="${a}" y="${u-42}" fill="${i.muted}" font-size="14" font-weight="600" letter-spacing="1.2" font-family="Inter, -apple-system, sans-serif">${escXml(e.eyebrow.toUpperCase())}</text>

  <!-- Main Headline -->
  ${o.map((e,t)=>`<text x="${a}" y="${u+t*l}" fill="${i.fg}" font-size="${c}" font-weight="700" letter-spacing="-0.8" font-family="Inter, -apple-system, sans-serif">${escXml(e)}</text>`).join(`
  `)}

  <!-- Subheadline -->
  ${s.map((e,t)=>`<text x="${a}" y="${d+t*28}" fill="${i.muted}" font-size="19" font-weight="400" font-family="Inter, -apple-system, sans-serif">${escXml(e)}</text>`).join(`
  `)}

  <!-- Key Value Bullets -->
  ${m.join(`
`)}

  <!-- Bottom CTA Pill + Compliance Mark -->
  <rect x="${a}" y="${p-34}" width="240" height="50" rx="10" fill="${i.ctaBg}" />
  <text x="${a+120}" y="${p-3}" text-anchor="middle" fill="${i.ctaFg}" font-size="16" font-weight="700" font-family="Inter, -apple-system, sans-serif">${escXml(e.cta)}</text>
  <text x="${t-a}" y="${p-4}" text-anchor="end" fill="${i.muted}" font-size="12" font-family="Inter, -apple-system, sans-serif">Verified by Zhihu Bridge</text>
</svg>`}function wrapDialog(e,t,n,r=`max-w-lg`){return`
    <div data-modal-backdrop class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]" role="dialog" aria-modal="true">
      <div class="w-full ${r} max-h-[90vh] flex flex-col rounded-xl border border-border bg-card shadow-lg overflow-hidden">
        <div class="flex shrink-0 items-start justify-between gap-4 border-b border-border px-5 py-4">
          <div class="min-w-0">
            <h2 class="text-base font-semibold text-foreground truncate">${escapeHtml(e)}</h2>
            <p class="text-xs text-muted-foreground mt-0.5">${escapeHtml(t)}</p>
          </div>
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn shrink-0"
            data-variant="ghost"
            data-size="icon-sm"
            aria-label="关闭弹窗"
          >${icon(`x`,`size-4`)}</button>
        </div>
        <div class="p-5 overflow-y-auto">${n}</div>
      </div>
    </div>
  `}function renderNewProjectModal(e=`product`){return wrapDialog(`新建出海项目`,`上传真实文档/SRT 字幕或粘贴中文内容，系统将立即解析并生成可编辑成品。`,`
      <form
        hx-post="/hx/projects/create"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="space-y-1.5">
          <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
          <input id="proj-name" name="name" type="text" required placeholder="${e===`drama`?`例如：《逆袭千金》第 2 集`:`例如：AeroBuds 降噪耳机海外海报`}" class="input w-full" />
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-scenario" class="text-xs font-medium text-foreground">项目类型</label>
            <select
              id="proj-scenario"
              name="scenario"
              class="select w-full"
              onchange="var t=document.getElementById('proj-text'); if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '输入中文产品卖点或广告初稿（例如：核心成分：2%植物胜肽；防水等级：5ATM）';"
            >
              <option value="product" ${e===`product`?`selected`:``}>${SCENARIO_META.product.label}</option>
              <option value="drama" ${e===`drama`?`selected`:``}>${SCENARIO_META.drama.label}</option>
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标市场（法规与风俗基准）</label>
            <select id="proj-market" name="market" class="select w-full">
              ${[`US`,`GCC`,`JP`,`EU`].map(e=>`<option value="${e}">${MARKET_META[e].label}</option>`).join(``)}
            </select>
          </div>
        </div>

        <div class="space-y-1.5">
          <span class="text-xs font-medium text-foreground block">上传多份素材文件（支持一次多选或连续追加）</span>
          <label
            for="proj-file-input"
            class="flex flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-border bg-muted/30 px-4 py-4 text-center cursor-pointer hover:border-primary/50 hover:bg-secondary/30 transition-colors"
          >
            <span class="text-primary">${icon(`upload`,`size-5`)}</span>
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 .srt / .md / .txt / .csv 文件</span>
            <span class="text-[11px] text-muted-foreground">创建后将自动进入「01 资料与设定」核验所有素材与提取事实</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept=".srt,.md,.txt,.csv"
              class="sr-only"
              onchange="window.zbReadUploadFiles?.(this)"
            />
            <input id="proj-files-json" type="hidden" name="filesJson" value="[]" />
          </label>
          <div id="proj-file-list" class="flex flex-wrap gap-1.5 empty:hidden pt-1"></div>
        </div>

        <div class="space-y-1.5">
          <label for="proj-text" class="text-xs font-medium text-foreground">中文产品资料 / 短剧字幕内容</label>
          <textarea
            id="proj-text"
            name="rawText"
            rows="4"
            placeholder="${e===`drama`?`可直接粘贴标准 SRT 时间轴，或按行输入：
管家：三年之期已到，恭迎大小姐回府！
继母：还不快跪下磕头认错！`:`输入中文产品卖点或广告初稿（例如：定制6层主板，5ATM防水，全天候医疗级监测）`}"
            class="textarea w-full text-sm"
          ></textarea>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >取消</button>
          <button type="submit" class="btn" data-variant="primary" data-size="sm">创建并进入工作台</button>
        </div>
      </form>
    `)}function renderApiSettingsModal(){let e=loadLlmConfig(),t=hasLiveLlm();return wrapDialog(`后台 AI 引擎与 API 配置`,`默认已直连你本机安装的 Codex Agent（只读无痕模式，免填 Key）；也可随时切换为 Gemini 或 OpenAI 兼容 API。`,`
      <form
        hx-post="/hx/settings/llm"
        hx-target="#modal-root"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="flex items-center justify-between rounded-lg border border-border bg-muted/35 px-3.5 py-2.5 text-xs">
          <span class="text-muted-foreground">当前驱动引擎</span>
          <span class="badge" data-variant="${t?`secondary`:`outline`}">${e.provider===`codex-cli`?`Codex Agent（本机后台直连）`:t?`已连接 · ${escapeHtml(e.model)}`:`本地智能规则引擎（免 Key）`}</span>
        </div>

        <div class="space-y-1.5">
          <label for="llm-provider" class="text-xs font-medium text-foreground">AI 引擎来源</label>
          <select
            id="llm-provider"
            name="provider"
            class="select w-full"
            onchange="var ext=document.getElementById('llm-external-fields'),u=document.getElementById('llm-url'),m=document.getElementById('llm-model'); if(this.value==='codex-cli'){if(ext)ext.classList.add('hidden');if(m)m.value='codex-cli (本地后台)';}else{if(ext)ext.classList.remove('hidden');if(this.value==='gemini'){if(u)u.value='https://generativelanguage.googleapis.com/v1beta';if(m)m.value='gemini-2.5-flash';}else{if(u)u.value='https://api.siliconflow.cn/v1';if(m)m.value='deepseek-ai/DeepSeek-V3';}}"
          >
            <option value="codex-cli" ${e.provider===`codex-cli`?`selected`:``}>本机 Codex Agent（免 Key · 自动调用后台 CLI）</option>
            <option value="gemini" ${e.provider===`gemini`?`selected`:``}>Google Gemini 原生 API</option>
            <option value="openai" ${e.provider===`openai`?`selected`:``}>OpenAI 兼容 API（硅基流动 / DeepSeek）</option>
          </select>
        </div>

        <div id="llm-external-fields" class="space-y-3 ${e.provider===`codex-cli`?`hidden`:``}">
          <div class="space-y-1.5">
            <label for="llm-url" class="text-xs font-medium text-foreground">API Base URL</label>
            <input id="llm-url" name="baseUrl" type="url" value="${escapeHtml(e.baseUrl)}" class="input w-full text-sm font-mono" />
          </div>
          <div class="space-y-1.5">
            <label for="llm-key" class="text-xs font-medium text-foreground">API Key（仅保存在本地浏览器）</label>
            <input id="llm-key" name="apiKey" type="password" value="${escapeHtml(e.apiKey)}" placeholder="AIza... 或 sk-..." class="input w-full text-sm font-mono" />
          </div>
          <div class="space-y-1.5">
            <label for="llm-model" class="text-xs font-medium text-foreground">模型名称</label>
            <input id="llm-model" name="model" type="text" value="${escapeHtml(e.model)}" class="input w-full text-sm font-mono" />
          </div>
        </div>

        <div class="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >取消</button>
          <button type="submit" class="btn" data-variant="primary" data-size="sm">保存引擎配置</button>
        </div>
      </form>
    `)}function renderExportModal(e,t=`primary`){let n=store.get(e),r=store.buildPrimaryExport(n),i=n.insights.filter(e=>e.enabled).map(e=>`${e.term}  →  ${e.localized}\n依据：${e.reason}`).join(`

`),a=t===`compliance`?store.buildComplianceReport(n):t===`glossary`?i||`暂无启用中的术语策略。`:r.content,o=t===`primary`?r.ext:t===`compliance`?`md`:`txt`,s=`${n.id}-${t}.${o}`,c=[[`primary`,r.label],[`compliance`,`合规与礼节排查单`],[`glossary`,`知乎语境术语表`]],l=n.scenario===`product`&&n.productCopy?buildPosterSvg({...n.productCopy,marketLabel:MARKET_META[n.market].short,ratio:n.productCopy.posterRatio,theme:n.productCopy.posterTheme}):``;return wrapDialog(`导出交付包 · ${n.name}`,`${SCENARIO_META[n.scenario].label} · ${MARKET_META[n.market].label}`,`
      <div class="space-y-4">
        <div class="inline-flex items-center rounded-md bg-muted p-0.5">
          ${c.map(([e,r])=>`
            <button
              type="button"
              hx-get="/hx/modal/export/${n.id}?tab=${e}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="px-3 py-1 text-xs font-medium rounded-sm transition-colors cursor-pointer ${t===e?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
            >${r}</button>`).join(``)}
        </div>

        <pre id="export-preview" class="max-h-64 overflow-auto rounded-lg border border-border bg-muted/50 p-3.5 text-xs font-mono text-foreground whitespace-pre-wrap">${escapeHtml(a)}</pre>

        ${l?`<div id="export-poster-svg" class="hidden">${l}</div>`:``}

        <div class="flex flex-wrap items-center justify-end gap-2">
          ${l?`<button
                  type="button"
                  onclick="window.zbDownloadPosterPng?.('${n.id}-poster.png', document.getElementById('export-poster-svg')?.innerHTML || '');"
                  class="btn"
                  data-variant="outline"
                  data-size="sm"
                >
                  ${icon(`download`,`size-3.5`)}
                  <span>下载海报 PNG</span>
                </button>`:``}
          <button
            type="button"
            onclick="window.zbDownloadText?.('${s}', document.getElementById('export-preview')?.textContent || '');"
            class="btn"
            data-variant="outline"
            data-size="sm"
          >
            ${icon(`download`,`size-3.5`)}
            <span>下载 .${o}</span>
          </button>
          <button
            type="button"
            onclick="navigator.clipboard?.writeText(document.getElementById('export-preview')?.textContent || ''); window.zbToast?.('已复制导出内容');"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${icon(`copy`,`size-3.5`)}
            <span>复制内容</span>
          </button>
        </div>
      </div>
    `,`max-w-xl`)}function renderArchitectureModal(){return wrapDialog(`Zhihu Bridge 产品架构`,`可真实使用的跨文化出海文案、海报与短剧字幕工作台。`,`
      <div class="space-y-3">
        ${[[`两大核心业务载体`,`聚焦「产品广告与海报出海」（生成英文文案 + 实时可下载 SVG/PNG 海报）与「AI 短剧字幕出海」（SRT 时间轴解析、CPS 语速校验与双语字幕导出）。`],[`真实文件解析与本地持久化`,`支持上传真实 .srt / .md / .txt / .csv 文件自动拆句，所有修改自动保存至浏览器 localStorage，随时刷新不丢失。`],[`双引擎法规与礼节排查`,`按目标市场（北美 US / 中东 GCC / 日本 JP / 欧盟 EU）实时扫描当地广告法条款与 5 维礼节习俗，点击拍板直接改写正文。`],[`可选接入实时大模型 API`,`点击顶栏「API 配置」填入任意 OpenAI 兼容 Key 即可启用实时 LLM 转译，未配置时默认使用本地智能规则引擎。`]].map(([e,t])=>`
          <div class="rounded-lg border border-border bg-muted/30 p-3.5">
            <div class="text-sm font-medium text-primary">${e}</div>
            <p class="text-xs text-muted-foreground mt-1 leading-relaxed">${t}</p>
          </div>`).join(``)}
        <div class="flex justify-end pt-2">
          <button
            type="button"
            hx-get="/hx/modal/close"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >知道了</button>
        </div>
      </div>
    `)}var STEPS=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}];function zhihuLinkHref(e,t){return e&&/^https?:\/\//.test(e)?e:`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t)}`}var MARKETS=[`US`,`GCC`,`JP`,`EU`],TONES=[`克制专业`,`强冲突快节奏`,`高转化口播`,`自然生活化`];function renderMaterialsStep(e){let t=e.facts.filter(e=>e.status===`confirmed`).length;return`
    <div class="grid gap-6 lg:grid-cols-12">
      <aside class="lg:col-span-4 space-y-3">
        <div class="flex items-center justify-between px-0.5">
          <div class="flex items-center gap-2">
            <h2 class="text-sm font-semibold text-foreground">原始素材</h2>
            <span class="text-xs text-muted-foreground">${e.sources.length} 份</span>
          </div>
          <label class="btn cursor-pointer" data-variant="ghost" data-size="xs">
            ${icon(`plus`,`size-3`)}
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
        <div class="surface-card divide-y divide-border rounded-xl">
          ${e.sources.map(e=>`
            <div class="flex items-center gap-3 p-3.5">
              <div class="flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                ${icon(`file`,`size-4`)}
              </div>
              <div class="min-w-0 flex-1">
                <div class="truncate text-sm font-medium text-foreground">${escapeHtml(e.name)}</div>
                <div class="text-xs text-muted-foreground">${escapeHtml(e.type)} · ${escapeHtml(e.size)}</div>
              </div>
              <span class="text-xs text-muted-foreground shrink-0">已解析</span>
            </div>`).join(``)}
        </div>
      </aside>

      <section class="lg:col-span-8 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <h2 class="text-sm font-semibold text-foreground">核心事实与设定核验</h2>
          <div class="flex items-center gap-2.5">
            <span class="text-xs text-muted-foreground">已确认 ${t}/${e.facts.length}</span>
            ${t<e.facts.length?`<button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/facts/confirm-all"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn"
                    data-variant="secondary"
                    data-size="xs"
                  >
                    ${icon(`check`,`size-3`)}
                    <span>一键全部确认</span>
                  </button>`:`<span class="text-xs font-medium text-primary">已全部确认</span>`}
          </div>
        </div>

        <div class="surface-card divide-y divide-border rounded-xl">
          ${e.facts.map(t=>{let n=t.status===`confirmed`;return`
              <div class="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div class="space-y-1 min-w-0">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="text-sm font-medium text-foreground">${escapeHtml(t.label)}</span>
                    <span class="text-xs text-muted-foreground">${escapeHtml(t.source)}</span>
                  </div>
                  <p class="text-sm text-muted-foreground">${escapeHtml(t.value)}</p>
                </div>
                <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                  <button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/facts/${t.id}/toggle"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn"
                    data-variant="${n?`secondary`:`outline`}"
                    data-size="sm"
                  >
                    ${n?`${icon(`check`,`size-3.5`)}<span>已确认</span>`:`<span class="text-primary">确认</span>`}
                  </button>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/facts/${t.id}/delete"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-destructive"
                    data-variant="ghost"
                    data-size="icon-sm"
                    title="删除"
                    aria-label="删除事实"
                  >${icon(`trash`,`size-3.5`)}</button>
                </div>
              </div>`}).join(``)}
        </div>

        <!-- Add New Fact Form -->
        <form
          hx-post="/hx/workbench/${e.id}/facts/add"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="surface-card rounded-xl p-4 grid gap-2.5 sm:grid-cols-12 sm:items-center"
        >
          <input name="label" type="text" required placeholder="新增项名称（如：保修期 / 主角人设）" class="input sm:col-span-3 text-sm" />
          <input name="value" type="text" required placeholder="输入可核验的事实或剧情设定" class="input sm:col-span-7 text-sm" />
          <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
            ${icon(`plus`,`size-3.5`)}
            <span>添加</span>
          </button>
        </form>
      </section>
    </div>
  `}function renderInsightsStep(e){return`
    <div class="space-y-4">
      <div class="flex items-center justify-between px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">知乎语境转译规则</h2>
          <p class="text-xs text-muted-foreground mt-0.5">启用中的规则将用于指导文案与字幕的本地化改写。</p>
        </div>
        <span class="text-xs text-muted-foreground">已启用 ${e.insights.filter(e=>e.enabled).length}/${e.insights.length}</span>
      </div>

      <div class="grid gap-4">
        ${e.insights.map(t=>`
          <article class="surface-card rounded-xl p-5 space-y-4 ${t.enabled?``:`opacity-60`}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                <span class="text-sm font-semibold text-foreground">${escapeHtml(t.term)}</span>
                <span class="badge" data-variant="${t.enabled?`secondary`:`outline`}">${t.enabled?`已启用`:`已停用`}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/insights/${t.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn"
                  data-variant="ghost"
                  data-size="xs"
                >${t.enabled?`停用`:`启用`}</button>
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/insights/${t.id}/delete"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="btn text-muted-foreground hover:text-destructive"
                  data-variant="ghost"
                  data-size="icon-xs"
                  aria-label="删除规则"
                >${icon(`trash`,`size-3.5`)}</button>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-lg bg-muted/70 px-4 py-3">
                <div class="text-[11px] text-muted-foreground mb-1">常见直译</div>
                <div class="text-[13px] text-muted-foreground line-through decoration-muted-foreground/60">${escapeHtml(t.literal)}</div>
              </div>
              <div class="rounded-lg border border-primary/25 bg-secondary/50 px-4 py-3">
                <div class="text-[11px] font-medium text-primary mb-1">本地化表达</div>
                <div class="text-sm font-medium text-foreground">${escapeHtml(t.localized)}</div>
              </div>
            </div>

            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
              <span>${escapeHtml(t.reason)}</span>
              <a
                href="${escapeHtml(zhihuLinkHref(t.zhihuUrl,`${t.term} 出海 本地化`))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                title="${escapeHtml(t.zhihuCite)}"
              >
                ${icon(`book`,`size-3.5`)}
                <span>${escapeHtml(t.zhihuCite.split(`·`)[0].trim())}</span>
                ${icon(`external`,`size-3`)}
              </a>
            </div>
          </article>`).join(``)}
      </div>

      <!-- Add Custom Term Rule -->
      <form
        hx-post="/hx/workbench/${e.id}/insights/add"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="surface-card rounded-xl p-4 space-y-3"
      >
        <div class="text-xs font-medium text-foreground">新增自定义转译规则</div>
        <div class="grid gap-2.5 sm:grid-cols-3">
          <input name="term" type="text" required placeholder="中文原词（如：国潮设计）" class="input text-sm" />
          <input name="literal" type="text" placeholder="易踩坑直译（选填）" class="input text-sm" />
          <input name="localized" type="text" required placeholder="推荐英文表达" class="input text-sm" />
        </div>
        <div class="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <input name="reason" type="text" placeholder="改写原因说明（选填）" class="input flex-1 text-sm" />
          <button type="submit" class="btn shrink-0" data-variant="outline" data-size="sm">
            ${icon(`plus`,`size-3.5`)}
            <span>添加规则</span>
          </button>
        </div>
      </form>
    </div>
  `}function renderProductContent(e){let t=e.productCopy;if(!t)return``;let n=buildPosterSvg({...t,marketLabel:MARKET_META[e.market].short,ratio:t.posterRatio,theme:t.posterTheme});return`
    <div class="grid gap-6 lg:grid-cols-12 items-start">
      <!-- Left: Editable English Copy Form -->
      <form
        hx-post="/hx/workbench/${e.id}/product/save"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="lg:col-span-6 surface-card rounded-xl p-5 space-y-4"
      >
        <div class="flex items-center justify-between gap-2 pb-2 border-b border-border">
          <div>
            <h2 class="text-sm font-semibold text-foreground">英文广告与海报文案</h2>
            <p class="text-xs text-muted-foreground mt-0.5">修改任意字段后保存，右侧海报实时重绘。</p>
          </div>
          <button
            type="button"
            onclick="window.zbAiRewriteProduct?.('${e.id}')"
            class="btn shrink-0"
            data-variant="secondary"
            data-size="xs"
          >
            ${icon(`sparkles`,`size-3.5`)}
            <span>AI 一键润色</span>
          </button>
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1">
            <label class="text-xs font-medium text-muted-foreground">品牌名 (Brand)</label>
            <input name="brand" type="text" value="${escapeHtml(t.brand)}" class="input w-full text-sm" />
          </div>
          <div class="space-y-1">
            <label class="text-xs font-medium text-muted-foreground">顶部副标 (Eyebrow)</label>
            <input name="eyebrow" type="text" value="${escapeHtml(t.eyebrow)}" class="input w-full text-sm" />
          </div>
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted-foreground">英文主标题 (Headline)</label>
          <input name="headline" type="text" value="${escapeHtml(t.headline)}" class="input w-full text-sm font-medium" />
        </div>

        <div class="space-y-1">
          <label class="text-xs font-medium text-muted-foreground">副标题说明 (Subheadline)</label>
          <textarea name="subheadline" rows="2" class="textarea w-full text-sm">${escapeHtml(t.subheadline)}</textarea>
        </div>

        <div class="space-y-2">
          <label class="text-xs font-medium text-muted-foreground block">核心卖点（最多 3 条，同步展示在海报）</label>
          <input name="bullet0" type="text" value="${escapeHtml(t.bullets[0]??``)}" placeholder="卖点 1" class="input w-full text-sm" />
          <input name="bullet1" type="text" value="${escapeHtml(t.bullets[1]??``)}" placeholder="卖点 2" class="input w-full text-sm" />
          <input name="bullet2" type="text" value="${escapeHtml(t.bullets[2]??``)}" placeholder="卖点 3" class="input w-full text-sm" />
        </div>

        <div class="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div class="flex-1 space-y-1">
            <label class="text-xs font-medium text-muted-foreground">行动按钮 (CTA)</label>
            <input name="cta" type="text" value="${escapeHtml(t.cta)}" class="input w-full text-sm" />
          </div>
          <button type="submit" class="btn shrink-0" data-variant="primary" data-size="sm">保存并刷新海报</button>
        </div>
      </form>

      <!-- Right: Live SVG Poster Preview & Export -->
      <section class="lg:col-span-6 surface-card rounded-xl p-5 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-sm font-semibold text-foreground">英文宣传海报实时预览</h2>
          <div class="flex items-center gap-1.5">
            <button
              type="button"
              onclick="window.zbDownloadText?.('${e.id}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '');"
              class="btn"
              data-variant="outline"
              data-size="xs"
            >下载 SVG</button>
            <button
              type="button"
              onclick="window.zbDownloadPosterPng?.('${e.id}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '');"
              class="btn"
              data-variant="secondary"
              data-size="xs"
            >
              ${icon(`download`,`size-3`)}
              <span>下载 PNG</span>
            </button>
          </div>
        </div>

        <!-- Ratio & Theme Switchers -->
        <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div class="inline-flex items-center rounded-md bg-muted p-0.5">
            ${POSTER_RATIOS.map(([n,r])=>`
              <button
                type="button"
                hx-post="/hx/workbench/${e.id}/product/poster?ratio=${n}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${t.posterRatio===n?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
              >${r}</button>`).join(``)}
          </div>

          <div class="inline-flex items-center rounded-md bg-muted p-0.5">
            ${POSTER_THEMES.map(([n,r])=>`
              <button
                type="button"
                hx-post="/hx/workbench/${e.id}/product/poster?theme=${n}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="px-2.5 py-1 rounded-sm font-medium transition-colors cursor-pointer ${t.posterTheme===n?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
              >${r}</button>`).join(``)}
          </div>
        </div>

        <!-- Live Rendered SVG Poster -->
        <div class="rounded-lg border border-border bg-muted/40 p-3 flex items-center justify-center overflow-hidden">
          <div id="live-poster-canvas" class="w-full max-w-[440px] [&_svg]:w-full [&_svg]:h-auto [&_svg]:rounded-lg [&_svg]:shadow-sm">
            ${n}
          </div>
        </div>
      </section>
    </div>
  `}function renderDramaContent(e){let t=e.dramaCues??[];return`
    <div class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">AI 短剧双语时间轴字幕（SRT）</h2>
          <p class="text-xs text-muted-foreground mt-0.5">支持逐条修改中英台词、增删字幕条，实时计算英文阅读速率（CPS ≤ 17 字符/秒）。</p>
        </div>
        <div class="flex items-center gap-2">
          <button
            type="button"
            onclick="window.zbAiTranslateDrama?.('${e.id}')"
            class="btn"
            data-variant="secondary"
            data-size="sm"
          >
            ${icon(`sparkles`,`size-3.5`)}
            <span>AI 一键重译字幕</span>
          </button>
          <span class="badge" data-variant="outline">${t.length} 条字幕</span>
        </div>
      </div>

      <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
        ${t.map(t=>{let n=+(t.en.length/Math.max(t.durationSec,1)).toFixed(1),r=n<=17;return`
            <form
              hx-post="/hx/workbench/${e.id}/drama/${t.id}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="p-4 sm:p-5 space-y-3"
            >
              <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-mono font-semibold text-primary">#${String(t.index).padStart(2,`0`)}</span>
                  <input name="timecode" type="text" value="${escapeHtml(t.timecode)}" class="input h-7 w-52 font-mono text-xs" />
                  <input name="speaker" type="text" value="${escapeHtml(t.speaker)}" class="input h-7 w-28 text-xs" />
                </div>
                <div class="flex items-center gap-2">
                  <span class="text-xs font-medium ${r?`text-primary`:`text-destructive`}">
                    ${n} 字/秒 · ${r?`达标`:`偏长`}
                  </span>
                  <button type="submit" class="btn" data-variant="outline" data-size="xs">保存</button>
                  <button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/drama/${t.id}/delete"
                    hx-target="#main-view"
                    hx-swap="innerHTML"
                    class="btn text-muted-foreground hover:text-destructive"
                    data-variant="ghost"
                    data-size="icon-xs"
                    aria-label="删除字幕"
                  >${icon(`trash`,`size-3.5`)}</button>
                </div>
              </div>

              <div class="grid gap-3 sm:grid-cols-2">
                <div class="rounded-lg bg-muted/60 px-3.5 py-2">
                  <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                  <input name="zh" type="text" value="${escapeHtml(t.zh)}" class="w-full bg-transparent text-sm text-foreground focus:outline-none border-b border-transparent focus:border-primary pb-0.5" />
                </div>
                <div class="rounded-lg border border-primary/25 bg-secondary/40 px-3.5 py-2">
                  <div class="text-[11px] font-medium text-primary mb-1">海外英文字幕</div>
                  <input name="en" type="text" value="${escapeHtml(t.en)}" class="w-full bg-transparent text-sm font-medium text-foreground focus:outline-none border-b border-transparent focus:border-primary pb-0.5" />
                </div>
              </div>
              ${t.note?`<div class="text-xs text-muted-foreground">${escapeHtml(t.note)}</div>`:``}
            </form>`}).join(``)}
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
        <input name="en" type="text" placeholder="英文字幕（留空自动初译）" class="input sm:col-span-4 text-sm" />
        <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="sm">
          ${icon(`plus`,`size-3.5`)}
          <span>新增字幕</span>
        </button>
      </form>
    </div>
  `}function renderReviewStep(e,t=`adlaw`){let n=store.getAdLawFindings(e),r=store.getCulturalFindings(e),i=n.filter(e=>!e.selectedOption).length,a=r.filter(e=>!e.selectedOption).length,o=[...n,...r].filter(e=>e.severity===`blocker`&&!e.selectedOption).length,s=MARKET_META[e.market],c=new Set(r.map(e=>e.dimension));return`
    <div class="space-y-6">
      <div class="surface-card rounded-xl grid grid-cols-3 divide-x divide-border">
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">广告法待处理</span>
          <span class="text-lg font-semibold tabular-nums ${i>0?`text-primary`:`text-foreground`}">${i}<span class="text-xs font-normal text-muted-foreground">/${n.length}</span></span>
        </div>
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">礼节风俗待处理</span>
          <span class="text-lg font-semibold tabular-nums ${a>0?`text-primary`:`text-foreground`}">${a}<span class="text-xs font-normal text-muted-foreground">/${r.length}</span></span>
        </div>
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">未解除阻断项</span>
          <span class="text-lg font-semibold tabular-nums ${o>0?`text-destructive`:`text-foreground`}">${o}</span>
        </div>
      </div>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="inline-flex items-center rounded-lg bg-muted p-1 self-start" role="tablist">
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${t===`adlaw`?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
          >当地广告法排查 (${n.length})</button>
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=customs"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${t===`customs`?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
          >当地礼节习俗排查 (${r.length})</button>
        </div>

        <div class="flex flex-wrap items-center gap-3">
          <span class="text-xs text-muted-foreground">适用：<span class="font-medium text-foreground">${escapeHtml(s.lawFramework)}</span></span>
          <button
            type="button"
            onclick="window.zbRescanWithAi?.('${e.id}', '${t}')"
            class="btn"
            data-variant="outline"
            data-size="xs"
          >
            ${icon(`refresh`,`size-3`)}
            <span>重新扫描当前内容</span>
          </button>
        </div>
      </div>

      ${t===`adlaw`?`
        <div class="grid gap-4">
          ${n.map(t=>{let n=!!t.selectedOption,r=t.severity===`blocker`&&!n;return`
              <article class="surface-card rounded-xl p-5 space-y-3.5 ${r?`border-destructive/40`:``}">
                <div class="flex flex-wrap items-center gap-2">
                  ${r?`<span class="badge" data-variant="destructive">阻断发布</span>`:n?`<span class="badge" data-variant="secondary">已应用至正文</span>`:`<span class="badge" data-variant="outline">高危拒审</span>`}
                  <span class="font-mono text-xs font-medium text-primary bg-secondary px-2 py-0.5 rounded">${escapeHtml(t.clause)}</span>
                  <span class="text-xs text-muted-foreground">${escapeHtml(t.location)}</span>
                </div>

                <div class="space-y-1">
                  <h3 class="text-sm font-semibold text-foreground">${escapeHtml(t.title)}</h3>
                  <p class="text-xs text-muted-foreground leading-relaxed">${escapeHtml(t.reason)}</p>
                </div>

                <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-muted/60 px-3.5 py-2 text-xs text-muted-foreground">
                  <span>命中高风险原文：<span class="text-foreground font-medium">${escapeHtml(t.excerpt)}</span></span>
                  <a
                    href="${escapeHtml(zhihuLinkHref(t.zhihuUrl,`${MARKET_META[e.market].short} ${t.clause} ${t.excerpt}`))}"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                  >
                    ${icon(`book`,`size-3.5`)}
                    <span>${escapeHtml(t.zhihuCite?t.zhihuCite.slice(0,18):`查看知乎合规讨论`)}</span>
                    ${icon(`external`,`size-3`)}
                  </a>
                </div>

                <div class="grid gap-3 sm:grid-cols-2 pt-0.5">
                  ${t.options.map(n=>{let r=t.selectedOption===n.id;return`
                      <button
                        type="button"
                        hx-post="/hx/workbench/${e.id}/review/adlaw/${t.id}?option=${n.id}"
                        hx-target="#main-view"
                        hx-swap="innerHTML"
                        class="flex flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${r?`border-primary bg-secondary/50`:`border-border hover:border-primary/45 hover:bg-muted/40`}"
                      >
                        <div class="flex w-full items-center justify-between gap-2 text-xs font-medium ${r?`text-primary`:`text-foreground`}">
                          <span>${escapeHtml(n.label)}</span>
                          ${r?icon(`check`,`size-3.5`):``}
                        </div>
                        <div class="text-[13px] text-foreground/85 leading-snug">${escapeHtml(n.preview)}</div>
                      </button>`}).join(``)}
                </div>
              </article>`}).join(``)}
        </div>
      `:`
        <div class="space-y-4">
          <div class="flex flex-wrap items-center gap-2">
            ${CULTURAL_DIMS.map(e=>{let t=c.has(e);return`<span class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${t?`border-primary/40 bg-secondary/60 text-primary font-medium`:`border-border bg-card text-muted-foreground`}">${icon(t?`alert`:`check`,`size-3`)}<span>${e}</span></span>`}).join(``)}
          </div>

          <div class="grid gap-4">
            ${r.map(t=>{let n=!!t.selectedOption,r=t.severity===`blocker`&&!n;return`
                <article class="surface-card rounded-xl p-5 space-y-3.5 ${r?`border-destructive/40`:``}">
                  <div class="flex flex-wrap items-center gap-2">
                    ${r?`<span class="badge" data-variant="destructive">礼节红线</span>`:n?`<span class="badge" data-variant="secondary">已应用至正文</span>`:`<span class="badge" data-variant="outline">习俗建议</span>`}
                    <span class="text-xs font-medium text-primary bg-secondary px-2 py-0.5 rounded">${escapeHtml(t.dimension)}</span>
                    <span class="text-xs text-muted-foreground">${escapeHtml(t.location)}</span>
                  </div>

                  <div class="space-y-1">
                    <h3 class="text-sm font-semibold text-foreground">${escapeHtml(t.title)}</h3>
                    <p class="text-xs text-muted-foreground leading-relaxed">${escapeHtml(t.reason)}</p>
                  </div>

                  <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between rounded-lg bg-muted/60 px-3.5 py-2 text-xs text-muted-foreground">
                    <span>命中高风险片段：<span class="text-foreground font-medium">${escapeHtml(t.excerpt)}</span></span>
                    <a
                      href="${escapeHtml(zhihuLinkHref(t.zhihuUrl,`${MARKET_META[e.market].short} ${t.dimension} ${t.excerpt}`))}"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                      title="${escapeHtml(t.zhihuCite)}"
                    >
                      ${icon(`book`,`size-3.5`)}
                      <span>知乎踩坑回答</span>
                      ${icon(`external`,`size-3`)}
                    </a>
                  </div>

                  <div class="grid gap-3 sm:grid-cols-2 pt-0.5">
                    ${t.options.map(n=>{let r=t.selectedOption===n.id;return`
                        <button
                          type="button"
                          hx-post="/hx/workbench/${e.id}/review/customs/${t.id}?option=${n.id}"
                          hx-target="#main-view"
                          hx-swap="innerHTML"
                          class="flex flex-col items-start gap-1.5 rounded-lg border p-3.5 text-left transition-colors cursor-pointer ${r?`border-primary bg-secondary/50`:`border-border hover:border-primary/45 hover:bg-muted/40`}"
                        >
                          <div class="flex w-full items-center justify-between gap-2 text-xs font-medium ${r?`text-primary`:`text-foreground`}">
                            <span>${escapeHtml(n.label)}</span>
                            ${r?icon(`check`,`size-3.5`):``}
                          </div>
                          <div class="text-[13px] text-foreground/85 leading-snug">${escapeHtml(n.preview)}</div>
                        </button>`}).join(``)}
                  </div>
                </article>`}).join(``)}
          </div>
        </div>
      `}
    </div>
  `}function renderWorkbench(e,t,n){let r=store.get(e),i=store.openCount(r),a=STEPS[STEPS.findIndex(e=>e.key===t)+1],o=SCENARIO_META[r.scenario],s=``;return s=t===`materials`?renderMaterialsStep(r):t===`insights`?renderInsightsStep(r):t===`content`?r.scenario===`drama`?renderDramaContent(r):renderProductContent(r):renderReviewStep(r,n?.reviewTab??`adlaw`),`
    <div class="mx-auto max-w-5xl border-x border-border min-h-[calc(100vh-4rem)] px-6 py-7 sm:px-10 sm:py-8 space-y-6">
      <section class="space-y-4">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="space-y-1 min-w-0">
            <button
              type="button"
              hx-get="/hx/projects"
              hx-target="#main-view"
              hx-swap="innerHTML"
              class="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
            >
              ${icon(`arrowLeft`,`size-3.5`)}
              <span>返回项目看板</span>
            </button>
            <div class="flex flex-wrap items-center gap-2">
              <h1 class="text-xl sm:text-2xl font-semibold tracking-tight text-foreground">${escapeHtml(r.name)}</h1>
              <span class="badge" data-variant="secondary">${o.short}</span>
              <span class="badge" data-variant="outline">${i===0?`可导出`:`待处理 ${i}`}</span>
            </div>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              type="button"
              hx-get="/hx/modal/export/${r.id}"
              hx-target="#modal-root"
              hx-swap="innerHTML"
              class="btn"
              data-variant="${a?`outline`:`primary`}"
              data-size="sm"
            >
              ${icon(`download`,`size-3.5`)}
              <span>导出交付包</span>
            </button>
            ${a?`<button
                    type="button"
                    onclick="window.zbAdvanceStep?.('${r.id}', '${a.key}')"
                    class="btn"
                    data-variant="primary"
                    data-size="sm"
                  >
                    <span>下一步：${a.key===`content`?r.scenario===`drama`?`双语字幕`:`文案与海报`:a.label}</span>
                    ${icon(`arrowRight`,`size-3.5`)}
                  </button>`:``}
          </div>
        </div>

        <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between border-b border-border">
          <div class="flex items-center gap-1 overflow-x-auto -mb-px" role="tablist" aria-label="工作台四步流程">
            ${STEPS.map(e=>{let n=e.key===t,i=store.isStepUnlocked(r,e.key),a=e.key===`content`?r.scenario===`drama`?`双语字幕`:`文案与海报`:e.label;return i?`
                <button
                  type="button"
                  role="tab"
                  aria-selected="${n}"
                  hx-get="/hx/workbench/${r.id}/${e.key}"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm transition-colors cursor-pointer ${n?`border-primary text-primary font-medium`:`border-transparent text-muted-foreground hover:text-foreground`}"
                >
                  <span class="font-mono text-xs ${n?`text-primary`:`text-muted-foreground`}">${e.num}</span>
                  <span>${a}</span>
                </button>`:`
                  <button
                    type="button"
                    role="tab"
                    disabled
                    aria-disabled="true"
                    title="请先点击右上角「下一步」由 AI 生成本步骤内容"
                    class="inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3.5 py-2.5 text-sm text-muted-foreground/50 cursor-not-allowed select-none"
                  >
                    ${icon(`lock`,`size-3`)}
                    <span class="font-mono text-xs">${e.num}</span>
                    <span>${a}</span>
                  </button>`}).join(``)}
          </div>

          <form
            hx-post="/hx/workbench/${r.id}/settings?step=${t}&reviewTab=${n?.reviewTab??`adlaw`}"
            hx-trigger="change"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="flex flex-wrap items-center gap-3 pb-2.5 lg:pb-1.5 text-xs"
          >
            <label class="inline-flex items-center gap-1.5 text-muted-foreground">
              <span>目标市场</span>
              <select name="market" class="select h-8 text-xs">
                ${MARKETS.map(e=>`<option value="${e}" ${r.market===e?`selected`:``}>${MARKET_META[e].label}</option>`).join(``)}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground">
              <span>语气</span>
              <select name="tone" class="select h-8 text-xs">
                ${TONES.map(e=>`<option value="${e}" ${r.tone===e?`selected`:``}>${e}</option>`).join(``)}
              </select>
            </label>
          </form>
        </div>
      </section>

      <section role="tabpanel">
        ${s}
      </section>
    </div>
  `}var VALID_STEPS=[`materials`,`insights`,`content`,`review`];function dispatchHx(e,t,n){let r=new URL(t,`http://localhost`),i=r.pathname,a=r.searchParams;if(e===`GET`&&(i===`/hx/landing`||i===`/hx/home`))return{html:renderLanding()};if(e===`GET`&&(i===`/hx/projects`||i===`/hx/home/projects`)){let e=a.get(`filter`);return{html:renderProjectsPage(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&i===`/hx/modal/close`)return{html:``};if(e===`GET`&&i===`/hx/modal/new-project`)return{html:renderNewProjectModal(a.get(`scenario`)===`drama`?`drama`:`product`)};if(e===`GET`&&i===`/hx/modal/api-settings`)return{html:renderApiSettingsModal()};if(e===`GET`&&i===`/hx/modal/architecture`)return{html:renderArchitectureModal()};let o=i.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&o){let e=a.get(`tab`),t=e===`compliance`||e===`glossary`?e:`primary`;return{html:renderExportModal(o[1],t)}}if(e===`POST`&&i===`/hx/settings/llm`){let e=n.get(`provider`);return saveLlmConfig({provider:e===`gemini`||e===`openai`?e:`codex-cli`,baseUrl:n.get(`baseUrl`)??``,apiKey:n.get(`apiKey`)??``,model:n.get(`model`)??``}),{html:``,toast:`已保存 AI 引擎配置`,closeModal:!0}}if(e===`POST`&&i===`/hx/projects/reset`)return store.resetDefaults(),{html:renderProjectsPage(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&i===`/hx/projects/create`){let e=n.get(`scenario`)===`drama`?`drama`:`product`,t=n.get(`market`),r=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=[];try{i=JSON.parse(n.get(`filesJson`)??`[]`)}catch{i=[]}let a=store.createProject(n.get(`name`)??``,e,r,n.get(`rawText`)??``,Array.isArray(i)?i:[]);return{html:renderWorkbench(a.id,`materials`),toast:`已创建项目「${a.name}」（共 ${a.sources.length} 份素材，请先核验事实）`,closeModal:!0,navigateTo:`/hx/workbench/${a.id}/materials`}}let s=i.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&s)return store.deleteProject(s[1]),{html:renderProjectsPage(`all`),toast:`已删除项目`};let c=i.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&c){let[,e,t]=c,n=VALID_STEPS.includes(t)?t:`materials`,r=store.get(e),i=store.isStepUnlocked(r,n)?n:`materials`;return{html:renderWorkbench(e,i,{reviewTab:a.get(`tab`)===`customs`?`customs`:`adlaw`}),...i===n?{}:{toast:`请先点击右上角「下一步」由 AI 生成本步骤内容`}}}let l=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&l)return store.confirmAllFacts(l[1]),{html:renderWorkbench(l[1],`materials`),toast:`已一键确认全部事实与设定`};let u=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&u)return store.addFact(u[1],n.get(`label`)??``,n.get(`value`)??``),{html:renderWorkbench(u[1],`materials`),toast:`已新增核验项`};let d=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&d)return store.toggleFact(d[1],d[2]),{html:renderWorkbench(d[1],`materials`),toast:`已更新核验状态`};let f=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&f)return store.deleteFact(f[1],f[2]),{html:renderWorkbench(f[1],`materials`),toast:`已删除该项`};let p=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&p)return store.addInsight(p[1],n.get(`term`)??``,n.get(`literal`)??``,n.get(`localized`)??``,n.get(`reason`)??``),{html:renderWorkbench(p[1],`insights`),toast:`已添加自定义转译规则`};let m=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&m)return store.toggleInsight(m[1],m[2]),{html:renderWorkbench(m[1],`insights`),toast:`已更新规则状态`};let h=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&h)return store.deleteInsight(h[1],h[2]),{html:renderWorkbench(h[1],`insights`),toast:`已删除规则`};let g=i.match(/^\/hx\/workbench\/([^/]+)\/product\/save$/);if(e===`POST`&&g){let e=[n.get(`bullet0`)??``,n.get(`bullet1`)??``,n.get(`bullet2`)??``].filter(e=>e.trim().length>0);return store.updateProductCopy(g[1],{brand:n.get(`brand`)??``,eyebrow:n.get(`eyebrow`)??``,headline:n.get(`headline`)??``,subheadline:n.get(`subheadline`)??``,bullets:e,cta:n.get(`cta`)??``}),{html:renderWorkbench(g[1],`content`),toast:`已保存文案并重绘海报`}}let _=i.match(/^\/hx\/workbench\/([^/]+)\/product\/poster$/);if(e===`POST`&&_){let e=a.get(`ratio`),t=a.get(`theme`);return store.updateProductCopy(_[1],{...e?{posterRatio:e}:{},...t?{posterTheme:t}:{}}),{html:renderWorkbench(_[1],`content`),toast:`已更新海报样式`}}let v=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&v){let e=n.get(`zh`)??``,t=(n.get(`en`)??``).trim()||localTranslateLine(e);return store.addDramaCue(v[1],n.get(`speaker`)??``,e,t),{html:renderWorkbench(v[1],`content`),toast:`已新增字幕条`}}let y=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&y)return store.deleteDramaCue(y[1],y[2]),{html:renderWorkbench(y[1],`content`),toast:`已删除字幕条`};let b=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&b)return store.updateDramaCue(b[1],b[2],{timecode:n.get(`timecode`)??void 0,speaker:n.get(`speaker`)??void 0,zh:n.get(`zh`)??void 0,en:n.get(`en`)??void 0}),{html:renderWorkbench(b[1],`content`),toast:`已保存字幕并重算语速`};let x=i.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&x){let e=a.get(`tab`)===`customs`?`customs`:`adlaw`;return store.rescanProject(x[1]),{html:renderWorkbench(x[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let S=i.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&S)return store.resolveAdLaw(S[1],S[2],a.get(`option`)??``),{html:renderWorkbench(S[1],`review`,{reviewTab:`adlaw`}),toast:`已应用合规方案并同步更新正文`};let C=i.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&C)return store.resolveCultural(C[1],C[2],a.get(`option`)??``),{html:renderWorkbench(C[1],`review`,{reviewTab:`customs`}),toast:`已应用礼节改写并同步更新正文`};let w=i.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&w){let e=a.get(`step`)??`materials`,t=VALID_STEPS.includes(e)?e:`materials`,r=a.get(`reviewTab`)===`customs`?`customs`:`adlaw`,i=n.get(`market`),o=i===`US`||i===`GCC`||i===`JP`||i===`EU`?i:void 0;return store.updateSettings(w[1],o,n.get(`tone`)??void 0),{html:renderWorkbench(w[1],t,{reviewTab:r}),toast:o?`已切换目标市场为 ${o}，规则已同步`:`已更新语气配置`}}return{html:renderLanding()}}function installHtmxMockAdapter(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
`:super.getAllResponseHeaders()}getResponseHeader(e){return this._isMock?e.toLowerCase()===`content-type`?`text/html; charset=utf-8`:null:super.getResponseHeader(e)}send(t){if(!this._isMock){super.send(t);return}let n=new URLSearchParams;if(typeof t==`string`)for(let[e,r]of new URLSearchParams(t).entries())n.append(e,r);else t instanceof FormData&&t.forEach((e,t)=>{typeof e==`string`&&n.append(t,e)});let r=dispatchHx(this._mockMethod,this._mockUrl,n);queueMicrotask(()=>{Object.defineProperty(this,"readyState",{value:4,configurable:!0}),Object.defineProperty(this,"status",{value:200,configurable:!0}),Object.defineProperty(this,"statusText",{value:`OK`,configurable:!0}),Object.defineProperty(this,"responseText",{value:r.html,configurable:!0}),Object.defineProperty(this,"response",{value:r.html,configurable:!0}),Object.defineProperty(this,"responseURL",{value:new URL(this._mockUrl,window.location.origin).href,configurable:!0}),this.dispatchEvent(new Event(`readystatechange`)),this.dispatchEvent(new ProgressEvent(`load`)),this.dispatchEvent(new ProgressEvent(`loadend`)),r.closeModal&&e.onCloseModal(),r.toast&&e.onToast(r.toast),this._mockMethod===`GET`&&e.onNavigate?.(this._mockUrl),r.navigateTo&&e.onNavigate?.(r.navigateTo)})}}window.XMLHttpRequest=n}var wait=e=>new Promise(t=>setTimeout(t,e));async function runWithAiTransition(e,t,n){let r=document.getElementById(`ai-loader-root`);if(!r)return n();let i=activeEngineLabel(),a=performance.now();r.innerHTML=`
    <div id="ai-loader-overlay" class="fixed inset-0 z-50 flex items-center justify-center bg-background/70 backdrop-blur-sm p-4 transition-opacity duration-200">
      <div class="surface-card w-full max-w-md rounded-xl p-6 space-y-5 shadow-lg">
        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3 min-w-0">
            <div class="relative flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
              <span class="absolute inset-0 rounded-lg border-2 border-primary/30 animate-ping" style="animation-duration:1.6s;"></span>
              <svg class="size-4 animate-spin" style="animation-duration:1.2s;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>
            </div>
            <div class="min-w-0">
              <div class="text-sm font-semibold text-foreground truncate">${e}</div>
              <div class="text-xs text-muted-foreground mt-0.5">${i}</div>
            </div>
          </div>
          <span id="ai-loader-pct" class="font-mono text-xs font-medium text-primary tabular-nums">12%</span>
        </div>

        <!-- Smooth Zhihu-Blue Progress Bar -->
        <div class="h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div id="ai-loader-bar" class="h-full rounded-full bg-primary transition-all duration-300 ease-out" style="width:12%"></div>
        </div>

        <!-- Live Stage Checklist -->
        <ol id="ai-loader-stages" class="space-y-2.5 text-xs">
          ${t.map((e,t)=>`
            <li data-stage-idx="${t}" class="flex items-center gap-2.5 transition-colors ${t===0?`text-foreground font-medium`:`text-muted-foreground/70`}">
              <span class="stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border ${t===0?`border-primary bg-secondary text-primary`:`border-border bg-muted/40 text-transparent`}">
                <span class="size-1.5 rounded-full ${t===0?`bg-primary animate-pulse`:`bg-transparent`}"></span>
              </span>
              <span>${e}</span>
            </li>`).join(``)}
        </ol>
      </div>
    </div>
  `;let o=(e,t)=>{let n=document.getElementById(`ai-loader-bar`),i=document.getElementById(`ai-loader-pct`);n&&(n.style.width=`${t}%`),i&&(i.textContent=`${t}%`),r.querySelectorAll(`[data-stage-idx]`).forEach(t=>{let n=Number(t.dataset.stageIdx),r=t.querySelector(`.stage-dot`);n<e?(t.className=`flex items-center gap-2.5 text-muted-foreground transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground`,r.innerHTML=`<svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`)):n===e&&(t.className=`flex items-center gap-2.5 text-foreground font-medium transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border border-primary bg-secondary text-primary`,r.innerHTML=`<span class="size-1.5 rounded-full bg-primary animate-pulse"></span>`))})},s=n(),c=Math.max(260,Math.round(840/Math.max(t.length,1)));for(let e=0;e<t.length;e++)o(e,Math.min(88,Math.round((e+.5)/t.length*85)+10)),await wait(c);let l=await s;o(t.length,100),await wait(performance.now()-a<700?220:140);let u=document.getElementById(`ai-loader-overlay`);return u&&(u.style.opacity=`0`,await wait(160)),r.innerHTML=``,l}window.htmx=htmx;var toastTimer;function showToast(e){let t=document.getElementById(`toast-root`);if(!t)return;toastTimer&&window.clearTimeout(toastTimer),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),toastTimer=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=showToast,window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),showToast(`已下载 ${e}`)},window.zbDownloadPosterPng=(e,t)=>{let n=t.trim();if(!n.startsWith(`<svg`)){showToast(`海报尚未就绪`);return}let r=new Blob([n],{type:`image/svg+xml;charset=utf-8`}),i=URL.createObjectURL(r),a=new Image;a.onload=()=>{let t=document.createElement(`canvas`);t.width=a.naturalWidth||720,t.height=a.naturalHeight||900;let n=t.getContext(`2d`);n&&(n.drawImage(a,0,0),t.toBlob(t=>{if(t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,r.click(),URL.revokeObjectURL(n),showToast(`已导出高清海报 ${e}`)}},`image/png`)),URL.revokeObjectURL(i)},a.onerror=()=>{URL.revokeObjectURL(i),showToast(`PNG 渲染失败，请改用 SVG 下载`)},a.src=i};async function readFilesAsPayloads(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=await readFilesAsPayloads(e.files),n=document.getElementById(`proj-files-json`),r=document.getElementById(`proj-file-list`),i=document.getElementById(`proj-file-label`),a=document.getElementById(`proj-text`),o=[];try{o=JSON.parse(n?.value||`[]`)}catch{o=[]}let s=[...o,...t];if(n&&(n.value=JSON.stringify(s)),i&&(i.textContent=`已选择 ${s.length} 份文件（可继续点击追加）`),r&&(r.innerHTML=s.map(e=>`<span class="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">${e.name} (${e.size})</span>`).join(``)),a){let e=s.map(e=>e.content).filter(Boolean).join(`

`);e&&(a.value=e.slice(0,1e4))}e.value=``,showToast(`已读取 ${t.length} 份文件（共 ${s.length} 份）`)},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=await readFilesAsPayloads(t.files);store.appendSources(e,n),t.value=``,htmx.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已追加 ${n.length} 份素材并提取新事实`)},window.zbAdvanceStep=async(e,t)=>{let n=store.get(e),r={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`]},insights:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`]},content:{title:n.scenario===`drama`?`正在生成海外双语 SRT 字幕…`:`正在生成英文广告文案与海报…`,stages:n.scenario===`drama`?[`应用启用中的知乎语境规则`,`优化海外台词节奏与 CPS 语速`,`装配双语时间轴字幕`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`]},review:{title:`正在执行 ${MARKET_META[n.market].short} 双引擎合规排查…`,stages:[`加载 ${MARKET_META[n.market].short} 当地广告法条款`,`执行 5 维礼节与风俗禁忌扫描`,`生成可一键应用的改写方案`]}}[t],i=``;await runWithAiTransition(r.title,r.stages,async()=>{if(t===`insights`){let t=(await searchZhihuInternal(`${n.name} ${MARKET_META[n.market].short} 出海 翻译 避坑`))[0];if(hasLiveLlm())try{let r=await callLlmChat(`Give 1 concise cultural localization tip in JSON {"term":"...","localized":"...","reason":"..."} (Chinese reason <= 25 chars) for ${MARKET_META[n.market].label}.`,`Project: ${n.name}, Facts: ${n.facts.map(e=>e.value).join(`; `).slice(0,240)}`,160);if(r){let n=JSON.parse(r.match(/\{[\s\S]*\}/)?.[0]??r);n.term&&n.localized&&(store.addInsight(e,n.term,n.term,n.localized,n.reason??`实时 AI 语境洞察`,t?.title??`知乎跨文化转译讨论`,t?.url),i=`（已调用 Codex + 知乎站内检索）`)}}catch{}if(t){for(let e of n.insights)e.zhihuUrl||=t.url;store.save()}}else if(t===`review`){store.rescanProject(e);let t=await searchZhihuInternal(`${n.name} ${MARKET_META[n.market].short} 广告法 合规 风俗 避坑`);t[0]&&(store.attachZhihuToFindings(e,t[0].title,t[0].url),i=`（已配合知乎站内检索标注高风险依据）`)}else if(t===`content`&&n.scenario===`product`&&n.productCopy&&hasLiveLlm())try{let t=await callLlmChat(`Return ONLY JSON {"headline":"...","cta":"..."} for ${MARKET_META[n.market].label}. Keep headline concise (<55 chars).`,`Refine compliant headline for ${n.name}: ${n.productCopy.headline}`,140);if(t){let r=JSON.parse(t.match(/\{[\s\S]*\}/)?.[0]??t);r.headline&&(store.updateProductCopy(e,{headline:r.headline,cta:r.cta||n.productCopy.cta}),i=`（已由 Codex Agent 生成最终合规标题）`)}}catch{}store.unlockStep(e,t)}),htmx.ajax(`get`,`/hx/workbench/${e}/${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已进入下一步${i}`)},window.zbRescanWithAi=async(e,t)=>{await runWithAiTransition(`正在按 ${MARKET_META[store.get(e).market].short} 规则重新扫描…`,[`读取当前最新文案与字幕`,`校验当地广告法条款红线`,`更新 5 维礼节习俗排查清单`],async()=>{store.rescanProject(e)}),htmx.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已完成最新内容合规与礼节扫描`)},window.zbAiRewriteProduct=async e=>{let t=store.get(e);if(!t.productCopy)return;let n=!1;await runWithAiTransition(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达节奏与转化力`,`重绘宣传海报预览`],async()=>{if(hasLiveLlm())try{let r=await callLlmChat(`You are a senior cross-border copywriter for ${MARKET_META[t.market].label}. Return ONLY valid JSON with keys: headline, subheadline, cta.`,`Polish this product ad copy so it complies with ${MARKET_META[t.market].lawFramework}:\nHeadline: ${t.productCopy.headline}\nSubheadline: ${t.productCopy.subheadline}\nCTA: ${t.productCopy.cta}`,240);if(r){let i=JSON.parse(r.match(/\{[\s\S]*\}/)?.[0]??r);store.updateProductCopy(e,{headline:i.headline||t.productCopy.headline,subheadline:i.subheadline||t.productCopy.subheadline,cta:i.cta||t.productCopy.cta}),n=!0;return}}catch{}store.updateProductCopy(e,{headline:localTranslateLine(t.productCopy.headline),subheadline:localTranslateLine(t.productCopy.subheadline)})}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(n?`实时 AI 润色完成并已刷新海报`:`已由本地规则引擎优化文案（可在顶栏「API 配置」接入 Gemini）`)},window.zbAiTranslateDrama=async e=>{let t=store.get(e);if(!t.dramaCues||t.dramaCues.length===0)return;let n=!1;await runWithAiTransition(`正在重译 AI 短剧双语字幕…`,[`解析角色语气与情绪冲突`,`按海外观众习惯重构台词`,`校验每条字幕 CPS 阅读速率`],async()=>{if(hasLiveLlm())try{let e=t.dramaCues.map(e=>`${e.index}. ${e.zh}`).join(`
`),r=await callLlmChat(`You are a top short-drama subtitle localizer for ${MARKET_META[t.market].label}. Keep each subtitle punchy (<45 chars). Return one translated English line per input line without numbering.`,e,320);if(r){let e=r.split(`
`).map(e=>e.replace(/^\d+[\.\)]\s*/,``).trim()).filter(Boolean);t.dramaCues.forEach((t,n)=>{e[n]&&(t.en=e[n],t.note=`已由实时 AI 重译`)}),store.save(),n=!0;return}}catch{}t.dramaCues.forEach(e=>{e.en=localTranslateLine(e.zh),e.note=`已由本地语境规则重译`}),store.save()}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(n?`实时 AI 字幕重译完成`:`已由本地规则引擎重译字幕（可在顶栏「API 配置」接入 Gemini）`)};function updateNavActive(e){let t=new URL(e,window.location.origin).pathname,n=t.startsWith(`/hx/workbench/`)?`workbench`:t.startsWith(`/hx/projects`)?`projects`:`landing`;document.querySelectorAll(`[data-nav-key]`).forEach(e=>{e.dataset.active=String(e.dataset.navKey===n)}),document.querySelectorAll(`[data-mobile-nav-key]`).forEach(e=>{e.setAttribute(`data-variant`,e.dataset.mobileNavKey===n?`secondary`:`ghost`)})}function hashToHxUrl(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}function hxUrlToHash(e){let t=new URL(e,window.location.origin).pathname;if(t===`/hx/landing`||t===`/hx/home`)return`#/landing`;if(t===`/hx/projects`)return`#/projects`;let n=t.match(/^\/hx\/(workbench\/[^/]+\/[^/]+)$/);return n?`#/${n[1]}`:null}var suppressHashChange=!1;installHtmxMockAdapter({onToast:showToast,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)},onNavigate:e=>{let t=hxUrlToHash(e);t&&(updateNavActive(e),window.location.hash!==t&&(suppressHashChange=!0,window.location.hash=t,queueMicrotask(()=>{suppressHashChange=!1})))}}),window.addEventListener(`hashchange`,()=>{if(suppressHashChange)return;let e=hashToHxUrl(window.location.hash);updateNavActive(e),htmx.ajax(`get`,e,{target:`#main-view`,swap:`innerHTML`})}),document.getElementById(`theme-toggle`)?.addEventListener(`click`,()=>{let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}});var mobileBtn=document.getElementById(`mobile-menu-toggle`),mobileNav=document.getElementById(`mobile-nav`);mobileBtn?.addEventListener(`click`,()=>{if(!mobileNav)return;let e=!mobileNav.classList.toggle(`hidden`);mobileBtn.setAttribute(`aria-expanded`,String(e))}),mobileNav?.addEventListener(`click`,e=>{e.target.closest(`[data-close-mobile-nav]`)&&(mobileNav.classList.add(`hidden`),mobileBtn?.setAttribute(`aria-expanded`,`false`))}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{if(e.target.hasAttribute(`data-modal-backdrop`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var HERO_STORY_SEQUENCE=[{act:`left`,duration:3400},{act:`center`,duration:850},{act:`right`,duration:3400},{act:`center`,duration:850}],storyStep=0,heroPointerActive=!1,targetNx=0,targetNy=0,curNx=0,curNy=0;function setHeroAct(e){let t=document.getElementById(`hero-story-stage`);if(!t||t.dataset.heroAct===e)return;t.dataset.heroAct=e;let n=document.getElementById(`kanshan-f-left`),r=document.getElementById(`kanshan-f-center`),i=document.getElementById(`kanshan-f-right`),a=document.getElementById(`hero-tap-ripple`);n&&(n.style.opacity=e===`left`?`1`:`0`),r&&(r.style.opacity=e===`center`?`1`:`0`),i&&(i.style.opacity=e===`right`?`1`:`0`),a&&(a.style.display=e===`left`?`block`:`none`)}function tickHeroStory(){let e=HERO_STORY_SEQUENCE[storyStep%HERO_STORY_SEQUENCE.length];!heroPointerActive&&document.getElementById(`hero-story-stage`)&&setHeroAct(e.act),storyStep=(storyStep+1)%HERO_STORY_SEQUENCE.length,window.setTimeout(tickHeroStory,e.duration)}window.setTimeout(tickHeroStory,300);function updateHeroGridForPointer(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function tickAmbientGridTiles(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=7,n=new Set;for(;n.size<Math.min(7,t.length);)n.add(Math.floor(Math.random()*t.length));t.forEach((e,t)=>{let r=n.has(t),i=Math.floor(Math.random()*480);window.setTimeout(()=>{e.dataset.ambient=r?`1`:`0`,heroPointerActive||(r?(e.classList.add(t%3==0?`is-lit`:`is-open`),t%3==0?e.classList.remove(`is-open`):e.classList.remove(`is-lit`)):e.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(tickAmbientGridTiles,1650)}window.setTimeout(tickAmbientGridTiles,260),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){heroPointerActive=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(heroPointerActive=!0,targetNx=Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),targetNy=Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1)),setHeroAct(targetNx<-.22?`left`:targetNx>.22?`right`:`center`),updateHeroGridForPointer(e.clientX,e.clientY)):(heroPointerActive&&updateHeroGridForPointer(null,null),heroPointerActive=!1,targetNx=0,targetNy=0)});function animateHeroParallax(){curNx+=(targetNx-curNx)*.12,curNy+=(targetNy-curNy)*.12;let e=document.getElementById(`hero-3d-rig`);if(e){let t=+(curNx*16).toFixed(2),n=+(-curNy*10).toFixed(2),r=+(curNx*16).toFixed(2),i=+(curNy*9).toFixed(2);e.style.transform=`translate3d(${r}px, ${i}px, 0) rotateY(${t}deg) rotateX(${n}deg)`;let a=document.getElementById(`hero-prop-left`),o=document.getElementById(`hero-prop-right`);a&&(a.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`),o&&(o.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`)}window.requestAnimationFrame(animateHeroParallax)}window.requestAnimationFrame(animateHeroParallax);var initialUrl=hashToHxUrl(window.location.hash);updateNavActive(initialUrl),htmx.ajax(`get`,initialUrl,{target:`#main-view`,swap:`innerHTML`});