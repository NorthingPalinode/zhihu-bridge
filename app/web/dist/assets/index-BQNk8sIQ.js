(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var htmx=(function(){const htmx={onLoad:null,process:null,on:null,off:null,trigger:null,ajax:null,find:null,findAll:null,closest:null,values:function(e,t){return getInputValues(e,t||`post`).values},remove:null,addClass:null,removeClass:null,toggleClass:null,takeClass:null,swap:null,defineExtension:null,removeExtension:null,logAll:null,logNone:null,logger:null,config:{historyEnabled:!0,historyCacheSize:10,refreshOnHistoryMiss:!1,defaultSwapStyle:`innerHTML`,defaultSwapDelay:0,defaultSettleDelay:20,includeIndicatorStyles:!0,indicatorClass:`htmx-indicator`,requestClass:`htmx-request`,addedClass:`htmx-added`,settlingClass:`htmx-settling`,swappingClass:`htmx-swapping`,allowEval:!0,allowScriptTags:!0,inlineScriptNonce:``,inlineStyleNonce:``,attributesToSettle:[`class`,`style`,`width`,`height`],withCredentials:!1,timeout:0,wsReconnectDelay:`full-jitter`,wsBinaryType:`blob`,disableSelector:`[hx-disable], [data-hx-disable]`,scrollBehavior:`instant`,defaultFocusScroll:!1,getCacheBusterParam:!1,globalViewTransitions:!1,methodsThatUseUrlParams:[`get`,`delete`],selfRequestsOnly:!0,ignoreTitle:!1,scrollIntoViewOnBoost:!0,triggerSpecsCache:null,disableInheritance:!1,responseHandling:[{code:`204`,swap:!1},{code:`[23]..`,swap:!0},{code:`[45]..`,swap:!1,error:!0}],allowNestedOobSwaps:!0,historyRestoreAsHxRequest:!0,reportValidityOfForms:!1},parseInterval:null,location,_:null,version:`2.0.11`};htmx.onLoad=onLoadHelper,htmx.process=processNode,htmx.on=addEventListenerImpl,htmx.off=removeEventListenerImpl,htmx.trigger=triggerEvent,htmx.ajax=ajaxHelper,htmx.find=find,htmx.findAll=findAll,htmx.closest=closest,htmx.remove=removeElement,htmx.addClass=addClassToElement,htmx.removeClass=removeClassFromElement,htmx.toggleClass=toggleClassOnElement,htmx.takeClass=takeClassForElement,htmx.swap=swap,htmx.defineExtension=defineExtension,htmx.removeExtension=removeExtension,htmx.logAll=logAll,htmx.logNone=logNone,htmx.parseInterval=parseInterval,htmx._=internalEval;const internalAPI={addTriggerHandler,bodyContains,canAccessLocalStorage,findThisElement,filterValues,swap,hasAttribute,getAttributeValue,getClosestAttributeValue,getClosestMatch,getExpressionVars,getHeaders,getInputValues,getInternalData,getSwapSpecification,getTriggerSpecs,getTarget,makeFragment,mergeObjects,makeSettleInfo,oobSwap,querySelectorExt,settleImmediately,shouldCancel,triggerEvent,triggerErrorEvent,withExtensions},VERBS=[`get`,`post`,`put`,`delete`,`patch`],VERB_SELECTOR=VERBS.map(function(e){return`[hx-`+e+`], [data-hx-`+e+`]`}).join(`, `);function parseInterval(e){if(e==null)return;let t=NaN;return t=e.slice(-2)==`ms`?parseFloat(e.slice(0,-2)):e.slice(-1)==`s`?parseFloat(e.slice(0,-1))*1e3:e.slice(-1)==`m`?parseFloat(e.slice(0,-1))*1e3*60:parseFloat(e),isNaN(t)?void 0:t}function getRawAttribute(e,t){return e instanceof Element&&e.getAttribute(t)}function hasAttribute(e,t){return!!e.hasAttribute&&(e.hasAttribute(t)||e.hasAttribute(`data-`+t))}function getAttributeValue(e,t){return getRawAttribute(e,t)||getRawAttribute(e,`data-`+t)}function parentElt(e){let t=e.parentElement;return!t&&e.parentNode instanceof ShadowRoot?e.parentNode:t}function getDocument(){return document}function getRootNode(e,t){return e.getRootNode?e.getRootNode({composed:t}):getDocument()}function getClosestMatch(e,t){for(;e&&!t(e);)e=parentElt(e);return e||null}function getAttributeValueWithDisinheritance(e,t,n){let r=getAttributeValue(t,n),i=getAttributeValue(t,`hx-disinherit`);var a=getAttributeValue(t,`hx-inherit`);if(e!==t){if(htmx.config.disableInheritance)return a&&(a===`*`||a.split(` `).indexOf(n)>=0)?r:null;if(i&&(i===`*`||i.split(` `).indexOf(n)>=0))return`unset`}return r}function getClosestAttributeValue(e,t){let n=null;if(getClosestMatch(e,function(r){return!!(n=getAttributeValueWithDisinheritance(e,asElement(r),t))}),n!==`unset`)return n}function matches(e,t){return e instanceof Element&&e.matches(t)}function getStartTag(e){let t=/<([a-z][^\/\0>\x20\t\r\n\f]*)/i.exec(e);return t?t[1].toLowerCase():``}function parseHTML(e){return`parseHTMLUnsafe`in Document?Document.parseHTMLUnsafe(e):new DOMParser().parseFromString(e,`text/html`)}function takeChildrenFor(e,t){for(;t.childNodes.length>0;)e.append(t.childNodes[0])}function duplicateScript(e){let t=getDocument().createElement(`script`);return forEach(e.attributes,function(e){t.setAttribute(e.name,e.value)}),t.textContent=e.textContent,t.async=!1,htmx.config.inlineScriptNonce&&(t.nonce=htmx.config.inlineScriptNonce),t}function isJavaScriptScriptNode(e){return e.matches(`script`)&&(e.type===`text/javascript`||e.type===`module`||e.type===``)}function normalizeScriptTags(e){htmx.config.allowScriptTags?Array.from(e.querySelectorAll(`script`)).forEach(e=>{if(isJavaScriptScriptNode(e)){let t=duplicateScript(e),n=e.parentNode;try{n.insertBefore(t,e)}catch(e){logError(e)}finally{e.remove()}}}):e.querySelectorAll(`script`).forEach(e=>e.remove())}function makeFragment(e){e=e.replace(/<hx-([a-z]+)((?:\s[^>]*)?)>/gi,`<template hx type="$1"$2>`).replace(/<\/hx-[a-z]+>/gi,`</template>`);let t=e.replace(/<head(\s[^>]*)?>[\s\S]*?<\/head>/i,``),n=getStartTag(t),r;if(n===`html`){r=new DocumentFragment;let t=parseHTML(e);takeChildrenFor(r,t.body),r.title=t.title}else if(n===`body`){r=new DocumentFragment;let e=parseHTML(t);takeChildrenFor(r,e.body),r.title=e.title}else{let e=parseHTML(`<body><template class="internal-htmx-wrapper">`+t+`</template></body>`);r=e.querySelector(`template`).content,r.title=e.title;var i=r.querySelector(`title`);i&&i.parentNode===r&&(i.remove(),r.title=i.innerText)}return r&&normalizeScriptTags(r),r}function maybeCall(e){e&&e()}function isType(e,t){return Object.prototype.toString.call(e)===`[object `+t+`]`}function isFunction(e){return typeof e==`function`}function isRawObject(e){return isType(e,`Object`)}function getInternalData(e){let t=`htmx-internal-data`,n=e[t];return n||=e[t]={},n}function toArray(e){let t=[];if(e)for(let n=0;n<e.length;n++)t.push(e[n]);return t}function forEach(e,t){if(e)for(let n=0;n<e.length;n++)t(e[n])}function isScrolledIntoView(e){let t=e.getBoundingClientRect(),n=t.top,r=t.bottom;return n<window.innerHeight&&r>=0}function bodyContains(e){return e.getRootNode({composed:!0})===document}function splitOnWhitespace(e){return e.trim().split(/\s+/)}function mergeObjects(e,t){return Object.assign({},e,t)}function parseJSON(e){try{return JSON.parse(e)}catch(e){return logError(e),null}}function canAccessLocalStorage(){let e=`htmx:sessionStorageTest`;try{return sessionStorage.setItem(e,e),sessionStorage.removeItem(e),!0}catch{return!1}}function normalizePath(e){try{let t=new URL(e,window.location.href);e=t.pathname+t.search}catch{}return e!=`/`&&(e=e.replace(/\/+$/,``)),e}function internalEval(str){return maybeEval(getDocument().body,function(){return eval(str)})}function onLoadHelper(e){return htmx.on(`htmx:load`,function(t){e(t.detail.elt)})}function logAll(){htmx.logger=function(e,t,n){console&&console.log(t,e,n)}}function logNone(){htmx.logger=null}function find(e,t){return typeof e==`string`?find(getDocument(),e):e.querySelector(t)}function findAll(e,t){return typeof e==`string`?findAll(getDocument(),e):e.querySelectorAll(t)}function getWindow(){return window}function removeElement(e,t){e=resolveTarget(e),t?getWindow().setTimeout(function(){removeElement(e),e=null},t):parentElt(e).removeChild(e)}function asElement(e){return e instanceof Element?e:null}function asHtmlElement(e){return e instanceof HTMLElement?e:null}function asString(e){return typeof e==`string`?e:null}function asParentNode(e){return e instanceof Element||e instanceof Document||e instanceof DocumentFragment?e:null}function addClassToElement(e,t,n){e=asElement(resolveTarget(e)),e&&(n?getWindow().setTimeout(function(){addClassToElement(e,t),e=null},n):e.classList&&e.classList.add(t))}function removeClassFromElement(e,t,n){let r=asElement(resolveTarget(e));r&&(n?getWindow().setTimeout(function(){removeClassFromElement(r,t),r=null},n):r.classList&&(r.classList.remove(t),r.classList.length===0&&r.removeAttribute(`class`)))}function toggleClassOnElement(e,t){e=resolveTarget(e),e.classList.toggle(t)}function takeClassForElement(e,t){e=resolveTarget(e),forEach(e.parentElement.children,function(e){removeClassFromElement(e,t)}),addClassToElement(asElement(e),t)}function closest(e,t){return e=asElement(resolveTarget(e)),e?e.closest(t):null}function startsWith(e,t){return e.substring(0,t.length)===t}function endsWith(e,t){return e.substring(e.length-t.length)===t}function normalizeSelector(e){let t=e.trim();return startsWith(t,`<`)&&endsWith(t,`/>`)?t.substring(1,t.length-2):t}function querySelectorAllExt(e,t,n){if(t.indexOf(`global `)===0)return querySelectorAllExt(e,t.slice(7),!0);e=resolveTarget(e);let r=[];{let e=0,n=0;for(let i=0;i<t.length;i++){let a=t[i];a===`,`&&e===0?(r.push(t.substring(n,i)),n=i+1):a===`<`?e++:a===`/`&&i<t.length-1&&t[i+1]===`>`&&e--}n<t.length&&r.push(t.substring(n))}let i=[],a=[];for(;r.length>0;){let t=normalizeSelector(r.shift()),o;t.indexOf(`closest `)===0?o=closest(asElement(e),normalizeSelector(t.slice(8))):t.indexOf(`find `)===0?o=find(asParentNode(e),normalizeSelector(t.slice(5))):t===`next`||t===`nextElementSibling`?o=asElement(e).nextElementSibling:t.indexOf(`next `)===0?o=scanForwardQuery(e,normalizeSelector(t.slice(5)),!!n):t===`previous`||t===`previousElementSibling`?o=asElement(e).previousElementSibling:t.indexOf(`previous `)===0?o=scanBackwardsQuery(e,normalizeSelector(t.slice(9)),!!n):t===`document`?o=document:t===`window`?o=window:t===`body`?o=document.body:t===`root`?o=getRootNode(e,!!n):t===`host`?o=e.getRootNode().host:a.push(t),o&&i.push(o)}if(a.length>0){let t=a.join(`,`),r=asParentNode(getRootNode(e,!!n));i.push(...toArray(r.querySelectorAll(t)))}return i}var scanForwardQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=0;t<r.length;t++){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_PRECEDING)return n}},scanBackwardsQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=r.length-1;t>=0;t--){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_FOLLOWING)return n}};function querySelectorExt(e,t){return typeof e==`string`?querySelectorAllExt(getDocument().body,e)[0]:querySelectorAllExt(e,t)[0]}function resolveTarget(e,t){return typeof e==`string`?find(asParentNode(t)||document,e):e}function processEventArgs(e,t,n,r){return isFunction(t)?{target:getDocument().body,event:asString(e),listener:t,options:n}:{target:resolveTarget(e),event:asString(t),listener:n,options:r}}function addEventListenerImpl(e,t,n,r){return ready(function(){let i=processEventArgs(e,t,n,r);i.target.addEventListener(i.event,i.listener,i.options)}),isFunction(t)?t:n}function removeEventListenerImpl(e,t,n){return ready(function(){let r=processEventArgs(e,t,n);r.target.removeEventListener(r.event,r.listener)}),isFunction(t)?t:n}const DUMMY_ELT=getDocument().createElement(`output`);function findAttributeTargets(e,t){let n=getClosestAttributeValue(e,t);if(n){if(n===`this`)return[findThisElement(e,t)];{let r=querySelectorAllExt(e,n);if(/(^|,)(\s*)inherit(\s*)($|,)/.test(n)){let n=asElement(getClosestMatch(e,function(n){return n!==e&&hasAttribute(asElement(n),t)}));n&&r.push(...findAttributeTargets(n,t))}return r.length===0?(logError(`The selector "`+n+`" on `+t+` returned no matches!`),[DUMMY_ELT]):r}}}function findThisElement(e,t){return asElement(getClosestMatch(e,function(e){return getAttributeValue(asElement(e),t)!=null}))}function getTarget(e){let t=getClosestAttributeValue(e,`hx-target`);return t?t===`this`?findThisElement(e,`hx-target`):querySelectorExt(e,t):getInternalData(e).boosted?getDocument().body:e}function shouldSettleAttribute(e){return htmx.config.attributesToSettle.includes(e)}function cloneAttributes(e,t){forEach(Array.from(e.attributes),function(n){!t.hasAttribute(n.name)&&shouldSettleAttribute(n.name)&&e.removeAttribute(n.name)}),forEach(t.attributes,function(t){shouldSettleAttribute(t.name)&&e.setAttribute(t.name,t.value)})}function isInlineSwap(e,t){let n=getExtensions(t);for(let t=0;t<n.length;t++){let r=n[t];try{if(r.isInlineSwap(e))return!0}catch(e){logError(e)}}return e===`outerHTML`}function oobSwap(e,t,n,r){r||=getDocument();let i=`#`+CSS.escape(getRawAttribute(t,`id`)),a=`outerHTML`;e===`true`||(e.indexOf(`:`)>0?(a=e.substring(0,e.indexOf(`:`)),i=e.substring(e.indexOf(`:`)+1)):a=e),t.removeAttribute(`hx-swap-oob`),t.removeAttribute(`data-hx-swap-oob`);let o=querySelectorAllExt(r,i,!1);return o.length?(forEach(o,function(e){let r,i=t.cloneNode(!0);r=getDocument().createDocumentFragment(),r.appendChild(i),isInlineSwap(a,e)||(r=asParentNode(i));let o={shouldSwap:!0,target:e,fragment:r};triggerEvent(e,`htmx:oobBeforeSwap`,o)&&(e=o.target,o.shouldSwap&&(handlePreservedElements(r),swapWithStyle(a,e,e,r,n),restorePreservedElements()),forEach(n.elts,function(e){triggerEvent(e,`htmx:oobAfterSwap`,o)}))}),t.parentNode.removeChild(t)):(t.parentNode.removeChild(t),triggerErrorEvent(getDocument().body,`htmx:oobErrorNoTarget`,{content:t,target:i})),e}function restorePreservedElements(){let e=find(`#--htmx-preserve-pantry--`);if(e){for(let t of[...e.children]){let e=find(`#`+t.id);e.parentNode.moveBefore(t,e),e.remove()}e.remove()}}function handlePreservedElements(e){forEach(findAll(e,`[hx-preserve], [data-hx-preserve]`),function(e){let t=getAttributeValue(e,`id`),n=getDocument().getElementById(t);if(n!=null){if(e.moveBefore){let e=find(`#--htmx-preserve-pantry--`);e??=(getDocument().body.insertAdjacentHTML(`afterend`,`<div id='--htmx-preserve-pantry--'></div>`),find(`#--htmx-preserve-pantry--`)),e.moveBefore(n,null)}else e.parentNode.replaceChild(n,e)}})}function handleAttributes(e,t,n){forEach(t.querySelectorAll(`[id]`),function(t){let r=getRawAttribute(t,`id`);if(r&&r.length>0){let i=asParentNode(e),a=i&&i.querySelector(CSS.escape(t.tagName)+`#`+CSS.escape(r));if(a&&a!==i){let e=t.cloneNode();cloneAttributes(t,a),n.tasks.push(function(){cloneAttributes(t,e)})}}})}function makeAjaxLoadTask(e){return function(){removeClassFromElement(e,htmx.config.addedClass),processNode(asElement(e)),processFocus(asParentNode(e)),triggerEvent(e,`htmx:load`)}}function processFocus(e){let t=`[autofocus]`;asHtmlElement(matches(e,t)?e:e.querySelector(t))?.focus()}function insertNodesBefore(e,t,n,r){for(handleAttributes(e,n,r);n.childNodes.length>0;){let i=n.firstChild;addClassToElement(asElement(i),htmx.config.addedClass),e.insertBefore(i,t),i.nodeType!==Node.TEXT_NODE&&i.nodeType!==Node.COMMENT_NODE&&r.tasks.push(makeAjaxLoadTask(i))}}function stringHash(e,t){let n=0;for(;n<e.length;)t=(t<<5)-t+e.charCodeAt(n++)|0;return t}function attributeHash(e){let t=0;for(let n=0;n<e.attributes.length;n++){let r=e.attributes[n];r.value&&(t=stringHash(r.name,t),t=stringHash(r.value,t))}return t}function deInitOnHandlers(e){let t=getInternalData(e);if(t.onHandlers){for(let n=0;n<t.onHandlers.length;n++){let r=t.onHandlers[n];removeEventListenerImpl(e,r.event,r.listener)}delete t.onHandlers}}function deInitNode(e){let t=getInternalData(e);t.timeout&&clearTimeout(t.timeout),t.listenerInfos&&forEach(t.listenerInfos,function(e){e.on&&removeEventListenerImpl(e.on,e.trigger,e.listener)}),deInitOnHandlers(e),forEach(Object.keys(t),function(e){e!==`firstInitCompleted`&&delete t[e]})}function cleanUpElement(e){triggerEvent(e,`htmx:beforeCleanupElement`),deInitNode(e),forEach(e.children,function(e){cleanUpElement(e)})}function swapOuterHTML(e,t,n){if(e.tagName===`BODY`)return swapInnerHTML(e,t,n);let r,i=e.previousSibling,a=parentElt(e);if(a){for(insertNodesBefore(a,e,t,n),r=i==null?a.firstChild:i.nextSibling,n.elts=n.elts.filter(function(t){return t!==e});r&&r!==e;)r instanceof Element&&n.elts.push(r),r=r.nextSibling;cleanUpElement(e),e.remove()}}function swapAfterBegin(e,t,n){return insertNodesBefore(e,e.firstChild,t,n)}function swapBeforeBegin(e,t,n){return insertNodesBefore(parentElt(e),e,t,n)}function swapBeforeEnd(e,t,n){return insertNodesBefore(e,null,t,n)}function swapAfterEnd(e,t,n){return insertNodesBefore(parentElt(e),e.nextSibling,t,n)}function swapDelete(e){cleanUpElement(e);let t=parentElt(e);if(t)return t.removeChild(e)}function swapInnerHTML(e,t,n){let r=e.firstChild;if(insertNodesBefore(e,r,t,n),r){for(;r.nextSibling;)cleanUpElement(r.nextSibling),e.removeChild(r.nextSibling);cleanUpElement(r),e.removeChild(r)}}function swapWithStyle(e,t,n,r,i){switch(e){case`none`:return;case`outerHTML`:swapOuterHTML(n,r,i);return;case`afterbegin`:swapAfterBegin(n,r,i);return;case`beforebegin`:swapBeforeBegin(n,r,i);return;case`beforeend`:swapBeforeEnd(n,r,i);return;case`afterend`:swapAfterEnd(n,r,i);return;case`delete`:swapDelete(n);return;default:var a=getExtensions(t);for(let t=0;t<a.length;t++){let o=a[t];try{let t=o.handleSwap(e,n,r,i);if(t){if(Array.isArray(t))for(let e=0;e<t.length;e++){let n=t[e];n.nodeType!==Node.TEXT_NODE&&n.nodeType!==Node.COMMENT_NODE&&i.tasks.push(makeAjaxLoadTask(n))}return}}catch(e){logError(e)}}e===`innerHTML`?swapInnerHTML(n,r,i):swapWithStyle(htmx.config.defaultSwapStyle,t,n,r,i)}}function findAndSwapPartials(e,t,n){var r=findAll(e,`template[hx]`);return forEach(r,function(e){var r=getRawAttribute(e,`type`);if(r===`partial`){var i=getAttributeValue(e,`hx-target`)||(e.id?`#`+CSS.escape(e.id):null);if(i){var a=getSwapSpecification(e,getAttributeValue(e,`hx-swap`)),o=querySelectorAllExt(n||getDocument().body,i,!1);o.length===0&&triggerErrorEvent(getDocument().body,`htmx:partialErrorNoTarget`,{template:e,targetSelector:i,sourceElement:n}),forEach(o,function(n){if(n=asElement(n),n){var r=e.content.cloneNode(!0);normalizeScriptTags(r);var i={shouldSwap:!0,target:n,fragment:r};if(!triggerEvent(n,`htmx:partialBeforeSwap`,i))return;n=i.target,i.shouldSwap&&swap(n,i.fragment,a,{contextElement:n,afterSwapCallback:function(){forEach(t.elts,function(e){triggerEvent(e,`htmx:partialAfterSwap`,i)})}})}})}}else triggerEvent(getDocument().body,`htmx:processTemplate`,{type:r,template:e,settleInfo:t,sourceElement:n});e.parentNode.removeChild(e)}),r.length>0}function findAndSwapOobElements(e,t,n){var r=findAll(e,`[hx-swap-oob], [data-hx-swap-oob]`);return forEach(r,function(e){if(htmx.config.allowNestedOobSwaps||e.parentElement===null){let r=getAttributeValue(e,`hx-swap-oob`);r!=null&&oobSwap(r,e,t,n)}else e.removeAttribute(`hx-swap-oob`),e.removeAttribute(`data-hx-swap-oob`)}),r.length>0}function swap(e,t,n,r){r||={};let i=null,a=null,o=function(){maybeCall(r.beforeSwapCallback),e=resolveTarget(e);let a=r.contextElement&&r.contextElement.isConnected?getRootNode(r.contextElement,!1):getDocument(),o=document.activeElement,s={};s={elt:o,start:o?o.selectionStart:null,end:o?o.selectionEnd:null};let c=makeSettleInfo(e);if(n.swapStyle===`textContent`)e.textContent=t;else{let i=typeof t==`string`?makeFragment(t):t;if(c.title=r.title||i.title,r.historyRequest&&(i=i.querySelector(`[hx-history-elt],[data-hx-history-elt]`)||i),r.selectOOB){let e=r.selectOOB.split(`,`);for(let t=0;t<e.length;t++){let n=e[t].split(`:`,2),r=n[0].trim();r.indexOf(`#`)===0&&(r=r.substring(1));let o=n[1]||`true`,s=i.querySelector(`#`+r);s&&oobSwap(o,s,c,a)}}findAndSwapOobElements(i,c,a),forEach(findAll(i,`template`),function(e){e.content&&findAndSwapOobElements(e.content,c,a)&&e.remove()});var l=findAndSwapPartials(i,c,r.contextElement||asElement(e));if(r.select){let e=getDocument().createDocumentFragment();forEach(i.querySelectorAll(r.select),function(t){e.appendChild(t)}),i=e}handlePreservedElements(i),l&&!i.childElementCount&&!i.textContent.trim()?c.elts=[asElement(e)]:swapWithStyle(n.swapStyle,r.contextElement,e,i,c),restorePreservedElements()}if(s.elt&&!bodyContains(s.elt)&&getRawAttribute(s.elt,`id`)){let e=document.getElementById(getRawAttribute(s.elt,`id`)),t={preventScroll:n.focusScroll===void 0?!htmx.config.defaultFocusScroll:!n.focusScroll};if(e){if(s.start&&e.setSelectionRange)try{e.setSelectionRange(s.start,s.end)}catch{}e.focus(t)}}removeClassFromElement(e,htmx.config.swappingClass),forEach(c.elts,function(e){e.classList&&addClassToElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSwap`,r.eventInfo)}),maybeCall(r.afterSwapCallback),n.ignoreTitle||handleTitle(c.title);let u=function(){if(forEach(c.tasks,function(e){e.call()}),forEach(c.elts,function(e){e.classList&&removeClassFromElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSettle`,r.eventInfo)}),r.anchor){let e=asElement(resolveTarget(`#`+r.anchor));e&&e.scrollIntoView({block:`start`,behavior:`auto`})}updateScrollState(c.elts,n),maybeCall(r.afterSettleCallback),maybeCall(i)};n.settleDelay>0?getWindow().setTimeout(u,n.settleDelay):u()},s=htmx.config.globalViewTransitions;n.hasOwnProperty(`transition`)&&(s=n.transition);let c=r.contextElement||getDocument();if(s&&triggerEvent(c,`htmx:beforeTransition`,r.eventInfo)&&typeof Promise<`u`&&document.startViewTransition){let e=new Promise(function(e,t){i=e,a=t}),t=o;o=function(){document.startViewTransition(function(){return t(),e})}}try{n?.swapDelay&&n.swapDelay>0?getWindow().setTimeout(o,n.swapDelay):o()}catch(e){throw triggerErrorEvent(c,`htmx:swapError`,r.eventInfo),maybeCall(a),e}}function handleTriggerHeader(e,t,n){let r=e.getResponseHeader(t);if(r.indexOf(`{`)===0){let e=parseJSON(r)||{};for(let t of Object.keys(e)){let r=e[t];isRawObject(r)?n=r.target===void 0?n:r.target:r={value:r},triggerEvent(n,t,r)}}else{let e=r.split(`,`);for(let t=0;t<e.length;t++)triggerEvent(n,e[t].trim(),[])}}const WHITESPACE=/\s/,WHITESPACE_OR_COMMA=/[\s,]/,SYMBOL_START=/[_$a-zA-Z]/,SYMBOL_CONT=/[_$a-zA-Z0-9]/,STRINGISH_START=[`"`,`'`,`/`],NOT_WHITESPACE=/[^\s]/,COMBINED_SELECTOR_START=/[{(]/,COMBINED_SELECTOR_END=/[})]/;function tokenizeString(e){let t=[],n=0;for(;n<e.length;){if(SYMBOL_START.exec(e.charAt(n))){for(var r=n;SYMBOL_CONT.exec(e.charAt(n+1));)n++;t.push(e.substring(r,n+1))}else if(STRINGISH_START.indexOf(e.charAt(n))!==-1){let i=e.charAt(n);var r=n;for(n++;n<e.length&&e.charAt(n)!==i;)e.charAt(n)===`\\`&&n++,n++;t.push(e.substring(r,n+1))}else{let r=e.charAt(n);t.push(r)}n++}return t}function isPossibleRelativeReference(e,t,n){return SYMBOL_START.exec(e.charAt(0))&&e!==`true`&&e!==`false`&&e!==`this`&&e!==n&&t!==`.`}function maybeGenerateConditional(e,t,n){if(t[0]===`[`){t.shift();let r=1,i=` return (function(`+n+`){ return (`,a=null;for(;t.length>0;){let o=t[0];if(o===`]`){if(r--,r===0){a===null&&(i+=`true`),t.shift(),i+=`)})`;try{let t=maybeEval(e,function(){return Function(i)()},function(){return!0});return t.source=i,t}catch(e){return triggerErrorEvent(getDocument().body,`htmx:syntax:error`,{error:e,source:i}),null}}}else o===`[`&&r++;isPossibleRelativeReference(o,a,n)?i+=`((`+n+`.`+o+`) ? (`+n+`.`+o+`) : (window.`+o+`))`:i+=o,a=t.shift()}}}function consumeUntil(e,t){let n=``;for(;e.length>0&&!t.test(e[0]);)n+=e.shift();return n}function consumeCSSSelector(e){let t;return e.length>0&&COMBINED_SELECTOR_START.test(e[0])?(e.shift(),t=consumeUntil(e,COMBINED_SELECTOR_END).trim(),e.shift()):t=consumeUntil(e,WHITESPACE_OR_COMMA),t}const INPUT_SELECTOR=`input, textarea, select`;function parseAndCacheTrigger(e,t,n){let r=[],i=tokenizeString(t);do{consumeUntil(i,NOT_WHITESPACE);let t=i.length,n=consumeUntil(i,/[,\[\s]/);if(n!==``){if(n===`every`){let t={trigger:`every`};consumeUntil(i,NOT_WHITESPACE),t.pollInterval=parseInterval(consumeUntil(i,/[,\[\s]/)),consumeUntil(i,NOT_WHITESPACE);var a=maybeGenerateConditional(e,i,`event`);a&&(t.eventFilter=a),r.push(t)}else{let t={trigger:n};var a=maybeGenerateConditional(e,i,`event`);for(a&&(t.eventFilter=a),consumeUntil(i,NOT_WHITESPACE);i.length>0&&i[0]!==`,`;){let n=i.shift();if(n===`changed`)t.changed=!0;else if(n===`once`)t.once=!0;else if(n===`consume`)t.consume=!0;else if(n===`delay`&&i[0]===`:`)i.shift(),t.delay=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA));else if(n===`from`&&i[0]===`:`){if(i.shift(),COMBINED_SELECTOR_START.test(i[0]))var o=consumeCSSSelector(i);else{var o=consumeUntil(i,WHITESPACE_OR_COMMA);if(o===`closest`||o===`find`||o===`next`||o===`previous`){i.shift();let e=consumeCSSSelector(i);e.length>0&&(o+=` `+e)}}t.from=o}else n===`target`&&i[0]===`:`?(i.shift(),t.target=consumeCSSSelector(i)):n===`throttle`&&i[0]===`:`?(i.shift(),t.throttle=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA))):n===`queue`&&i[0]===`:`?(i.shift(),t.queue=consumeUntil(i,WHITESPACE_OR_COMMA)):n===`root`&&i[0]===`:`?(i.shift(),t[n]=consumeCSSSelector(i)):n===`threshold`&&i[0]===`:`?(i.shift(),t[n]=consumeUntil(i,WHITESPACE_OR_COMMA)):triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()});consumeUntil(i,NOT_WHITESPACE)}r.push(t)}}i.length===t&&triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()}),consumeUntil(i,NOT_WHITESPACE)}while(i[0]===`,`&&i.shift());return n&&(n[t]=r),r}function getTriggerSpecs(e){let t=getAttributeValue(e,`hx-trigger`),n=[];if(t){let r=htmx.config.triggerSpecsCache;n=r&&r[t]||parseAndCacheTrigger(e,t,r)}return n.length>0?n:matches(e,`form`)?[{trigger:`submit`}]:matches(e,`input[type="button"], input[type="submit"]`)?[{trigger:`click`}]:matches(e,INPUT_SELECTOR)?[{trigger:`change`}]:[{trigger:`click`}]}function cancelPolling(e){getInternalData(e).cancelled=!0}function processPolling(e,t,n){let r=getInternalData(e);r.timeout=getWindow().setTimeout(function(){bodyContains(e)&&r.cancelled!==!0&&(maybeFilterEvent(n,e,makeEvent(`hx:poll:trigger`,{triggerSpec:n,target:e}))||t(e),processPolling(e,t,n))},n.pollInterval)}function isLocalLink(e){return location.hostname===e.hostname&&getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)!==0}function eltIsDisabled(e){return closest(e,htmx.config.disableSelector)}function boostElement(e,t,n){if(e instanceof HTMLAnchorElement&&isLocalLink(e)&&(e.target===``||e.target===`_self`)||e.tagName===`FORM`&&String(getRawAttribute(e,`method`)).toLowerCase()!==`dialog`){t.boosted=!0;let r,i;if(e.tagName===`A`)r=`get`,i=getRawAttribute(e,`href`);else{let t=getRawAttribute(e,`method`);r=t?t.toLowerCase():`get`,i=getRawAttribute(e,`action`),(i==null||i===``)&&(i=location.href),r===`get`&&i.includes(`?`)&&(i=i.replace(/\?[^#]+/,``))}n.forEach(function(n){addEventListener(e,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(r,i,n,t)},t,n,!0)})}}function shouldCancel(e,t){if(e.type===`submit`&&t.tagName===`FORM`)return!0;if(e.type===`click`){let e=t.closest(`input[type="submit"], button`);if(e&&e.form&&e.type===`submit`)return!0;let n=t.closest(`a`);if(n&&n.href&&!/^#.+/.test(n.getAttribute(`href`)))return!0}return!1}function ignoreBoostedAnchorCtrlClick(e,t){return getInternalData(e).boosted&&e instanceof HTMLAnchorElement&&t.type===`click`&&(t.ctrlKey||t.metaKey)}function maybeFilterEvent(e,t,n){let r=e.eventFilter;if(r)try{return r.call(t,n)!==!0}catch(e){let t=r.source;return triggerErrorEvent(getDocument().body,`htmx:eventFilter:error`,{error:e,source:t}),!0}return!1}function addEventListener(e,t,n,r,i){let a=getInternalData(e),o;o=r.from?querySelectorAllExt(e,r.from):[e],r.changed&&(`lastValue`in a||(a.lastValue=new WeakMap),o.forEach(function(e){a.lastValue.has(r)||a.lastValue.set(r,new WeakMap),a.lastValue.get(r).set(e,e.value)})),forEach(o,function(o){let s=function(n){if(!bodyContains(e)){o.removeEventListener(r.trigger,s);return}if(ignoreBoostedAnchorCtrlClick(e,n)||((i||shouldCancel(n,o))&&n.preventDefault(),maybeFilterEvent(r,e,n)))return;let c=getInternalData(n);if(c.triggerSpec=r,c.handledFor??=[],c.handledFor.indexOf(e)<0){if(c.handledFor.push(e),r.consume&&n.stopPropagation(),r.target&&n.target&&!matches(asElement(n.target),r.target))return;if(r.once){if(a.triggeredOnce)return;a.triggeredOnce=!0}if(r.changed){let e=n.target,t=e.value,i=a.lastValue.get(r);if(i.has(e)&&i.get(e)===t)return;i.set(e,t)}if(a.delayed&&clearTimeout(a.delayed),a.throttle)return;r.throttle>0?a.throttle||=(triggerEvent(e,`htmx:trigger`),t(e,n),getWindow().setTimeout(function(){a.throttle=null},r.throttle)):r.delay>0?a.delayed=getWindow().setTimeout(function(){triggerEvent(e,`htmx:trigger`),t(e,n)},r.delay):(triggerEvent(e,`htmx:trigger`),t(e,n))}};n.listenerInfos??=[],n.listenerInfos.push({trigger:r.trigger,listener:s,on:o}),o.addEventListener(r.trigger,s)})}let windowIsScrolling=!1,scrollHandler=null;function initScrollHandler(){scrollHandler||(scrollHandler=function(){windowIsScrolling=!0},window.addEventListener(`scroll`,scrollHandler),window.addEventListener(`resize`,scrollHandler),setInterval(function(){windowIsScrolling&&(windowIsScrolling=!1,forEach(getDocument().querySelectorAll(`[hx-trigger*='revealed'],[data-hx-trigger*='revealed']`),function(e){maybeReveal(e)}))},200))}function maybeReveal(e){!hasAttribute(e,`data-hx-revealed`)&&isScrolledIntoView(e)&&(e.setAttribute(`data-hx-revealed`,`true`),getInternalData(e).initHash?triggerEvent(e,`revealed`):e.addEventListener(`htmx:afterProcessNode`,function(){triggerEvent(e,`revealed`)},{once:!0}))}function loadImmediately(e,t,n,r){let i=function(){n.loaded||(n.loaded=!0,triggerEvent(e,`htmx:trigger`),t(e))};r>0?getWindow().setTimeout(i,r):i()}function processVerbs(e,t,n){let r=!1;return forEach(VERBS,function(i){if(hasAttribute(e,`hx-`+i)){let a=getAttributeValue(e,`hx-`+i);r=!0,t.path=a,t.verb=i,n.forEach(function(n){addTriggerHandler(e,n,t,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(i,a,n,t)})})}}),r}function addTriggerHandler(e,t,n,r){if(t.trigger===`revealed`)initScrollHandler(),addEventListener(e,r,n,t),maybeReveal(asElement(e));else if(t.trigger===`intersect`){let i={};t.root&&(i.root=querySelectorExt(e,t.root)),t.threshold&&(i.threshold=parseFloat(t.threshold)),new IntersectionObserver(function(t){for(let n=0;n<t.length;n++)if(t[n].isIntersecting){triggerEvent(e,`intersect`);break}},i).observe(asElement(e)),addEventListener(asElement(e),r,n,t)}else!n.firstInitCompleted&&t.trigger===`load`?maybeFilterEvent(t,e,makeEvent(`load`,{elt:e}))||loadImmediately(asElement(e),r,n,t.delay):t.pollInterval>0?(n.polling=!0,processPolling(asElement(e),r,t)):addEventListener(e,r,n,t)}function shouldProcessHxOn(e){let t=asElement(e);if(!t)return!1;let n=t.attributes;for(let e=0;e<n.length;e++){let t=n[e].name;if(startsWith(t,`hx-on:`)||startsWith(t,`data-hx-on:`)||startsWith(t,`hx-on-`)||startsWith(t,`data-hx-on-`))return!0}return!1}const HX_ON_QUERY=new XPathEvaluator().createExpression(`.//*[@*[ starts-with(name(), "hx-on:") or starts-with(name(), "data-hx-on:") or starts-with(name(), "hx-on-") or starts-with(name(), "data-hx-on-") ]]`);function processHXOnRoot(e,t){shouldProcessHxOn(e)&&t.push(asElement(e));let n=HX_ON_QUERY.evaluate(e),r=null;for(;r=n.iterateNext();)t.push(asElement(r))}function findHxOnWildcardElements(e){let t=[];if(e instanceof DocumentFragment)for(let n of e.childNodes)processHXOnRoot(n,t);else processHXOnRoot(e,t);return t}function findElementsToProcess(e){if(e.querySelectorAll){let n=`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost]`,r=[];for(let e of Object.keys(extensions)){let n=extensions[e];if(n.getSelectors){var t=n.getSelectors();t&&r.push(t)}}return e.querySelectorAll(VERB_SELECTOR+`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost], form, [type='submit'], [hx-ext], [data-hx-ext], [hx-trigger], [data-hx-trigger]`+r.flat().map(e=>`, `+e).join(``))}return[]}function maybeSetLastButtonClicked(e){let t=getTargetButton(e.target),n=getRelatedFormData(e);n&&(n.lastButtonClicked=t)}function maybeUnsetLastButtonClicked(e){let t=getRelatedFormData(e);t&&(t.lastButtonClicked=null)}function getTargetButton(e){return closest(asElement(e),`button, input[type='submit']`)}function getRelatedForm(e){return e.form||closest(e,`form`)}function getRelatedFormData(e){let t=getTargetButton(e.target);if(!t)return;let n=getRelatedForm(t);if(n)return getInternalData(n)}function initButtonTracking(e){e.addEventListener(`click`,maybeSetLastButtonClicked),e.addEventListener(`focusin`,maybeSetLastButtonClicked),e.addEventListener(`focusout`,maybeUnsetLastButtonClicked)}function addHxOnEventHandler(e,t,n){let r=getInternalData(e);Array.isArray(r.onHandlers)||(r.onHandlers=[]);let i,a=function(t){maybeEval(e,function(){eltIsDisabled(e)||(i||=Function(`event`,n),i.call(e,t))})};e.addEventListener(t,a),r.onHandlers.push({event:t,listener:a})}function processHxOnWildcard(e){deInitOnHandlers(e);for(let t=0;t<e.attributes.length;t++){let n=e.attributes[t].name,r=e.attributes[t].value;if(startsWith(n,`hx-on`)||startsWith(n,`data-hx-on`)){let t=n.indexOf(`-on`)+3,i=n.slice(t,t+1);if(i===`-`||i===`:`){let i=n.slice(t+1);startsWith(i,`:`)?i=`htmx`+i:startsWith(i,`-`)?i=`htmx:`+i.slice(1):startsWith(i,`htmx-`)&&(i=`htmx:`+i.slice(5)),addHxOnEventHandler(e,i,r)}}}}function initNode(e){triggerEvent(e,`htmx:beforeProcessNode`);let t=getInternalData(e),n=getTriggerSpecs(e);processVerbs(e,t,n)||(getClosestAttributeValue(e,`hx-boost`)===`true`?boostElement(e,t,n):hasAttribute(e,`hx-trigger`)&&n.forEach(function(n){addTriggerHandler(e,n,t,function(){})})),(e.tagName===`FORM`||getRawAttribute(e,`type`)===`submit`&&hasAttribute(e,`form`))&&initButtonTracking(e),t.firstInitCompleted=!0,triggerEvent(e,`htmx:afterProcessNode`)}function maybeDeInitAndHash(e){if(!(e instanceof Element))return!1;let t=getInternalData(e),n=attributeHash(e);return t.initHash!==n&&(deInitNode(e),t.initHash=n,!0)}function processNode(e){if(e=resolveTarget(e),eltIsDisabled(e)){cleanUpElement(e);return}let t=[];maybeDeInitAndHash(e)&&t.push(e),forEach(findElementsToProcess(e),function(e){eltIsDisabled(e)?cleanUpElement(e):maybeDeInitAndHash(e)&&t.push(e)}),forEach(findHxOnWildcardElements(e),processHxOnWildcard),forEach(t,initNode)}function kebabEventName(e){return e.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase()}function makeEvent(e,t){return new CustomEvent(e,{bubbles:!0,cancelable:!0,composed:!0,detail:t})}function triggerErrorEvent(e,t,n){triggerEvent(e,t,mergeObjects({error:t},n))}function ignoreEventForLogging(e){return e===`htmx:afterProcessNode`}function withExtensions(e,t,n){forEach(getExtensions(e,[],n),function(e){try{t(e)}catch(e){logError(e)}})}function logError(e){console.error(e)}function triggerEvent(e,t,n){e=resolveTarget(e),n??={},n.elt=e;let r=makeEvent(t,n);htmx.logger&&!ignoreEventForLogging(t)&&htmx.logger(e,t,n),n.error&&(logError(n.error+(n.target?`, `+n.target:``)),triggerEvent(e,`htmx:error`,{errorInfo:n}));let i=e.dispatchEvent(r),a=kebabEventName(t);if(i&&a!==t){let t=makeEvent(a,r.detail);i&&=e.dispatchEvent(t)}return withExtensions(asElement(e),function(e){i=i&&e.onEvent(t,r)!==!1&&!r.defaultPrevented}),i}let currentPathForHistory;function setCurrentPathForHistory(e){currentPathForHistory=e,canAccessLocalStorage()&&sessionStorage.setItem(`htmx-current-path-for-history`,e)}setCurrentPathForHistory(location.pathname+location.search);function getHistoryElement(){return getDocument().querySelector(`[hx-history-elt],[data-hx-history-elt]`)||getDocument().body}function saveToHistoryCache(e,t){if(!canAccessLocalStorage())return;let n=cleanInnerHtmlForHistory(t),r=getDocument().title,i=window.scrollY;if(htmx.config.historyCacheSize<=0){sessionStorage.removeItem(`htmx-history-cache`);return}e=normalizePath(e);let a=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let t=0;t<a.length;t++)if(a[t].url===e){a.splice(t,1);break}let o={url:e,content:n,title:r,scroll:i};for(triggerEvent(getDocument().body,`htmx:historyItemCreated`,{item:o,cache:a}),a.push(o);a.length>htmx.config.historyCacheSize;)a.shift();for(;a.length>0;)try{sessionStorage.setItem(`htmx-history-cache`,JSON.stringify(a));break}catch(e){triggerErrorEvent(getDocument().body,`htmx:historyCacheError`,{cause:e,cache:a}),a.shift()}}function getCachedHistory(e){if(!canAccessLocalStorage())return null;e=normalizePath(e);let t=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let n=0;n<t.length;n++)if(t[n].url===e)return t[n];return null}function cleanInnerHtmlForHistory(e){let t=htmx.config.requestClass,n=e.cloneNode(!0);return forEach(findAll(n,`.`+t),function(e){removeClassFromElement(e,t)}),forEach(findAll(n,`[data-disabled-by-htmx]`),function(e){e.removeAttribute(`disabled`)}),n.innerHTML}function saveCurrentPageToHistory(){let e=getHistoryElement(),t=currentPathForHistory;canAccessLocalStorage()&&(t=sessionStorage.getItem(`htmx-current-path-for-history`)),t||=location.pathname+location.search,getDocument().querySelector(`[hx-history="false" i],[data-hx-history="false" i]`)||(triggerEvent(getDocument().body,`htmx:beforeHistorySave`,{path:t,historyElt:e}),saveToHistoryCache(t,e)),htmx.config.historyEnabled&&history.replaceState({htmx:!0},getDocument().title,location.href)}function pushUrlIntoHistory(e){htmx.config.getCacheBusterParam&&(e=e.replace(/org\.htmx\.cache-buster=[^&]*&?/,``),(endsWith(e,`&`)||endsWith(e,`?`))&&(e=e.slice(0,-1))),htmx.config.historyEnabled&&history.pushState({htmx:!0},``,e),setCurrentPathForHistory(e)}function replaceUrlInHistory(e){htmx.config.historyEnabled&&history.replaceState({htmx:!0},``,e),setCurrentPathForHistory(e)}function settleImmediately(e){forEach(e,function(e){e.call(void 0)})}function loadHistoryFromServer(e){let t=new XMLHttpRequest,n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0},r={path:e,xhr:t,historyElt:getHistoryElement(),swapSpec:n};t.open(`GET`,e,!0),htmx.config.historyRestoreAsHxRequest&&t.setRequestHeader(`HX-Request`,`true`),t.setRequestHeader(`HX-History-Restore-Request`,`true`),t.setRequestHeader(`HX-Current-URL`,location.href),t.onload=function(){this.status>=200&&this.status<400?(r.response=this.response,triggerEvent(getDocument().body,`htmx:historyCacheMissLoad`,r),swap(r.historyElt,r.response,n,{contextElement:r.historyElt,historyRequest:!0}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,{path:e,cacheMiss:!0,serverResponse:r.response})):triggerErrorEvent(getDocument().body,`htmx:historyCacheMissLoadError`,r)},triggerEvent(getDocument().body,`htmx:historyCacheMiss`,r)&&t.send()}function restoreHistory(e){saveCurrentPageToHistory(),e||=location.pathname+location.search;let t=getCachedHistory(e);if(t){let n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0,scroll:t.scroll},r={path:e,item:t,historyElt:getHistoryElement(),swapSpec:n};triggerEvent(getDocument().body,`htmx:historyCacheHit`,r)&&(swap(r.historyElt,t.content,n,{contextElement:r.historyElt,title:t.title}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,r))}else htmx.config.refreshOnHistoryMiss?htmx.location.reload(!0):loadHistoryFromServer(e)}function addRequestIndicatorClasses(e){let t=findAttributeTargets(e,`hx-indicator`);return t??=[e],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,addClassToElement(e,htmx.config.requestClass)}),t}function disableElements(e){let t=findAttributeTargets(e,`hx-disabled-elt`);return t??=[],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,e.hasAttribute(`disabled`)||(e.setAttribute(`disabled`,``),e.setAttribute(`data-disabled-by-htmx`,``))}),t}function removeRequestIndicators(e,t){forEach(e.concat(t),function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||1)-1}),forEach(e,function(e){getInternalData(e).requestCount===0&&removeClassFromElement(e,htmx.config.requestClass)}),forEach(t,function(e){getInternalData(e).requestCount===0&&e.hasAttribute(`data-disabled-by-htmx`)&&(e.removeAttribute(`disabled`),e.removeAttribute(`data-disabled-by-htmx`))})}function haveSeenNode(e,t){for(let n=0;n<e.length;n++)if(e[n].isSameNode(t))return!0;return!1}function shouldInclude(e){let t=e;return t.name===``||t.name==null||t.disabled||closest(t,`fieldset[disabled]`)||t.type===`button`||t.type===`submit`||t.tagName===`image`||t.tagName===`reset`||t.tagName===`file`?!1:t.type===`checkbox`||t.type===`radio`?t.checked:!0}function addValueToFormData(e,t,n){e!=null&&t!=null&&(Array.isArray(t)?t.forEach(function(t){n.append(e,t)}):n.append(e,t))}function removeValueFromFormData(e,t,n){if(e!=null&&t!=null){let r=n.getAll(e);r=Array.isArray(t)?r.filter(e=>t.indexOf(e)<0):r.filter(e=>e!==t),n.delete(e),forEach(r,t=>n.append(e,t))}}function getValueFromInput(e){return e instanceof HTMLSelectElement&&e.multiple?toArray(e.querySelectorAll(`option:checked`)).map(function(e){return e.value}):e instanceof HTMLInputElement&&e.files?toArray(e.files):e.value}function processInputValue(e,t,n,r,i){r==null||haveSeenNode(e,r)||(e.push(r),shouldInclude(r)&&(addValueToFormData(getRawAttribute(r,`name`),getValueFromInput(r),t),i&&validateElement(r,n)),r instanceof HTMLFormElement&&(forEach(r.elements,function(r){e.indexOf(r)>=0?removeValueFromFormData(r.name,getValueFromInput(r),t):e.push(r),i&&validateElement(r,n)}),new FormData(r).forEach(function(e,n){e instanceof File&&e.name===``||addValueToFormData(n,e,t)})))}function validateElement(e,t){let n=e;n.willValidate&&(triggerEvent(n,`htmx:validation:validate`),n.checkValidity()||(triggerEvent(n,`htmx:validation:failed`,{message:n.validationMessage,validity:n.validity})&&!t.length&&htmx.config.reportValidityOfForms&&n.reportValidity(),t.push({elt:n,message:n.validationMessage,validity:n.validity})))}function overrideFormData(e,t){for(let n of t.keys())e.delete(n);return t.forEach(function(t,n){e.append(n,t)}),e}function getInputValues(e,t){let n=[],r=new FormData,i=new FormData,a=[],o=getInternalData(e);o.lastButtonClicked&&!bodyContains(o.lastButtonClicked)&&(o.lastButtonClicked=null);let s=e instanceof HTMLFormElement&&e.noValidate!==!0||getAttributeValue(e,`hx-validate`)===`true`;if(o.lastButtonClicked&&(s&&=o.lastButtonClicked.formNoValidate!==!0),t!==`get`&&processInputValue(n,i,a,getRelatedForm(e),s),processInputValue(n,r,a,e,s),o.lastButtonClicked||e.tagName===`BUTTON`||e.tagName===`INPUT`&&getRawAttribute(e,`type`)===`submit`){let t=o.lastButtonClicked||e;addValueToFormData(getRawAttribute(t,`name`),t.value,i)}return forEach(findAttributeTargets(e,`hx-include`),function(e){processInputValue(n,r,a,asElement(e),s),matches(e,`form`)||forEach(asParentNode(e).querySelectorAll(INPUT_SELECTOR),function(e){processInputValue(n,r,a,e,s)})}),overrideFormData(r,i),{errors:a,formData:r,values:formDataProxy(r)}}function appendParam(e,t,n){e!==``&&(e+=`&`),String(n)===`[object Object]`&&(n=JSON.stringify(n));let r=encodeURIComponent(n);return e+=encodeURIComponent(t)+`=`+r,e}function urlEncode(e){e=formDataFromObject(e);let t=``;return e.forEach(function(e,n){t=appendParam(t,n,e)}),t}function getHeaders(e,t,n){let r={"HX-Request":`true`,"HX-Trigger":getRawAttribute(e,`id`),"HX-Trigger-Name":getRawAttribute(e,`name`),"HX-Target":getAttributeValue(t,`id`),"HX-Current-URL":location.href};return getValuesForElement(e,`hx-headers`,!1,r),n!==void 0&&(r[`HX-Prompt`]=n),getInternalData(e).boosted&&(r[`HX-Boosted`]=`true`),r}function filterValues(e,t){let n=getClosestAttributeValue(t,`hx-params`);if(n){if(n===`none`)return new FormData;if(n===`*`)return e;if(n.indexOf(`not `)===0)return forEach(n.slice(4).split(`,`),function(t){t=t.trim(),e.delete(t)}),e;{let t=new FormData;return forEach(n.split(`,`),function(n){n=n.trim(),e.has(n)&&e.getAll(n).forEach(function(e){t.append(n,e)})}),t}}return e}function isAnchorLink(e){return!!getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)>=0}function getSwapSpecification(e,t){let n=t||getClosestAttributeValue(e,`hx-swap`),r={swapStyle:getInternalData(e).boosted?`innerHTML`:htmx.config.defaultSwapStyle,swapDelay:htmx.config.defaultSwapDelay,settleDelay:htmx.config.defaultSettleDelay};if(htmx.config.scrollIntoViewOnBoost&&getInternalData(e).boosted&&!isAnchorLink(e)&&(r.show=`top`),n){let e=splitOnWhitespace(n);if(e.length>0)for(let t=0;t<e.length;t++){let n=e[t];if(n.indexOf(`swap:`)===0)r.swapDelay=parseInterval(n.slice(5));else if(n.indexOf(`settle:`)===0)r.settleDelay=parseInterval(n.slice(7));else if(n.indexOf(`transition:`)===0)r.transition=n.slice(11)===`true`;else if(n.indexOf(`ignoreTitle:`)===0)r.ignoreTitle=n.slice(12)===`true`;else if(n.indexOf(`scroll:`)===0){var i=n.slice(7).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.scroll=e,r.scrollTarget=a}else if(n.indexOf(`show:`)===0){var i=n.slice(5).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.show=e,r.showTarget=a}else n.indexOf(`focus-scroll:`)===0?r.focusScroll=n.slice(13)==`true`:t==0?r.swapStyle=n:logError(`Unknown modifier in hx-swap: `+n)}}return r}function usesFormData(e){return getClosestAttributeValue(e,`hx-encoding`)===`multipart/form-data`||matches(e,`form`)&&getRawAttribute(e,`enctype`)===`multipart/form-data`}function encodeParamsForBody(e,t,n){let r=null;return withExtensions(t,function(i){r??=i.encodeParameters(e,n,t)}),r??(usesFormData(t)?overrideFormData(new FormData,formDataFromObject(n)):urlEncode(n))}function makeSettleInfo(e){return{tasks:[],elts:[e]}}function updateScrollState(e,t){let n=e[0],r=e[e.length-1];if(t.scroll){var i=null;t.scrollTarget&&(i=asElement(querySelectorExt(n,t.scrollTarget))),t.scroll===`top`&&(n||i)&&(i||=n,i.scrollTop=0),t.scroll===`bottom`&&(r||i)&&(i||=r,i.scrollTop=i.scrollHeight),typeof t.scroll==`number`&&getWindow().setTimeout(function(){window.scrollTo(0,t.scroll)},0)}if(t.show){var i=null;if(t.showTarget){let e=t.showTarget;t.showTarget===`window`&&(e=`body`),i=asElement(querySelectorExt(n,e))}t.show===`top`&&(n||i)&&(i||=n,i.scrollIntoView({block:`start`,behavior:htmx.config.scrollBehavior})),t.show===`bottom`&&(r||i)&&(i||=r,i.scrollIntoView({block:`end`,behavior:htmx.config.scrollBehavior}))}}function getValuesForElement(e,t,n,r,i){if(r??={},e==null)return r;let a=getAttributeValue(e,t);if(a){let t=a.trim(),o=n;if(t===`unset`)return null;t.indexOf(`javascript:`)===0?(t=t.slice(11),o=!0):t.indexOf(`js:`)===0&&(t=t.slice(3),o=!0),t.indexOf(`{`)!==0&&(t=`{`+t+`}`);let s;s=o?maybeEval(e,function(){return i?Function(`event`,`return (`+t+`)`).call(e,i):Function(`return (`+t+`)`).call(e)},{}):parseJSON(t);for(let e of Object.keys(s))r[e]??(r[e]=s[e])}return getValuesForElement(asElement(parentElt(e)),t,n,r,i)}function maybeEval(e,t,n){return htmx.config.allowEval?t():(triggerErrorEvent(e,`htmx:evalDisallowedError`),n)}function getHXVarsForElement(e,t,n){return getValuesForElement(e,`hx-vars`,!0,n,t)}function getHXValsForElement(e,t,n){return getValuesForElement(e,`hx-vals`,!1,n,t)}function getExpressionVars(e,t){return mergeObjects(getHXVarsForElement(e,t),getHXValsForElement(e,t))}function safelySetHeaderValue(e,t,n){if(n!==null)try{e.setRequestHeader(t,n)}catch{e.setRequestHeader(t,encodeURIComponent(n)),e.setRequestHeader(t+`-URI-AutoEncoded`,`true`)}}function getPathFromResponse(e){if(e.responseURL)try{let t=new URL(e.responseURL);return t.pathname+t.search}catch{triggerErrorEvent(getDocument().body,`htmx:badResponseUrl`,{url:e.responseURL})}}function hasHeader(e,t){return e.getResponseHeader(t)!==null}function ajaxHelper(e,t,n){if(e=e.toLowerCase(),n){if(n instanceof Element||typeof n==`string`)return issueAjaxRequest(e,t,null,null,{targetOverride:resolveTarget(n)||DUMMY_ELT,returnPromise:!0});{let r=resolveTarget(n.target);return(n.target&&!r||n.source&&!r&&!resolveTarget(n.source))&&(r=DUMMY_ELT),issueAjaxRequest(e,t,resolveTarget(n.source),n.event,{handler:n.handler,headers:n.headers,values:n.values,targetOverride:r,swapOverride:n.swap,select:n.select,returnPromise:!0,push:n.push,replace:n.replace,selectOOB:n.selectOOB})}}return issueAjaxRequest(e,t,null,null,{returnPromise:!0})}function hierarchyForElt(e){let t=[];for(;e;)t.push(e),e=e.parentElement;return t}function verifyPath(e,t,n){let r=new URL(t,location.protocol===`about:`?window.origin:location.href),i=(location.protocol===`about:`?window.origin:location.origin)===r.origin;return htmx.config.selfRequestsOnly&&!i?!1:triggerEvent(e,`htmx:validateUrl`,mergeObjects({url:r,sameHost:i},n))}function formDataFromObject(e){if(e instanceof FormData)return e;let t=new FormData;for(let n of Object.keys(e))e[n]&&typeof e[n].forEach==`function`?e[n].forEach(function(e){t.append(n,e)}):typeof e[n]==`object`&&!(e[n]instanceof Blob)?t.append(n,JSON.stringify(e[n])):t.append(n,e[n]);return t}function formDataArrayProxy(e,t,n){return new Proxy(n,{get:function(n,r){return typeof r==`number`?n[r]:r===`length`?n.length:r===`push`?function(r){n.push(r),e.append(t,r)}:typeof n[r]==`function`?function(){n[r].apply(n,arguments),e.delete(t),n.forEach(function(n){e.append(t,n)})}:n[r]&&n[r].length===1?n[r][0]:n[r]},set:function(n,r,i){return n[r]=i,e.delete(t),n.forEach(function(n){e.append(t,n)}),!0}})}function formDataProxy(e){return new Proxy(e,{get:function(t,n){if(typeof n==`symbol`){let r=Reflect.get(t,n);return typeof r==`function`?function(){return r.apply(e,arguments)}:r}if(n===`toJSON`)return()=>Object.fromEntries(e);if(n in t&&typeof t[n]==`function`)return function(){return e[n].apply(e,arguments)};let r=e.getAll(n);if(r.length!==0)return r.length===1?r[0]:formDataArrayProxy(t,n,r)},set:function(e,t,n){return typeof t==`string`&&(e.delete(t),n&&typeof n.forEach==`function`?n.forEach(function(n){e.append(t,n)}):typeof n==`object`&&!(n instanceof Blob)?e.append(t,JSON.stringify(n)):e.append(t,n),!0)},deleteProperty:function(e,t){return typeof t==`string`&&e.delete(t),!0},ownKeys:function(e){return Reflect.ownKeys(Object.fromEntries(e))},getOwnPropertyDescriptor:function(e,t){return Reflect.getOwnPropertyDescriptor(Object.fromEntries(e),t)}})}function issueAjaxRequest(e,t,n,r,i,a){let o=null,s=null;if(i??={},i.returnPromise&&typeof Promise<`u`)var c=new Promise(function(e,t){o=e,s=t});n??=getDocument().body;let l=i.handler||handleAjaxResponse,u=i.select||null;if(!bodyContains(n))return maybeCall(o),c;let d=i.targetOverride||asElement(getTarget(n));if(d==null||d==DUMMY_ELT)return triggerErrorEvent(n,`htmx:targetError`,{target:getClosestAttributeValue(n,`hx-target`)}),maybeCall(s),c;let f=getInternalData(n),p=f.lastButtonClicked;if(p){let n=getRawAttribute(p,`formaction`);n!=null&&(t=n);let r=getRawAttribute(p,`formmethod`);if(r!=null){if(VERBS.includes(r.toLowerCase()))e=r;else return maybeCall(o),c}}let m=getClosestAttributeValue(n,`hx-confirm`);if(a===void 0&&triggerEvent(n,`htmx:confirm`,{target:d,elt:n,path:t,verb:e,triggeringEvent:r,etc:i,issueRequest:function(a){return issueAjaxRequest(e,t,n,r,i,!!a)},question:m})===!1)return maybeCall(o),c;let h=n,g=getClosestAttributeValue(n,`hx-sync`),_=null,v=!1;if(g){let e=g.split(`:`),t=e[0].trim();if(h=t===`this`?findThisElement(n,`hx-sync`):asElement(querySelectorExt(n,t)),g=(e[1]||`drop`).trim(),f=getInternalData(h),g===`drop`&&f.xhr&&f.abortable!==!0)return maybeCall(o),c;if(g===`abort`){if(f.xhr)return maybeCall(o),c;v=!0}else g===`replace`?triggerEvent(h,`htmx:abort`):g.indexOf(`queue`)===0&&(_=(g.split(` `)[1]||`last`).trim())}if(f.xhr){if(f.abortable)triggerEvent(h,`htmx:abort`);else{if(_==null){if(r){let e=getInternalData(r);e&&e.triggerSpec&&e.triggerSpec.queue&&(_=e.triggerSpec.queue)}_??=`last`}return f.queuedRequests??(f.queuedRequests=[]),_===`first`&&f.queuedRequests.length===0||_===`all`?f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)}):_===`last`&&(f.queuedRequests=[],f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)})),maybeCall(o),c}}let y=new XMLHttpRequest;f.xhr=y,f.abortable=v;let b=function(){f.xhr=null,f.abortable=!1,f.queuedRequests!=null&&f.queuedRequests.length>0&&f.queuedRequests.shift()()},x=getClosestAttributeValue(n,`hx-prompt`);if(x){var S=prompt(x);if(S===null||!triggerEvent(n,`htmx:prompt`,{prompt:S,target:d}))return maybeCall(o),b(),c}if(m&&!a&&!confirm(m))return maybeCall(o),b(),c;let C=getHeaders(n,d,S);e!==`get`&&!usesFormData(n)&&(C[`Content-Type`]=`application/x-www-form-urlencoded`),i.headers&&(C=mergeObjects(C,i.headers));let w=getInputValues(n,e),T=w.errors,E=w.formData;i.values&&overrideFormData(E,formDataFromObject(i.values));let D=overrideFormData(E,formDataFromObject(getExpressionVars(n,r))),O=filterValues(D,n);htmx.config.getCacheBusterParam&&e===`get`&&O.set(`org.htmx.cache-buster`,getRawAttribute(d,`id`)||`true`),(t==null||t===``)&&(t=location.href);let k=getValuesForElement(n,`hx-request`),A=getInternalData(n).boosted,j=htmx.config.methodsThatUseUrlParams.indexOf(e)>=0,M={boosted:A,useUrlParams:j,formData:O,parameters:formDataProxy(O),unfilteredFormData:D,unfilteredParameters:formDataProxy(D),headers:C,elt:n,target:d,verb:e,errors:T,withCredentials:i.credentials||k.credentials||htmx.config.withCredentials,timeout:i.timeout||k.timeout||htmx.config.timeout,path:t,triggeringEvent:r};if(!triggerEvent(n,`htmx:configRequest`,M))return maybeCall(o),b(),c;if(t=M.path,e=M.verb,C=M.headers,O=formDataFromObject(M.parameters),T=M.errors,j=M.useUrlParams,T&&T.length>0)return triggerEvent(n,`htmx:validation:halted`,M),maybeCall(o),b(),c;let N=t.split(`#`),P=N[0],F=N[1],I=t;if(j&&(I=P,O.keys().next().done||(I.indexOf(`?`)<0?I+=`?`:I+=`&`,I+=urlEncode(O),F&&(I+=`#`+F))),!verifyPath(n,I,M))return triggerErrorEvent(n,`htmx:invalidPath`,M),maybeCall(s),b(),c;if(y.open(e.toUpperCase(),I,!0),y.overrideMimeType(`text/html`),y.withCredentials=M.withCredentials,y.timeout=M.timeout,!k.noHeaders)for(let e of Object.keys(C))safelySetHeaderValue(y,e,C[e]);let L={xhr:y,target:d,requestConfig:M,etc:i,boosted:A,select:u,pathInfo:{requestPath:t,finalRequestPath:I,responsePath:null,anchor:F}};if(y.onload=function(){try{let e=hierarchyForElt(n);if(L.pathInfo.responsePath=getPathFromResponse(y),l(n,L),L.keepIndicators!==!0&&removeRequestIndicators(R,z),triggerEvent(n,`htmx:afterRequest`,L),triggerEvent(n,`htmx:afterOnLoad`,L),!bodyContains(n)){let t=null;for(;e.length>0&&t==null;){let n=e.shift();bodyContains(n)&&(t=n)}t&&(triggerEvent(t,`htmx:afterRequest`,L),triggerEvent(t,`htmx:afterOnLoad`,L))}maybeCall(o)}catch(e){throw triggerErrorEvent(n,`htmx:onLoadError`,mergeObjects({error:e},L)),e}finally{b()}},y.onerror=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendError`,L),maybeCall(s),b()},y.onabort=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendAbort`,L),maybeCall(s),b()},y.ontimeout=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:timeout`,L),maybeCall(s),b()},!triggerEvent(n,`htmx:beforeRequest`,L))return maybeCall(o),b(),c;var R=addRequestIndicatorClasses(n),z=disableElements(n);forEach([`loadstart`,`loadend`,`progress`,`abort`],function(e){forEach([y,y.upload],function(t){t.addEventListener(e,function(t){triggerEvent(n,`htmx:xhr:`+e,{lengthComputable:t.lengthComputable,loaded:t.loaded,total:t.total})})})}),triggerEvent(n,`htmx:beforeSend`,L);let B=j?null:encodeParamsForBody(y,n,O);return y.send(B),c}function determineHistoryUpdates(e,t){let n=t.xhr,r=null,i=null;if(hasHeader(n,`HX-Push`)?(r=n.getResponseHeader(`HX-Push`),i=`push`):hasHeader(n,`HX-Push-Url`)?(r=n.getResponseHeader(`HX-Push-Url`),i=`push`):hasHeader(n,`HX-Replace-Url`)&&(r=n.getResponseHeader(`HX-Replace-Url`),i=`replace`),r)return r===`false`?{}:{type:i,path:r};let a=t.pathInfo.finalRequestPath,o=t.pathInfo.responsePath,s=t.etc.push||getClosestAttributeValue(e,`hx-push-url`),c=t.etc.replace||getClosestAttributeValue(e,`hx-replace-url`);c===`false`&&(c=null);let l=getInternalData(e).boosted,u=null,d=null;return s?(u=`push`,d=s):c?(u=`replace`,d=c):l&&(u=`push`,d=o||a),d?d===`false`?{}:(d===`true`&&(d=o||a),t.pathInfo.anchor&&d.indexOf(`#`)===-1&&(d=d+`#`+t.pathInfo.anchor),{type:u,path:d}):{}}function codeMatches(e,t){return new RegExp(e.code).test(t.toString(10))}function resolveResponseHandling(e){for(var t=0;t<htmx.config.responseHandling.length;t++){var n=htmx.config.responseHandling[t];if(codeMatches(n,e.status))return n}return{swap:!1}}function handleTitle(e){if(e){let t=find(`title`);t?t.textContent=e:window.document.title=e}}function resolveRetarget(e,t){if(t===`this`)return e;let n=asElement(querySelectorExt(e,t));if(n==null)throw triggerErrorEvent(e,`htmx:targetError`,{target:t}),Error(`Invalid re-target ${t}`);return n}function handleAjaxResponse(e,t){let n=t.xhr,r=t.target,i=t.etc,a=t.select;if(!triggerEvent(e,`htmx:beforeOnLoad`,t))return;if(hasHeader(n,`HX-Trigger`)&&handleTriggerHeader(n,`HX-Trigger`,e),hasHeader(n,`HX-Location`)){let e=n.getResponseHeader(`HX-Location`);var o={};e.indexOf(`{`)===0&&(o=parseJSON(e),e=o.path,delete o.path),o.push=o.push??`true`,ajaxHelper(`get`,e,o);return}let s=hasHeader(n,`HX-Refresh`)&&n.getResponseHeader(`HX-Refresh`)===`true`;if(hasHeader(n,`HX-Redirect`)){t.keepIndicators=!0,htmx.location.href=n.getResponseHeader(`HX-Redirect`),s&&htmx.location.reload();return}if(s){t.keepIndicators=!0,htmx.location.reload();return}let c=determineHistoryUpdates(e,t),l=resolveResponseHandling(n),u=l.swap,d=!!l.error,f=htmx.config.ignoreTitle||l.ignoreTitle,p=l.select;l.target&&(t.target=resolveRetarget(e,l.target));var m=i.swapOverride;m==null&&l.swapOverride&&(m=l.swapOverride),hasHeader(n,`HX-Retarget`)&&(t.target=resolveRetarget(e,n.getResponseHeader(`HX-Retarget`))),hasHeader(n,`HX-Reswap`)&&(m=n.getResponseHeader(`HX-Reswap`));var h=n.response,g=mergeObjects({shouldSwap:u,serverResponse:h,isError:d,ignoreTitle:f,selectOverride:p,swapOverride:m},t);if((!l.event||triggerEvent(r,l.event,g))&&triggerEvent(r,`htmx:beforeSwap`,g)){if(r=g.target,h=g.serverResponse,d=g.isError,f=g.ignoreTitle,p=g.selectOverride,m=g.swapOverride,t.target=r,t.failed=d,t.successful=!d,g.shouldSwap){n.status===286&&cancelPolling(e),withExtensions(e,function(t){h=t.transformResponse(h,n,e)}),c.type&&saveCurrentPageToHistory();var _=getSwapSpecification(e,m);_.hasOwnProperty(`ignoreTitle`)||(_.ignoreTitle=f),addClassToElement(r,htmx.config.swappingClass),a&&(p=a),hasHeader(n,`HX-Reselect`)&&(p=n.getResponseHeader(`HX-Reselect`));let o=i.selectOOB||getClosestAttributeValue(e,`hx-select-oob`),s=getClosestAttributeValue(e,`hx-select`);swap(r,h,_,{select:p===`unset`?null:p||s,selectOOB:o,eventInfo:t,anchor:t.pathInfo.anchor,contextElement:e,afterSwapCallback:function(){if(hasHeader(n,`HX-Trigger-After-Swap`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Swap`,t)}},afterSettleCallback:function(){if(hasHeader(n,`HX-Trigger-After-Settle`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Settle`,t)}},beforeSwapCallback:function(){c.type&&(triggerEvent(getDocument().body,`htmx:beforeHistoryUpdate`,mergeObjects({history:c},t)),c.type===`push`?(pushUrlIntoHistory(c.path),triggerEvent(getDocument().body,`htmx:pushedIntoHistory`,{path:c.path})):(replaceUrlInHistory(c.path),triggerEvent(getDocument().body,`htmx:replacedInHistory`,{path:c.path})))}})}d&&triggerErrorEvent(e,`htmx:responseError`,mergeObjects({error:`Response Status Error Code `+n.status+` from `+t.pathInfo.requestPath},t))}}const extensions={};function extensionBase(){return{init:function(e){return null},getSelectors:function(){return null},onEvent:function(e,t){return!0},transformResponse:function(e,t,n){return e},isInlineSwap:function(e){return!1},handleSwap:function(e,t,n,r){return!1},encodeParameters:function(e,t,n){return null}}}function defineExtension(e,t){t.init&&t.init(internalAPI),extensions[e]=mergeObjects(extensionBase(),t)}function removeExtension(e){delete extensions[e]}function getExtensions(e,t,n){if(t??=[],e==null)return t;n??=[];let r=getAttributeValue(e,`hx-ext`);return r&&forEach(r.split(`,`),function(e){if(e=e.replace(/ /g,``),e.slice(0,7)==`ignore:`)n.push(e.slice(7));else if(n.indexOf(e)<0){let n=extensions[e];n&&t.indexOf(n)<0&&t.push(n)}}),getExtensions(asElement(parentElt(e)),t,n)}var isReady=!1;getDocument().addEventListener(`DOMContentLoaded`,function(){isReady=!0});function ready(e){isReady||getDocument().readyState===`complete`?e():getDocument().addEventListener(`DOMContentLoaded`,e)}function insertIndicatorStyles(){if(htmx.config.includeIndicatorStyles!==!1){let e=htmx.config.inlineStyleNonce?` nonce="${htmx.config.inlineStyleNonce}"`:``,t=htmx.config.indicatorClass,n=htmx.config.requestClass;getDocument().head.insertAdjacentHTML(`beforeend`,`<style${e}>.${t}{opacity:0;visibility: hidden} .${n} .${t}, .${n}.${t}{opacity:1;visibility: visible;transition: opacity 200ms ease-in}</style>`)}}function getMetaConfig(){let e=getDocument().querySelector(`meta[name="htmx-config"]`);return e?parseJSON(e.content):null}function mergeMetaConfig(){let e=getMetaConfig();e&&(htmx.config=mergeObjects(htmx.config,e))}return ready(function(){mergeMetaConfig(),insertIndicatorStyles();let e=getDocument().body;processNode(e);let t=getDocument().querySelectorAll(`[hx-trigger='restored'],[data-hx-trigger='restored']`);e.addEventListener(`htmx:abort`,function(e){let t=getInternalData(e.detail.elt||e.target);t&&t.xhr&&t.xhr.abort()});let n=window.onpopstate?window.onpopstate.bind(window):null;window.onpopstate=function(e){e.state&&e.state.htmx?(restoreHistory(),forEach(t,function(e){triggerEvent(e,`htmx:restored`,{document:getDocument(),triggerEvent})})):n&&n(e)},getWindow().setTimeout(function(){triggerEvent(e,`htmx:load`,{}),e=null},0)}),htmx})();async function searchZhihuInternal(e){let t=loadLlmConfig();try{let n=await fetch(`/api/zhihu-search`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({query:e,accessSecret:t.zhihuSecret||``})});if(!n.ok)return[];let r=await n.json();return r.ok&&Array.isArray(r.items)?r.items:[]}catch{return[]}}var STORAGE_KEY$1=`zb-llm-config-v3`;function loadLlmConfig(){try{let e=localStorage.getItem(STORAGE_KEY$1);if(e){let t=JSON.parse(e),n=t.provider===`gemini`||t.provider===`openai`?t.provider:`codex-cli`;return{provider:n,baseUrl:t.baseUrl??`https://generativelanguage.googleapis.com/v1beta`,apiKey:t.apiKey??``,model:t.model??(n===`codex-cli`?`codex-cli (本地后台)`:`gemini-2.5-flash`)}}}catch{}return{provider:`codex-cli`,baseUrl:`https://generativelanguage.googleapis.com/v1beta`,apiKey:``,model:`codex-cli (本地后台)`}}function saveLlmConfig(e){try{localStorage.setItem(STORAGE_KEY$1,JSON.stringify(e))}catch{}}function hasLiveLlm(){let e=loadLlmConfig();return e.provider===`codex-cli`||!!(e.apiKey.trim()&&e.model.trim())}function activeEngineLabel(){let e=loadLlmConfig();return e.provider===`codex-cli`?`Codex Agent · 本地后台 CLI`:e.apiKey.trim()?e.provider===`gemini`?`Gemini · ${e.model}`:`LLM · ${e.model}`:`本地智能规则引擎`}async function callLlmChat(e,t,n=320){let r=loadLlmConfig();if(r.provider===`codex-cli`){let n=await fetch(`/api/local-agent/chat`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemPrompt:e,userPrompt:t})});if(!n.ok)throw Error(`Codex Agent HTTP ${n.status}`);let r=await n.json();if(!r.ok||!r.content)throw Error(r.error||`Empty response`);return r.content.trim()}if(!r.apiKey.trim())return null;if(r.provider===`gemini`){let i=(r.baseUrl.trim()||`https://generativelanguage.googleapis.com/v1beta`).replace(/\/+$/,``),a=r.model.trim()||`gemini-2.5-flash`,o=`${i}/models/${encodeURIComponent(a)}:generateContent?key=${encodeURIComponent(r.apiKey.trim())}`,s=await fetch(o,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemInstruction:{parts:[{text:e}]},contents:[{role:`user`,parts:[{text:t}]}],generationConfig:{temperature:.3,maxOutputTokens:n}})});if(!s.ok)throw Error(`Gemini HTTP ${s.status}`);return(await s.json()).candidates?.[0]?.content?.parts?.[0]?.text?.trim()??null}let i=(r.baseUrl.trim()||`https://api.siliconflow.cn/v1`).replace(/\/+$/,``),a=await fetch(`${i}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${r.apiKey.trim()}`},body:JSON.stringify({model:r.model.trim(),temperature:.3,max_tokens:n,messages:[{role:`system`,content:e},{role:`user`,content:t}]})});if(!a.ok)throw Error(`API HTTP ${a.status}`);return(await a.json()).choices?.[0]?.message?.content?.trim()??null}var note=`工作台规则检查：英文正文中没有依据的夸大说法、直译黑话与不准确的防护说法。suggestion 只做弱化或替换，不引入新事实。`,rules=[{pattern:`all[- ]day battery( life)?`,suggestion:`power-optimized design`,why:`资料里没有续航实测`,severity:`high`,fix_kind:`soften_claim`},{pattern:`industry[- ]leading`,suggestion:`carefully engineered`,why:`没有和竞品对比的依据`,severity:`high`,fix_kind:`soften_claim`},{pattern:`medical[- ]grade`,suggestion:`wellness-focused`,why:`资料里没有医疗认证`,severity:`high`,fix_kind:`remove_claim`},{pattern:`FDA[- ](approved|cleared|certified)`,suggestion:`not a medical device`,why:`资料里没有 FDA 证明`,severity:`high`,fix_kind:`remove_claim`},{pattern:`best[- ]in[- ]class`,suggestion:`well-engineered`,why:`没有对比依据`,severity:`medium`,fix_kind:`soften_claim`},{pattern:`stacking (premium )?materials`,suggestion:`high-grade component selection`,why:`“堆料”直译，英文读者看不懂`,severity:`medium`,fix_kind:`terminology`},{pattern:`waterproof`,suggestion:`water-resistant`,why:`5 ATM 是生活防水，不是完全防水`,severity:`medium`,fix_kind:`soften_claim`},{pattern:`guaranteed`,suggestion:`designed to`,why:`“保证”类绝对化承诺没有依据`,severity:`high`,fix_kind:`soften_claim`},{pattern:`out of the box`,suggestion:`at launch`,why:`容易把计划功能写成开箱即用`,severity:`medium`,fix_kind:`soften_claim`}],zh_claims=[{cue:`全天续航|超长续航|续航无忧`,short:`全天续航 / 超长续航`,why:`资料里没有标准工况的续航实测`},{cue:`行业领先|业界领先|遥遥领先|全球第一|行业第一|最强`,short:`行业领先 / 第一`,why:`没有和竞品对比的依据`},{cue:`医疗级|医用级`,short:`医疗级`,why:`资料里没有医疗器械认证`},{cue:`FDA\\s*认证|获\\s*FDA|FDA\\s*批准`,short:`FDA 认证`,why:`资料里没有 FDA 证明`},{cue:`开箱即用`,short:`开箱即用`,why:`容易把计划功能写成上市即有`},{cue:`100\\s*[%％]\\s*(?:有效|保证|见效)|保证\\s*100\\s*[%％]`,short:`100% 有效 / 保证`,why:`绝对化承诺缺少可核验依据`}],claim_rules_default={note,rules,zh_claims},claims=claim_rules_default.zh_claims.map(e=>({...e,pattern:new RegExp(e.cue,`i`)})),negatedClaim=/(?:尚未|未曾|未获|未申请|未通过|没有|无|不具备|不属于|非|禁止|严禁|不得|不能|勿|避免)\s*(?:["“「『]|宣称|承诺|使用|通过|获得|出现|提交|申请|\s){0,8}$/,planCue=/计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线|量产后.*?OTA/,planSubject=/^(?:软件路线图[：:]\s*)?(.{2,45}?)\s*(?:[（(]?\s*(?:计划中|计划于|开发中|后续\s*(?:通过\s*)?OTA|暂未上线|预计支持|尚未上线))/;function idFor(...e){let t=2166136261;for(let n of e.join(`\0`))t=Math.imul(t^n.codePointAt(0),16777619);return(t>>>0).toString(36)}function rank(e){let t=e.name,n=Number(t.match(/(?:EVT|DVT|PVT|v)(\d+(?:\.\d+)?)/i)?.[1]??0);return/规格表|spec|BOM/i.test(t)?300+n:/工程|实测|EVT|DVT|PVT/i.test(t)?200+n:/营销|初稿|文案/.test(t)?n:100+n}var quantities=[{label:`机身重量`,field:/重量|净重|自重|\bweight\b/i,units:/(-?\d+(?:\.\d+)?)\s*(kg|克|g\b|oz\b|盎司)/gi},{label:`电池续航`,field:/续航|battery\s*life/i,units:/(\d+(?:\.\d+)?)(?:\s*[-–—~～至]\s*(\d+(?:\.\d+)?))?\s*(天|日|小时|分钟|days?\b|hours?\b|hrs?\b|h\b|min\b)/gi},{label:`防水等级`,field:/防水|防护等级|water.resistance/i,units:/(\d+(?:\.\d+)?)\s*(ATM\b)|IP\s*(X?\d{1,2})/gi},{label:`宽度`,field:/宽度|(?:^|[×xX*])\s*宽|\bwidth\b/i,units:/(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi},{label:`厚度`,field:/厚度|(?:^|[×xX*])\s*厚|\bthickness\b/i,units:/(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi},{label:`长度`,field:/长度|(?:^|[×xX*])\s*长|\blength\b/i,units:/(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi},{label:`高度`,field:/高度|(?:^|[×xX*])\s*高|\bheight\b/i,units:/(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi},{label:`外形尺寸`,field:/尺寸|\bdimensions?\b/i,units:/(\d+(?:\.\d+)?)\s*(毫米|厘米|mm\b|cm\b|in\b)/gi}];function canonicalNumber(e,t){let n=/^(?:oz|盎司)$/i.test(t)?28.349523125:/^kg$/i.test(t)?1e3:/^(?:天|日|days?)$/i.test(t)?24:/^(?:分钟|min)$/i.test(t)?1/60:/^(?:cm|厘米)$/i.test(t)?10:/^in$/i.test(t)?25.4:1;return String(Number((Number(e)*n).toPrecision(5)))}function pickMetrics(e,t,n,r){let i=[],a=t.normalize(`NFKC`);for(let o of quantities){if(!o.field.test(e)&&!o.field.test(a)||o.label===`电池续航`&&/离线|缓存|充电|实测中|待.{0,8}(?:实测|测试)|竞品|同级/.test(e+a))continue;let s=o.label===`外形尺寸`&&/[宽厚长高](?:度)?\s*\d/.test(a)?[]:[...a.matchAll(o.units)];if(!s.length)continue;let c=[`宽度`,`厚度`,`长度`,`高度`].includes(o.label)?s.filter(t=>{let n=a.slice(0,t.index).match(/([宽厚长高])(?:度)?\s*$/)?.[1];return n?o.label.startsWith(n):s.length===1&&o.field.test(e||a)}):s;if(!c.length)continue;let l=c.map(e=>o.label===`防水等级`?e[3]?`IP`+e[3].toUpperCase():Number(e[1])+`ATM`:o.label===`电池续航`?[e[1],e[2]].filter(Boolean).map(t=>canonicalNumber(t,e[3])).join(`–`):canonicalNumber(e[1],e[2])).sort().join(` × `);i.push({label:o.label,value:e&&c.length===s.length?t:c.map(e=>e[0]).join(` × `),source:n,quote:r,metric:{label:o.label,normalized:l}})}return i}function structuredRows(e){let t=(e.content??``).replace(/^\uFEFF/,``);if(e.type.toUpperCase()===`CSV`)return[...t.matchAll(/(?:^|\r?\n)((?:"(?:[^"]|"")*"|[^,"\r\n]*)(?:,(?:"(?:[^"]|"")*"|[^,"\r\n]*))+)(?=\r?\n|$)/g)].flatMap(([,e])=>{let[t,n,r]=(e.match(/(?:^|,)(?:"(?:[^"]|"")*"|[^,]*)/g)??[]).map((e,t)=>(t===0?e:e.slice(1)).trim().replace(/^"|"$/g,``).replace(/""/g,`"`));return!t||!n||/^(项目|字段|指标|规格|名称|item|key|name|field)$/i.test(t)&&/^(参数|数值|值|value|spec)$/i.test(n)?[]:[{label:t,value:r&&/实测|测试通过/.test(r)&&!/待|参考/.test(r)?n+`（`+r+`）`:n,quote:e}]});let n=``;return t.split(/\r?\n/).flatMap(e=>{let t=e.trim();if(!t||t.startsWith(`>`))return[];let r=t.match(/^#{1,6}\s+(.*)$/),i=(r?.[1]??t).replace(/^(?:[-*+•]|\d+[.)、])\s+/,``).replace(/\*\*/g,``),a=i.match(/^([^:：]{2,32})[:：]\s*(.+)$/);return a?[{label:a[1].trim(),value:a[2].trim(),quote:t}]:r?(n=i,[]):[{label:/^[-*+•]\s/.test(t)?n||`素材要点`:``,value:i,quote:t}]})}function asFact(e){let{label:t,value:n,source:r,quote:i}=e;return{id:`auto-`+idFor(r.id,t,n),kind:`fact`,label:t,value:n,source:r.name,quote:i,status:`pending`}}function conflict(e,t,n){return{id:`auto-`+idFor(e,...t.map(e=>e.id)),kind:`conflict`,label:e,value:``,status:`pending`,selectedOption:null,source:t[0].source,quote:n,options:t}}function extractProductFacts(e){let t=new Map,n=new Map;for(let r of e)if(!(r.status&&r.status!==`parsed`))for(let{label:e,value:i,quote:a}of structuredRows(r)){let o=i.split(/[，,。；;！？\n]/),s=!1;for(let e of o){if(/^\s*(?:如|如果|若).{0,30}(?:初稿|营销|市场|宣称|写入)/.test(e))continue;let n=claims.filter(({pattern:t})=>{let n=t.exec(e);return!n||negatedClaim.test(e.slice(0,n.index))?!1:!/^(?:环氧树脂|材料|硅胶|不锈钢)/.test(e.slice(n.index+n[0].length))});if(!n.length)continue;s=!0;let i=e.trim(),o=`auto-`+idFor(r.id,`claim`,i);t.set(o,{id:o,kind:`unverified_claim`,label:i,value:i,source:r.name,quote:a,why:[...new Set(n.map(e=>e.why))].join(`；`),status:`pending`})}if(s)continue;if(planCue.test(i)){let n=i.match(/^(?:预计支持|后续\s*(?:通过\s*)?OTA\s*支持)[：:\s]*(.{2,45})$/)?.[1],o=planSubject.exec(i)?.[1]?.trim()||e||n?.trim();if(o){let e=conflict(o,[{id:`plan-`+idFor(r.id,i),label:`照实写计划中`,value:i.split(`。`)[0]+`。`,source:r.name,recommended:!0},{id:`omit`,label:`暂不提及`,value:``,source:r.name}],a);t.set(e.id,e);continue}}let c=o.flatMap(t=>pickMetrics(e,t.trim(),r,a));for(let e of c){let t=e.metric.label,r=n.get(t)??[];r.push(e),n.set(t,r)}if(!c.length&&e){let n=asFact({label:e,value:i,source:r,quote:a});t.set(n.id,n)}}for(let[e,r]of n){r.sort((e,t)=>rank(t.source)-rank(e.source)||e.source.name.localeCompare(t.source.name));let n=new Set(r.map(e=>e.metric.normalized)),i=new Set(r.map(e=>e.source.id));if(n.size>1&&i.size>1){let n=new Set,i=[];for(let e of r){let t=e.metric.normalized+`|`+e.source.id;n.has(t)||(n.add(t),i.push({id:`option-`+idFor(t,e.value),label:e.value,value:e.value,source:e.source.name,recommended:e.metric.normalized===r[0].metric.normalized&&i.length===0}))}let a=conflict(e+`冲突`,i,r[0].quote);t.set(a.id,a)}else{let e=new Set;for(let n of r){let r=n.metric.normalized;if(e.has(r))continue;e.add(r);let i=asFact(n);t.set(i.id,i)}}}return[...t.values()]}function isSpecification(e){return!e.kind||e.kind===`fact`}function isFactPending(e){return e.kind===`conflict`?!e.selectedOption:isSpecification(e)&&e.status===`pending`}function confirmedProductFacts(e){return e.facts.filter(e=>e.source!==`项目配置`&&e.status===`confirmed`&&e.value&&(isSpecification(e)||e.kind===`conflict`&&e.selectedOption))}function isDraftEvidence(e,t){if(!t.quote||t.kind===`conflict`||t.source===`人工补充`)return!1;let n=e.sources.find(e=>e.name===t.source&&e.content?.includes(t.quote));if(!n?.content)return!1;let r=/初稿|营销|投放|ad_draft/i.test(n.name);for(let e of n.content.split(/\r?\n/))if(/^\s*#{1,6}\s/.test(e)&&(/初稿|营销|脚本|文案|draft|campaign/i.test(e)?r=!0:/规格|基础信息|工程|实测|参数|specifications?/i.test(e)&&(r=!1)),e.trim()===t.quote.trim())return r;return!1}function zhihuSearchUrl(e){return`https://www.zhihu.com/search?type=content&q=`+encodeURIComponent(e)}var hourFactor={天:24,日:24,day:24,days:24,分钟:1/60,min:1/60,minutes:1/60,minute:1/60},gramFactor={kg:1e3,千克:1e3,lb:453.59237,lbs:453.59237,oz:28.349523125,盎司:28.349523125},number=String.raw`(\d+(?:\.\d+)?)`,durations=new RegExp(number+String.raw`(?:\s*[-–—~至]\s*`+number+String.raw`)?\s*[- ]?\s*(天|日|小时|分钟|days?\b|hours?\b|hrs?\b|h\b|minutes?\b|min\b)`,`gi`);function compact(e){return String(Number(e.toPrecision(6)))}function findQuantities(e,t=``){let n=[],r=(e,t,r,i)=>{n.push({metric:e,raw:t[0],index:t.index,value:r,display:i})};for(let n of e.matchAll(durations)){let i=e.slice(Math.max(0,n.index-20),n.index),a=e.slice(Math.max(0,n.index-30),n.index+n[0].length+27),o=t+` `+a;if(/退换|退货|质保|warranty|trial|returns?/i.test(a)&&!/续航|battery|见效|淡纹/i.test(a))continue;let s=n[3].toLowerCase(),c=[n[1],n[2]].filter(Boolean).map(e=>compact(Number(e)*(hourFactor[s]??1)));if(/续航|播放|待机|听歌|battery|runtime|playback/i.test(o)){if(/(?:充电|快充|charg(?:e|ing)(?:\s+for)?)\s*$/i.test(i))continue;r(`runtime`,n,c.join(`–`),c.join(`–`)+` hours`)}else if(/见效|淡纹|抚平|起效|保湿|提亮|志愿者|肌龄|wrinkles?|results?|hydrat|radiance/i.test(o)){let e=c.map(e=>compact(Number(e)/24)).join(`–`)+` days`;r(`effect`,n,(/淡纹|法令纹|抚平|wrinkles?|肌龄/i.test(o)?`wrinkles`:/保湿|提亮|hydrat|radiance/i.test(o)?`hydration`:`effect`)+`:`+c.join(`–`),e)}}for(let t of e.matchAll(/(\d+(?:\.\d+)?)\s*[- ]?\s*(kg\b|g\b|克|千克|lbs?\b|oz\b|盎司)/gi)){if(/\d\s*(?:fl\.?|fluid)\s*oz/i.test(t[0]))continue;let e=compact(Number(t[1])*(gramFactor[t[2].toLowerCase()]??1));r(`weight`,t,e,e+` g`)}for(let t of e.matchAll(/(\d+(?:\.\d+)?)\s*ATM\b/gi))r(`pressure`,t,compact(Number(t[1])),t[1]+` ATM`);for(let t of e.matchAll(/\bIP\s*(X?\d{1,2})\b/gi))r(`ingress`,t,t[1].toUpperCase(),`IP`+t[1].toUpperCase());for(let n of e.matchAll(/(\d+(?:\.\d+)?)\s*[- ]?\s*(m\b|米|ft\b|feet\b)/gi)){let i=e.slice(Math.max(0,n.index-35),n.index+n[0].length+24);if(!/防水|潜水|深|ATM|resistan|depth|submer|underwater|diving/i.test(t+i))continue;let a=compact(Number(n[1])*(/ft|feet/i.test(n[2])?.3048:1));r(`depth`,n,a,a+` m`)}for(let n of e.matchAll(/(\d+)\s*[- ]?\s*(?:层|layers?\b)(?:\s*(?:高密度|定制|custom))?\s*(?:PCB\b|circuit board\b|主板|板)?/gi))/PCB|circuit board|主板|电路板/i.test(t+` `+e)&&r(`pcb`,n,n[1],n[1]+`-layer PCB`);for(let n of e.matchAll(/(?:save\s+|折扣\s*)?(\d+(?:\.\d+)?)\s*[%％](?:\s*off\b)?/gi)){let i=e.slice(Math.max(0,n.index-14),n.index+n[0].length+18);/折扣|立减|优惠|% off|%off|discount|save\s/i.test(t+` `+i)&&r(`discount`,n,n[1],n[1]+`% off`)}return n.sort((e,t)=>e.index-t.index)}var names={runtime:`续航`,weight:`重量`,pressure:`防水等级`,ingress:`IP 防护等级`,depth:`水深`,pcb:`PCB 层数`,effect:`起效时间`,discount:`折扣`},qualifiers=/(?:无|尚未|未获|不含|未确认|未验证|暂无|不支持|未经|无证据表明|does not|not|no)\s*$/i;function numericEvidence(e){let t=confirmedProductFacts(e).filter(t=>!isDraftEvidence(e,t)),n=t.flatMap(e=>{let t=e.value.normalize(`NFKC`).replace(/[（(]\s*(?:注[：:]|无\s*\d|未验证|待验证)[^）)]*[）)]/gi,``);return/实测中|待.{0,15}(?:实测|验证|测试)|尚无|预估|计划中|预计/.test(t)?[]:findQuantities(t,e.label).filter(e=>!qualifiers.test(t.slice(0,e.index))).map(t=>({...t,fact:e}))});return(r,i)=>{if(qualifiers.test(i.slice(0,r.index)))return;let a=n.filter(e=>e.metric===r.metric),o=a.filter(e=>e.fact.kind===`conflict`),s=o.length?o:a;if(s.some(e=>e.value===r.value)||r.metric===`depth`&&/pressure equivalent|压力等效/i.test(i)&&n.some(e=>e.metric===`pressure`&&Math.abs(Number(e.value)*10-Number(r.value))<.2))return;if(r.metric===`weight`||r.metric===`depth`){let e=r.raw.match(/[a-z]+$|[米克]$/i)?.[0].toLowerCase(),t=r.raw.match(/\.(\d+)/)?.[1].length??0,n=e===`ft`||e===`feet`?.3048:gramFactor[e??``]??1;if(s.some(i=>i.raw.match(/[a-z]+$|[米克]$/i)?.[0].toLowerCase()!==e&&Math.abs(Number(i.value)-Number(r.value))<=n*.5*10**-t))return}let c=t.filter(e=>/续航|battery|runtime/i.test(e.label+e.value)),l=r.metric===`runtime`&&(c.some(e=>/实测中|待.{0,15}测试/.test(e.value))||e.sources.some(e=>/续航[^\n，。]{0,22}(?:实测中|待.{0,15}测试)/.test(e.content??``)));return{factHint:[...new Set(s.map(e=>e.fact.label+` · `+e.fact.value))].join(`；`)||(l?`续航实测中，尚无已确认的标准工况续航数据`:`暂无已确认的`+names[r.metric]+`数据`),safe:s.length===1&&![`effect`,`discount`].includes(r.metric)?s[0].display:l?`Runtime testing in progress — power-optimized design`:``,title:`“`+r.raw+`”与 Step 1 `+names[r.metric]+`事实不一致`}}}var PRODUCT_MARKET_FRAMEWORK={US:`美国 FTC §255 + FDA + Meta 投流政策`,GCC:`阿联酋媒体监管法第 19 条（GCC 市场参考）`,JP:`日本《景品表示法》第 5 条 + 《药机法》第 66 条`,EU:`欧盟 Omnibus Directive 2019/2161`},misleadingClause={US:`美国 FTC 广告证实要求 / §255（推荐与证言）`,GCC:`UAE 媒体监管法第 19 条`,JP:`日本《景品表示法》第 5 条`,EU:`EU Omnibus Directive 2019/2161`},wellnessDisclaimer=`For general wellness use only. Not a medical device.`,negated=/(?:尚未|未曾|未获|未申请|未通过|未|没有|无|不具备|不属于|非|禁止|严禁|不得|不能|勿|避免|\b(?:never|not|no|without|not yet|lack(?:s|ing)?))\s*(?:["“「『]|宣称|承诺|使用|通过|获得|出现|提交|申请|(?:claim|seek|receive|use|an|a)\s+|\s){0,8}$/i;function detectProductCategory(e){let t=[[`skincare`,/精华|护肤|美妆|胜肽|\b(?:serum|skincare|cosmetic|peptides?)\b/i],[`appliance`,/咖啡机|家电|萃取|\b(?:espresso|coffee maker|appliance|pump pressure)\b/i],[`hardware`,/戒指|耳机|硬件|主板|传感器|\b(?:PCB|wearable|headphones?|earbuds?|smart ring|sensors?)\b/i]],n=t.find(([,t])=>t.test(e.name));if(n)return n[0];let r=[...confirmedProductFacts(e).map(e=>e.label+e.value),...e.sources.map(e=>e.content??``)].join(`
`);return t.find(([,e])=>e.test(r))?.[0]??`general`}function draftSections(e,t){let n=/广告|初稿|营销|文案/i.test(t)||!/产品说明|规格表|工程笔记|认证清单|spec.sheet|technical.notes|[.]csv$/i.test(t);return e.split(/\r?\n/).flatMap(e=>{let r=e.trim();if(!r)return[];if(/^#{1,6}\s/.test(r)||/^(?:[^，。:：]{2,30})[：:]$/.test(r)){if(/初稿|脚本|文案|营销|campaign|draft/i.test(r))return n=!0,[];if(/规格|基础信息|工程|认证|参数|测试数据|specifications?/i.test(r))return n=!1,[]}return/^(?:注[：:]|警告[：:]|如|如果|若).{0,30}(?:初稿|营销|市场|宣称|写入)|不得承诺具体|竞品对比/i.test(r)?[]:r.replace(/[（(]\s*(?:注[：:]|无\s*\d|未验证)[^）)]*[）)]/g,``).split(/(?<!\d)[.](?=\s|$)|[，,。；;！？!?]/).map(e=>({text:e.trim(),location:t,marketing:n})).filter(e=>e.text)})}var copyLabels={headline:`主标题`,subheadline:`副标题`,cta:`行动按钮`,disclaimer:`免责脚注`,brand:`品牌`,eyebrow:`顶部副标`};function copyTexts(e){return e?[...Object.entries(copyLabels).map(([t,n])=>({slot:t,text:e[t]??``,location:`当前文案 · `+n,marketing:!0})),...e.bullets.map((e,t)=>({slot:`bullet:${t}`,text:e,location:`当前文案 · 卖点 `+(t+1),marketing:!0}))].filter(e=>e.text):[]}function targetField(e){if(e?.startsWith(`bullet:`))return`bullet`;if(e===`headline`||e===`subheadline`||e===`cta`||e===`disclaimer`)return e}function findingId(e,t,n){let r=2166136261,i=(t.slot??`draft`)+`\0`+n.normalize(`NFKC`).trim().toLowerCase();for(let e of i)r=Math.imul(r^e.codePointAt(0),16777619);return`product-`+e+`-`+(r>>>0).toString(36)}function options(e,t=[`删去这条宣称`,``]){return[e,t].map(([e,t],n)=>({id:n===0?`rewrite`:`alternative`,label:e,preview:t}))}function englishAlternatives(e,t){let n=confirmedProductFacts(e).map(e=>e.value).join(` `),r=[e.name,n,...e.sources.map(e=>e.content??``)].join(` `);return t===`hardware`?/HRV/i.test(r)&&/睡眠|sleep/i.test(r)?[[`改为日常健康追踪 + 免责脚注（推荐）`,`Continuous wellness insights for sleep & HRV (not a medical device).`],[`仅陈述光学传感器用途`,`Optical sensors for sleep and HRV tracking.`]]:/骨传导|bone conduction/i.test(r)?[[`改为日常音频用途`,`Open-ear audio for everyday listening.`],[`仅陈述佩戴设计`,`Bone-conduction design.`]]:[[`改为日常使用定位`,`Designed for everyday use.`],[`只列出已确认参数`,`See the product specifications for details.`]]:t===`skincare`?[[`改为日常保湿表述`,/28\s*(?:天|[- ]days?)/i.test(n)&&/保湿|hydrat/i.test(n)?`Helps skin look more hydrated, based on a 28-day self-assessment.`:`A serum for your daily skincare routine.`],/胜肽|peptide/i.test(r)?[`只说明配方成分`,`Formulated with peptides for a daily skincare routine.`]:[`只说明使用方式`,`Apply as directed as part of your regular skincare routine.`]]:t===`appliance`?[[`聚焦日常使用场景`,`Designed for everyday use at home.`],[`指向已确认产品规格`,`Explore the product specifications and operating instructions.`]]:[[`聚焦使用说明`,`See the product details for intended use.`],[`只陈述已确认规格`,`Explore the product specifications.`]]}var englishKeys=[`runtime`,`ranking`,`medical`,`fda`,`ranking`,`literal`,`water`,`absolute`,`available`],chineseKeys=[`runtime`,`ranking`,`medical`,`fda`,`available`,`absolute`],legalRules=[...claim_rules_default.rules.map((e,t)=>({key:englishKeys[t]??`fixture-en-`+t,pattern:RegExp(`\\b(?:`+e.pattern+`)\\b`,`i`),reason:e.why,level:e.severity})),...claim_rules_default.zh_claims.map((e,t)=>({key:chineseKeys[t]??`fixture-zh-`+t,pattern:new RegExp(e.cue,`i`),reason:e.why,level:`high`})),{key:`medical`,pattern:/(?:\d+\s*天)?(?:抚平法令纹|逆转肌龄)|clinically proven to (?:cure|treat)|(?:cures?|treats?) (?:eczema|acne)/i,reason:`需核对功效及资质依据`,level:`high`},{key:`ranking`,pattern:/(?:^|(?<=\W))#\s*1\b|\bnumber[- ]one\b/i,reason:`排名宣称缺少可核验的比较依据`,level:`high`},{key:`absolute`,pattern:/零刺激|zero irritation|全天候无风险/i,reason:`无法用有限测试支持对所有用户的保证`,level:`high`},{key:`meta-appearance`,pattern:/你是不是也脸黄暗沉|do you (?:suffer from|have) (?:dark skin|wrinkles)/i,reason:`避免在投流广告中直接断言受众的个人健康或外貌属性`,level:`high`},{key:`eu-green`,pattern:/(?:100\s*[%％]\s*)?(?:eco[- ]friendly|environmentally friendly|环保无害|绿色无污染)/i,reason:`泛化环保词需要相关依据，请改为具体、可核验的材料或环境属性`,level:`high`},{key:`eu-prior`,pattern:/\d+\s*[%％]\s*(?:off|discount)\b|折扣|立减|划线价|~~[^~]+~~|was\s+[€£]?\s*\d/i,reason:`公告降价时核对并注明前期最低价，通常为降价前至少 30 天内实际最低价`,level:`high`}];function*positiveMatches(e,t){for(let n of t.matchAll(new RegExp(e.source,e.flags+`g`)))negated.test(t.slice(0,n.index))||/^(?:环氧树脂|材料|硅胶|不锈钢)/.test(t.slice(n.index+n[0].length))||(yield n)}function normalizeGuardText(e){return e.normalize(`NFKC`).replace(/[\u2010-\u2013]/g,`-`)}function scanProductCompliance(e,{copyOnly:t=!1}={}){let n=detectProductCategory(e),r=englishAlternatives(e,n),i=new Map,a=new Map,o=copyTexts(e.productCopy).map(e=>t?{...e,text:normalizeGuardText(e.text)}:e),s=t?[]:[...e.facts.filter(e=>e.kind===`unverified_claim`).map(e=>({text:e.value,location:e.source,marketing:!0})),...e.sources.flatMap(e=>draftSections(e.content??``,e.name))],c=numericEvidence(e);for(let a of[...o,...s]){let o=a.text,s=targetField(a.slot);for(let c of legalRules)if(!(c.key.startsWith(`eu-`)&&e.market!==`EU`||c.key===`meta-appearance`&&e.market!==`US`)&&(a.marketing||c.key!==`available`||!/计划|预计|参考|待/.test(o))&&!(c.key===`eu-prior`&&/30\s*(?:天|days?)/i.test(o)&&/(?:最低|lowest).{0,45}(?:[€£]\s*\d|\d+(?:\.\d+)?\s*(?:EUR|欧元))/i.test(o))&&(c.key!==`water`||a.marketing))for(let l of positiveMatches(c.pattern,o)){let u=c.key===`medical`||c.key===`fda`,d=u&&e.market===`US`&&n===`hardware`&&r[0][1].includes(`wellness`),f=u||c.key===`available`||c.key===`absolute`,p=d?`FDA General Wellness Policy`:u&&e.market===`US`?`FDA 产品宣称 + FTC 广告证实要求`:u&&e.market===`JP`&&/医疗|medical|治[疗癒]|cure|treat/i.test(l[0])?`日本《药机法》第 66 条`:c.key===`meta-appearance`?`Meta · Personal Health and Appearance`:c.key===`eu-green`?`EU Directive 2024/825 · 环保宣称`:c.key===`eu-prior`?`EU Omnibus 2019/2161 · 价格标示指令第 6a 条`:misleadingClause[e.market],m=c.key===`water`?options([`改用耐水表述`,`Water-resistant`],[`以已确认等级为准`,`See the specified water-resistance rating and operating conditions.`]):c.key===`ranking`||c.key===`literal`?options([`改为展示可核验规格`,`Explore the product specifications.`],[`去掉比较或直译措辞`,``]):c.key===`runtime`?options([`去掉未证实的续航承诺`,`See the verified battery specifications for details.`]):c.key===`available`?options([`区分现有与计划功能`,`See the current list of available features.`]):c.key===`eu-prior`?options([`仅显示当前价格`,`View the current price.`],[`补齐活动参考价后再宣传`,``]):c.key===`eu-green`?options([`聚焦可核验的材料信息`,`See the product specifications for materials.`],[`去掉泛化环保描述`,``]):options(d?r[0]:[r[0][0].replace(` + 免责脚注（推荐）`,``),r[0][1]],r[1]),h=findingId(`law-`+c.key,a,l[0]);if(i.has(h)||i.set(h,{id:h,market:e.market,category:`adlaw`,severity:f?`blocker`:c.level===`high`?`high`:`medium`,clause:p,title:`核对“`+l[0]+`”宣称`,location:a.location,excerpt:o,reason:c.reason,targetField:s,copyKey:a.slot,copyMatch:a.slot?l[0]:void 0,injectDisclaimer:d?wellnessDisclaimer:void 0,options:m,selectedOption:null}),!t)break}let l=o.normalize(`NFKC`);for(let t of a.marketing?findQuantities(l):[]){let n=c(t,l);if(!n)continue;let r=findingId(`number-`+t.metric,a,t.raw);i.has(r)||i.set(r,{id:r,market:e.market,category:`numeric_guard`,severity:`high`,clause:`Step 1 事实一致性校验`,title:n.title,location:a.location,excerpt:o,reason:`原文数值 `+t.raw+` · Step 1 `+n.factHint,factHint:n.factHint,targetField:s,copyKey:a.slot,copyMatch:a.slot?t.raw:void 0,options:options(n.safe?[`对齐 Step 1 规格`,n.safe]:[`改为查看已确认规格`,`See product specifications for confirmed details.`]),selectedOption:null})}}let l=(t,n,r,i,o,s,c,l,u=!1)=>{let d=findingId(`customs-`+t,r,i),f=targetField(r.slot);a.has(d)||a.set(d,{id:d,market:e.market,dimension:n,severity:u?`blocker`:`medium`,title:c,reason:o,excerpt:i,location:r.location,options:s,selectedOption:null,targetField:f===`disclaimer`?void 0:f,copyKey:r.slot,copyMatch:l,zhihuCite:`查看知乎礼节检索`})},u=[{key:`dei`,dim:`价值观与 DEI`,pattern:/脸黄暗沉|白到发光|去黄|告别黄气|whiten (?:your|the) skin/i,reason:`将肤色评判改为对光泽与均匀观感的描述`,first:[`聚焦光泽`,`For a visibly more radiant look.`],second:[`聚焦均匀观感`,`For a more even-looking tone.`]},{key:`jp-four`,market:`JP`,dim:`符号数字色彩`,pattern:/(?:^|[^\d])(?:4|四)\s*(?:大|个|種|つ|reasons|must.buy)/i,reason:`本地化标题可避开有不吉利联想的数字 4，缩减清单时同步调整条目`,first:[`改为 3 个亮点`,`Three product highlights`],second:[`改为无数字标题`,`Explore the product highlights`]},{key:`jp-cta`,market:`JP`,dim:`幽默与语境`,pattern:/不买就亏|立即抢购|限时特惠|错过就没|buy now or|last chance/i,reason:`用礼貌邀请代替带压力的催单语气`,first:[`礼貌邀请了解`,`Please explore the product details at your convenience.`],second:[`采用简洁行动引导`,`Learn more`]},{key:`gcc`,market:`GCC`,dim:`宗教与节庆`,pattern:/香槟|酒精|饮酒|红酒|猪肉|培根|比基尼|裸露|暴露着装|champagne|alcohol|pork|bacon|bikini|revealing outfit/i,reason:`按阿联酋媒体内容规范核对文化、价值观与画面语境，并复核具体投放地`,first:[`改为日常使用场景`,`Made for everyday moments.`],second:[`用中性展示画面`,`A product close-up in a neutral setting.`],blocker:!0}],d=(t?[]:confirmedProductFacts(e)).map(e=>({text:e.value,location:`Step 1 · `+e.label,marketing:!1}));for(let t of[...o,...s.filter(e=>e.marketing),...d]){for(let n of u){if(`market`in n&&n.market!==e.market)continue;let r=positiveMatches(n.pattern,t.text).next().value;r&&!/^(?:\s*free\b|\s*[- ]free\b)/i.test(t.text.slice(r.index+r[0].length))&&l(n.key,n.dim,t,r[0].trim(),n.reason,options([...n.first],[...n.second]),`调整“`+r[0].trim()+`”的表达`,void 0,`blocker`in n&&n.blocker)}scanUnits(e.market,t,l)}let f=e=>e.severity===`blocker`?0:1;if(t)return{adLaw:[...i.values()],cultural:[...a.values()]};let p=e.adLawFindings,m=e.culturalFindings;return{adLaw:retainDecisions([...i.values()].sort((e,t)=>f(e)-f(t)),p,e,o),cultural:retainDecisions([...a.values()].sort((e,t)=>f(e)-f(t)),m,e,o)}}function scanUnits(e,t,n){let r=t.text;if(e!==`US`&&e!==`EU`)return;let i=e===`US`,a=i?/(\d+(?:\.\d+)?)\s*(kg\b|g\b|克|ATM\b|米|m\b)/gi:/(-?\d+(?:\.\d+)?)\s*(lbs?\b|oz\b|°\s*F\b)/gi;for(let e of r.matchAll(a)){let a=Number(e[1]),o=e[2].toLowerCase();if(!i&&o===`oz`&&/fl(?:uid)?\.?\s*$/i.test(r.slice(0,e.index)))continue;let s=r.slice(Math.max(0,e.index-26),e.index+e[0].length+47);if(i&&/^(?:m|米)$/.test(o)&&!/防水|深|ATM|resistan|depth|submer|underwater/i.test(s)||(i?/\d\s*(?:oz|lbs?|ft|feet)\b/i.test(s):/\d\s*(?:kg|g|°\s*C\b)/i.test(s)))continue;let c=o===`atm`?Math.round(a*10/.3048)+` ft`:/^(?:m|米)$/.test(o)?Math.round(a/.3048)+` ft`:((o===`kg`?a*1e3:a)/28.349523125).toFixed(2)+` oz`,l=o.startsWith(`°`)?((a-32)*5/9).toFixed(1)+` °C`:Math.round(a*(o===`oz`?28.349523125:453.59237))+` g`,u=e[1]+` `+(o===`克`?`g`:o===`米`?`m`:e[2]),d=i?c:l,f=i?u+` (`+d+(o===`atm`?` pressure equivalent`:``)+`)`:l+` (`+u+`)`;n(i?`us-units`:`eu-units`,`度量衡习惯`,t,e[0],`换算为 `+d+(o===`atm`?`；静水压力参考，按产品实测使用条件标示`:``),options([i?`补充美英双单位`:`改用公制`,i?f:l],[`双单位并列`,i?c+` · `+u+(o===`atm`?` pressure equivalent`:``):f]),(i?`美区双单位 · `:`欧盟公制 · `)+u+` → `+d,e[0])}}function retainDecisions(e,t,n,r){let i=new Map(t.filter(e=>e.market===n.market).map(e=>[e.id,e])),a=new Map(t.filter(e=>e.selectedOption).map(e=>[e.id,e]));for(let t of e){let e=i.get(t.id),n=e?.selectedOption?e:a.get(t.id);if(!n?.selectedOption||t.copyKey||`factHint`in t&&(!(`factHint`in n)||t.factHint!==n.factHint))continue;let r=n.options.find(e=>e.id===n.selectedOption);t.options.some(e=>e.id===r?.id&&e.preview===r.preview)&&(t.selectedOption=n.selectedOption)}let o=new Set(e.map(e=>e.id));for(let t of i.values()){if(!t.selectedOption||!t.copyKey||o.has(t.id))continue;let n=t.options.find(e=>e.id===t.selectedOption),i=r.find(e=>e.slot===t.copyKey)?.text??``;n&&(n.preview?i.includes(n.preview):!i)&&e.push(t)}return e}function applyProductFinding(e,t,n){if(!e)return;let r=t.copyKey,i=t.copyMatch,a=`dimension`in t&&t.dimension===`度量衡习惯`;if(r?.startsWith(`bullet:`)){let t=Number(r.split(`:`)[1]),o=e.bullets[t]??``;e.bullets[t]=a&&i?o.replace(i,n.preview):n.preview}else if(r&&!r.startsWith(`bullet:`)){let t=r;e[t]=a&&i?(e[t]??``).replace(i,n.preview):n.preview}if(`injectDisclaimer`in t&&t.injectDisclaimer&&n.id===`rewrite`){let n=e.disclaimer??``;n.includes(t.injectDisclaimer)||(e.disclaimer=[n,t.injectDisclaimer].filter(Boolean).join(` `))}}function productBlockers(e){let{adLaw:t,cultural:n}=scanProductCompliance(e);return[...t,...n].filter(e=>e.severity===`blocker`&&!e.selectedOption)}function productFindingLink(e,t){let n=`clause`in t?t.clause:t.dimension;return zhihuSearchUrl(e.market+` `+n+` `+t.excerpt.slice(0,32)+` 出海广告`)}var productTextFields=[`brand`,`eyebrow`,`headline`,`subheadline`,`bullet:0`,`bullet:1`,`bullet:2`,`disclaimer`,`cta`],productFieldLabels={brand:`Brand`,eyebrow:`Eyebrow`,headline:`Headline`,subheadline:`Subheadline`,cta:`行动按钮`,disclaimer:`免责脚注`};function productFieldLabel(e){return e.startsWith(`bullet:`)?`卖点 `+(Number(e.slice(7))+1):productFieldLabels[e]}function readProductField(e,t){return t.startsWith(`bullet:`)?e.bullets[Number(t.slice(7))]??``:e[t]??``}function writeProductField(e,t,n){t.startsWith(`bullet:`)?e.bullets[Number(t.slice(7))]=n:e[t]=n}function editProductFields(e,t){let n={...e,bullets:[...e.bullets]},r=new Set(e.userEditedFields);for(let i of productTextFields){let a=t[i];a!==void 0&&a!==readProductField(e,i)&&(writeProductField(n,i,a),r.add(i))}return n.userEditedFields=[...r],n}function scanProductCopyGuard(e){if(e.scenario!==`product`||!e.productCopy)return[];let t=scanProductCompliance(e,{copyOnly:!0});return[...t.adLaw,...t.cultural.filter(e=>e.dimension!==`度量衡习惯`)].flatMap(t=>{let n=t.copyKey;if(!n)return[];let r=readProductField(e.productCopy,n),i=t.copyMatch||t.excerpt,a=/^waterproof$/i.test(i)&&!confirmedProductFacts(e).some(e=>findQuantities(e.value,e.label).some(e=>[`pressure`,`ingress`,`depth`].includes(e.metric)))?`See the product specifications for operating conditions.`:t.options[0].preview,o=/^water-resistant$/i.test(a)&&/^waterproof$/i.test(i)||`category`in t&&t.category===`numeric_guard`&&/^[\d.]+(?:–[\d.]+)?\s*(?:g|m|ATM|IP|hours)\b|^IP\w+$|^\d+-layer PCB$/i.test(a),s=normalizeGuardText(r),c=o&&s.includes(i)?s.replaceAll(i,a):a;return[{id:t.id,fieldKey:n,excerpt:i,reason:t.reason,safeReplacement:a,replacementValue:c}]})}function fixProductCopy(e,t){let n=e.productCopy,r=scanProductCopyGuard(e).find(e=>e.id===t);if(!n||!r)return;let i={...n,bullets:[...n.bullets]};return writeProductField(i,r.fieldKey,r.replacementValue),scanProductCopyGuard({...e,productCopy:i}).some(e=>e.id===t)&&(writeProductField(i,r.fieldKey,r.safeReplacement),scanProductCopyGuard({...e,productCopy:i}).some(e=>e.id===t)&&writeProductField(i,r.fieldKey,``)),i.userEditedFields=[...new Set([...n.userEditedFields??[],r.fieldKey])],{copy:i,warning:r}}var unresolvedProductRisk=`阻断发布 · 未解除`;function readProductExportReview(e){let{adLaw:t,cultural:n}=scanProductCompliance(e);return{adLaw:t,cultural:n,blockers:[...t,...n].filter(e=>e.severity===`blocker`&&!e.selectedOption),pendingFacts:e.facts.filter(isFactPending),warnings:scanProductCopyGuard(e)}}function productRiskLines(e,t=readProductExportReview(e).blockers){return t.length?[``,`> 🔴 **阻断发布 · `+t.length+` 项未解除**`,...t.map(e=>`> - `+markdownLine(e.title))]:[]}function markdownLine(e){return e.replace(/\s+/g,` `).trim().replaceAll(`&`,`&amp;`).replaceAll(`<`,`&lt;`).replaceAll(`>`,`&gt;`)}function markdownRow(...e){return`| `+e.map(e=>markdownLine(e).replaceAll(`\\`,`\\\\`).replaceAll(`|`,`\\|`)).join(` | `)+` |`}function factDecision(e){if(isFactPending(e)){let t=e.options?.map(e=>(e.value||e.label)+`（`+e.source+`）`);return`[待确认] `+(t?.length?t.join(` / `):e.value)}return e.value||e.options?.find(t=>t.id===e.selectedOption)?.label||`已选择省略`}function chosenTreatment(e){return e.options.find(t=>t.id===e.selectedOption)}function productComplianceReport(e,t=readProductExportReview(e)){let{adLaw:n,cultural:r,blockers:i,pendingFacts:a,warnings:o}=t,s=e=>{let t=chosenTreatment(e),n=`clause`in e?e.clause:e.dimension,r=t?`已选 · `+markdownLine(t.preview||t.label):e.severity===`blocker`?`🔴 **阻断发布 · 未解除**`:`待处理`;return`- [`+markdownLine(n)+`] `+markdownLine(e.title)+` · `+r+`
  - 来源与命中原文 · `+markdownLine(e.location)+` · “`+markdownLine(e.excerpt)+`”
  - 排查依据 · `+markdownLine(e.reason)},c=[...confirmedProductFacts(e).filter(e=>e.kind!==`conflict`),...e.facts.filter(e=>e.kind===`conflict`),...a.filter(e=>e.kind!==`conflict`)],l=e.facts.filter(e=>e.kind===`unverified_claim`);return[`# 合规与礼节体检报告 · `+markdownLine(e.name),``,`## 项目与法规框架`,`适用市场 · `+e.market+` · `+PRODUCT_MARKET_FRAMEWORK[e.market],`渠道 · `+markdownLine(e.channel)+`　语气 · `+markdownLine(e.tone),...productRiskLines(e,i),``,`## Step 1 · 事实核验与冲突拍板`,`| 事实或冲突 | 当前记录 | 来源 |`,`| --- | --- | --- |`,...c.map(e=>markdownRow(e.label,factDecision(e),e.source)),...c.length?[]:[markdownRow(`暂无事实记录`,`—`,`—`)],``,`### 隔离的无依据营销宣称`,...l.map(e=>`- “`+markdownLine(e.value)+`” · `+markdownLine([e.source,e.why].filter(Boolean).join(` · `))),...l.length?[]:[`暂无隔离记录。`],``,`## Step 3 · 当地广告法与数值守门 (`+n.length+`)`,...n.length?n.map(s):[`当前规则未命中。`],``,`## Step 3 · 五维礼节与度量衡适配`,...CULTURAL_DIMS.flatMap(e=>{let t=r.filter(t=>t.dimension===e);return[``,`### `+e,...t.length?t.map(s):[`当前规则未命中。`]]}),``,`## Step 4 · 实时风控守门终检`,...e.productCopy?o.length?[`🔴 **`+o.length+` 条残留告警**`,...o.map(e=>`- `+e.fieldKey+` · “`+markdownLine(e.excerpt)+`” · `+markdownLine(e.reason)+` · 建议改写为 `+markdownLine(e.safeReplacement))]:[`当前文案 0 告警。`]:[`暂无文案可检查。`],...e.productCopy?.disclaimer?[``,`## 免责脚注`,markdownLine(e.productCopy.disclaimer)]:[]].join(`
`)}var terms=[[/堆料|(?:6\s*层|6[- ]layer).{0,12}(?:PCB|主板)/i,`高密度堆料主板`,`High-density stacking motherboard`,`Custom 6-layer PCB with curated components`,`用层数与元件选型说明具体设计`],[/压榨功耗|低功耗|power.optimi[sz]ed/i,`极限压榨功耗`,`Extreme battery squeezing`,`Power-optimized architecture`,`将工程黑话具体化，续航仍以实测为准`],[/底层.{0,8}(?:协议|调试)|UART\s*[/／]\s*BLE/i,`底层协议调试`,`Open underlying protocol`,`Internal protocol diagnostics`,`明确为内部诊断能力`],[/5\s*ATM/i,`5 ATM 防水`,`5 ATM waterproof`,`5 ATM water resistance`,`使用耐水等级，避免绝对防水承诺`],[/钛合金|titanium alloy/i,`钛合金`,`Aerospace-grade metal`,`Titanium alloy construction`,`直述材质，保留可核验规格`],[/植物胜肽|胶原胜肽|plant.peptide/i,`植物胜肽`,`Plant collagen peptide`,`Plant-derived peptides`,`用成分名说明来源，避免暗示医疗功效`],[/去黄|白到发光|黄气|保湿提亮|radiance/i,`去黄提亮`,`Remove yellowness and whiten the skin`,`Helps skin look more radiant`,`聚焦肤色观感与光泽`],[/零刺激|zero irritation|敏感肌|温和度/i,`零刺激`,`Zero irritation`,`Check the ingredient list before use`,`以成分信息替代对所有肤质的保证`],[/玻尿酸|hyaluronic acid/i,`玻尿酸`,`Glass acid`,`Hyaluronic acid`,`使用国际通用成分名`],[/20\s*Bar/i,`20 Bar 萃取`,`20 Bar extraction pressure`,`Rated pump pressure: 20 bar`,`区分泵压与粉饼处的萃取压力`],[/便携机身|便携.{0,6}(?:意式|咖啡)|portable/i,`便携机身`,`Portable machine body`,`Portable design`,`说明便携用途`],[/油脂\s*[（(]crema|\bcrema\b/i,`咖啡油脂`,`Coffee oil`,`Espresso crema`,`使用咖啡语境常用词`],[/USB-C/i,`USB-C 充电`,`USB-C fast charging`,`USB-C charging`,`速度承诺保留给已确认规格`],[/骨传导|bone conduction/i,`骨传导`,`Bone vibration earphone`,`Bone-conduction headphones`,`使用受众熟悉的品类词`],[/离线存储|offline storage/i,`离线存储`,`Offline saving`,`On-device storage for offline listening`,`解释用户可感知的用途`],[/IP\s*\d\d/i,`IP 防护等级`,`Fully waterproof and dustproof`,`Ingress protection rated to the stated IP code`,`保留等级及适用条件`]],demoProductInsights=[{id:`product-insight-高密度堆料主板`,term:`高密度堆料主板`,literal:`High-density stacking motherboard`,localized:`Custom 6-layer PCB with curated components`,reason:`用规格说明具体设计`,factRef:`PCB 结构`,sourceMode:`seed`,enabled:!0,zhihuCite:`知乎硬件出海检索`},{id:`product-insight-极限压榨功耗`,term:`极限压榨功耗`,literal:`Extreme battery squeezing`,localized:`Power-optimized architecture (runtime testing in progress).`,reason:`保留实测状态`,factRef:`续航待实验室测试`,sourceMode:`seed`,enabled:!0,zhihuCite:`知乎硬件出海检索`},{id:`product-insight-底层协议调试`,term:`底层协议调试`,literal:`Open underlying protocol`,localized:`Internal UART/BLE diagnostics (firmware not open-source).`,reason:`明确为内部诊断能力`,factRef:`固件说明`,sourceMode:`ai_inferred`,enabled:!0,zhihuCite:`知乎硬件出海检索`}];function extractProductInsightCandidates(e){let t=confirmedProductFacts(e),n=[e.name,...t.map(e=>e.label+`：`+e.value),...e.sources.flatMap(e=>e.content?.split(/\r?\n/)??[])].filter(e=>e.trim()),r=[],i=e=>{r.length<5&&!r.some(t=>t.term.toLowerCase()===e.term.toLowerCase())&&r.push(e)};for(let[e,r,a,o,s]of terms){let c=n.find(t=>e.test(t));if(!c)continue;let l=t.find(t=>e.test(t.label+t.value)),u=o;r===`高密度堆料主板`&&!l?.value.match(/6\s*层|6[- ]layer/i)&&(u=`Custom PCB with curated components`),r===`极限压榨功耗`&&n.some(e=>/续航.{0,25}(?:待.{0,12}测试|实测中)/.test(e))&&(u+=` (runtime testing in progress).`),r===`底层协议调试`&&/UART/i.test(n.join(`
`))&&/BLE/i.test(n.join(`
`))&&(u=`Internal UART/BLE diagnostics`,n.some(e=>/不(?:含|承诺)?开源|暂不开源/.test(e))&&(u+=` (firmware not open-source).`)),i({term:r,literal:a,localized:u,reason:s,factRef:l?.label??c.match(e)?.[0]})}if(r.length>=3)return r;let a=[...t.map(e=>({phrase:e.label,value:e.value})),...n.flatMap(e=>e.split(/[，、。；;|]|,(?=\s)|(?<!\d)\.(?=\s)|\s+[–—]\s+/).map(e=>{let t=e.replace(/^[#*+\s\d.·-]+/,``).trim(),[,n,r]=t.match(/^([^：:]{2,22})[：:]\s*(.+)$/)??[];return{phrase:n||t.slice(0,26),value:r??t}}))];for(let{phrase:e,value:t}of a){if(r.length>=3)break;if(e.length<2||/^(?:目标市场|素材要点|产品介绍|[^a-z\u4e00-\u9fa5]+)$/i.test(e)||r.some(t=>e.includes(t.term)||t.term.includes(e)))continue;let n=/^[\x20-\x7e]+$/.test(t)?t:``;i({term:e,literal:t.slice(0,110),localized:n||`待转译 · 请用英文写明这条规格、用法或测试条件`,reason:`从原始资料抽取，发布前核对术语和适用条件`,factRef:t.slice(0,100)})}return r}function normalizeProductInsights(e){return e.filter(e=>e.sourceMode||!/^(?:i[12]|i-.+-1)$/.test(e.id)&&e.reason!==`实时 AI 语境洞察`).map(e=>e.sourceMode?e:{...e,sourceMode:`custom`,zhihuCite:`知乎检索`,zhihuUrl:void 0})}var activeRefreshes=new WeakMap;function refreshProductInsights(e){let t=activeRefreshes.get(e);if(t)return t;let n=generateProductInsights(e).finally(()=>activeRefreshes.delete(e));return activeRefreshes.set(e,n),n}async function generateProductInsights(e){let t=extractProductInsightCandidates(e).slice(0,e.id===`pulsering-x1`&&e.isDemo?3:5),n=normalizeProductInsights(e.insights),r=n.filter(e=>e.sourceMode===`custom`),i=t.filter(e=>!r.some(t=>t.term===e.term)),a=loadLlmConfig().zhihuSecret||``,o=[];for(let e=0;e<i.length;e+=3)o.push(...await Promise.all(i.slice(e,e+3).map(async e=>{let t=`product-insight-`+e.term,r=e.term+` 出海 英文 产品 文案`,i=n.find(e=>e.id===t),o={...e,id:t,sourceMode:i?.sourceMode===`ai_inferred`?`ai_inferred`:`seed`,zhihuCite:`知乎站内检索`,zhihuUrl:zhihuSearchUrl(r),enabled:i?.enabled??!e.localized.startsWith(`待转译`)};try{let e=await fetch(`/api/zhihu-search`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({query:r,accessSecret:a}),signal:AbortSignal.timeout(6500)});if(!e.ok)return o;let t=await e.json();if(!t?.ok||!Array.isArray(t.items))return o;let n=t.mode===`live`?`zhihu_open_api`:t.mode===`cache`?`zhihu_cache`:``,i=n&&t.items.find(e=>e?.source===n&&typeof e.url==`string`&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\/(?!search(?:[/?#]|$))[^?#/]/i.test(e.url));if(i)return{...o,sourceMode:t.mode,zhihuUrl:i.url,zhihuCite:`查看知乎词条`};let s=t.items.find(e=>e?.source===`zhihu_search_link`&&typeof e.url==`string`&&/^https:\/\/www\.zhihu\.com\/search\?/i.test(e.url));return s?{...o,zhihuUrl:s.url}:o}catch{return o}})));let s=normalizeProductInsights(e.insights),c=s.filter(e=>e.sourceMode===`custom`);e.insights=[...c,...o.filter(e=>!c.some(t=>t.term===e.term)).filter(e=>!n.some(t=>t.id===e.id)||s.some(t=>t.id===e.id)).map(e=>({...e,enabled:s.find(t=>t.id===e.id)?.enabled??e.enabled}))]}var PulseRing_X1_产品说明_v1_2_default=`# PulseRing X1 智能健康与运动指环 · 产品说明 v1.2\r
\r
> 改编说明：本资料基于中国智能戒指出海标杆产品（RingConn Gen 2、星纪魅族 StarV Ring 2 等）公开硬件架构与众筹实践改编，用于 Zhihu Bridge 出海内容工作台演示。\r
\r
## 1. 产品概述\r
PulseRing X1 是一款面向海外科技早期支持者与日常运动人群的超薄智能健康指环，持续记录静息心率、心率变异性（HRV）、夜间血氧趋势、皮肤温度变化、睡眠分期与日常活动量。产品采用零订阅费模式（App 核心健康报告终身免费，无月费墙），计划在 Kickstarter 首发，首批面向美国市场。\r
\r
参考国内出海智能指环的成熟履约经验，Kickstarter 众筹结束后将优先向支持者寄送 Sizing Kit 试戴尺码包（覆盖美码 6–14 号，建议连续试戴 24 小时含夜间以确认指围），确认尺码后再发正式指环与便携式 USB-C 充电收纳仓。\r
\r
## 2. 外观与重量\r
外壳采用航天级钛合金加 PVD 耐磨镀层，内圈为医用级环氧树脂低致敏注塑封装，传感器窗与内壁平齐以实现夜间无感佩戴。指环宽度 6.8 mm，最薄处厚度 2.0 mm。v1.2 结构设计目标机身重量 3.2 g（不含充电仓）。\r
\r
## 3. 防护等级\r
5 ATM 生活防水，已完成室内泳池浅水佩戴测试记录，可满足日常洗手、淋浴与泳池游泳等浅水场景，不适用于深潜、高速水上运动或桑拿高温蒸汽环境。\r
\r
## 4. 连接与离线存储\r
内置低功耗 Bluetooth 5.0 模组，兼容 iOS 17.0+ 与 Android 10.0+。指环本体支持 5–7 天离线健康数据本地缓存，无需时刻携带手机即可在后续同步至 App。\r
\r
## 附录 A：软件路线图\r
Apple Health 双向同步计划于量产后通过 v1.2 固件 OTA 推送；EVT3 样机与上市首批固件仅支持单向数据导出至 Apple Health。睡眠呼吸波动趋势提醒属于健康生活参考功能，非医疗诊断用途。\r
`,PulseRing_X1_硬件规格表_EVT3_default=`项目,参数,备注\r
产品名称,PulseRing X1,基于国产出海智能指环公开规格改编\r
样机阶段,EVT3,工程验证样机（2026 Q4）\r
主板,自研 6 层高密度 PCB,元器件经过选型（参考 RingConn 级超薄刚挠结合工艺）\r
主控,低功耗 BLE 5.0 SoC,支持低功耗休眠调度与本地缓存\r
传感器,双路光学 PPG（心率/血氧）+ NTC 皮温 + 三轴加速度计,内圈平齐封装\r
外壳材质,航天级钛合金 + PVD 镀层,磨砂钛灰 / 曜石黑 / 暖金\r
内圈工艺,医用级环氧树脂低致敏内衬,符合皮肤接触生物相容性选型要求\r
外形尺寸,宽 6.8 mm × 厚 2.0 mm,超薄无感轮廓\r
可选尺码,美码 6–14 号,配套免费 Sizing Kit 试戴包\r
机身重量,3.6 g,9 号指围实测（含电池与灌封胶）\r
防水等级,5 ATM,室内泳池浅水佩戴测试通过；不适用于潜水\r
离线存储,5–7 天本地数据缓存,断连手机期间自动记录\r
充电方式,便携式 USB-C 磁吸充电收纳仓,单次充满约 90 分钟\r
电池续航,标准工况实验室实测中,参考同级超薄钛合金方案，待 DVT 实测报告定稿\r
调试接口,UART / BLE（经充电底座）,仅限工程协议帧查看；固件不开源\r
订阅政策,零订阅费（No Subscription Fee）,基础与进阶睡眠/HRV 趋势均无月费\r
`,功耗与协议调试工程笔记_default=`自研高密度堆料主板，极限压榨功耗，支持底层协议调试。\r
\r
1. 主板与元器件选型说明\r
为了在 2.0 mm 厚度与 6.8 mm 宽度的环形弧面内放下全部生物传感器、天线与弧形电池，研发团队放弃公版方案，采用自研 6 层高密度 PCB，并在光学 PPG 模拟前端（AFE）、低噪声 LDO 与微型陶瓷天线上做了针对性选型，以降低运动伪影并提升弱信号下的信噪比。\r
\r
2. 功耗架构与续航实测边界\r
固件与硬件链路针对低功耗待机做了系统优化；传感器采样策略按佩戴状态动态调整，夜间进入睡眠窗口后按周期触发血氧与皮温采样，摘下指环自动进入微安级深度休眠。虽然同级国产出海智能指环（如 RingConn Gen 2）已做到 10–12 天标称续航，但 PulseRing X1 目前处于 EVT3 阶段，标准工况连续续航待实验室测试，在拿到 DVT 温箱与连续佩戴实测报告前，对外页面不得承诺具体天数或“全天/超长续航”。\r
\r
3. 协议调试与开源边界\r
可通过充电底座进行底层 UART / BLE 协议调试，方便硬件发烧友与合作测试机构查看原始 GATT 特征值与诊断日志；但本产品不含开源固件承诺，不支持刷入第三方固件，需在海外 FAQ 中向极客支持者提前说明，避免误解为 Open Hardware。\r
`,demoSources=[{id:`s1`,name:`PulseRing_X1_产品说明_v1.2.md`,size:`2.0 KB`,type:`MD`,content:PulseRing_X1_产品说明_v1_2_default,status:`parsed`},{id:`s3`,name:`PulseRing_X1_硬件规格表_EVT3.csv`,size:`1.3 KB`,type:`CSV`,content:PulseRing_X1_硬件规格表_EVT3_default,status:`parsed`},{id:`s4`,name:`功耗与协议调试工程笔记.txt`,size:`1.3 KB`,type:`TXT`,content:功耗与协议调试工程笔记_default,status:`parsed`},{id:`s2`,name:`中文预热营销初稿.docx`,size:`1.3 KB`,type:`DOCX`,status:`parsed`,content:`PulseRing X1 海外众筹预热文案初稿（市场部 V0.3，待出海审校）

PulseRing X1：72 小时全天续航，行业领先能效，医疗级睡眠监测，已获 FDA 认证。

自研高密度堆料主板，极限压榨功耗，戴上就忘了它的存在，真正做到零订阅费无焦虑佩戴。

航天级钛合金超薄 2.0 mm 机身，5 ATM 防水，洗手游泳全天候陪伴。

支持 Apple Health 双向同步，开箱即用，搭配便携无线充电仓轻松满足长途出行。`},{id:`s5`,name:`PulseRing_X1_认证清单.pdf`,size:`162.8 KB`,type:`PDF`,status:`parsed`,content:`PulseRing X1 海外认证与测试进度清单（EVT3）

FCC Part 15C 蓝牙射频预扫已通过，正式认证排期中。
RoHS / REACH 材料 BOM 核查通过，第三方整机化学测试随量产首批完成。
ISO 22810 / 5 ATM 浅水测试通过，排除深潜与桑拿蒸汽场景。
标准工况续航测试实验室排期中，DVT 温箱测试完成后方可公布具体天数。
PulseRing X1 是一般健康与运动穿戴产品，非医疗器械。尚未提交 FDA 510(k) 医疗器械注册申请，未获得 FDA 认证或批准。`}],specs=[[`PCB 结构`,`定制 6 层主板`,`主板,自研 6 层高密度 PCB`],[`外壳材质`,`航天级钛合金 + PVD 镀层`,`外壳材质,航天级钛合金 + PVD 镀层`],[`防水等级`,`5 ATM（浅水泳池测试通过）`,`防水等级,5 ATM`],[`固件说明`,`暂不开源`,`调试接口,UART`],[`标准工况续航`,`标准工况实验室实测中`,`电池续航,`]],demoFacts=[...extractProductFacts(demoSources).filter(e=>e.kind===`conflict`).sort((e,t)=>Number(t.label===`机身重量冲突`)-Number(e.label===`机身重量冲突`)).map(e=>{for(let t of e.options??[])t.recommended&&(t.label=e.label===`机身重量冲突`?`3.6 g（9 号指围）`:`照实写：上市支持导出，双向同步计划中`);return e}),...specs.map(([e,t,n],r)=>({id:`demo-spec-`+r,label:e,value:t,source:demoSources[1].name,quote:PulseRing_X1_硬件规格表_EVT3_default.split(/\r?\n/).find(e=>e.startsWith(n)),status:`confirmed`})),...[[`全天候医疗级心电预警`,`资料里没有医疗器械认证`],[`行业领先全天续航`,`资料里没有竞品对比或标准工况的续航实测`]].map(([e,t],n)=>({id:`demo-claim-`+n,kind:`unverified_claim`,label:e,value:e,source:`工作台演示宣称`,why:t,status:`pending`}))],SCENARIO_META={product:{label:`产品广告与海报`,short:`广告与海报`,defaultChannel:`TikTok / Meta Ads & 海报`},drama:{label:`AI 短剧字幕`,short:`AI 短剧`,defaultChannel:`ReelShort / YouTube 短剧`}},MARKET_META={US:{label:`北美（US）`,short:`北美 US`,lawFramework:`美国 FTC §255 + FDA + Meta/TikTok 投流政策`},GCC:{label:`中东（GCC）`,short:`中东 GCC`,lawFramework:`阿联酋 UAE 媒体委员会广告准则 + GCC 宗教内容规范`},JP:{label:`日本（JP）`,short:`日本 JP`,lawFramework:`日本《景品表示法》+《药机法》广告审查标准`},EU:{label:`欧盟（EU）`,short:`欧盟 EU`,lawFramework:`欧盟 Omnibus 消费者指令 + CE/GDPR 宣称规范`}},CULTURAL_DIMS=[`宗教与节庆`,`价值观与 DEI`,`符号数字色彩`,`幽默与语境`,`度量衡习惯`],STORAGE_KEY=`zb-projects-v5`,INITIAL_PROJECTS=[{id:`pulsering-x1`,name:`PulseRing X1 智能戒指 · 出海广告与海报`,scenario:`product`,market:`US`,channel:`Kickstarter / Meta Ads`,tone:`克制专业`,updatedAt:`内置示例`,isDemo:!0,sources:demoSources,facts:demoFacts,insights:demoProductInsights,productCopy:{brand:`PULSERING X1`,eyebrow:`Smart Health Ring · Kickstarter Launch`,headline:`Precision Wellness, Engineered on a 6-Layer PCB.`,subheadline:`Featherweight titanium shell with high-precision optical sensors for sleep, HRV, and daily recovery.`,bullets:[`Custom 6-layer PCB with curated low-power components`,`5 ATM water resistance (164 ft pressure equivalent) for shallow-water activity`,`Power-optimized design (runtime testing in progress)`],cta:`Reserve Early Bird`,posterRatio:`portrait`,posterTheme:`zhihu-blue`},adLawFindings:[],culturalFindings:[]},{id:`heir-ep01`,name:`《豪门真千金归来》第 1 集 · 短剧字幕`,scenario:`drama`,market:`US`,channel:`ReelShort / YouTube 短剧`,tone:`强冲突快节奏`,updatedAt:`内置示例`,isDemo:!0,sources:[{id:`s1`,name:`EP01_原始时间轴.srt`,size:`18 KB`,type:`SRT`},{id:`s2`,name:`人物关系与人设表.csv`,size:`6 KB`,type:`CSV`}],facts:[{id:`f1`,label:`核心爽点`,value:`女主隐忍 3 年后以家族信托唯一受益人身份回归`,source:`剧本 S01`,status:`confirmed`},{id:`f2`,label:`字幕规范`,value:`单行 ≤ 42 字符，阅读速率 CPS ≤ 17 字符/秒`,source:`ReelShort 规范`,status:`confirmed`},{id:`f3`,label:`角色译名`,value:`林晚 → Evelyn；继母 → Victoria`,source:`人设表`,status:`pending`}],insights:[{id:`i1`,term:`三年之期已到，恭迎小姐回府`,literal:`The 3-year period has arrived, welcome Miss back to the mansion`,localized:`Three years are up. The estate is hers.`,reason:`直译节奏拖沓；压缩为短句更符合北美短剧前 3 秒钩子节奏。`,zhihuCite:`知乎海外短剧编剧讨论 · 2.4k 赞同`,enabled:!0},{id:`i2`,term:`还不快给老爷跪下磕头认错`,literal:`Kneel down and kowtow to the master to admit your mistake`,localized:`Drop the act and sign the settlement.`,reason:`欧美观众对“下跪磕头”极易产生封建压迫反感，改为签和解协议保留冲突张力。`,zhihuCite:`知乎短剧出海本土化专栏 · 1.8k 赞同`,enabled:!0}],dramaCues:[{id:`c1`,index:1,timecode:`00:00:01,200 --> 00:00:04,000`,durationSec:2.8,speaker:`管家 · Arthur`,zh:`三年之期已到，恭迎大小姐回府！`,en:`Three years are up. The estate is hers.`,note:`前 3 秒钩子 · 语速达标`},{id:`c2`,index:2,timecode:`00:00:04,300 --> 00:00:07,500`,durationSec:3.2,speaker:`继母 · Victoria`,zh:`一个被赶出门的野丫头，还不快跪下磕头认错！`,en:`Drop the act and sign the settlement now.`,note:`礼节适配 · 已去除下跪羞辱表述`},{id:`c3`,index:3,timecode:`00:00:07,800 --> 00:00:11,200`,durationSec:3.4,speaker:`女主 · Evelyn`,zh:`看清楚，这份家族信托的唯一签字人，是我。`,en:`Look closer. Only one name is on that trust—mine.`,note:`爽点反转 · Trust Fund 锚点`}],adLawFindings:[{id:`d-law-1`,market:`US`,severity:`high`,clause:`TikTok / YouTube Paid Drama Disclosure`,title:`切片投流结尾禁止使用“免费看全集”误导`,location:`EP01 结尾 00:58 引导贴片`,excerpt:`点击免费看全集！`,reason:`按集解锁的短剧在北美严禁宣称“免费看全集”，须标明试看集数。`,options:[{id:`dl-1a`,label:`改为试看引导（推荐）`,preview:`Watch Episodes 1–5 free. Unlock the full season in-app.`},{id:`dl-1b`,label:`强调立即追更`,preview:`Stream the next episode now in the app.`}],selectedOption:null}],culturalFindings:[{id:`d-cul-1`,market:`US`,dimension:`价值观与 DEI`,severity:`blocker`,title:`“跪下磕头”与羞辱女性台词易触发北美差评`,location:`EP01 · 字幕 #02`,excerpt:`一个被赶出门的野丫头，还不快跪下磕头认错！`,reason:`欧美女性向短剧观众对下跪顺从、人格羞辱高度敏感，易引发 Toxic 差评。`,zhihuCite:`知乎海外短剧复盘 · 1.8k 赞同`,options:[{id:`dc-1a`,label:`转为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement now.`},{id:`dc-1b`,label:`改为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}],selectedOption:`dc-1a`},{id:`d-cul-2`,market:`US`,dimension:`幽默与语境`,severity:`medium`,title:`“彩礼 / 过门”缺乏北美观众生活锚点`,location:`EP01 · 后续剧情`,excerpt:`连一分钱彩礼都没给就想进门？`,reason:`建议转为婚前协议（Pre-nup）或信托条款冲突，海外观众一秒看懂。`,zhihuCite:`知乎中美婚恋文化对比 · 940 赞同`,options:[{id:`dc-2a`,label:`改为婚前协议冲突（推荐）`,preview:`You expect to join this family without signing the pre-nup?`},{id:`dc-2b`,label:`改为家族董事会席位`,preview:`You think a ring alone earns you a seat on the board?`}],selectedOption:null}]}],ProjectStore=class{projects=[];constructor(){this.load()}load(){try{let e=localStorage.getItem(STORAGE_KEY);if(e){let t=JSON.parse(e);if(Array.isArray(t)&&t.length>0){this.projects=t.map(e=>{if(e.scenario!==`product`)return e;let t=e.id===`pulsering-x1`&&e.isDemo,n=e.insights.some(e=>/^i[12]$/.test(e.id)&&!e.sourceMode);if(e.insights=normalizeProductInsights(e.insights),t&&n&&e.insights.push(...structuredClone(demoProductInsights)),!t)return e;let r=e.sources.find(e=>e.id===`s5`);if(r)return r.status===`unsupported`&&r.note===`此示例模拟扫描件，请粘贴文字补录`&&Object.assign(r,demoSources.find(e=>e.id===`s5`),{note:void 0}),e;let i=INITIAL_PROJECTS[0];return{...e,sources:[...structuredClone(demoSources),...e.sources.filter(e=>![`s1`,`s2`].includes(e.id))],facts:[...structuredClone(demoFacts),...e.facts.filter(e=>![`f1`,`f2`,`f3`].includes(e.id))],productCopy:e.productCopy&&{...e.productCopy,bullets:e.productCopy.bullets.map(e=>e===`Up to 5–7 days lab-tested battery life without screens`?i.productCopy.bullets[2]:e)}}});return}}}catch{}this.projects=structuredClone(INITIAL_PROJECTS)}save(){try{return typeof localStorage<`u`&&localStorage.setItem(STORAGE_KEY,JSON.stringify(this.projects)),!0}catch{return!1}}setProductImage(e,t){let n=this.projects.find(t=>t.id===e&&t.scenario===`product`)?.productCopy;if(!n)return!1;let r=n.productImageDataUrl;return n.productImageDataUrl=t,this.save()?!0:(n.productImageDataUrl=r,!1)}resetDefaults(){this.projects=structuredClone(INITIAL_PROJECTS),this.save()}list(e=`all`){return e===`all`?this.projects:this.projects.filter(t=>t.scenario===e)}get(e){return this.projects.find(t=>t.id===e)??this.projects[0]}deleteProject(e){this.projects=this.projects.filter(t=>t.id!==e),this.projects.length===0&&(this.projects=structuredClone(INITIAL_PROJECTS)),this.save()}collectAllText(e){let t=[e.name];for(let n of e.facts)t.push(n.value);for(let n of e.sources)n.content&&t.push(n.content);if(e.productCopy&&t.push(e.productCopy.headline,e.productCopy.subheadline,...e.productCopy.bullets,e.productCopy.cta),e.dramaCues)for(let n of e.dramaCues)t.push(n.zh,n.en);return t.join(`
`)}getAdLawFindings(e){if(e.scenario===`product`)return scanProductCompliance(e).adLaw;let t=e.adLawFindings.filter(t=>t.market===e.market);return t.length||(t=scanComplianceRules(this.collectAllText(e),e.market,e.name).adLaw,e.adLawFindings.push(...t),this.save()),t}getCulturalFindings(e){if(e.scenario===`product`)return scanProductCompliance(e).cultural;let t=e.culturalFindings.filter(t=>t.market===e.market);if(t.length>0)return t;let n=scanComplianceRules(this.collectAllText(e),e.market,e.name);return e.culturalFindings.push(...n.cultural),this.save(),n.cultural}rescanProject(e){let t=this.get(e),n=t.scenario===`product`?scanProductCompliance(t):scanComplianceRules(this.collectAllText(t),t.market,t.name);return t.adLawFindings=[...t.adLawFindings.filter(e=>e.market!==t.market),...n.adLaw],t.culturalFindings=[...t.culturalFindings.filter(e=>e.market!==t.market),...n.cultural],t.updatedAt=`刚刚重新扫描`,this.save(),t}openCount(e){let t=e.facts.filter(t=>e.scenario===`product`?isFactPending(t):t.status===`pending`).length;if(e.scenario===`product`&&!this.isStepUnlocked(e,`review`))return t;let n=this.getAdLawFindings(e).filter(e=>!e.selectedOption).length,r=this.getCulturalFindings(e).filter(e=>!e.selectedOption).length;return t+n+r}progressPct(e){let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e),r=e.scenario===`product`?e.facts.filter(e=>e.kind!==`unverified_claim`):e.facts,i=r.length+t.length+n.length;if(i===0)return 100;let a=r.filter(t=>e.scenario===`product`?!isFactPending(t):t.status===`confirmed`).length+t.filter(e=>!!e.selectedOption).length+n.filter(e=>!!e.selectedOption).length;return Math.round(a/i*100)}isStepUnlocked(e,t){return e.isDemo&&e.scenario===`drama`?!0:(e.unlockedSteps??[`materials`]).includes(t)}unlockStep(e,t){let n=this.get(e);return n.unlockedSteps||=[`materials`],n.unlockedSteps.includes(t)||n.unlockedSteps.push(t),this.save(),n}confirmAllFacts(e){let t=this.get(e);for(let e of t.facts)(t.scenario===`drama`||isSpecification(e))&&(e.status=`confirmed`);return t.updatedAt=`已一键确认全部事实`,this.save(),t}attachZhihuToFindings(e,t,n){let r=this.get(e);for(let e of this.getAdLawFindings(r))e.zhihuUrl||=(e.zhihuCite=t,n);for(let e of this.getCulturalFindings(r))e.zhihuUrl||=n;this.save()}toggleFact(e,t){let n=this.get(e),r=n.facts.find(e=>e.id===t);return r&&(n.scenario===`drama`||isSpecification(r))&&(r.status=r.status===`confirmed`?`pending`:`confirmed`),this.save(),n}addFact(e,t,n){let r=this.get(e);return t.trim()&&n.trim()&&(r.facts.push({id:`f-${Date.now().toString(36)}`,label:t.trim(),value:n.trim(),source:`人工补充`,status:`confirmed`}),r.updatedAt=`刚刚更新`,this.save()),r}deleteFact(e,t){let n=this.get(e);return n.facts=n.facts.filter(e=>e.id!==t),this.save(),n}toggleInsight(e,t){let n=this.get(e),r=n.insights.find(e=>e.id===t);return r&&(r.enabled=!r.enabled),this.save(),n}addInsight(e,t,n,r,i,a,o){let s=this.get(e);return t.trim()&&r.trim()&&(s.insights.unshift({id:`ins-${Date.now().toString(36)}${s.scenario===`product`?`-`+Math.random().toString(36).slice(2,9):``}`,term:t.trim(),literal:n.trim()||t.trim(),localized:r.trim(),reason:i.trim()||`自定义本地化表达规则`,...s.scenario===`product`?{sourceMode:`custom`}:{},zhihuCite:a||`知乎跨文化转译讨论`,zhihuUrl:o||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t.trim()+` 出海 翻译`)}`,enabled:!0}),this.save()),s}deleteInsight(e,t){let n=this.get(e);return n.insights=n.insights.filter(e=>e.id!==t),this.save(),n}updateProductCopy(e,t){let n=this.get(e);return n.productCopy&&(n.productCopy={...n.productCopy,...t},n.updatedAt=`刚刚更新`,this.save()),n}recordProductGuard(e,t){e.scenario===`product`&&t.length&&(e.productGuardHistory=[...e.productGuardHistory??[],...t.map(e=>({...e,excerpt:e.excerpt.slice(0,500),replacement:e.replacement?.slice(0,500)}))].slice(-20),this.save())}updateDramaCue(e,t,n){let r=this.get(e),i=r.dramaCues?.find(e=>e.id===t);return i&&(Object.assign(i,n),r.updatedAt=`刚刚更新`,this.save()),r}addDramaCue(e,t,n,r){let i=this.get(e);i.dramaCues||=[];let a=i.dramaCues.length+1,o=a*3+1,s=e=>`00:00:${String(e).padStart(2,`0`)},000`;return i.dramaCues.push({id:`cue-${Date.now().toString(36)}`,index:a,timecode:`${s(o)} --> ${s(o+3)}`,durationSec:3,speaker:t.trim()||`角色 ${a}`,zh:n.trim()||`新增中文台词`,en:r.trim()||`New English subtitle line.`,note:`手动新增字幕`}),this.save(),i}deleteDramaCue(e,t){let n=this.get(e);return n.dramaCues&&(n.dramaCues=n.dramaCues.filter(e=>e.id!==t).map((e,t)=>({...e,index:t+1})),this.save()),n}resolveAdLaw(e,t,n){let r=this.get(e);if(r.scenario===`product`){let i=this.rescanProject(e).adLawFindings.find(e=>e.market===r.market&&e.id===t),a=i?.options.find(e=>e.id===n);return!i||!a||(i.selectedOption=a.id,(!r.productCopy?.syncedFingerprint||i.copyKey)&&applyProductFinding(r.productCopy,i,a),r.updatedAt=`已应用合规改写`,this.save()),r}let i=this.getAdLawFindings(r).find(e=>e.id===t);if(i){let e=i.options.find(e=>e.id===n);i.selectedOption=n,e&&r.productCopy&&(r.productCopy.subheadline=e.preview),r.updatedAt=`已应用合规改写`,this.save()}return r}resolveCultural(e,t,n){let r=this.get(e);if(r.scenario===`product`){let i=this.rescanProject(e).culturalFindings.find(e=>e.market===r.market&&e.id===t),a=i?.options.find(e=>e.id===n);return!i||!a||(i.selectedOption=a.id,(!r.productCopy?.syncedFingerprint||i.copyKey)&&applyProductFinding(r.productCopy,i,a),r.updatedAt=`已应用风俗适配`,this.save()),r}let i=this.getCulturalFindings(r).find(e=>e.id===t);if(i){i.selectedOption=n;let e=i.options.find(e=>e.id===n);if(e&&r.dramaCues&&r.dramaCues.length>0){let t=r.dramaCues.find(e=>i.excerpt&&e.zh.includes(i.excerpt.slice(0,4)))??r.dramaCues[0];t.en=e.preview,t.note=`已应用风俗改写（${i.dimension}）`}else e&&r.productCopy&&r.productCopy.bullets.length>0&&(r.productCopy.bullets[1]=e.preview);r.updatedAt=`已应用风俗适配`,this.save()}return r}updateSettings(e,t,n){let r=this.get(e);return t&&MARKET_META[t]&&(r.market=t),n&&(r.tone=n),this.save(),r}updateProductFacts(e,t){let n=new Map(e.facts.map(e=>[e.id,e])),r=new Set(t.map(e=>e.id)),i=extractProductFacts(e.sources),a=new Set(i.filter(e=>e.kind===`conflict`).map(e=>e.label)),o=e.facts.filter(e=>!e.id.startsWith(`auto-`)&&!a.has(e.label+`冲突`)),s=i.filter(e=>n.has(e.id)||!r.has(e.id));e.facts=[...o,...s.map(e=>n.get(e.id)??e)]}pasteProductSource(e,t,n){let r=this.projects.find(t=>t.id===e&&t.scenario===`product`),i=r?.sources.find(e=>e.id===t),a=n.trim();if(!r||!i||!a||a.length>2e5||!i.status||i.status===`parsed`)return!1;let o=extractProductFacts(r.sources);return i.content=a,i.status=`parsed`,i.note=`由人工粘贴补录`,this.updateProductFacts(r,o),r.updatedAt=`已补录素材`,this.save(),!0}decideProductFact(e,t,n,r){let i=this.projects.find(t=>t.id===e&&t.scenario===`product`),a=i?.facts.find(e=>e.id===t&&e.kind===`conflict`);if(!i||!a)return!1;let o=r.trim(),s=a.options?.find(e=>e.id===n);return!s&&(n!==`custom`||!o||o.length>300)?!1:(a.selectedOption=n,a.customValue=n===`custom`?o:void 0,a.value=s?.value??o,a.source=s?.source??`人工拍板`,a.status=`confirmed`,i.updatedAt=`已更新事实拍板`,this.save(),!0)}appendSources(e,t){let n=this.get(e);if(!t.length)return n;let r=n.scenario===`product`?extractProductFacts(n.sources):[];for(let e of t){if(n.sources.push({id:`s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,5)}`,name:e.name,size:e.size,type:e.type,content:e.content,...n.scenario===`product`?{status:e.status,note:e.note}:{}}),n.scenario===`product`)continue;let t=extractStructuredFacts(e.content,e.name);for(let e of t)n.facts.some(t=>t.label===e.label)||n.facts.push(e);if(n.scenario===`drama`&&e.content.trim()){let t=parseSrtOrScript(e.content);n.dramaCues||=[];let r=n.dramaCues.length;n.dramaCues.push(...t.map((e,t)=>({...e,index:r+t+1})))}}return n.scenario===`product`&&this.updateProductFacts(n,r),n.updatedAt=`已追加素材`,this.save(),n}createProject(e,t,n,r,i=[]){let a=`proj-${Date.now().toString(36)}${t===`product`?`-`+Math.random().toString(36).slice(2,9):``}`,o=e.trim()||(t===`drama`?`未命名短剧字幕`:`未命名产品广告`),s=SCENARIO_META[t],c=i.map(e=>e.content).filter(Boolean).join(`

`).trim(),l=t===`product`?[r.trim(),c].filter(Boolean).join(`

`):(r.trim()||c).trim(),u=i.length>0?i.map((e,n)=>({id:`s-${a}-${n+1}`,name:e.name,size:e.size,type:e.type,content:e.content,...t===`product`?{status:e.status,note:e.note}:{}})):[{id:`s-${a}-1`,name:t===`drama`?`粘贴剧本字幕.srt`:`粘贴产品资料.md`,size:`${Math.max(1,Math.ceil((l.length||200)/1024))} KB`,type:t===`drama`?`SRT`:`MD`,content:l}];if(t===`product`){if(i.length&&r.trim()){let e=r.trim();u.push({id:`s-${a}-paste`,name:`粘贴产品资料.md`,size:`${e.length} 字`,type:`MD`,content:e,status:`parsed`})}else!i.length&&!r.trim()&&(u.length=0)}let d=u[0]?.name??`初始输入`,f=t===`product`?extractProductFacts(u):extractStructuredFacts(l,d);f.push({id:`f-${a}-market`,label:`目标市场`,value:`${MARKET_META[n].label} · ${s.defaultChannel}`,source:`项目配置`,status:`confirmed`});let p=t===`drama`?parseSrtOrScript(l||`管家：三年之期已到，恭迎大小姐回府！
继母：还不快跪下磕头认错！`):void 0,m=t===`product`?buildProductCopyFromRaw(o,n,l,f.filter(isSpecification)):void 0,h=t===`drama`?scanComplianceRules(`${o}\n${l}`,n,o):{adLaw:[],cultural:[]},g={id:a,name:o,scenario:t,market:n,channel:s.defaultChannel,tone:t===`drama`?`强冲突快节奏`:`克制专业`,updatedAt:`刚刚创建`,unlockedSteps:[`materials`],sources:u,facts:f,insights:t===`product`?[]:[{id:`i-${a}-1`,term:`中式强冲突台词`,literal:`Direct word-for-word subtitle`,localized:`Punchy, culturally adapted English dialogue`,reason:`已按 ${MARKET_META[n].label} 受众认知与平台政策生成初步改写建议。`,zhihuCite:`知乎内容出海实操经验 · 1.2k 赞同`,enabled:!0}],productCopy:m,dramaCues:p,adLawFindings:h.adLaw,culturalFindings:h.cultural};return this.projects.unshift(g),this.save(),g}buildPrimaryExport(e){if(e.scenario===`drama`&&e.dramaCues)return{label:`双语 SRT 字幕`,ext:`srt`,content:e.dramaCues.map(e=>`${e.index}\n${e.timecode}\n${e.en}\n${e.zh}`).join(`

`)};let t=e.productCopy;return{label:`英文广告文案 (MD)`,ext:`md`,content:[`# ${e.name} (${MARKET_META[e.market].label})`,``,`**Brand**: ${t?.brand??e.name}`,`**Eyebrow**: ${t?.eyebrow??``}`,``,`## Headline`,t?.headline??``,``,`## Subheadline`,t?.subheadline??``,``,`## Key Selling Points`,...(t?.bullets??[]).map(e=>`- ${e}`),``,`**CTA**: ${t?.cta??``}`,...t?.disclaimer?[``,`## Disclaimer`,t.disclaimer]:[],...e.scenario===`product`?productRiskLines(e):[]].join(`
`)}}buildComplianceReport(e){if(e.scenario===`product`)return productComplianceReport(e);let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e);return[`# 合规与礼节习俗排查报告 · ${e.name}`,`适用市场：${MARKET_META[e.market].label}`,`法规框架：${MARKET_META[e.market].lawFramework}`,``,`## 一、当地广告法排查 (${t.length} 项)`,...t.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.clause}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`}),``,`## 二、当地礼节与风俗禁忌排查 (${n.length} 项)`,...n.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.dimension}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`})].join(`
`)}},store=new ProjectStore,SENTENCE_RULES=[[/三年之期已到.*回府/,`Three years are up. The estate is hers again.`],[/三年之期已到.*金丹/,`Three years are up—you've finally reached Golden Core.`],[/三年之期已到.*签字/,`Three years are up. Sign the buyout agreement tonight.`],[/跪下磕头认错/,`Drop the act and sign the settlement right now.`],[/家族信托.*唯一签字人/,`Look closer. Only one name is on that trust—mine.`],[/家族信托归我/,`This family trust belongs to me now.`],[/彩礼.*进.*门/,`You expect to join this family without signing the pre-nup?`],[/庄园归我管.*搬出去/,`This estate is mine now. You have ten minutes to leave.`],[/免费看全集/,`Watch Episodes 1–5 free. Unlock the full season in-app.`],[/欢迎各位来到.*晚宴/,`Welcome everyone to tonight's corporate gala.`],[/举起香槟庆祝/,`Raise your glasses to celebrate tonight's milestone.`],[/晚宴露肩礼服/,`She steps into the grand hall in a striking evening gown.`],[/顶级红酒.*敬酒/,`Pour a glass—I'm making a toast to the chairman.`],[/入内门.*旧账.*清算/,`Now that I'm in the inner sect, it's time to settle old scores.`],[/宗门大比.*擂台/,`Hold on. Sect rules stand—settle this in tomorrow's tournament.`],[/明日擂台.*真正.*实力/,`Tomorrow's arena will show everyone what I can truly do.`],[/2%\s*植物胜肽.*玻尿酸/,`2% plant peptides + hyaluronic acid, fragrance-free & alcohol-free`],[/28\s*天.*保湿提亮/,`28-day user-tested hydration and visibly brighter tone`],[/26g.*钛合金/,`26g featherweight titanium memory frame`],[/IP68.*防水.*32GB/,`IP68 swim-ready waterproofing with built-in 32GB offline storage`],[/10\s*小时.*续航/,`Up to 10 hours lab-tested battery life with magnetic fast charge`],[/20\s*Bar.*180\s*秒/,`20-bar stable extraction heating cold water to 92°C in 180 seconds`],[/0\.8\s*lbs.*5\s*杯/,`Lightweight 360g portable body, up to 5 espressos per USB-C charge`],[/6\s*层.*主板.*钛合金/,`Custom 6-layer PCB housed in a Grade-5 titanium chassis`],[/5\s*ATM.*防水/,`5 ATM water resistance (164 ft) for daily swim tracking`]];function localTranslateLine(e){let t=e.replace(/^[-*•\d.\s]+/,``).trim();if(!t)return``;if(!/[\u4e00-\u9fa5]/.test(t))return t;for(let[e,n]of SENTENCE_RULES)if(e.test(t))return n;let n=t.match(/[A-Za-z0-9][A-Za-z0-9.%/-]{1,24}/g)??[];return n.length>0?`Verified feature: ${n.join(` · `)} (ready for fine-tuning)`:`Localized English line ready for review and editing.`}function extractStructuredFacts(e,t){let n=e.replace(/\r\n/g,`
`).split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)),r=[],i=new Set;for(let e of n){let n=e.replace(/^[-*•]\s*/,``).trim().match(/^([^：:]{2,14})[：:]\s*(.{3,120})$/);if(n){let e=n[1].trim(),a=n[2].trim();!i.has(e)&&!/^(角色|台词|注)$/.test(e)&&(i.add(e),r.push({id:`f-${Date.now().toString(36)}-${r.length+1}`,label:e,value:a,source:t,status:`pending`}))}if(r.length>=6)break}if(r.length===0){let e=n.find(e=>e.length>4)??`已导入初始资料`;r.push({id:`f-${Date.now().toString(36)}-1`,label:`核心内容摘要`,value:e.replace(/^[-*•]\s*/,``).slice(0,90),source:t,status:`pending`})}return r}function buildProductCopyFromRaw(e,t,n,r){let i=(e.match(/[A-Za-z][A-Za-z0-9 ]{1,18}/)?.[0]||n.match(/[A-Za-z][A-Za-z0-9 ]{2,18}/)?.[0]||`ZHIHU BRIDGE`).trim().toUpperCase(),a=[];for(let e of r){if(e.label===`目标市场`||e.label===`产品名称`)continue;let t=localTranslateLine(e.value);if(t&&!a.includes(t)&&a.push(t),a.length>=3)break}for(;a.length<3;)a.push([`Verified specifications backed by real testing data`,`Culturally localized messaging aligned with target market standards`,`Compliance-checked copy ready for social ads and landing pages`][a.length]);let o=/精华|serum|护肤|胜肽/i.test(`${e} ${n}`)?`${i}: Gentle Peptide Hydration, Zero Irritation.`:/耳机|buds|声学|音频/i.test(`${e} ${n}`)?`${i}: Open-Ear Comfort Built for Every Mile.`:/咖啡|espresso|brew/i.test(`${e} ${n}`)?`${i}: Real 20-Bar Espresso, Anywhere Off the Grid.`:`${i}: Engineered for Everyday Clarity.`,s=a[0]&&a[1]?`${a[0]}. ${a[1]}.`:`Clean, compliance-ready English copy localized for your target market.`;return{brand:i,eyebrow:`${MARKET_META[t].short} Launch Campaign`,headline:o,subheadline:s,bullets:a.slice(0,3),cta:`Learn More`,posterRatio:`portrait`,posterTheme:`zhihu-blue`}}function parseSrtOrScript(e){let t=e.replace(/\r\n/g,`
`).trim();if(!t)return[];let n=/(\d+)\s*\n(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*\n([\s\S]*?)(?=\n\n|\n*$)/g,r=[],i,a=e=>{let[t,n,r]=e.replace(`,`,`.`).split(`:`);return Number(t)*3600+Number(n)*60+Number(r)};for(;(i=n.exec(t))!==null;){let e=r.length+1,t=i[2].replace(`.`,`,`),n=i[3].replace(`.`,`,`),o=Math.max(1.2,+(a(n)-a(t)).toFixed(1)),s=i[4].split(`
`).map(e=>e.trim()).filter(Boolean),c=s[0]??``,l=s[1]??localTranslateLine(c);r.push({id:`cue-${Date.now().toString(36)}-${e}`,index:e,timecode:`${t} --> ${n}`,durationSec:o,speaker:`角色 ${e}`,zh:c,en:l,note:`已从 SRT 时间轴自动解析`})}return r.length>0?r:t.split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)).slice(0,30).map((e,t)=>{let n=e.match(/^([^：:]{1,12})[：:]\s*(.+)$/),r=n?n[1].trim():`角色 ${t+1}`,i=n?n[2].trim():e,a=t*3+1,o=a+3,s=e=>`00:00:${String(e).padStart(2,`0`)},000`;return{id:`cue-${Date.now().toString(36)}-${t+1}`,index:t+1,timecode:`${s(a)} --> ${s(o)}`,durationSec:3,speaker:r,zh:i,en:localTranslateLine(i),note:`已从剧本文本自动拆句生成`}})}function scanComplianceRules(e,t,n){let r=[],i=[],a=Date.now().toString(36),o=e.replace(/[（(]注[：:][^）)]*[）)]/g,``),s=o.match(/(医疗级[^\n。！,，]{0,10}|medical[- ]?grade|clinical[- ]?grade|3\s*天抚平法令纹|逆转肌龄)/i);s&&r.push({id:`law-med-${a}`,market:t,severity:`blocker`,clause:t===`JP`?`日本《药机法》第 66 条`:`US FTC §255 & FDA Wellness Policy`,title:`越界医疗/速效宣称（无临床认证）`,location:`${n} · 检出正文`,excerpt:s[0],reason:`普通消费品与护肤品禁止宣称医疗诊断或改变生理结构，须限定在日常健康追踪或视觉保湿体验。`,options:[{id:`opt-med-a`,label:`改为日常健康/视觉体验（推荐）`,preview:`Helps visibly hydrate and smooth skin texture over 28 days.`},{id:`opt-med-b`,label:`仅保留温和实测参数描述`,preview:`Dermatologist-tested gentle formula for everyday comfort.`}],selectedOption:null});let c=o.match(/(全网最强|行业第一|吊打[^\n。！,，]{0,10}|100%\s*保证见效|guaranteed)/i);c&&r.push({id:`law-abs-${a}`,market:t,severity:t===`JP`?`blocker`:`high`,clause:t===`JP`?`日本《景品表示法》第 5 条 · 优良误认`:t===`GCC`?`UAE Media Council · Art. 19`:`US FTC Endorsement Guides §255`,title:`绝对化/贬损竞品宣称缺少第三方依据`,location:`${n} · 核心卖点`,excerpt:c[0],reason:`缺少独立第三方检测样本说明的绝对化用词与贬损对比，在欧美/日本极易触发监管处罚或拒审。`,options:[{id:`opt-abs-a`,label:`转为具体工艺与价值表达（推荐）`,preview:`Luxury-grade craft without the retail markup.`},{id:`opt-abs-b`,label:`补充测试条件边界`,preview:`Verified under standard internal lab testing conditions.`}],selectedOption:null});let l=o.match(/(你是不是也[^\n。？！]{0,14}|免费看全集|限时\s*50%\s*OFF|100%\s*Eco-friendly)/i);if(l){let e=/50%\s*OFF|Eco-friendly/i.test(l[0]);r.push({id:`law-attr-${a}`,market:t,severity:`blocker`,clause:e?`EU Omnibus Directive 2019/2161`:`Meta / TikTok Ads · Personal Attributes`,title:e?`限时折扣与泛化环保词缺少法定依据`:`触碰平台个人特征断言或诱导解锁红线`,location:`${n} · 钩子/引导文案`,excerpt:l[0],reason:e?`欧盟要求划线折扣标注近 30 天最低价，且禁止无认证的 100% Eco-friendly 洗绿宣称。`:`Meta/TikTok 严禁反问用户外貌缺陷，也禁止对付费解锁短剧使用「免费看全集」误导文案。`,options:e?[{id:`opt-eu-a`,label:`规范促销与认证材料表述（推荐）`,preview:`Launch offer valid through Sunday. FSC-certified packaging.`},{id:`opt-eu-b`,label:`聚焦 2 年欧盟法定质保`,preview:`Direct pricing with 2-year EU statutory warranty.`}]:[{id:`opt-attr-a`,label:`转为正向愿望/试看引导（推荐）`,preview:`Ready for a brighter daily routine? Watch Episodes 1–5 free.`},{id:`opt-attr-b`,label:`改为第一人称体验分享`,preview:`Why I upgraded my everyday routine—try it risk-free.`}],selectedOption:null})}r.length===0&&r.push({id:`law-ok-${a}`,market:t,severity:`medium`,clause:t===`GCC`?`UAE Media Council · Art. 19`:t===`JP`?`日本《景品表示法》合规建议`:t===`EU`?`EU Omnibus Directive 2019/2161`:`US FTC Truth-in-Advertising`,title:`未检出高危违禁词，建议保留标准免责声明`,location:`${n} · 全文扫描`,excerpt:`当前文案基础合规`,reason:`建议在发布页底部保留标准退换或免责声明，确保投放零拒审。`,options:[{id:`opt-ok-a`,label:`保持当前合规文案（推荐）`,preview:`Standard consumer terms and 30-day return policy apply.`},{id:`opt-ok-b`,label:`追加适用条件脚注`,preview:`Results may vary depending on individual usage.`}],selectedOption:`opt-ok-a`});let u=o.match(/(跪下磕头[^\n。！]{0,6}|野丫头|脸黄暗沉|白到发光|kowtow)/i);u&&i.push({id:`cul-dei-${a}`,market:t,dimension:`价值观与 DEI`,severity:`blocker`,title:/脸黄|白到发光/.test(u[0])?`肤色焦虑/美白表述易触碰欧美 Colorism 敏感线`:`下跪羞辱/封建压迫桥段易触发海外差评`,location:`${n} · 台词/文案`,excerpt:u[0],reason:/脸黄|白到发光/.test(u[0])?`欧美市场忌讳将“去黄/变白”等同于美，应改为提亮光泽（radiance / even tone）。`:`欧美观众对人格羞辱与下跪顺从高度反感，建议转为法律协议、资产控制权等现代冲突。`,zhihuCite:`知乎海外本地化踩坑复盘 · 1.8k 赞同`,options:/脸黄|白到发光/.test(u[0])?[{id:`opt-dei-a`,label:`改为透亮光泽表达（推荐）`,preview:`Supports a visibly brighter, more even-looking glow.`},{id:`opt-dei-b`,label:`聚焦水润通透感`,preview:`Deep hydration for a fresh, dewy finish.`}]:[{id:`opt-dei-a`,label:`改为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement right now.`},{id:`opt-dei-b`,label:`改为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}],selectedOption:null});let d=o.match(/(香槟[^\n。！]{0,6}|顶级红酒|晚宴露肩礼服|猪肉|champagne|wine)/i);(t===`GCC`||d)&&i.push({id:`cul-gcc-${a}`,market:t,dimension:`宗教与节庆`,severity:t===`GCC`?`blocker`:`medium`,title:`饮酒/着装画面在中东市场存在宗教与风俗禁忌`,location:`${n} · 场景/道具`,excerpt:d?.[0]??`社交宴会/饮品画面`,reason:`海湾地区（GCC）严禁酒精饮品、猪肉及暴露着装画面，需替换为无酒精饮品与得体着装。`,zhihuCite:`知乎中东出海避坑清单 · 1.6k 赞同`,options:[{id:`opt-gcc-a`,label:`替换为无酒精晚宴/阿拉伯咖啡（推荐）`,preview:`Sparkling date juice toast with modest evening attire.`},{id:`opt-gcc-b`,label:`使用中景人物对话规避道具`,preview:`Focus framing on facial expressions without drink props.`}],selectedOption:null});let f=o.match(/(4\s*大必买|不买就亏了|白菊)/i);return(t===`JP`||f)&&i.push({id:`cul-jp-${a}`,market:t,dimension:`符号数字色彩`,severity:`high`,title:`日本受众忌讳数字「4」与压迫式催单语气`,location:`${n} · 编号与 CTA`,excerpt:f?.[0]??`数字 4 / 强推销语气`,reason:`日本文化忌讳数字 4（谐音死），且受众反感压迫式催单，偏好克制礼貌的「ご提案」口吻。`,zhihuCite:`知乎日本跨境营销专栏 · 980 赞同`,options:[{id:`opt-jp-a`,label:`精简为 3 大亮点 + 礼貌引导（推荐）`,preview:`3 Key Features — Discover how it fits your daily run.`},{id:`opt-jp-b`,label:`取消数字编号改为场景展示`,preview:`Engineered for running, swimming, and everyday comfort.`}],selectedOption:null}),/(彩礼|过门|金丹期|宗门大比)/.test(o)&&i.push({id:`cul-ctx-${a}`,market:t,dimension:`幽默与语境`,severity:`medium`,title:`中式特定文化词（彩礼/修仙境界）需对齐海外认知锚点`,location:`${n} · 剧情台词`,excerpt:o.match(/(彩礼|金丹期|宗门大比)/)?.[0]??`中式文化词`,reason:`直接字面翻译易让海外观众一头雾水，建议转为婚前协议（Pre-nup）或海外网文通用境界词（Golden Core）。`,zhihuCite:`知乎跨文化影视/网文出海讨论 · 1.1k 赞同`,options:[{id:`opt-ctx-a`,label:`采用海外通用锚点词（推荐）`,preview:`Align with Pre-nup / Golden Core standard overseas terms.`},{id:`opt-ctx-b`,label:`保留原词并补充简短语境`,preview:`Keep original term with a brief contextual cue.`}],selectedOption:null}),/(lbs|oz|°F)/.test(o)&&t===`EU`&&i.push({id:`cul-eu-u-${a}`,market:t,dimension:`度量衡习惯`,severity:`medium`,title:`欧盟市场检测到英制单位（lbs/oz），需转为公制（g/ml）`,location:`${n} · 规格参数`,excerpt:o.match(/[0-9.]+\s*(lbs|oz)/i)?.[0]??`lbs / oz`,reason:`欧洲消费者习惯公制单位（g / kg / ml / °C），保留美式英制会显著降低本地信任感。`,zhihuCite:`知乎欧洲独立站本地化清单 · 640 赞同`,options:[{id:`opt-euu-a`,label:`自动换算为公制单位（推荐）`,preview:`Lightweight 360g portable body with USB-C fast charging.`},{id:`opt-euu-b`,label:`公英制双标兼容英国用户`,preview:`360g (0.8 lbs) portable body with USB-C fast charging.`}],selectedOption:null}),i.length===0&&i.push({id:`cul-unit-${a}`,market:t,dimension:`度量衡习惯`,severity:`medium`,title:t===`US`?`美区建议补充盎司/英尺等英制换算`:`建议统一目标地区度量衡与日期格式`,location:`${n} · 参数与时间`,excerpt:`公英制/日期格式校验`,reason:`符合当地日常度量衡习惯可显著提升海外用户的专业信任感。`,zhihuCite:`知乎出海本地化细节清单 · 860 赞同`,options:[{id:`opt-u-a`,label:`采用目标市场本地单位（推荐）`,preview:t===`US`?`Use US imperial + metric dual units (e.g. 0.13 oz / 3.8 g).`:`Use standard metric units and DD/MM/YYYY date format.`},{id:`opt-u-b`,label:`保持国际标准公制`,preview:`Keep clean international metric units.`}],selectedOption:`opt-u-a`}),{adLaw:r,cultural:i}}var han=/\p{Script=Han}/u,english=e=>!han.test(e)&&/[a-z]/i.test(e)?e.trim():``,sentence=e=>e&&/[.!?]$/.test(e)?e:e?e+`.`:``,decisions=e=>[...e.adLawFindings,...e.culturalFindings].flatMap(t=>{let n=t.market===e.market&&t.options.find(e=>e.id===t.selectedOption);return n?[{finding:t,option:n}]:[]});function computeProductUpstreamFingerprint(e){let t=new Set(confirmedProductFacts(e)),n=JSON.stringify([e.market,e.tone,e.name,e.facts.filter(e=>t.has(e)||e.kind===`conflict`&&e.selectedOption).map(({id:e,label:t,value:n,source:r,quote:i,selectedOption:a})=>[e,t,n,r,i,a]),e.insights.filter(e=>e.enabled).map(({id:e,term:t,literal:n,localized:r,factRef:i,zhihuUrl:a})=>[e,t,n,r,i,a]),decisions(e).map(({finding:e,option:t})=>[e.id,e.copyKey,e.copyMatch,t.id,t.preview,`injectDisclaimer`in e?e.injectDisclaimer:void 0]).sort((e,t)=>String(e[0]).localeCompare(String(t[0])))]),r=2166136261;for(let e of n)r=Math.imul(r^e.codePointAt(0),16777619);return`m3-`+(r>>>0).toString(36)}function factText(e,t){let n=e.value,r=e.label+` `+n,i=findQuantities(n.normalize(`NFKC`),e.label),a=e=>i.find(t=>t.metric===e)?.raw.trim(),o=a(`weight`)?.replace(/\s*(kg|g|lbs?|oz|千克|克)$/i,(e,t)=>` `+(t===`克`?`g`:t===`千克`?`kg`:t));if(/Apple Health/i.test(r)&&/计划/.test(n)&&/单向数据导出/.test(n))return`Exports data to Apple Health at launch; two-way sync is planned.`;if(a(`pcb`))return i.find(e=>e.metric===`pcb`).value+`-layer circuit board`;if(a(`pressure`))return a(`pressure`)+` water resistance`;if(a(`ingress`))return`${a(`ingress`)} ingress protection`;if(o){let e=n.match(/(\d+)\s*号指围|size\s+(\d+)/i);return o+(t&&/钛合金|titanium|重量冲突/i.test(r)?` titanium body`:` product weight`)+(e?` (size `+(e[1]||e[2])+`)`:``)}if(a(`runtime`)&&!/待.{0,12}测试|实测中|计划|expected/i.test(n)){let e=i.find(e=>e.metric===`runtime`).display;return(/[实]测|lab.test/i.test(n)?`Lab-tested for `:`Rated for `)+e+` of `+(/播放|playback/i.test(n)?`playback`:`battery life`)}let s=n.match(/(\d+(?:\.\d+)?)\s*bar\b/i);if(s)return`Pump pressure rated at `+s[1]+` bar`;let c=n.match(/(\d+(?:\.\d+)?)\s*GB\b/i);if(c&&/存储|storage/i.test(r))return c[1]+` GB of onboard storage`;if(/胜肽|玻尿酸/i.test(n)){let e=n.match(/(\d+(?:\.\d+)?)\s*%\s*植物胜肽/);return[/胜肽/.test(n)?(e?e[1]+`% `:``)+`plant peptides`:``,/玻尿酸/.test(n)?`hyaluronic acid`:``].filter(Boolean).join(` and `)}return/28\s*天.{0,24}保湿/.test(n)?`Hydration assessed in a 28-day volunteer self-assessment`:/钛合金/.test(n)?`Titanium alloy construction`:/续航/.test(r)&&/实测中|待.{0,12}测试/.test(n)?`Battery testing is in progress`:/固件/.test(r)&&/不开源/.test(n)?`Firmware is closed-source`:/USB-C/i.test(n)?`USB-C charging`:/骨传导/.test(n)?`Bone-conduction audio`:/^(?:产品名称|素材要点)$/.test(e.label)&&/\b(?:product brief|draft)\b/i.test(n)?``:english(n)}function traceFor(e){return e?{factLabel:e.label,factQuote:e.kind===`conflict`?e.value:e.quote||e.value,factSource:e.source,conflictDecision:e.kind===`conflict`?`已拍板 `+(e.customValue||e.value.match(/^[\d.]+\s*[a-z]+/i)?.[0]||e.options?.find(t=>t.id===e.selectedOption)?.label||e.value):void 0}:{}}function relatedFact(e,t){let n=[e.factRef,e.term].filter(e=>!!e),r=t.filter(e=>n.some(t=>e.value.toLowerCase().includes(t.toLowerCase())));if(r.length)return r[0];let i=t.filter(t=>t.label===e.factRef||t.label===e.term);return i.length===1?i[0]:void 0}var copyByCategory={hardware:[`Design made for everyday use`,`Explore how it fits into your day.`],appliance:[`Made for your daily routine`,`Explore the design and how to use it.`],skincare:[`A place in your daily skincare routine`,`Get to know the formula and directions for use.`],general:[`Discover the details`,`Get to know the product before you choose.`]};function assembleProductCopy(e,t={}){let n=confirmedProductFacts(e).filter(t=>!isDraftEvidence(e,t)),r=detectProductCategory(e),i=e.productCopy,a=/PulseRing X1/i.test(e.name),o=n.some(e=>/钛合金|titanium/i.test(e.value)),s=e.name.split(/\s*[·—|]|[\p{Script=Han}]/u)[0].trim()||`PRODUCT`,c=a?`Smart Ring · Kickstarter Launch`:{US:`North America`,EU:`Europe`,JP:`Japan`,GCC:`Gulf Region`}[e.market]+` · Product Introduction`,l=n.filter(e=>e.label!==`产品名称`).map((e,t)=>{let n=factText(e,o),r=a?/PCB|主板/.test(e.label)?0:/防水/.test(e.label)?1:/重量/.test(e.label)?2:20+t:/重量|电池|防水|成分|实测|Bar/i.test(e.label+` `+n)?t:10+t;return{text:n,trace:traceFor(e),fact:e,priority:r}}).filter(e=>e.text),u=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption===`omit`);for(let t of e.insights.filter(e=>e.enabled)){let r=english(t.localized);if(!r||u.some(e=>[t.term,t.factRef,r].some(t=>t&&(e.label.includes(t)||/Apple Health/i.test(e.label)&&/Apple Health/i.test(t)))))continue;let i=relatedFact(t,n),o=i?void 0:e.sources.map(e=>({source:e.name,quote:e.content?.split(/\r?\n/).find(e=>[t.factRef,t.term].some(t=>t&&e.toLowerCase().includes(t.toLowerCase())))})).find(e=>e.quote),s={...o?{factLabel:`原始资料 · 待核验`,factSource:o.source,factQuote:o.quote}:{},...traceFor(i),insightTerm:t.term,insightLiteral:t.literal,insightLocalized:t.localized,zhihuUrl:t.zhihuUrl??zhihuSearchUrl(t.term+` 出海 英文 文案`)},c=l.find(e=>i&&e.fact===i&&!e.trace.insightTerm),d=c&&(i?.kind===`conflict`||findQuantities(c.text).some(e=>!findQuantities(r).some(t=>t.metric===e.metric)));c&&!d?Object.assign(c,{text:r,trace:s}):l.push({text:r,trace:s,fact:i,priority:c?c.priority+10:a?30:4})}l.sort((e,t)=>e.priority-t.priority);let d=l.filter((e,t)=>l.findIndex(t=>t.text===e.text)===t),[f,p]=copyByCategory[r],m=i?{posterRatio:i.posterRatio,posterTheme:i.posterTheme,posterLayout:i.posterLayout,productImageDataUrl:i.productImageDataUrl}:void 0,h={brand:s.toUpperCase(),eyebrow:c,headline:a?`Wellness, Designed for Everyday Wear.`:f,subheadline:p,bullets:[],cta:e.market===`JP`?`Learn more`:e.tone===`自然生活化`?`See how it works`:e.tone===`高转化口播`?a?`Reserve your ring`:`Shop now`:e.tone===`强冲突快节奏`?`Take a closer look`:a?`Reserve Early Bird`:`Explore product details`,posterRatio:`portrait`,posterTheme:`zhihu-blue`,...m,posterLayout:i?.posterLayout??`split-visual`},g=[],_=(e,t)=>{e&&!g.some(t=>t.text===e)&&g.push({text:e,trace:t})},v=decisions(e);for(let{finding:t,option:n}of v){let r=english(n.preview);if(`dimension`in t&&t.dimension===`度量衡习惯`&&t.copyMatch&&r){let i=[...t.copyMatch.matchAll(/[\d.]+|[a-z]+|克|米/gi)].map(e=>(e[0]===`克`?`g`:e[0]===`米`?`m`:e[0]).replace(/[.*+?^${}()|[\]\\]/g,`\\$&`)).join(`\\s*`),a=RegExp(`(?<![\\d.])`+i+`(?![\\w.])`,`i`),o=r.match(e.market===`US`?/[\d.]+\s*(?:ft|oz|lbs?)\b/i:/[\d.-]+\s*(?:g|kg|°C)/i)?.[0];for(let t of d.filter(e=>a.test(e.text)))t.trace.unitTag||(t.text=t.text.replace(a,r),t.trace.unitTag=(e.market===`US`?`美区 `:`欧盟 `)+(o??r),t.trace.complianceTag=n.label);continue}let i=(`clause`in t?t.clause:t.dimension)+` · `+n.label;if(`injectDisclaimer`in t&&t.injectDisclaimer&&n.id===`rewrite`&&(h.disclaimer=[...new Set([h.disclaimer,t.injectDisclaimer])].filter(Boolean).join(` `)),`dimension`in t&&t.dimension===`符号数字色彩`){h.headline=r||f;continue}if(`dimension`in t&&t.dimension===`幽默与语境`){h.cta=r||`Learn more`;continue}if(t.copyKey&&!t.copyKey.startsWith(`bullet:`)&&t.copyMatch&&readProductField(h,t.copyKey).toLowerCase().includes(t.copyMatch.toLowerCase())){writeProductField(h,t.copyKey,r);continue}let a=t.copyMatch&&d.find(e=>e.text.toLowerCase().includes(t.copyMatch.toLowerCase()));a?(a.text=r,a.trace.complianceTag=i):r&&!/^\d|^(?:IP\d|(?:See|Explore|View) the (?:product|verified|current))/i.test(r)&&_(r,{factLabel:t.location,factQuote:t.excerpt,complianceTag:i})}for(let t of d)t.text&&scanProductCopyGuard({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:``,cta:``,disclaimer:``,bullets:[t.text]}}).length&&(t.text=t.fact?factText(t.fact,o):``,t.trace.insightTerm&&(t.trace=traceFor(t.fact)));let y=d.filter(t=>t.text&&!scanProductCopyGuard({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:``,cta:``,disclaimer:``,bullets:[t.text]}}).length),b=y.find(e=>e.trace.insightTerm===`高密度堆料主板`)?.text.match(/\b\d+[- ]layer PCB\b/i)?.[0],x=v.some(({finding:e})=>e.copyKey===`headline`||`dimension`in e&&e.dimension===`符号数字色彩`);a&&b&&!x&&(h.headline=`Precision Wellness, Engineered on a `+b.replace(/layer/i,`Layer`)+`.`);let S=y.slice(0,3);for(let e of y.slice(3))_(e.text,e.trace);let C=g.filter(({text:t})=>!scanProductCopyGuard({...e,productCopy:{...h,brand:``,eyebrow:``,headline:``,subheadline:t,cta:``,disclaimer:``,bullets:[]}}).length);h.bullets=Array.from({length:3},(e,t)=>S[t]?.text??``),h.bulletTraces=Array.from({length:3},(e,t)=>S[t]?.trace??{});let w=({text:e,trace:t})=>/exports data to Apple Health at launch/i.test(e)?0:/battery testing is in progress/i.test(e)?1:t.unitTag||t.conflictDecision||findQuantities(e).length?2:3,T=[];h.supplementalTraces=[];for(let{text:e,trace:t}of C.sort((e,t)=>w(e)-w(t))){let n=sentence(e);if(!(/[.!?]\s+[A-Z]/.test(n)||[...T,n].join(` `).length>135)&&(T.push(n),h.supplementalTraces.push(t),T.length===2))break}h.subheadline=T.join(` `)||h.subheadline;for(let t of scanProductCopyGuard({...e,productCopy:h})){let e=t.fieldKey===`headline`?f:t.fieldKey===`brand`?`PRODUCT`:t.fieldKey===`cta`?`Learn more`:t.fieldKey===`subheadline`?p:``;writeProductField(h,t.fieldKey,e),t.fieldKey===`subheadline`&&(h.supplementalTraces=[])}if(h.syncedFingerprint=computeProductUpstreamFingerprint(e),h.userEditedFields=t.preserveUserEdits?[...i?.userEditedFields??[]]:[],i)for(let e of productTextFields)h.userEditedFields.includes(e)&&writeProductField(h,e,readProductField(i,e));return h}var PATHS={menu:`<path d="M4 6h16M4 12h16M4 18h16"/>`,panelLeft:`<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>`,moon:`<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>`,sun:`<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>`,arrowLeft:`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`,arrowRight:`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,check:`<path d="M20 6 9 17l-5-5"/>`,file:`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>`,layers:`<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,globe:`<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>`,shield:`<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>`,download:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>`,alert:`<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>`,x:`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,chevronDown:`<path d="m6 9 6 6 6-6"/>`,copy:`<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`,plus:`<path d="M5 12h14"/><path d="M12 5v14"/>`,book:`<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>`,upload:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>`,trash:`<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>`,refresh:`<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>`,sparkles:`<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>`,sliders:`<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>`,lock:`<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,external:`<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`};function icon(e,t=`size-4`){return`<svg class="${t} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[e]}</svg>`}function themeIcon(){return icon(`moon`,`size-4 dark:hidden`)+icon(`sun`,`size-4 hidden dark:block`)}function escapeHtml(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}var SCENARIOS=[`product`,`drama`],NAV_ITEM=`flex min-h-9 items-center gap-2 rounded-md px-2.5 text-sm transition-colors`;function nextResumeStep(e){return e.facts.some(t=>e.scenario===`product`?isFactPending(t):t.status===`pending`)||!store.isStepUnlocked(e,`insights`)?`materials`:store.isStepUnlocked(e,`review`)?store.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function projectGroup(e,t,n){let r=SCENARIO_META[e].label;return`
    <section class="space-y-1" aria-label="${r}">
      <h2 data-sidebar-label class="px-2.5 text-xs font-medium text-muted-foreground">${r}</h2>
      ${t.map(e=>{let t=e.id===n,r=`workbench/${e.id}/${nextResumeStep(e)}`,i=store.openCount(e),a=escapeHtml(e.name),o=escapeHtml(e.name.replace(/^[《「『]/,``).slice(0,2)),s=`${a} · ${e.market}${i?` · 待处理 ${i}`:``}`;return`
          <a href="#/${r}" hx-get="/hx/${r}" hx-target="#main-view"
            title="${s}" aria-label="${s}" ${t?`aria-current="page"`:``}
            class="${NAV_ITEM} ${t?`bg-secondary text-secondary-foreground font-medium`:`text-foreground hover:bg-muted`}">
            <span data-sidebar-abbr aria-hidden="true" class="shrink-0 text-xs font-semibold">${o}</span>
            <span data-sidebar-label class="min-w-0 flex-1 truncate">${a}</span>
            <span data-sidebar-label title="${MARKET_META[e.market].label}" class="shrink-0 rounded border border-border px-1 text-[10px] font-mono">${e.market}</span>
            ${i?`<span data-sidebar-label class="shrink-0 rounded bg-muted px-1 text-[10px] tabular-nums text-muted-foreground">${i}</span>`:``}
          </a>`}).join(``)||`<p data-sidebar-label class="px-2.5 py-1 text-xs text-muted-foreground">暂无项目</p>`}
    </section>`}function renderWorkspaceShell(e){let t=e.activeNav===`projects`,n=t?`projects`:`workbench/${e.activeProjectId}/${e.step}`,r=store.list();return`
    <div data-workspace-shell data-view-route="${n}" class="flex h-screen supports-[height:100dvh]:h-dvh w-full overflow-hidden bg-background">
      <div data-workspace-drawer-close class="workspace-backdrop fixed inset-0 z-30 bg-black/45" aria-hidden="true"></div>
      <aside id="workspace-sidebar" class="workspace-sidebar flex h-full w-60 shrink-0 flex-col border-r border-border bg-card" aria-label="工作台侧边栏">
        <div class="workspace-sidebar-heading flex min-h-16 shrink-0 items-center justify-between gap-1 px-3">
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="ZHIHU BRIDGE · 项目总览" aria-label="ZHIHU BRIDGE · 项目总览"
            class="flex min-w-0 items-center gap-2 rounded-md text-foreground hover:text-primary">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-sm font-bold text-primary-foreground">知</span>
            <span data-sidebar-label class="whitespace-nowrap text-xs font-semibold tracking-tight">ZHIHU BRIDGE</span>
          </a>
          <button type="button" data-workspace-collapse class="btn hidden lg:inline-flex" data-variant="ghost" data-size="icon-sm"
            aria-expanded="true" aria-controls="workspace-sidebar" aria-label="折叠侧边栏" title="折叠侧边栏">${icon(`panelLeft`)}</button>
          <button type="button" data-workspace-drawer-close class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
            aria-label="关闭项目菜单">${icon(`x`)}</button>
        </div>

        <div class="space-y-2 px-3 pb-3">
          <button type="button" hx-get="/hx/modal/new-project" hx-target="#modal-root" class="btn w-full" data-size="sm"
            title="新建项目" aria-label="新建项目">${icon(`plus`)}<span data-sidebar-label>新建项目</span></button>
          <a href="#/projects" hx-get="/hx/projects" hx-target="#main-view" title="项目总览" aria-label="项目总览" ${t?`aria-current="page"`:``}
            class="${NAV_ITEM} ${t?`bg-secondary text-secondary-foreground font-medium`:`text-muted-foreground hover:bg-muted hover:text-foreground`}">
            ${icon(`layers`)}<span data-sidebar-label>项目总览</span>
          </a>
        </div>

        <nav id="workspace-projects" class="min-h-0 flex-1 space-y-4 overflow-y-auto border-t border-border px-3 py-3" aria-label="项目库">
          ${SCENARIOS.map(t=>projectGroup(t,r.filter(e=>e.scenario===t),e.activeProjectId)).join(``)}
        </nav>

        <div class="flex shrink-0 flex-col gap-0.5 border-t border-border p-3">
          <button type="button" hx-get="/hx/modal/api-settings" hx-target="#modal-root"
            class="btn justify-start" data-variant="ghost" data-size="sm" aria-label="AI 引擎配置" title="AI 引擎配置">
            ${icon(`sliders`)}<span data-sidebar-label>AI 引擎配置</span>
          </button>
          <button type="button" data-theme-toggle class="btn justify-start" data-variant="ghost" data-size="sm"
            aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}<span data-sidebar-label>深浅色切换</span></button>
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view" class="btn justify-start" data-variant="ghost" data-size="sm"
            aria-label="返回产品主页" title="返回产品主页">${icon(`arrowLeft`)}<span data-sidebar-label>返回产品主页</span></a>
        </div>
      </aside>

      <div data-workspace-main class="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
        <header data-workspace-header class="shrink-0 border-b border-border bg-background">
          ${e.header}
        </header>
        <div class="flex min-h-0 flex-1 overflow-hidden">
          <div id="workspace-scroll" role="region" aria-label="工作台内容" tabindex="0" class="min-w-0 flex-1 overflow-y-auto overscroll-contain">
            ${e.body}
          </div>
          ${e.rightPanel?`
            <div data-right-panel-backdrop class="workspace-right-backdrop fixed inset-0 z-30 bg-black/45" aria-hidden="true"></div>
            <aside id="workspace-right-panel" aria-label="海报实时预览" class="workspace-right-panel min-h-0 w-[430px] shrink-0 flex-col border-l border-border bg-card">
              ${e.rightPanel}
            </aside>`:``}
        </div>
      </div>
    </div>`}function workspaceMenuButton(){return`<button type="button" data-workspace-drawer-open class="btn lg:hidden" data-variant="ghost" data-size="icon-sm"
    aria-controls="workspace-sidebar" aria-expanded="false" aria-label="打开项目菜单">${icon(`menu`)}</button>`}var STEP_LABELS=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function renderStepPills(e){return`
    <div class="flex flex-wrap items-center gap-1.5">
      ${STEP_LABELS.map(([t,n])=>{let r=store.isStepUnlocked(e,t);return`<span class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-mono ${r?`bg-secondary text-secondary-foreground font-medium`:`bg-muted text-muted-foreground/65`}">${icon(r?`check`:`lock`,`size-2.5`)}<span>${n}</span></span>`}).join(``)}
    </div>
  `}function renderProjectsPage(e=`all`){let t=store.list(e);return renderWorkspaceShell({activeNav:`projects`,header:`
    <div class="mx-auto flex min-h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
      ${workspaceMenuButton()}
      <h1 class="text-lg font-semibold tracking-tight">工作台 · 项目总览</h1>
    </div>`,body:`
    <div id="project-board" class="mx-auto max-w-6xl space-y-5 px-4 py-6 sm:px-6 sm:py-7">
      <section class="grid gap-3 sm:grid-cols-2" aria-label="快速启动">
        ${[[`product`,`新建产品广告海报`,`核验产品资料，生成合规的海外广告文案与海报。`,`file`],[`drama`,`新建 AI 短剧字幕`,`转译剧情与台词，交付双语字幕。`,`layers`]].map(([e,t,n,r])=>`
          <button type="button" hx-get="/hx/modal/new-project?scenario=${e}" hx-target="#modal-root"
            aria-labelledby="quick-start-${e}" aria-describedby="quick-start-${e}-description"
            class="surface-card group flex min-w-0 cursor-pointer items-start gap-3 rounded-xl p-4 text-left transition-colors hover:border-primary/40 hover:bg-muted/30 focus-visible:outline-2 focus-visible:outline-ring">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-secondary-foreground">${icon(r)}</span>
            <span class="min-w-0 flex-1">
              <span id="quick-start-${e}" class="block text-sm font-semibold">${t}</span>
              <span id="quick-start-${e}-description" class="mt-1 block text-xs leading-relaxed text-muted-foreground">${n}</span>
            </span>
            ${icon(`plus`,`mt-0.5 size-4 text-muted-foreground group-hover:text-primary`)}
          </button>`).join(``)}
      </section>

      <!-- Filter Bar -->
      <section class="flex flex-wrap items-center justify-between gap-3">
        <div class="inline-flex items-center rounded-lg bg-muted p-0.5">
          ${[[`all`,`全部`],[`product`,`产品广告与海报`],[`drama`,`AI 短剧字幕`]].map(([t,n])=>`
            <button
              type="button"
              hx-get="/hx/projects?filter=${t}"
              hx-target="#main-view"
              hx-swap="innerHTML"
              aria-pressed="${e===t}"
              class="px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${e===t?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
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

      <!-- Project list -->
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
            </div>`:`<div class="space-y-2.5">
              ${t.map(e=>{let t=store.progressPct(e),n=store.openCount(e),r=nextResumeStep(e);return`
                  <article class="surface-card rounded-xl p-4 transition-colors hover:bg-muted/25">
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
  `})}function wrapDialog(e,t,n,r=`max-w-lg`){return`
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
              onchange="var t=document.getElementById('proj-text'); if(t) t.placeholder = this.value==='drama' ? '可直接粘贴标准 SRT 时间轴，或按行输入：\\n管家：三年之期已到，恭迎大小姐回府！\\n继母：还不快跪下磕头认错！' : '输入中文产品卖点或广告初稿（例如：核心成分：2%植物胜肽；防水等级：5ATM）'; window.zbChangeUploadScenario?.(this);"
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
            <span id="proj-file-label" class="text-xs font-medium text-foreground">点击选择一份或多份 ${e===`drama`?`.srt / .md / .txt / .csv`:`.srt / .md / .txt / .csv / .docx / .pdf`} 文件</span>
            <span class="text-[11px] text-muted-foreground">创建后将自动进入「01 资料与设定」核验所有素材与提取事实</span>
            <input
              id="proj-file-input"
              type="file"
              multiple
              accept="${e===`drama`?`.srt,.md,.txt,.csv`:`.srt,.md,.txt,.csv,.docx,.pdf`}"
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

`),a=t===`compliance`?store.buildComplianceReport(n):t===`glossary`?i||`暂无启用中的术语策略。`:r.content,o=t===`primary`?r.ext:t===`compliance`?`md`:`txt`,s=`${n.id}-${t}.${o}`,c=[[`primary`,r.label],[`compliance`,`合规与礼节排查单`],[`glossary`,`知乎语境术语表`]];return wrapDialog(`导出交付包 · ${n.name}`,`${SCENARIO_META[n.scenario].label} · ${MARKET_META[n.market].label}`,`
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

        <div class="flex flex-wrap items-center justify-end gap-2">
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
        ${[[`两大核心业务载体`,`聚焦「产品广告与海报出海」（生成英文文案 + 实时可下载 SVG/PNG/PDF 海报）与「AI 短剧字幕出海」（SRT 时间轴解析、CPS 语速校验与双语字幕导出）。`],[`真实文件解析与本地持久化`,`支持上传真实 .srt / .md / .txt / .csv 文件自动拆句，所有修改自动保存至浏览器 localStorage，随时刷新不丢失。`],[`双引擎法规与礼节排查`,`按目标市场（北美 US / 中东 GCC / 日本 JP / 欧盟 EU）实时扫描当地广告法条款与 5 维礼节习俗，点击拍板直接改写正文。`],[`可选接入实时大模型 API`,`点击顶栏「API 配置」填入任意 OpenAI 兼容 Key 即可启用实时 LLM 转译，未配置时默认使用本地智能规则引擎。`]].map(([e,t])=>`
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
    `)}var posterFont=`Arial, 'Microsoft YaHei', sans-serif`,posterPalettes={"zhihu-blue":{name:`知乎蓝科技`,bg:`#056DE8`,end:`#0346AE`,ink:`#fff`,soft:`#E1EFFF`,border:`#92C5FF`,accent:`#D0EAFF`,pill:`#fff`,pillInk:`#0455B8`,card:`#ECF6FF`,cardOpacity:.14,cardRadius:16,ctaRadius:24,displayFont:`Arial, 'Microsoft YaHei', sans-serif`,displayWeight:700},"clean-light":{name:`极简白画廊`,bg:`#FFFFFF`,end:`#FFFFFF`,ink:`#101C2E`,soft:`#49596F`,border:`#B5BDC9`,accent:`#056DE8`,pill:`#056DE8`,pillInk:`#fff`,card:`#F2F5F8`,cardOpacity:1,cardRadius:2,ctaRadius:2,displayFont:`'Segoe UI', 'Microsoft YaHei', sans-serif`,displayWeight:600},"dark-editorial":{name:`深空黑旗舰`,bg:`#1C2534`,end:`#070C16`,ink:`#F3F7FC`,soft:`#C2CEDD`,border:`#788CA9`,accent:`#8DBDFF`,pill:`#A7CEFF`,pillInk:`#0B253F`,card:`#152236`,cardOpacity:.94,cardRadius:8,ctaRadius:7,displayFont:`'Trebuchet MS', 'Microsoft YaHei', sans-serif`,displayWeight:700},"warm-luxury":{name:`暖金轻奢`,bg:`#FAF6F0`,end:`#F2E6D6`,ink:`#362618`,soft:`#624729`,border:`#B8863B`,accent:`#B8863B`,pill:`#6F471D`,pillInk:`#fff`,card:`#FFFDF8`,cardOpacity:.88,cardRadius:3,ctaRadius:3,displayFont:`Georgia, serif`,displayWeight:700},"swiss-grid":{name:`瑞士网格`,bg:`#FFFFFF`,end:`#FFFFFF`,ink:`#111`,soft:`#303030`,border:`#3F3F3F`,accent:`#E72C2A`,pill:`#111`,pillInk:`#fff`,card:`#F3F3F3`,cardOpacity:.98,cardRadius:0,ctaRadius:0,displayFont:`'Arial Black', Arial, 'Microsoft YaHei', sans-serif`,displayWeight:900},"cyber-neon":{name:`赛博霓虹`,bg:`#0B0719`,end:`#1B103B`,ink:`#EEF4FF`,soft:`#D5D2FA`,border:`#A186FF`,accent:`#71FAF1`,pill:`#71FAF1`,pillInk:`#160E30`,card:`#170E30`,cardOpacity:.96,cardRadius:0,ctaRadius:0,displayFont:`'Courier New', monospace`,displayWeight:700},"botanical-fresh":{name:`自然植萃`,bg:`#EDF5F0`,end:`#D7E9D8`,ink:`#143D2B`,soft:`#315743`,border:`#739B80`,accent:`#143D2B`,pill:`#143D2B`,pillInk:`#fff`,card:`#F7FBF6`,cardOpacity:.83,cardRadius:26,ctaRadius:24,displayFont:`'Palatino Linotype', Georgia, serif`,displayWeight:700},"sunset-promo":{name:`活力暖阳`,bg:`#E84A27`,end:`#F59E0B`,ink:`#27160E`,soft:`#392315`,border:`#682819`,accent:`#64231C`,pill:`#371913`,pillInk:`#fff`,card:`#fff`,cardOpacity:1,cardRadius:12,ctaRadius:12,displayFont:`Impact, 'Arial Black', 'Microsoft YaHei', sans-serif`,displayWeight:700}},productPosterThemes=Object.keys(posterPalettes).map(e=>{let t=posterPalettes[e];return[e,t.name,t.bg,e===`sunset-promo`?t.end:t.accent]});function posterDecoration(e,t,n,r){switch(e){case`zhihu-blue`:return`<defs>
        <radialGradient id="${t}-halo"><stop stop-color="#A9E2FF" stop-opacity=".34"/><stop offset="1" stop-color="#A9E2FF" stop-opacity="0"/></radialGradient>
        <pattern id="${t}-dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="#D0EAFF" opacity=".25"/></pattern>
      </defs>
      <ellipse cx="${n*.83}" cy="${r*.3}" rx="${n*.55}" ry="${r*.48}" fill="url(#${t}-halo)"/>
      <rect x="${n*.58}" width="${n*.42}" height="${r*.44}" fill="url(#${t}-dots)"/>`;case`clean-light`:return`<path d="M20 ${r-20}V20H${n-20}V${r-20}Z M${n*.78} 20v${r-40}" fill="none" stroke="#DBE2E9"/>
      <path d="M20 92V20H92" fill="none" stroke="#056DE8" stroke-width="2"/>`;case`dark-editorial`:return`<defs><radialGradient id="${t}-beam" cx="80%" cy="38%" r="70%">
        <stop stop-color="#4D86CC" stop-opacity=".55"/><stop offset="1" stop-color="#0B101B" stop-opacity="0"/>
      </radialGradient></defs>
      <rect width="${n}" height="${r}" fill="url(#${t}-beam)"/>
      <rect x="17" y="17" width="${n-34}" height="${r-34}" fill="none" stroke="#6C84A1"/>
      <path d="M17 68V17h51 M${n-68} ${r-17}h51v-51" fill="none" stroke="#BBCDE3" stroke-width="2"/>`;case`warm-luxury`:return`<g fill="none" stroke="#B8863B">
        <rect x="13" y="13" width="${n-26}" height="${r-26}"/>
        <rect x="20" y="20" width="${n-40}" height="${r-40}" stroke-opacity=".64"/>
        <path d="M${n-69} 20l15 15 15-15 M20 ${r-61}l14 14-14 14"/>
      </g>`;case`swiss-grid`:return`<defs><pattern id="${t}-rules" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M40 0H0v40" fill="none" stroke="#E3E3E3"/>
      </pattern></defs>
      <rect width="${n}" height="${r}" fill="url(#${t}-rules)"/>
      <rect width="16" height="${r*.49}" fill="#E72C2A"/>
      <rect y="${r*.49}" width="16" height="${r*.22}" fill="#111"/>
      <rect x="${n-134}" y="18" width="90" height="8" fill="#E72C2A"/>`;case`cyber-neon`:return`<defs><linearGradient id="${t}-neon">
        <stop stop-color="#7454FF" stop-opacity="0"/><stop offset=".64" stop-color="#7454FF"/><stop offset="1" stop-color="#71FAF1"/>
      </linearGradient></defs>
      <path d="M${n*.45} 0H${n}v${r*.55}Z" fill="#4A297E" opacity=".24"/>
      <path d="M${n*.45} 3H${n} M${n} ${r*.55}L${n*.45} 3" fill="none" stroke="url(#${t}-neon)" stroke-width="4"/>
      <path d="M20 61V20h41m-32 0v9m9-9v5m9-5v9 M${n-20} ${r-61}v41h-41m32 0v-9m-9 9v-5m-9 5v-9" fill="none" stroke="#71FAF1"/>`;case`botanical-fresh`:return`<path d="M${n*.53} 0Q${n*.54} ${r*.21} ${n*.82} ${r*.25}Q${n} ${r*.27} ${n} ${r*.58}V0Z" fill="#BFD9C5"/>
      <path d="M${n*.77} 0Q${n*.92} ${r*.13} ${n} ${r*.34}m-68 -55q-34 -5 -54 8q45 27 71 13" fill="none" stroke="#5D8A6E" opacity=".52"/>
      <path d="M0 ${r*.88}Q${n*.18} ${r*.83} ${n*.37} ${r}H0Z" fill="#BFD9C5" opacity=".66"/>`;case`sunset-promo`:return`<circle cx="${n*.91}" cy="${r*.11}" r="${r*.19}" fill="#FFDE64" opacity=".58"/>
      <path d="M${n*.68} 0L${n} ${r*.35}M${n*.74} 0L${n} ${r*.28}" stroke="#FFF2BD" stroke-width="3" opacity=".62"/>
      <path d="M0 ${r*.85}L${n} ${r*.72}V${r}H0Z" fill="#FFF4D7" opacity=".29"/>`}}var productPosterRatios=[[`portrait`,`4:5 竖版`],[`square`,`1:1 方图`],[`landscape`,`16:9 横版`]],productPosterLayouts=[[`editorial`,`杂志大字`],[`split-visual`,`左文右图`],[`minimal-spec`,`参数卡片`]],dimensions={portrait:[720,900],square:[800,800],landscape:[960,540]};function productPosterSize(e){let[t,n]=dimensions[e];return[t*2,n*2]}async function rasterizePoster(e){let t=new DOMParser().parseFromString(e.trim(),`image/svg+xml`).documentElement;if(t.localName!==`svg`)throw Error(`海报尚未就绪`);let n=Number(t.getAttribute(`width`))*2,r=Number(t.getAttribute(`height`))*2;if(!Number.isFinite(n)||!Number.isFinite(r)||n<=0||r<=0)throw Error(`海报尺寸无效`);t.setAttribute(`width`,String(n)),t.setAttribute(`height`,String(r));let i=new Blob([new XMLSerializer().serializeToString(t)],{type:`image/svg+xml;charset=utf-8`}),a=URL.createObjectURL(i);try{let e=new Image;e.src=a,await e.decode();let t=document.createElement(`canvas`);t.width=n,t.height=r;let i=t.getContext(`2d`);if(!i)throw Error(`当前浏览器无法渲染海报`);return i.fillStyle=`#fff`,i.fillRect(0,0,n,r),i.drawImage(e,0,0,n,r),t}finally{URL.revokeObjectURL(a)}}function canvasBlob(e,t,n){return new Promise((r,i)=>{e.toBlob(e=>e?.type===t?r(e):i(Error(`海报图片编码失败`)),t,n)})}async function posterPng(e){return canvasBlob(await rasterizePoster(e),`image/png`)}var pdfPageSize={portrait:[576,720],square:[600,600],landscape:[720,405]};async function posterPdf(e,t){let n=await rasterizePoster(e),[r,i]=pdfPageSize[t];if(n.width*i!==n.height*r)throw Error(`海报与 PDF 画幅不匹配`);let a=await canvasBlob(n,`image/jpeg`,.96),o=`q\n${r} 0 0 ${i} 0 0 cm\n/Poster Do\nQ\n`,s=[],c=0,l=new TextEncoder,u=e=>{let t=typeof e==`string`?l.encode(e):e;s.push(t),c+=t instanceof Blob?t.size:t.byteLength},d=[],f=(e,t)=>{d.push(c),u(`${d.length} 0 obj\n${e}\n`),t!==void 0&&(u(`stream
`),u(t),u(`
endstream
`)),u(`endobj
`)};u(`%PDF-1.4
`),u(new Uint8Array([37,226,227,207,211,10])),f(`<< /Type /Catalog /Pages 2 0 R >>`),f(`<< /Type /Pages /Kids [3 0 R] /Count 1 >>`),f(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${r} ${i}] /Resources << /XObject << /Poster 4 0 R >> >> /Contents 5 0 R >>`),f(`<< /Type /XObject /Subtype /Image /Width ${n.width} /Height ${n.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${a.size} >>`,a),f(`<< /Length ${o.length} >>`,o);let p=c;return u(`xref\n0 ${d.length+1}\n0000000000 65535 f \n`),d.forEach(e=>u(`${String(e).padStart(10,`0`)} 00000 n \n`)),u(`trailer\n<< /Size ${d.length+1} /Root 1 0 R >>\nstartxref\n${p}\n%%EOF\n`),new Blob(s,{type:`application/pdf`})}var wide=/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u,graphemes=new Intl.Segmenter(void 0,{granularity:`grapheme`}),context;function canvasMetrics(e,t,n,r){if(context===void 0&&(context=typeof document>`u`?null:document.createElement(`canvas`).getContext(`2d`)),context)return context.font=`${n} ${t}px ${r}`,context.measureText(e)}function measure(e,t,n,r=posterFont){let i=canvasMetrics(e,t,n,r);return i?i.width:Array.from(e).reduce((e,t)=>e+(wide.test(t)?1.04:/[ilI.,' ]/.test(t)?.34:/[MW@%]/.test(t)?.95:.62),0)*t}function wrapMeasuredText(e,t,n,r=400,i=posterFont){let a=[],o=``,s=e.trim().match(/\s+|[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+|./gu)??[];for(let e of s)if(!e.trim())o&&(o+=` `);else if(o&&measure(o+e,n,r,i)>t&&(a.push(o.trimEnd()),o=``),measure(e,n,r,i)<=t)o+=e;else for(let{segment:s}of graphemes.segment(e))o&&measure(o+s,n,r,i)>t&&(a.push(o),o=``),o+=s;return o.trim()&&a.push(o.trimEnd()),a}var escapeXml=e=>e.replace(/[\p{Cc}\uFFFE\uFFFF]/gu,e=>/\s/.test(e)?` `:``).replace(/[&<>"']/g,e=>({"&":`&amp;`,"<":`&lt;`,">":`&gt;`,'"':`&quot;`,"'":`&apos;`})[e]);function textIn(e,t,n,r,i=400,a=!1,o=posterFont){if(!e.trim())return``;for(let s=n;;s*=.89){let n=wrapMeasuredText(e,t.w-5,s,i,o).map(e=>{let t=canvasMetrics(e,s,i,o);return{line:e,width:t?.width??measure(e,s,i,o),ascent:Math.max(s*.93,t?.fontBoundingBoxAscent??0,t?.actualBoundingBoxAscent??0),descent:Math.max(s*.27,t?.fontBoundingBoxDescent??0,t?.actualBoundingBoxDescent??0)}}),c=Math.max(1.5,s*.04);if(n.reduce((e,t)=>e+t.ascent+t.descent,0)+Math.max(0,n.length-1)*c>t.h||n.some(e=>e.width>t.w-5))continue;let l=t.y;return n.map(({line:e,width:n,ascent:u,descent:d})=>{let f=l+u;return l=f+d+c,`<text x="${a?t.x+t.w/2:t.x+2}" y="${f}" text-anchor="${a?`middle`:`start`}" fill="${r}" font-family="${o}" font-size="${s.toFixed(3)}" font-weight="${i}" textLength="${n.toFixed(3)}" lengthAdjust="spacingAndGlyphs">${escapeXml(e)}</text>`}).join(``)}}var safeProductImage=e=>typeof e==`string`&&e.length<=45e4&&/^data:image\/(?:png|jpeg|webp);base64,[a-z0-9+/]+={0,2}$/i.test(e);function illustration(e,t,n,r){let{x:i,y:a,w:o,h:s}=e,c=/(?:smart ring|pulsering)\b/i.test(t.brand+` `+t.eyebrow),l=safeProductImage(t.productImageDataUrl),u=`${r}-product-metal`,d=c?`
    <ellipse cx="0" cy="0" rx="62" ry="88" fill="none" stroke="#102444" stroke-width="27" transform="translate(8 5)"/>
    <ellipse cx="0" cy="0" rx="62" ry="88" fill="none" stroke="url(#${u})" stroke-width="20"/>
    <ellipse cx="0" cy="0" rx="71" ry="97" fill="none" stroke="#E7F4FF" stroke-opacity=".65" stroke-width="1.3"/>
    <circle cx="45" cy="55" r="4" fill="#D8ECFF"/><circle cx="54" cy="42" r="3" fill="#D8ECFF"/>
  `:`
    <rect x="-62" y="-81" width="122" height="156" rx="24" fill="#102444" transform="translate(9 9)"/>
    <rect x="-62" y="-81" width="122" height="156" rx="24" fill="url(#${u})" stroke="#E5F1FF" stroke-width="1.4"/>
    <rect x="-45" y="-63" width="88" height="96" rx="14" fill="#1B3658"/><path d="M-27 0h52m-40-15h28m-36 30h42" stroke="#A3C8FF" stroke-width="2" stroke-linecap="round"/>
    <circle cx="0" cy="54" r="7" fill="none" stroke="#1B3658" stroke-width="2"/>
  `,f=Math.min(o/192,s/235),p=t.bulletTraces?.find(e=>e.unitTag||e.conflictDecision),m=(p?.unitTag||p?.conflictDecision||``).match(/\d+(?:\.\d+)?\s*(?:ft|g|oz)\b/i)?.[0];return`<rect x="${i}" y="${a}" width="${o}" height="${s}" rx="${n.cardRadius}" fill="${n.card}" fill-opacity="${n.cardOpacity}" stroke="${n.border}" stroke-opacity=".72"/>
    ${l?`<image x="${i+10}" y="${a+10}" width="${o-20}" height="${s-20}" preserveAspectRatio="xMidYMid meet" href="${escapeXml(t.productImageDataUrl)}"/>`:`<defs><linearGradient id="${u}" x2="100%" y2="90%"><stop stop-color="#ECF6FF"/><stop offset=".25" stop-color="#6580A0"/><stop offset=".48" stop-color="#E7F4FF"/><stop offset=".76" stop-color="#445F81"/><stop offset="1" stop-color="#A6C1DF"/></linearGradient></defs>
      <ellipse cx="${i+o*.5}" cy="${a+s*.78}" rx="${o*.33}" ry="${s*.08}" fill="#071D38" opacity=".21"/>
      <g transform="translate(${i+o/2} ${a+s*.46}) scale(${f}) rotate(${c?-29:-13})">${d}</g>
      ${m?`<rect x="${i+o/2-37}" y="${a+s-28}" width="74" height="20" rx="10" fill="#102444"/>
      ${textIn(m,{x:i+o/2-34,y:a+s-25,w:68,h:16},11,`#fff`,700,!0)}`:``}`}`}var marks=[`<rect x="5" y="5" width="14" height="14" rx="2"/><path d="M8 1v4m8-4v4m-8 14v4m8-4v4M1 8h4m-4 8h4m14-8h4m-4 8h4"/><rect x="9" y="9" width="6" height="6"/>`,`<path d="M12 2C9 6 4 10 4 15a8 8 0 0016 0c0-5-5-9-8-13Z"/>`,`<path d="M3 22C5 14 8 11 16 7M4 16C2 6 13 2 22 2c-1 12-8 20-17 16M8 13l6 1"/>`];function buildProductPosterSvg(e,t=`product-poster`){t=t.replace(/[^a-z\d_-]/gi,``);let[n,r]=dimensions[e.posterRatio]??dimensions.portrait,i=Object.hasOwn(posterPalettes,e.posterTheme)?e.posterTheme:`zhihu-blue`,a=posterPalettes[i],o=e.posterLayout??`split-visual`,s=n>r,c=s?44:46,l=n-2*c,u=c+3,d=e.disclaimer?s?46:54:12,f=r-c/2-d,p=f-(s?48:60),m=Math.min(l,s?330:380),h=s?39:48,g=(n-m)/2,_=i===`cyber-neon`?`<path d="M${g+10} ${p}h${m-10}v${h-10}l-10 10H${g}v-${h-10}Z" fill="${a.pill}"/>`:`<rect x="${g}" y="${p}" width="${m}" height="${h}" rx="${Math.min(a.ctaRadius,h/2)}" fill="${a.pill}" stroke="${i===`warm-luxury`?a.border:a.pill}"/>`,v=u+37,y=s?95:o===`editorial`?192:156,b=s?51:82,x=v+y+5,S=x+b+10,C=p-S-13,w=o===`split-visual`?l*.45:l*.3,T=(l-24)/3,E=e.bullets.slice(0,3).filter(e=>e.trim()),D=l-w-24,O=o===`minimal-spec`?l-w-24:l,k=o===`minimal-spec`?{x:n-c-w,y:v,w,h:y+b}:{x:n-c-w,y:S,w,h:C},A=i===`swiss-grid`,j=(e,t,n)=>textIn(String(e+1).padStart(2,`0`),{x:t,y:n,w:24,h:16},12,a.accent,700,!1,`'Courier New', monospace`),M=({x:e,y:t,w:n,h:r})=>`<rect x="${e}" y="${t}" width="${n}" height="${r}" rx="${a.cardRadius}"
    fill="${a.card}" fill-opacity="${a.cardOpacity}" stroke="${a.border}" stroke-opacity=".65"/>`,N=E.map((e,t)=>{if(o===`minimal-spec`){let n=c+t*(T+12),r=A?39:13;return M({x:n,y:S,w:T,h:C})+(A?j(t,n+8,S+16):``)+textIn(e,{x:n+r,y:S+16,w:T-r-13,h:C-27},s?21:24,a.ink,700)}let n=C/Math.max(1,E.length),r=S+t*n,i=A||o===`split-visual`?41:12,l=A?j(t,c+10,r+8):o===`split-visual`?`<g transform="translate(${c+10} ${r+8})" fill="none" stroke="${a.accent}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${marks[t]}</g>`:``;return M({x:c,y:r,w:D,h:n-4})+l+textIn(e,{x:c+i,y:r+6,w:D-i-10,h:n-13},s?19:23,a.ink,700)}).join(``);return`<svg xmlns="http://www.w3.org/2000/svg" xml:space="preserve" width="${n}" height="${r}" viewBox="0 0 ${n} ${r}" font-family="${posterFont}" role="img" aria-label="${escapeXml(e.brand)} product poster">
    <defs><linearGradient id="${t}-bg" x2="100%" y2="100%"><stop stop-color="${a.bg}"/><stop offset="1" stop-color="${a.end}"/></linearGradient></defs>
    <rect width="${n}" height="${r}" fill="url(#${t}-bg)"/>
    ${posterDecoration(i,t,n,r)}
    ${o===`editorial`?`<path d="M${c} ${u+27}h${l}" stroke="${a.border}"/>`:``}
    ${textIn([e.brand,e.eyebrow].filter(Boolean).join(` · `),{x:c,y:u,w:l,h:25},16,a.soft,700)}
    ${textIn(e.headline,{x:c,y:v,w:O,h:y},s?47:o===`editorial`?68:53,a.ink,a.displayWeight,!1,a.displayFont)}
    ${textIn(e.subheadline,{x:c,y:x,w:O,h:b},s?16:19,a.soft)}
    ${N}
    ${illustration(k,e,a,t)}
    ${e.cta?`${_}
    ${textIn(e.cta,{x:g+13,y:p+8,w:m-26,h:h-15},s?18:22,a.pillInk,700,!0)}`:``}
    ${textIn(e.disclaimer??``,{x:c,y:f+5,w:l,h:d-5},s?13:15,a.soft,400,!0)}
  </svg>`}async function encodeProductImage(e){if(e.size>15728640||!/^image\/(?:png|jpeg|webp)$/i.test(e.type))throw Error(`请选择 15 MB 以内的 PNG、JPEG 或 WebP 图片`);let t=await createImageBitmap(e);try{let e=document.createElement(`canvas`),n=e.getContext(`2d`);if(!n)throw Error(`当前浏览器无法处理图片`);for(let r of[900,720,540,420,320]){let i=Math.min(1,r/Math.max(t.width,t.height));e.width=Math.max(1,Math.round(t.width*i)),e.height=Math.max(1,Math.round(t.height*i)),n.drawImage(t,0,0,e.width,e.height);let a=e.toDataURL(`image/webp`,.84);if(safeProductImage(a))return a}throw Error(`压缩后仍超过单图保存上限，请使用较小的图片`)}finally{t.close()}}var tabs=[[`primary`,`英文广告与落地页文案`],[`posters`,`多尺寸高清海报`],[`compliance`,`合规与礼节体检报告`],[`knowledge`,`中英口径与知乎草稿`]],creatorUrl=`https://zhuanlan.zhihu.com/write`,privacyNote=`发帖前请自行确认企业敏感信息脱敏与授权`,previewId=`export-preview`,draftId=`product-zhihu-draft`,fullId=`product-full-delivery`,sourceLabels$1={live:`知乎实检`,cache:`知乎缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义规则`};function zhihuLink(e,t){return(t&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\/[^\s<>"\\]*$/i.test(t)?t:zhihuSearchUrl(e+` 出海 英文`)).replaceAll(`|`,`%7C`)}function terminologyLink(e){let t=e.sourceMode===`live`||e.sourceMode===`cache`||e.sourceMode===`custom`&&e.zhihuUrl&&!/^https:\/\/www\.zhihu\.com\/search\?/i.test(e.zhihuUrl),n=zhihuLink(e.term,e.zhihuUrl).replaceAll(`(`,`%28`).replaceAll(`)`,`%29`);return`[`+(t?`查看来源`:`站内检索`)+`](`+n+`)`}function primaryDocument(e,t){let n=e.productCopy,r=confirmedProductFacts(e),i=e=>e?.trim()?markdownLine(e):`—`;return[`# `+markdownLine(e.name),``,`- **Market** · `+markdownLine(MARKET_META[e.market].label),`- **Channel** · `+markdownLine(e.channel),`- **Tone** · `+markdownLine(e.tone),...productRiskLines(e,t.blockers),``,`**Brand** · `+i(n?.brand),``,`**Eyebrow** · `+i(n?.eyebrow),``,`## Headline`,i(n?.headline),``,`## Subheadline`,i(n?.subheadline),``,`## Key selling points`,...[0,1,2].flatMap(e=>{let t=n?.bullets[e],r=n?.bulletTraces?.[e],a=n?.userEditedFields?.includes(`bullet:`+e);return[e+1+`. `+i(t),!a&&r?.factSource?`   - 事实来源 · `+markdownLine([r.factLabel,r.factSource,r.factQuote].filter(Boolean).join(` · `)):`   - 事实来源 · `+(a?`此条已手改，请复核事实出处`:`暂无对应的事实来源记录`),!a&&r?.insightTerm?`   - 知乎转译 · `+markdownLine(r.insightTerm)+` → `+markdownLine(r.insightLocalized||t||``)+` · [知乎](<`+zhihuLink(r.insightTerm,r.zhihuUrl)+`>)`:`   - 知乎转译 · 暂无对应记录`]}),``,`## Technical specifications`,`| 规格 | 核验结果 | 事实来源 |`,`| --- | --- | --- |`,...[...r,...t.pendingFacts].map(e=>markdownRow(e.label,factDecision(e),e.source)),...!r.length&&!t.pendingFacts.length?[markdownRow(`暂无规格记录`,`—`,`—`)]:[],``,`## CTA`,i(n?.cta),``,`## Disclaimer`,i(n?.disclaimer)].join(`
`)}function zhihuDraft(e,t,n){let r=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),i=e.productCopy,a=(i?.bulletTraces??[]).slice(0,3).flatMap((e,t)=>i?.bullets[t]&&!i.userEditedFields?.includes(`bullet:`+t)?[{trace:e,value:i.bullets[t]}]:[]),o=n.map(e=>{let t=a.find(({trace:t})=>t.insightTerm===e.term&&t.insightLocalized===e.localized);return`- 「`+markdownLine(e.term)+`」的直译是 “`+markdownLine(e.literal)+`”。本次启用的口径为 “`+markdownLine(e.localized)+`”。`+(e.reason?markdownLine(e.reason)+`。`:``)+(t?`当前成稿采用 “`+markdownLine(t.value)+`”。`:``)+` `+terminologyLink(e)}),s=[...[...t.adLaw,...t.cultural].filter(chosenTreatment),...t.blockers].slice(0,6),c=i?(i.userEditedFields??[]).map(e=>{let t=readProductField(i,e);return`- `+markdownLine(e)+(t?` 调整为 “`+markdownLine(t)+`”。`:` 已清空。`)}):[];return[`# 从中文初稿到海外广告 · `+markdownLine(e.name)+` 的改稿记录`,``,`这次面向 `+markdownLine(MARKET_META[e.market].label)+` 整理广告稿，投放渠道是 `+markdownLine(e.channel)+`。`,``,`## 先拍板事实，再写卖点`,...r.length?r.map(e=>`- `+markdownLine(e.label)+` · 本次拍板为「`+markdownLine(factDecision(e))+`」，依据为「`+markdownLine(e.source)+`」。`):[`当前项目暂无冲突拍板记录。`],...t.pendingFacts.length?[`还有 `+t.pendingFacts.length+` 项事实待确认，交付文档保留了待确认标记。`]:[],``,`## 把工程术语转成读者能理解的英文`,...o.length?o:[`当前项目暂无启用的转译口径。`],``,`## 记录被拦下的说法与处理方式`,...s.length?s.map(e=>{let t=chosenTreatment(e);return`- 「`+markdownLine(e.title)+`」命中 “`+markdownLine(e.copyMatch||e.excerpt)+`”。`+markdownLine(e.reason)+`。`+(t?`本次选择「`+markdownLine(t.label)+`」`+(t.preview?`，改写建议为 “`+markdownLine(t.preview)+`”。`:`。`):`这项风险仍未解除。`)}):[`当前项目暂无已选改写或未解除的阻断项。`],...e.productGuardHistory?.length?[``,`### 成稿守门记录`,...e.productGuardHistory.slice(-5).map(e=>`- `+markdownLine(e.field)+` 命中 “`+markdownLine(e.excerpt)+`”。`+(e.replacement===void 0?`润色候选已被拦下。`:e.replacement?`已换成 “`+markdownLine(e.replacement)+`”。`:`已清空命中字段。`))]:[],...c.length?[``,`### 当前人工改稿`,...c]:[],...t.warnings.length?[``,`当前成稿终检仍有 `+t.warnings.length+` 条告警，原文和原因见体检报告。`]:[],``,privacyNote+`。`].join(`
`)}function knowledgeDocuments(e,t){let n=normalizeProductInsights(e.insights).filter(e=>e.enabled),r=zhihuDraft(e,t,n);return{full:[`# 中英术语口径表 · `+markdownLine(e.name),``,`| 中文原词 | 常见踩坑直译 | 推荐英文表达 | 来源标注 | 知乎链接 |`,`| --- | --- | --- | --- | --- |`,...n.map(e=>markdownRow(e.term,e.literal,e.localized,sourceLabels$1[e.sourceMode??`seed`],terminologyLink(e))),...n.length?[]:[markdownRow(`暂无启用规则`,`—`,`—`,`—`,`—`)],``,`---`,``,`## 知乎出海避坑草稿`,``,r].join(`
`),draft:r}}function reviewBanner(e,t){let n=[[t.pendingFacts.length,`待确认`,`materials`,!1],[t.blockers.length,`未解除阻断`,`review`,!0],[t.warnings.length,`终检告警`,`content`,!0]];if(e.productCopy&&n.every(([e])=>!e))return`<p class="rounded-lg bg-secondary px-3 py-2 text-sm font-medium text-secondary-foreground">可安全交付 · 当前规则检查通过</p>`;let r=t=>[t,...t===`content`?[`review`]:[],`insights`,`materials`].find(t=>store.isStepUnlocked(e,t))??`materials`;return`<aside class="space-y-1 rounded-lg bg-muted px-3 py-2 text-sm">
    <p class="font-medium">可继续下载与复制，请在投放前复核</p>
    ${e.productCopy?``:`<p class="text-muted-foreground">文案尚未生成</p>`}
    ${n.filter(([e])=>e).map(([t,n,i,a])=>`
      <div class="flex flex-wrap items-center gap-x-2">
        <span class="${a?`text-destructive`:`text-muted-foreground`}">${t} 项${n}</span>
        <a class="font-medium text-primary hover:underline" data-export-fix href="#/workbench/${escapeHtml(e.id)}/${r(i)}"
          aria-label="去处理${n}">去处理</a>
      </div>`).join(``)}
  </aside>`}function posterPanel(e){let t=productPosterThemes.find(([t])=>t===e.posterTheme)?.[1]??`知乎蓝科技`,n=productPosterLayouts.find(([t])=>t===e.posterLayout)?.[1]??`左文右图`,r=productPosterRatios.find(([t])=>t===e.posterRatio)?.[1]??`4:5 竖版`;return`
    <div class="grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <figure class="min-w-0 rounded-lg border border-border bg-muted/50 p-3">
        <div id="export-poster-svg" class="flex justify-center [&>svg]:h-auto [&>svg]:max-h-60 [&>svg]:max-w-full [&>svg]:w-auto">
          ${buildProductPosterSvg(e,`export-poster`)}
        </div>
        <figcaption class="mt-2 text-center text-xs text-muted-foreground">${r} · ${t} · ${n}</figcaption>
      </figure>
      <div class="min-w-0 space-y-2">
        ${productPosterRatios.map(([e,t])=>{let[n,r]=productPosterSize(e);return`<div class="space-y-1 rounded-lg border border-border p-2.5">
            <p class="text-sm font-medium">${t} <span class="text-xs text-muted-foreground">${n}×${r}</span></p>
            <div class="flex flex-wrap gap-2">
              ${exportButton(`png`,`2× 高清 PNG`,{ratio:e,aria:t+` 2× 高清 PNG`})}
              ${exportButton(`svg`,`矢量 SVG`,{ratio:e,aria:t+` 矢量 SVG`})}
              ${exportButton(`pdf`,`高清 PDF`,{ratio:e,aria:t+` 高清 PDF`})}
            </div>
          </div>`}).join(``)}
        ${exportButton(`all-png`,`一键下载全部 3 种画幅 PNG`,{primary:!0})}
      </div>
    </div>`}function exportButton(e,t,n={}){return`<button type="button" class="btn max-w-full whitespace-normal" data-variant="${n.primary?`primary`:`outline`}" data-size="sm"
    data-product-export-action="${e}"
    ${n.source?`data-source="${n.source}"`:``}
    ${n.file?`data-file="${n.file}"`:``}
    ${n.ratio?`data-ratio="${n.ratio}"`:``}
    ${n.aria?`aria-label="${n.aria}"`:``}>${t}</button>`}function markdownPreview(e){return`<pre id="${previewId}" tabindex="0" class="max-h-64 min-w-0 overflow-auto whitespace-pre-wrap break-words rounded-lg border border-border bg-muted/50 p-3 text-xs">${escapeHtml(e).replaceAll(`🔴 **`+unresolvedProductRisk+`**`,`<span class="font-semibold text-destructive">🔴 **`+unresolvedProductRisk+`**</span>`)}</pre>`}function renderProductExportModal(e,t=`primary`){let n=store.get(e),r=tabs.find(([e])=>e===t)?.[0]??`primary`,i=readProductExportReview(n),a=primaryDocument(n,i),o=productComplianceReport(n,i),s=knowledgeDocuments(n,i),c=r===`primary`?a:r===`compliance`?o:s.full,l=r===`posters`?n.productCopy?posterPanel(n.productCopy):`<p class="rounded-lg bg-muted p-3 text-sm text-muted-foreground">进入文案与海报后可预览并下载海报。</p>`:`${r===`primary`?reviewBanner(n,i):``}
      ${markdownPreview(c)}
      <div class="flex flex-wrap gap-2">
        ${exportButton(`copy`,r===`knowledge`?`复制全部`:`复制内容`,{source:previewId})}
        ${exportButton(`text`,`下载 .md`,{source:previewId,file:r})}
        ${r===`knowledge`?`
          ${exportButton(`copy`,`复制知乎草稿`,{source:draftId})}
          <a href="${creatorUrl}" target="_blank" rel="noopener noreferrer" class="btn" data-variant="outline" data-size="sm">打开知乎创作页 ↗</a>
        `:``}
      </div>
      ${r===`knowledge`?`<p class="text-xs text-muted-foreground">${privacyNote}</p>`:``}`;return wrapDialog(`导出交付包 · `+n.name,`产品广告与海报 · `+MARKET_META[n.market].label,`
    <div data-product-export="${escapeHtml(n.id)}" class="min-w-0 space-y-3">
      <nav aria-label="交付内容" class="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:grid-cols-4">
        ${tabs.map(([e,t])=>`<button type="button" id="product-export-tab-${e}"
          aria-pressed="${r===e}" hx-get="/hx/modal/export/${escapeHtml(n.id)}?tab=${e}" hx-target="#modal-root" hx-swap="innerHTML"
          class="min-h-9 cursor-pointer rounded-md px-2 py-1 text-xs font-medium transition-colors
          ${r===e?`bg-secondary text-secondary-foreground`:`text-muted-foreground hover:bg-card hover:text-foreground`}">${t}</button>`).join(``)}
      </nav>
      <div class="min-w-0 space-y-3">${l}</div>
      <div class="flex flex-wrap justify-end border-t border-border pt-3">
        ${exportButton(`text`,icon(`download`,`size-3.5`)+` 下载完整交付文档 (.md)`,{source:fullId,file:`delivery`})}
      </div>
      <pre id="${fullId}" hidden>${escapeHtml([a,o,s.full].join(`

---

`))}</pre>
      ${r===`knowledge`?`<pre id="${draftId}" hidden>${escapeHtml(s.draft)}</pre>`:``}
    </div>`,`max-w-2xl`)}function downloadBlob(e,t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,r.click(),window.setTimeout(()=>URL.revokeObjectURL(n),1e3)}function safeFilename(e){return`zhihu-`+(e.replace(/[^a-z0-9_-]/gi,`-`).slice(0,80)||`product`)}async function handleProductExportAction(e,t){let n=e.target.closest(`[data-product-export-action]`),r=n?.closest(`[data-product-export]`),i=r&&store.get(r.dataset.productExport??``);if(!n||!i||i.scenario!==`product`||i.id!==r?.dataset.productExport||n.disabled)return;let a=n.dataset.productExportAction,o=safeFilename(i.id),s=n.dataset.source?document.getElementById(n.dataset.source)?.textContent??``:``;if(a===`copy`){try{await navigator.clipboard.writeText(s),t(`已复制`)}catch{t(`无法写入剪贴板，可选中预览文字或下载文档`)}return}if(a===`text`){let e=n.dataset.file?.replace(/[^a-z-]/g,``)||`delivery`;downloadBlob(o+`-`+e+`.md`,new Blob([s],{type:`text/markdown;charset=utf-8`})),t(`已发起文档下载`);return}let c=i.productCopy,l=productPosterRatios.find(([e])=>e===n.dataset.ratio),u=a===`all-png`?productPosterRatios:l?[l]:[];if(!c||!u.length)return;let d=[...r.querySelectorAll(`[data-product-export-action="png"], [data-product-export-action="svg"], [data-product-export-action="pdf"], [data-product-export-action="all-png"]`)];d.forEach(e=>{e.disabled=!0}),n.setAttribute(`aria-busy`,`true`);let f=0;try{for(let[e]of u){let t=buildProductPosterSvg({...c,posterRatio:e},`export-poster`),n=a===`svg`||a===`pdf`?a:`png`,r=n===`svg`?new Blob([t],{type:`image/svg+xml;charset=utf-8`}):n===`pdf`?await posterPdf(t,e):await posterPng(t);downloadBlob(o+`-poster-`+e+`.`+n,r),f++}t(f>1?`已发起 3 张海报下载，请查看浏览器下载列表`:`已发起海报下载`)}catch{t(f?`已发起 `+f+` 张下载，其余可逐张重试`:`海报导出失败，请重试`)}finally{d.forEach(e=>{e.disabled=!1}),n.removeAttribute(`aria-busy`)}}function renderCurvedSteppedArcSvg(){let e=[1,121,243,365,489,613,737,861,985,1107,1229,1349],t=[{cy:96,bend:-76,colStart:1,colEnd:10},{cy:184,bend:-38,colStart:2,colEnd:9},{cy:270,bend:-8,colStart:3,colEnd:8},{cy:356,bend:7,colStart:4,colEnd:7},{cy:440,bend:12,colStart:5,colEnd:6},{cy:524,bend:6,colStart:5,colEnd:6}],n=(e,n)=>{let r=(n-675)/674;return+(t[e].cy+t[e].bend*r*r).toFixed(1)},r=(t,r)=>{let i=e[r],a=e[r+1],o=(i+a)/2,s=n(t,i),c=n(t,o),l=n(t,a),u=n(t+1,i),d=n(t+1,o),f=n(t+1,a);return{d:`M${i} ${s} Q${o} ${+(2*c-.5*(s+l)).toFixed(1)} ${a} ${l} L${a} ${f} Q${o} ${+(2*d-.5*(u+f)).toFixed(1)} ${i} ${u} Z`,cx:Math.round(o),cy:Math.round((c+d)/2)}},i=[],a=[[1,10],[2,9],[3,8],[4,7],[5,6]],o=0;a.forEach(([e,t],n)=>{for(let a=e;a<t;a++){let{d:s,cx:c,cy:l}=r(n,a),u=a===e||a===t-1||n===0,d=o*137%900;i.push(`<path d="${s}" data-tile-idx="${o}" data-cx="${c}" data-cy="${l}" data-outer="${u?`1`:`0`}" class="zb-grid-tile${u?` zb-grid-tile-outer`:``}" style="transition-delay:${d%180}ms" />`),o++}});let s=[];[[0,11],[1,10],[2,9],[3,8],[4,7],[5,6]].forEach(([t,r],i)=>{let a=e[t],o=e[r],c=(a+o)/2,l=n(i,a),u=n(i,c),d=n(i,o),f=+(2*u-.5*(l+d)).toFixed(1);s.push(`<path d="M${a} ${l} Q${c} ${f} ${o} ${d}" />`)});let c=[],l=[0,1,2,3,4,5,5,4,3,2,1,0];for(let t=1;t<=10;t++){let r=e[t],i=n(0,r),a=n(l[t],r);c.push(`<line x1="${r}" y1="${i}" x2="${r}" y2="${a}" />`)}return`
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
    <div data-view-route="landing" class="w-full overflow-x-clip">
      <header data-landing-header class="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div class="mx-auto grid max-w-6xl grid-cols-[1fr_auto] items-center gap-x-3 px-4 sm:px-6 md:grid-cols-[1fr_auto_1fr]">
          <a href="#/landing" hx-get="/hx/landing" hx-target="#main-view"
             class="col-start-1 row-start-1 flex min-h-14 items-center gap-2 whitespace-nowrap text-sm font-semibold tracking-tight hover:text-primary md:min-h-16">
            <span class="flex size-7 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">知</span>
            <span>ZHIHU BRIDGE</span>
          </a>
          <nav class="col-span-2 col-start-1 row-start-2 mb-2 flex w-fit items-center gap-0.5 rounded-xl border border-border bg-muted/75 p-1 md:col-span-1 md:col-start-2 md:row-start-1 md:mb-0" aria-label="产品导航">
            <button type="button" data-landing-section="hero-interactive-zone" class="pill-nav-link cursor-pointer">产品概览</button>
            <button type="button" data-landing-section="landing-scenarios" class="pill-nav-link cursor-pointer">两大载体</button>
            <button type="button" data-landing-section="landing-compliance" class="pill-nav-link cursor-pointer">合规引擎</button>
          </nav>
          <div class="col-start-2 row-start-1 flex items-center justify-end gap-1 sm:gap-2 md:col-start-3">
            <button type="button" data-theme-toggle class="btn" data-variant="ghost" data-size="icon-sm"
              aria-label="切换深浅色模式" title="切换深浅色模式">${themeIcon()}</button>
            <button type="button" hx-get="/hx/projects" hx-target="#main-view" class="btn" data-size="sm">
              <span>进入工作台</span>${icon(`arrowRight`,`size-3.5`)}
            </button>
          </div>
        </div>
      </header>

      <!-- 1. Tars.pro-Inspired Curved Architectural Arc Hero + Mouse-Following Liu Kanshan -->
      <section id="hero-interactive-zone" class="scroll-mt-28 relative border-b border-border overflow-hidden">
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
        <section id="landing-scenarios" class="scroll-mt-28 border-b border-border px-6 py-16 sm:px-10 sm:py-20 text-center space-y-3">
          <div class="text-xs font-mono font-medium uppercase tracking-widest text-primary">Core Capabilities</div>
          <h2 class="text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-foreground">
            为两大出海核心载体而生
          </h2>
          <p class="mx-auto max-w-xl text-sm text-muted-foreground leading-relaxed">
            从产品资料或短剧剧本出发，完成事实核验、语境转译和合规排查，交付英文海报或双语字幕。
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
        <section id="landing-compliance" class="scroll-mt-28">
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
      <footer class="bg-[#0B0F17] text-[#94A3B8] border-t border-border/40">
        <div class="mx-auto max-w-5xl px-6 py-12 grid gap-8 sm:grid-cols-12">
          <div class="sm:col-span-6 space-y-3">
            <div class="flex items-center gap-2.5 text-white font-semibold">
              <span class="flex size-6 items-center justify-center rounded bg-[#056DE8] text-white text-xs font-bold">知</span>
              <span class="text-sm tracking-wide">ZHIHU BRIDGE</span>
            </div>
            <p class="text-xs leading-relaxed max-w-sm text-[#8A97AC]">
              基于知乎社区真实语境的跨文化出海认知转译工作台。专注产品广告海报、AI 短剧双语字幕与目标市场法规礼节排查。
            </p>
            <p class="text-[11px] text-[#64748B] pt-2">Zhihu Bridge © 2026 · Vite + HTMX + Basecoat (shadcn/ui)</p>
          </div>

          <div class="sm:col-span-3 space-y-2.5 text-xs">
            <div class="font-medium text-white">产品模块</div>
            <div class="flex flex-col gap-2">
              <button type="button" data-landing-section="hero-interactive-zone" class="text-left hover:text-white transition-colors cursor-pointer">产品功能概览</button>
              <button type="button" hx-get="/hx/projects" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">项目进度看板</button>
              <button type="button" hx-get="/hx/workbench/pulsering-x1/materials" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">产品海报示例</button>
              <button type="button" hx-get="/hx/workbench/heir-ep01/materials" hx-target="#main-view" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">AI 短剧示例</button>
            </div>
          </div>

          <div class="sm:col-span-3 space-y-2.5 text-xs">
            <div class="font-medium text-white">能力引擎</div>
            <div class="flex flex-col gap-2">
              <button type="button" hx-get="/hx/modal/api-settings" hx-target="#modal-root" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">Codex / Gemini 引擎</button>
              <button type="button" hx-get="/hx/modal/architecture" hx-target="#modal-root" hx-swap="innerHTML" class="text-left hover:text-white transition-colors cursor-pointer">双引擎合规架构</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  `}var button$1=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,hx$1=`hx-target="#main-view" hx-swap="innerHTML"`,badge=(e,t=!1)=>`<span ${t?`data-trace-badge`:``} class="shrink-0 rounded-md bg-secondary px-2 py-0.5 text-xs text-secondary-foreground">${escapeHtml(e)}</span>`;function traceBody(e,t=!1){let n=e.zhihuUrl&&/^https:\/\/(?:[a-z-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:``;return`<dl class="mt-2 space-y-2 break-words">
    <div><dt class="font-medium text-foreground">事实出处</dt><dd>${escapeHtml([e.factLabel,e.factSource,e.factQuote].filter(Boolean).join(` · `)||`未关联 Step 1 已确认事实`)}</dd></div>
    <div><dt class="font-medium text-foreground">知乎转译</dt><dd>${e.insightTerm?`
      ${escapeHtml(e.insightTerm)} · 直译「${escapeHtml(e.insightLiteral??``)}」 → 本地化「${escapeHtml(e.insightLocalized??``)}」
      ${n?`<a href="${escapeHtml(n)}" target="_blank" rel="noopener noreferrer" class="text-primary underline">查看知乎来源</a>`:``}
      `:`常规英文表达`}</dd></div>
    <div><dt class="font-medium text-foreground">合规守门状态</dt><dd data-trace-status>${escapeHtml(t?`卖点已手改，请查阅实时守门结果`:e.complianceTag??`实时核验词语与 Step 1 数值`)}</dd></div>
  </dl>`}function renderProductGuard(e){let t=scanProductCopyGuard(e);return t.length?`<div class="space-y-2 rounded-lg border border-destructive/40 px-3 py-2.5 text-xs" data-product-guard-alert>
    <p class="font-semibold text-destructive">实时风控守门 · ${t.length} 项告警</p>
    <ul class="space-y-2">${t.map(t=>`<li class="flex flex-wrap items-center justify-between gap-2">
        <div class="min-w-0 break-words"><p class="font-medium text-destructive">${productFieldLabel(t.fieldKey)} · ${escapeHtml(t.excerpt)}</p><p class="text-muted-foreground">${escapeHtml(t.reason)}</p></div>
        <button type="button" ${button$1} hx-post="/hx/workbench/${e.id}/product/guard/fix?id=${encodeURIComponent(t.id)}" ${hx$1}>一键换回安全表达</button></li>`).join(``)}</ul>
    <button type="button" ${button$1} hx-get="/hx/workbench/${e.id}/review" ${hx$1}>返回 03 复查</button>
  </div>`:`<div class="rounded-lg bg-secondary px-3 py-2.5 text-xs font-medium text-secondary-foreground">✓ 实时风控守门：0 违禁词 · 参数与 Step 1 事实一致</div>`}function renderProductContentStep(e){let t=e.productCopy;if(!t)return`<p class="text-muted-foreground">请先生成英文广告文案</p>`;let n=`/hx/workbench/`+e.id+`/product`,r=t.syncedFingerprint!==computeProductUpstreamFingerprint(e),i=new Set(t.userEditedFields),a=e.adLawFindings.find(n=>n.market===e.market&&n.injectDisclaimer&&n.selectedOption===`rewrite`&&t.disclaimer?.includes(n.injectDisclaimer)),o=`<button type="button" ${button$1} hx-post="${n}/sync?regenerate=1" hx-confirm="按最新规则重生成会覆盖已手改的字段。继续？" ${hx$1}>同步上游并重生成</button>`,s=(e,n=productFieldLabels[e],r=``)=>{let i=`name="${e}" data-product-field="${e}"`,a=escapeHtml(t[e]??``);return`<label class="block min-w-0 space-y-1.5 text-sm font-medium">
      <span class="flex flex-wrap items-center justify-between gap-1">${n}${r?badge(r):``}</span>
      ${e===`subheadline`?`<textarea class="textarea w-full resize-y text-sm" ${i} rows="3" maxlength="4800">${a}</textarea>`:`<input class="input h-9 w-full text-sm" ${i} value="${a}" maxlength="${e===`disclaimer`?1500:400}">`}</label>`};return`
    <section data-product-studio="${e.id}" class="min-w-0 space-y-4 rounded-xl border border-border bg-card p-4 sm:p-5">
      <header class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-lg font-semibold">英文广告与海报文案</h2>
        <div class="flex flex-wrap gap-2">
          <button type="button" ${button$1} data-right-panel-toggle data-right-panel-open-only aria-controls="workspace-right-panel"
            aria-expanded="false">展开实时海报预览</button>
          <button type="button" class="btn h-8 border-primary/25 bg-secondary text-secondary-foreground" data-variant="outline" data-size="sm"
            onclick="window.zbAiRewriteProduct?.('${e.id}')">AI 一键润色</button>
        </div>
      </header>
      ${r?`<div class="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary px-3 py-2 text-xs text-secondary-foreground">
        <span>上游事实/转译/排查已更新</span>
        <div class="flex flex-wrap gap-2">
          <button type="button" ${button$1} hx-post="${n}/sync" ${hx$1}>同步最新规则</button>
          ${i.size?o:``}
        </div></div>`:i.size?`<div class="flex justify-end">${o}</div>`:``}
      <form hx-post="${n}/save" ${hx$1} class="space-y-4">
        <div class="grid gap-3 sm:grid-cols-2">${s(`brand`)}${s(`eyebrow`)}</div>
        ${s(`headline`)}${s(`subheadline`)}
        ${t.supplementalTraces?.length?`<details class="rounded-lg bg-muted px-3 py-2 text-xs text-muted-foreground">
          <summary class="cursor-pointer font-medium text-foreground">副标题溯源</summary>
          ${t.supplementalTraces.map(e=>traceBody(e,i.has(`subheadline`))).join(``)}</details>`:``}
        <fieldset class="space-y-2.5">
          <legend class="mb-2 text-sm font-medium">卖点（Selling Points）</legend>
          ${Array.from({length:3},(e,n)=>{let r=t.bulletTraces?.[n]??{},a=i.has(`bullet:`+n),o=r.unitTag||r.conflictDecision;return`<div data-trace-group class="grid grid-cols-[auto_minmax(0,1fr)] gap-x-2 gap-y-1.5 text-xs">
              <span class="pt-2.5">${n+1}.</span>
              <div class="flex min-w-0 items-center gap-1.5">
                <input class="input h-9 min-w-0 flex-1 text-sm" aria-label="卖点 ${n+1}" name="bullet${n}" data-product-field="bullet:${n}" value="${escapeHtml(t.bullets[n]??``)}" maxlength="600">
                ${o&&!a?badge(o.length>22?o.slice(0,21)+`…`:o,!0):``}
              </div>
              <details class="col-start-2 rounded-lg bg-muted px-3 py-2 text-muted-foreground">
                <summary class="cursor-pointer font-medium text-foreground">事实：${escapeHtml(r.factLabel||`待补充`)} → 知乎：${escapeHtml(r.insightTerm||`常规表达`)} → 合规：实时核验</summary>
                ${traceBody(r,a)}
              </details>
            </div>`}).join(``)}
        </fieldset>
        <div class="grid gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          ${s(`disclaimer`,`免责脚注（Disclaimer）`,a?`FDA 排雷注入`:``)}
          ${s(`cta`,`行动按钮（CTA）`)}
        </div>
        <div class="flex flex-wrap items-start justify-end gap-2">
          <div class="min-w-0 flex-1 basis-52" data-product-guard aria-live="polite">${renderProductGuard(e)}</div>
          <button type="submit" class="btn h-9 self-end" data-variant="outline" data-size="sm">保存并重绘海报</button>
        </div>
      </form>
    </section>`}var hx=`hx-target="#main-view" hx-swap="innerHTML"`,button=`class="btn h-8 whitespace-nowrap" data-variant="outline" data-size="sm"`,sourceLabels={live:`知乎实检`,cache:`本地缓存`,seed:`知乎站内检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`};function productPreviewToggle(){return`<button type="button" ${button} data-right-panel-toggle aria-controls="workspace-right-panel" aria-expanded="false">
    <span data-right-panel-label>展开预览</span>
  </button>`}function control(e,t,n,r,i){let a=t===`theme`,o=r.map(([n,r,o,s])=>`<button type="button" id="live-poster-${t}-${n}"
      class="btn h-8 aria-pressed:border-primary/30 aria-pressed:bg-secondary aria-pressed:text-secondary-foreground ${a?`min-w-0 gap-1 px-1 text-[11px]`:`px-2 text-xs`}"
      data-variant="outline" data-size="sm" aria-pressed="${i===n}" hx-post="${e}&${t}=${n}" ${hx}>${o&&s?`<span aria-hidden="true" class="size-3 shrink-0 rounded-full border border-foreground/15" style="background:linear-gradient(135deg,${o} 50%,${s} 50%)"></span>`:``}${r}</button>`).join(``);return`<div class="${a?`space-y-1.5`:`flex flex-wrap items-center gap-1.5`}" role="group" aria-label="${n}">
    <span class="mr-1 block w-12 text-xs font-medium text-muted-foreground">${n}</span>
    ${a?`<div class="grid grid-cols-2 gap-1.5 min-[375px]:grid-cols-4">${o}</div>`:o}
  </div>`}function changeSection(e,t,n){return`<section class="rounded-lg border border-border">
    <h3 class="border-b border-border px-3 py-2.5 text-sm font-semibold">${e}</h3>
    ${t.length?`<ul class="divide-y divide-border px-3">${t.map(e=>`<li class="space-y-1 py-2.5">${e}</li>`).join(``)}</ul>`:`<p class="px-3 py-2.5 text-muted-foreground">${n}</p>`}
  </section>`}function renderLiveGuardRecord(e,t){let n=scanProductCopyGuard({...e,productCopy:t});return changeSection(`04 成稿守门与手改记录`,[`<p class="font-medium ${n.length?`text-destructive`:`text-secondary-foreground`}">实时守门 · ${n.length} 告警</p>`,...n.map(e=>`<p class="font-medium text-destructive">${productFieldLabel(e.fieldKey)} · ${escapeHtml(e.excerpt)}</p>
      <p class="text-muted-foreground">${escapeHtml(e.reason)}</p>`),...(e.productGuardHistory??[]).map(e=>`<p class="font-medium">${productFieldLabel(e.field)} · ${escapeHtml(e.excerpt)}</p>
      <p class="text-muted-foreground">${e.replacement===void 0?`已拦截润色候选`:e.replacement?`已换为 ${escapeHtml(e.replacement)}`:`已清空命中字段`}</p>`),...(t.userEditedFields??[]).map(e=>`<p class="font-medium">手改 · ${productFieldLabel(e)}</p>
      <p class="text-muted-foreground">${escapeHtml(readProductField(t,e)||`已清空`)}</p>`)],``)}function renderChangeLog(e,t,n){let r=(t,n,r)=>store.isStepUnlocked(e,t)?`<a data-right-panel-jump class="font-medium text-primary underline-offset-4 hover:underline"
      href="#/workbench/${escapeHtml(e.id)}/${t}" hx-get="/hx/workbench/${escapeHtml(e.id)}/${t}${r?`?tab=`+r:``}" ${hx}>${n}</a>`:`<span class="text-muted-foreground">完成前序步骤后可处理</span>`,i=e.facts.filter(e=>e.kind===`conflict`&&e.selectedOption),a=normalizeProductInsights(e.insights).filter(e=>e.enabled),o=[...n.adLaw,...n.cultural];return`
    ${changeSection(`01 事实拍板`,[...i.map(e=>`<p class="font-medium">${escapeHtml(e.label)} · ${escapeHtml(factDecision(e))}</p>
        <p class="text-muted-foreground">${escapeHtml(e.source)}</p>`),...n.pendingFacts.map(e=>`<p class="font-medium">${escapeHtml(e.label)} · 待拍板</p>
        <p class="text-muted-foreground">${escapeHtml(e.source)}</p>${r(`materials`,`去拍板`)}`)],`暂无待拍板事实或冲突记录`)}
    ${changeSection(`02 知乎语境改写`,a.map(e=>{let t=e.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:zhihuSearchUrl(e.term+` 出海 英文`),n=e.sourceMode??`seed`;return`<p class="font-medium">${escapeHtml(e.term)}</p>
        <p>${escapeHtml(e.literal)} → ${escapeHtml(e.localized)}</p>
        <p class="text-muted-foreground">${escapeHtml(e.reason)}</p>
        <span class="rounded bg-secondary px-1.5 py-0.5 text-secondary-foreground">${sourceLabels[n]}</span>
        <a href="${escapeHtml(t)}" target="_blank" rel="noopener noreferrer" class="ml-1 text-primary hover:underline">${n===`live`||n===`cache`?`查看知乎依据`:`知乎相关检索`} ↗</a>`}),`暂无启用的知乎转译`)}
    ${changeSection(`03 法规与礼节拦截`,[...o.flatMap(e=>{let t=chosenTreatment(e);return t?[`<p class="font-medium">${escapeHtml(e.title)} · ${escapeHtml(t.label)}</p>
          ${t.preview?`<p>${escapeHtml(t.preview)}</p>`:``}
          <p class="text-muted-foreground">${escapeHtml(e.location)} · ${escapeHtml(e.reason)}</p>`]:[]}),...n.blockers.map(e=>`<p class="font-medium text-destructive">${escapeHtml(e.title)} · 阻断未解除</p>
        <p class="text-muted-foreground">${escapeHtml(e.location)} · ${escapeHtml(e.reason)}</p>
        ${r(`review`,`去处理`,`dimension`in e?`customs`:`adlaw`)}`)],`暂无已选改写或未解除阻断项`)}
    <div data-live-guard-record>${renderLiveGuardRecord(e,t)}</div>`}function renderProductLivePanel(e,t,n){let r=t!==`content`||!e.productCopy,i=r?assembleProductCopy(e,{preserveUserEdits:!0}):e.productCopy,a=readProductExportReview(e),o=escapeHtml(e.id),s=`/hx/workbench/${o}/product`,c=`?step=${t}&tab=${n}`;return`
    <div class="flex shrink-0 items-center gap-2 border-b border-border px-3 py-2.5 sm:px-4">
      <div role="tablist" aria-label="实时预览" class="grid min-w-0 flex-1 grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        ${[[`poster`,`实时海报`],[`changes`,`改动留痕`]].map(([e,t])=>`<button type="button"
          id="live-tab-${e}" data-live-tab="${e}" role="tab" aria-controls="live-panel-${e}"
          aria-selected="${e===`poster`}" tabindex="${e===`poster`?0:-1}"
          class="min-h-8 cursor-pointer rounded-md px-2 text-sm font-medium text-muted-foreground hover:text-foreground aria-selected:bg-secondary aria-selected:text-secondary-foreground">${t}</button>`).join(``)}
      </div>
      <button type="button" id="workspace-right-dismiss" data-right-panel-close
        class="btn xl:hidden" data-variant="ghost" data-size="icon-sm" aria-label="关闭实时预览">${icon(`x`)}</button>
    </div>
    <div id="workspace-right-scroll" role="region" aria-label="海报与改动记录" tabindex="0" class="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      <div id="live-panel-poster" role="tabpanel" aria-labelledby="live-tab-poster" class="space-y-3 p-3 sm:p-4">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs" aria-live="polite">
          <span class="font-medium text-secondary-foreground">${r?`草稿预览 · 随步骤实时更新`:`成稿模式`}</span>
          ${a.pendingFacts.length?`<span class="text-muted-foreground">含 ${a.pendingFacts.length} 项待拍板</span>`:``}
          ${a.blockers.length?`<span class="text-destructive">含 ${a.blockers.length} 项阻断红线</span>`:``}
        </div>
        <div class="flex flex-wrap gap-1.5">
          <input id="product-image-file" type="file" accept="image/png,image/jpeg,image/webp" class="sr-only" tabindex="-1" aria-label="上传产品图文件"
            data-refresh-url="/hx/workbench/${o}/${t}?tab=${n}" onchange="window.zbUploadProductImage?.('${o}', this)">
          <button type="button" id="product-image-pick" ${button} onclick="document.getElementById('product-image-file')?.click()">${i.productImageDataUrl?`更换产品图`:`上传产品图`}</button>
          ${i.productImageDataUrl?`<button type="button" ${button} hx-post="${s}/image/clear${c}" ${hx}>移除产品图</button>`:``}
          <button type="button" ${button} onclick="window.zbDownloadText?.('${o}-poster.svg', document.getElementById('live-poster-canvas')?.innerHTML || '')">下载 SVG</button>
          <button type="button" class="btn h-8" data-size="sm" onclick="window.zbDownloadPosterPng?.('${o}-poster.png', document.getElementById('live-poster-canvas')?.innerHTML || '')">${icon(`download`,`size-3.5`)} 下载 PNG</button>
          <button type="button" ${button} onclick="window.zbDownloadPosterPdf?.('${o}-poster.pdf', document.getElementById('live-poster-canvas')?.innerHTML || '', '${i.posterRatio}')">下载 PDF</button>
        </div>
        <div class="space-y-1.5">
          ${control(s+`/poster`+c,`ratio`,`画幅比例`,productPosterRatios,i.posterRatio)}
          ${control(s+`/poster`+c,`theme`,`风格`,productPosterThemes,i.posterTheme)}
          ${control(s+`/poster`+c,`layout`,`版式`,productPosterLayouts,i.posterLayout??`split-visual`)}
        </div>
        <figure class="rounded-lg border border-border bg-muted p-2">
          <div id="live-poster-canvas" class="grid w-full place-items-center [&>svg]:block [&>svg]:h-auto [&>svg]:w-full">
            ${buildProductPosterSvg(i,`live-poster`)}
          </div>
        </figure>
      </div>
      <div id="live-panel-changes" role="tabpanel" aria-labelledby="live-tab-changes" hidden
        class="space-y-3 p-3 text-xs [overflow-wrap:anywhere] sm:p-4">
        ${renderChangeLog(e,i,a)}
      </div>
    </div>`}var PRODUCT_FILE_ACCEPT=`.srt,.md,.txt,.csv,.docx,.pdf`,MAX_BYTES=20971520,MAX_TEXT_CHARS=2e5;function describe(e){return{name:e.name,size:e.size>=1024?(e.size/1024).toFixed(1)+` KB`:e.size+` B`,type:e.name.includes(`.`)?e.name.split(`.`).at(-1).toUpperCase():`文件`,content:``,bytes:e.size}}function offline(e){let t=e.type===`PDF`?`扫描件或离线模式无法直接读取 PDF，请粘贴文字补录`:`文档解析服务暂不可用，请粘贴 Word 正文补录`;return{...e,status:`unsupported`,note:t}}async function readText(e,t){try{let n=new TextDecoder(`utf-8`,{fatal:!0}).decode(await e.arrayBuffer());if(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffd]/.test(n))throw Error(`binary`);if(!n.trim())return{...t,status:`unsupported`,note:`文件里没有读到文字，请粘贴补录`};let r=n.length>MAX_TEXT_CHARS?`已读取前 20 万字符，可补录剩余内容`:void 0;return{...t,content:n.slice(0,MAX_TEXT_CHARS),status:`parsed`,note:r}}catch{return{...t,status:`failed`,note:`文件无法以 UTF-8 读取，请另存为 UTF-8 或粘贴补录`}}}function readBase64(e){return new Promise((t,n)=>{let r=new FileReader;r.onload=()=>t(String(r.result).split(`,`,2)[1]??``),r.onerror=()=>n(r.error),r.readAsDataURL(e)})}async function parseProductFiles(e,t=[]){let n=e.reduce((e,t)=>e+t.size,0)+t.reduce((e,t)=>e+(t.bytes??0),0);if(e.length+t.length>10||n>MAX_BYTES)throw Error(`一次最多上传 10 份文件，总大小不能超过 20 MiB`);let r=e.map(describe),i=[];if(await Promise.all(e.map(async(e,t)=>{let n=r[t];if([`MD`,`TXT`,`CSV`,`SRT`].includes(n.type))r[t]=await readText(e,n);else if([`PDF`,`DOCX`].includes(n.type))try{i.push({index:t,name:e.name,content_b64:await readBase64(e)})}catch{r[t]={...n,status:`failed`,note:`无法读取文件，请重新选择或粘贴补录`}}else r[t]={...n,status:`unsupported`,note:`暂不支持此文件格式，请粘贴补录`}})),!i.length)return r;try{let e=await fetch(`/api/product/parse-files`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({files:i.map(({name:e,content_b64:t})=>({name:e,content_b64:t}))}),signal:AbortSignal.timeout(18e3)});if(!e.ok)throw Error(`parse service unavailable`);let t=await e.json();if(!t.ok||t.files?.length!==i.length)throw Error(`invalid parse response`);i.forEach(({index:e},n)=>{let i=t.files[n];r[e]={...r[e],status:i.status,note:i.note,content:i.status===`parsed`?i.content.slice(0,MAX_TEXT_CHARS):``}})}catch{for(let{index:e}of i)r[e]=offline(r[e])}return r}var target$2=`hx-target="#main-view" hx-swap="innerHTML"`,outline=`class="btn" data-variant="outline" data-size="xs"`;function renderSource(e,t){let n=!!(t.status&&t.status!==`parsed`);return`
    <div class="py-3 first:pt-0 last:pb-0">
      <div class="flex items-center gap-3">
        <span class="badge size-9 shrink-0 justify-center rounded-md ${n?`border-destructive/40 text-destructive`:`bg-secondary text-secondary-foreground`}" data-variant="outline">${escapeHtml(t.type)}</span>
        <div class="min-w-0 flex-1">
          <div class="break-words text-sm font-medium" title="${escapeHtml(t.name)}">${escapeHtml(t.name)}</div>
          <div class="text-xs text-muted-foreground">${escapeHtml(t.type)} · ${escapeHtml(t.size)} ·
            <span class="${n?`text-destructive`:``}">${n?`无法读出文字`:`已解析`}</span>
          </div>
        </div>
      </div>
      ${t.note&&!n?`<p class="mt-1.5 text-xs text-muted-foreground">${escapeHtml(t.note)}</p>`:``}
      ${n?`
        <details class="mt-1.5 text-xs">
          <summary class="w-fit cursor-pointer rounded border border-border px-2 py-1 font-medium text-primary">粘贴补录</summary>
          ${t.note?`<p class="mt-1.5 text-muted-foreground">${escapeHtml(t.note)}</p>`:``}
          <form hx-post="${e}/sources/${encodeURIComponent(t.id)}/paste" ${target$2} class="mt-2 space-y-2">
            <textarea class="textarea w-full" name="text" rows="4" maxlength="200000" required aria-label="补录 ${escapeHtml(t.name)} 正文" placeholder="粘贴文件正文"></textarea>
            <button type="submit" ${outline}>保存补录</button>
          </form>
        </details>`:``}
    </div>`}function renderConflict(e,t){let n=`${e}/facts/${encodeURIComponent(t.id)}/decide`;return`
    <div class="space-y-2">
      <h4 class="text-sm font-semibold">${escapeHtml(t.label)}</h4>
      <div class="flex flex-wrap gap-2">
        ${(t.options??[]).map(e=>{let r=t.selectedOption===e.id;return`<form hx-post="${n}" ${target$2} class="min-w-36 flex-1">
            <input type="hidden" name="optionId" value="${escapeHtml(e.id)}">
            <button type="submit" aria-pressed="${r}" title="${escapeHtml(e.value||e.label)}" class="flex h-full w-full cursor-pointer items-start gap-2 rounded-lg border px-3 py-2 text-left text-sm hover:border-primary focus-visible:outline-2 focus-visible:outline-primary
              ${r?`border-primary bg-secondary/50`:`border-border`}">
              <span aria-hidden="true" class="mt-1 size-3.5 shrink-0 rounded-full border ${r?`border-4 border-primary`:`border-muted-foreground/60`}"></span>
              <span class="min-w-0 break-words">
                <span class="block font-medium">${escapeHtml(e.label)}${e.recommended?` <span class="text-secondary-foreground">· 推荐</span>`:``}</span>
                ${e.value&&e.value!==e.label&&e.label===`照实写计划中`?`<span class="block text-xs">${escapeHtml(e.value)}</span>`:``}
                ${e.source&&e.value?`<span class="block text-xs text-muted-foreground">${escapeHtml(e.source)}</span>`:``}
              </span>
            </button>
          </form>`}).join(``)}
        <details class="min-w-16 rounded-lg border p-2 text-xs ${t.selectedOption===`custom`?`border-primary bg-secondary/50`:`border-border`}">
          <summary class="cursor-pointer font-medium">${t.selectedOption===`custom`?`已自填`:`自填`}</summary>
          ${t.selectedOption===`custom`&&t.customValue?`<p class="mt-1 max-w-48 break-words">${escapeHtml(t.customValue)}</p>`:``}
          <form hx-post="${n}" ${target$2} class="mt-2 flex flex-wrap gap-2">
            <input type="hidden" name="optionId" value="custom">
            <input type="text" class="input min-w-0 max-w-48" aria-label="自填 ${escapeHtml(t.label)}" name="customValue" required maxlength="300" value="${escapeHtml(t.customValue??``)}">
            <button type="submit" ${outline}>保存</button>
          </form>
        </details>
      </div>
    </div>`}function renderSpecs(e,t){let n=t.filter(e=>e.status===`confirmed`).length;return`
    <div class="surface-card rounded-xl px-3 py-3 sm:px-4">
      <div class="flex flex-wrap items-center justify-between gap-2 pb-2">
        <h3 class="text-sm font-semibold">明确规格事实</h3>
        <div class="flex items-center gap-2 text-xs text-muted-foreground">
          <span>已确认 ${n}/${t.length}</span>
          <button type="button" hx-post="${e}/facts/confirm-all" ${target$2} ${outline} ${n===t.length?`disabled`:``}>一键全部确认</button>
        </div>
      </div>
      ${t.length?``:`<p class="py-2 text-sm text-muted-foreground">上传规格资料或手动新增事实。</p>`}
      ${t.map(t=>{let n=`${e}/facts/${encodeURIComponent(t.id)}`;return`
          <div class="flex items-start gap-2 border-t border-border py-1.5 text-sm">
            <div class="min-w-0 flex-1 break-words">
              <p><strong class="font-medium">${escapeHtml(t.label)}：</strong>${escapeHtml(t.value)}</p>
              ${t.quote?`<details class="text-xs text-muted-foreground">
                <summary class="cursor-pointer">${escapeHtml(t.source)}</summary>
                <p class="mt-1 whitespace-pre-wrap">${escapeHtml(t.quote)}</p>
              </details>`:`<p class="text-xs text-muted-foreground">${escapeHtml(t.source)}</p>`}
            </div>
            <button type="button" hx-post="${n}/toggle" ${target$2} class="badge cursor-pointer"
              aria-label="${t.status===`confirmed`?`撤销确认`:`确认`} ${escapeHtml(t.label)}"
              data-variant="${t.status===`confirmed`?`secondary`:`outline`}">${t.status===`confirmed`?`已确认`:`确认`}</button>
            <button type="button" hx-post="${n}/delete" ${target$2} class="btn text-muted-foreground" data-variant="ghost" data-size="icon-xs" aria-label="删除 ${escapeHtml(t.label)}">${icon(`trash`,`size-3.5`)}</button>
          </div>`}).join(``)}
      <form hx-post="${e}/facts/add" ${target$2} class="grid gap-2 border-t border-border pt-2 sm:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <input name="label" type="text" required placeholder="事实名称" aria-label="事实名称" class="input w-full text-sm">
        <input name="value" type="text" required placeholder="可核验的规格或说明" aria-label="规格或说明" class="input w-full text-sm">
        <button type="submit" class="btn" data-variant="outline" data-size="sm">新增事实</button>
      </form>
    </div>`}function renderProductMaterialsStep(e){let t=`/hx/workbench/`+encodeURIComponent(e.id),n=e.facts.filter(e=>e.kind===`conflict`),r=e.facts.filter(e=>e.kind===`unverified_claim`),i=n.filter(e=>!e.selectedOption).length;return`
    <div class="grid gap-6 lg:grid-cols-12">
      <aside class="min-w-0 space-y-3 lg:col-span-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="text-base font-semibold">原始素材 · ${e.sources.length} 份</h2>
          <label class="btn cursor-pointer text-primary focus-within:outline-2 focus-within:outline-primary" data-variant="outline" data-size="xs">
            ${icon(`plus`,`size-3.5`)} 追加文件
            <input type="file" class="sr-only" multiple accept="${PRODUCT_FILE_ACCEPT}" onchange="window.zbAppendProjectFiles?.('${encodeURIComponent(e.id)}', this)">
          </label>
        </div>
        <p class="text-xs text-muted-foreground">支持 .pdf、.docx、.md、.txt、.csv、.srt</p>
        <div class="surface-card divide-y divide-border rounded-xl p-3.5">
          ${e.sources.length?e.sources.map(e=>renderSource(t,e)).join(``):`<p class="text-sm text-muted-foreground">添加产品规格、工程笔记或营销初稿。</p>`}
        </div>
      </aside>

      <section class="min-w-0 space-y-3 lg:col-span-8">
        <h2 class="text-base font-semibold">核心事实与设定核验</h2>
        ${n.length?`<div class="surface-card space-y-2.5 rounded-xl p-3 sm:p-3.5">
          <h3 class="text-sm font-semibold">待拍板冲突与计划项（${i} 项）</h3>
          ${n.map(e=>renderConflict(t,e)).join(``)}
        </div>`:``}
        ${renderSpecs(t,e.facts.filter(isSpecification))}
        ${r.length?`<details class="rounded-lg border border-border bg-muted/40 px-3 py-2.5 text-xs">
          <summary class="cursor-pointer break-words font-medium">已隔离的无依据营销宣称（${r.length} 项，将在 03 排查拦截）<span class="font-normal text-muted-foreground"> · ${r.slice(0,2).map(e=>escapeHtml(e.label.slice(0,48))).join(` · `)}</span></summary>
          <ul class="mt-2 divide-y divide-border">
            ${r.map(e=>`<li class="space-y-1 break-words py-2">
              <p class="font-medium">${escapeHtml(e.label)}</p>
              <p class="text-muted-foreground">${escapeHtml(e.source)} · ${escapeHtml(e.why??``)}</p>
              ${e.quote&&e.quote!==e.label?`<p class="text-muted-foreground">${escapeHtml(e.quote)}</p>`:``}
            </li>`).join(``)}
          </ul>
        </details>`:``}
      </section>
    </div>`}var target$1=`hx-target="#main-view" hx-swap="innerHTML"`,labels={live:`知乎实检`,cache:`本地缓存`,seed:`知乎检索`,ai_inferred:`AI 语境推断`,custom:`自定义术语`};function renderProductInsightsStep(e){let t=`/hx/workbench/`+escapeHtml(e.id)+`/insights`,n=normalizeProductInsights(e.insights);return`
    <section class="space-y-4">
      <header class="flex flex-wrap items-center justify-between gap-2 pb-1">
        <h2 class="text-lg font-semibold">知乎语境转译规则</h2>
        <span class="text-sm font-medium tabular-nums">已启用 ${n.filter(e=>e.enabled).length}/${n.length}</span>
      </header>
      ${n.map(e=>{let n=t+`/`+encodeURIComponent(e.id),r=e.zhihuUrl&&/^https:\/\/(?:[\w-]+\.)*zhihu\.com\//i.test(e.zhihuUrl)?e.zhihuUrl:zhihuSearchUrl(e.term+` 出海 英文`),i=e.sourceMode??`seed`;return`<article class="surface-card space-y-2.5 rounded-xl px-4 py-3" data-source-mode="${i}">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex min-w-0 flex-wrap items-center gap-2">
              <h3 class="break-words text-base font-semibold">${escapeHtml(e.term)}</h3>
              <span class="badge" data-variant="${e.enabled?`secondary`:`outline`}">${e.enabled?`已启用`:`已停用`}</span>
              <span class="badge text-muted-foreground" data-variant="outline">${labels[i]}</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button type="button" hx-post="${n}/toggle" ${target$1} class="btn" data-variant="outline" data-size="xs">${e.enabled?`停用`:`启用`}</button>
              <button type="button" hx-post="${n}/delete" ${target$1} class="btn" data-variant="ghost" data-size="icon-xs"
                aria-label="删除 ${escapeHtml(e.term)}">${icon(`trash`,`size-4`)}</button>
            </div>
          </div>
          <div class="grid gap-2 sm:grid-cols-2">
            <div class="min-w-0 rounded-lg border border-transparent bg-muted px-3 py-2">
              <span class="text-xs font-medium text-muted-foreground">常见直译</span>
              <p class="break-words text-sm text-muted-foreground line-through">${escapeHtml(e.literal)}</p>
            </div>
            <div class="min-w-0 rounded-lg border border-primary/25 bg-secondary/50 px-3 py-2">
              <span class="text-xs font-semibold text-secondary-foreground">本地化表达</span>
              <p class="break-words text-sm font-semibold">${escapeHtml(e.localized)}</p>
            </div>
          </div>
          <div class="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs">
            <p class="min-w-0 break-words text-muted-foreground">原因 · ${escapeHtml(e.reason)}${e.factRef?` · `+escapeHtml(e.factRef):``}</p>
            <a class="font-medium text-primary hover:underline" href="${escapeHtml(r)}" target="_blank" rel="noopener noreferrer">
              ${i===`cache`||i===`live`?`查看知乎词条`:`知乎站内检索`} ↗
            </a>
          </div>
        </article>`}).join(``)||`<p class="surface-card rounded-xl p-4 text-sm text-muted-foreground">补充产品资料后可提取术语，也可以手动添加规则。</p>`}
      <form class="surface-card space-y-2.5 rounded-xl p-3.5" hx-post="${t}/add" ${target$1}>
        <h3 class="text-sm font-semibold">新增自定义转译规则</h3>
        <div class="grid items-end gap-3 sm:grid-cols-[1fr_1.1fr_1.35fr_auto]">
          <label class="min-w-0 space-y-1 text-xs font-medium">中文术语
            <input name="term" required maxlength="100" class="input h-8 w-full" placeholder="例如：高刷屏" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-medium">常见直译
            <input name="literal" maxlength="300" class="input h-8 w-full" placeholder="例如：High refresh rate screen" />
          </label>
          <label class="min-w-0 space-y-1 text-xs font-medium">本地化表达
            <input name="localized" required maxlength="400" class="input h-8 w-full" placeholder="例如：High-refresh display" />
          </label>
          <button class="btn" data-variant="outline" data-size="sm" type="submit">添加规则</button>
        </div>
      </form>
    </section>`}var target=`hx-target="#main-view" hx-swap="innerHTML"`;function findingCard(e,t,n){let r=`/hx/workbench/`+escapeHtml(e.id)+`/review/`+n+`/`+encodeURIComponent(t.id),i=`category`in t&&t.category===`numeric_guard`,a=t.severity===`blocker`&&!t.selectedOption,o=`clause`in t?t.clause:t.dimension;return`<article class="rounded-xl border bg-card p-4 ${a?`border-destructive/40`:`border-border`}">
    <div class="flex flex-wrap items-center gap-2">
      <span class="badge ${a?`bg-destructive text-white`:``}"
        data-variant="${a?`default`:`secondary`}">
        ${i?`数值守门 · `+(t.selectedOption?`已应用`:`待处理`):a?`阻断发布`:t.selectedOption?`已应用`:`待处理`}
      </span>
      <span class="badge font-mono" data-variant="secondary">${escapeHtml(o)}</span>
      <span class="text-xs text-muted-foreground">${escapeHtml(t.location)}</span>
    </div>
    <h3 class="mt-3 break-words text-base font-semibold">${escapeHtml(t.title)}</h3>
    <p class="mt-1 break-words text-sm text-muted-foreground">命中原文 · ${escapeHtml(t.excerpt)}</p>
    <p class="mt-1 break-words text-xs text-muted-foreground">${escapeHtml(t.reason)}</p>
    <a class="mt-1.5 inline-block text-xs font-medium text-primary hover:underline" href="${escapeHtml(productFindingLink(e,t))}" target="_blank" rel="noopener noreferrer">
      ${n===`adlaw`?`查看知乎合规检索`:`查看知乎礼节检索`} ↗
    </a>
    <div class="mt-3 grid gap-2.5 sm:grid-cols-2">
      ${t.options.map(e=>{let n=t.selectedOption===e.id;return`<button type="button" aria-pressed="${n}" hx-post="${r}?option=${encodeURIComponent(e.id)}" ${target}
          class="flex min-w-0 cursor-pointer items-start gap-2.5 rounded-lg border p-3 text-left hover:border-primary focus-visible:outline-2 focus-visible:outline-primary
          ${n?`border-primary bg-secondary/50`:`border-border bg-card`}">
          <span aria-hidden="true" class="mt-0.5 size-4 shrink-0 rounded-full border ${n?`border-4 border-primary`:`border-muted-foreground/60`}"></span>
          <span class="min-w-0 break-words">
            <span class="block text-sm font-medium">${escapeHtml(e.label)}</span>
            ${e.preview?`<span class="mt-1 block text-xs text-muted-foreground">`+escapeHtml(e.preview)+`</span>`:``}
          </span>
        </button>`}).join(``)}
    </div>
  </article>`}function renderProductReviewStep(e,t){let{adLaw:n,cultural:r}=scanProductCompliance(e),i=e=>e.filter(e=>!e.selectedOption).length,a=[...n,...r].filter(e=>e.severity===`blocker`&&!e.selectedOption).length,o=`/hx/workbench/`+escapeHtml(e.id)+`/review`,s=t===`adlaw`?n:r,c=[[`adlaw`,`当地广告法排查`,n.length],[`customs`,`当地礼节习俗排查`,r.length]],l=[[`广告法与数值待处理`,i(n)+`/`+n.length],[`礼节风俗待处理`,i(r)+`/`+r.length],[`未解除阻断项`,a]],u=e.market===`US`&&e.productCopy?[e.productCopy.subheadline,...e.productCopy.bullets].join(` `).match(/(?:\d+(?:\.\d+)?)\s*ft\b/i)?.[0]:void 0;return`
    <section class="space-y-4">
      <dl class="surface-card grid grid-cols-3 divide-x divide-border rounded-xl py-2.5">
        ${l.map(([e,t])=>`<div class="px-2 py-1 sm:px-5">
          <dt class="text-xs font-medium sm:text-sm">${e}</dt>
          <dd class="text-xl font-semibold tabular-nums sm:text-2xl ${typeof t==`number`&&t>0?`text-destructive`:``}">${t}</dd>
        </div>`).join(``)}
      </dl>
      <div class="flex flex-wrap items-center justify-between gap-2.5">
        <div role="group" aria-label="排查类别" class="inline-flex flex-wrap gap-0.5 rounded-lg bg-muted p-0.5">
          ${c.map(([e,n,r])=>`
            <button type="button" hx-get="${o}?tab=${e}" ${target} aria-pressed="${t===e}"
              class="cursor-pointer rounded-md px-3 py-1.5 text-sm focus-visible:outline-2 focus-visible:outline-primary
              ${t===e?`bg-card font-semibold text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}">
              ${n} (${r})
            </button>`).join(``)}
        </div>
        <div class="flex flex-wrap items-center gap-2.5">
          <span class="text-xs text-muted-foreground">适用 · ${escapeHtml(PRODUCT_MARKET_FRAMEWORK[e.market])}</span>
          <button type="button" hx-post="${o}/rescan?tab=${t}" ${target}
            class="btn" data-variant="outline" data-size="sm">重新扫描当前内容</button>
        </div>
      </div>

      <div class="space-y-3">
        ${s.map(n=>findingCard(e,n,t)).join(``)||`<p class="surface-card rounded-xl p-5 text-sm text-muted-foreground">当前内容未命中此类排查规则。</p>`}
      </div>

      <ul aria-label="五维礼节状态" class="surface-card bottom-3 z-10 flex flex-wrap items-center justify-between gap-y-2 divide-x divide-border rounded-xl py-2 text-xs lg:sticky">
        ${CULTURAL_DIMS.map(e=>{let t=r.filter(t=>t.dimension===e),n=i(t),a=e===`度量衡习惯`&&u?` · 美区已补 `+escapeHtml(u):``;return`<li class="grow px-3 text-center">${e}<span class="${n?`text-secondary-foreground`:`text-muted-foreground`}">${n?` · `+n+` 待处理`:t.length&&!a?` · 已处理`:``}${a}</span></li>`}).join(``)}
      </ul>
    </section>`}function confirmProductRisk(e){let t=`仍有 `+e+` 项阻断发布红线尚未选定方案，是否带风险标记继续生成成品？`;if(typeof HTMLDialogElement>`u`||!HTMLDialogElement.prototype.showModal)return Promise.resolve(window.confirm(t));if(document.getElementById(`product-risk-dialog`))return Promise.resolve(!1);let n=document.createElement(`dialog`);return n.id=`product-risk-dialog`,n.setAttribute(`aria-labelledby`,`product-risk-title`),n.className=`m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-border bg-card p-5 text-card-foreground shadow-xl backdrop:bg-black/45`,n.innerHTML=`
    <h2 id="product-risk-title" class="text-base font-semibold">确认带风险继续</h2>
    <p class="mt-2 text-sm text-muted-foreground">${t}</p>
    <form method="dialog" class="mt-5 flex flex-wrap justify-end gap-2">
      <button class="btn" data-variant="outline" data-size="sm" value="stay" autofocus>留在这里处理</button>
      <button class="btn" data-variant="primary" data-size="sm" value="proceed">带风险继续</button>
    </form>`,document.body.append(n),new Promise(e=>{n.addEventListener(`close`,()=>{e(n.returnValue===`proceed`),n.remove()},{once:!0}),n.showModal()})}var STEPS=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}];function zhihuLinkHref(e,t){return e&&/^https?:\/\//.test(e)?e:`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t)}`}var MARKETS=[`US`,`GCC`,`JP`,`EU`],TONES=[`克制专业`,`强冲突快节奏`,`高转化口播`,`自然生活化`];function renderMaterialsStep(e){let t=e.facts.filter(e=>e.status===`confirmed`).length;return`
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
  `}function renderWorkbench(e,t,n){let r=store.get(e),i=r.scenario===`product`&&t===`materials`,a=i?r.facts.filter(isFactPending).length:store.openCount(r),o=a?`待处理 ${a}`:`可导出`;i&&!a&&(o=`资料已核验`,!r.sources.length&&r.facts.every(e=>e.source===`项目配置`)?o=`待添加资料`:r.sources.some(e=>e.status&&e.status!==`parsed`)&&(o=`待补录素材`));let s=STEPS[STEPS.findIndex(e=>e.key===t)+1],c=SCENARIO_META[r.scenario],l=s?.key===`content`?r.scenario===`drama`?`双语字幕`:`文案与海报`:s?.label,u=``;if(t===`materials`)u=r.scenario===`product`?renderProductMaterialsStep(r):renderMaterialsStep(r);else if(t===`insights`)u=r.scenario===`product`?renderProductInsightsStep(r):renderInsightsStep(r);else if(t===`content`)u=r.scenario===`drama`?renderDramaContent(r):renderProductContentStep(r);else{let e=n?.reviewTab??`adlaw`;u=r.scenario===`product`?renderProductReviewStep(r,e):renderReviewStep(r,e)}let d=`
    <div class="px-4 sm:px-6">
      <div class="flex h-16 items-center justify-between gap-2">
        <div class="flex min-w-0 items-center gap-2">
          ${workspaceMenuButton()}
          <div class="flex min-w-0 items-center gap-2">
            <h1 class="min-w-0 truncate text-base font-semibold tracking-tight text-foreground sm:text-xl" title="${escapeHtml(r.name)}">${escapeHtml(r.name)}</h1>
            <span class="badge shrink-0 max-lg:hidden" data-variant="secondary">${c.short}</span>
            <span class="badge shrink-0 max-lg:hidden" data-variant="outline">${o}</span>
          </div>
        </div>
        <div class="flex shrink-0 items-center gap-1.5 sm:gap-2">
          ${r.scenario===`product`?productPreviewToggle():``}
          <button
            type="button"
            hx-get="/hx/modal/export/${r.id}"
            hx-target="#modal-root"
            hx-swap="innerHTML"
            class="btn"
            data-variant="${s?`outline`:`primary`}"
            data-size="sm"
          >
            ${icon(`download`,`size-3.5`)}
            <span class="sr-only sm:not-sr-only">导出交付包</span>
          </button>
          ${s?`<button
                  type="button"
                  onclick="window.zbAdvanceStep?.('${r.id}', '${s.key}')"
                  class="btn"
                  data-variant="primary"
                  data-size="sm"
                >
                  <span>下一步<span class="sr-only sm:not-sr-only">：${l}</span></span>
                  ${icon(`arrowRight`,`size-3.5`)}
                </button>`:``}
        </div>
      </div>
      <div class="flex h-11 items-center justify-between gap-2">
        <div class="flex min-w-0 self-stretch items-stretch gap-1 overflow-x-auto [scrollbar-width:none]" role="tablist" aria-label="工作台四步流程">
          ${STEPS.map(e=>{let n=e.key===t,i=store.isStepUnlocked(r,e.key),a=e.key===`content`?r.scenario===`drama`?`双语字幕`:`文案与海报`:e.label;return i?`
              <button
                type="button"
                role="tab"
                aria-selected="${n}"
                hx-get="/hx/workbench/${r.id}/${e.key}"
                hx-target="#main-view"
                hx-swap="innerHTML"
                class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 px-2.5 first:pl-0 sm:px-3.5 text-sm transition-colors cursor-pointer ${n?`border-primary text-primary font-medium`:`border-transparent text-muted-foreground hover:text-foreground`}"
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
                  class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap border-b-2 border-transparent px-2.5 first:pl-0 sm:px-3.5 text-sm text-muted-foreground/50 cursor-not-allowed select-none"
                >
                  <span class="font-mono text-xs">${e.num}</span>
                  <span>${a}</span>
                </button>`}).join(``)}
        </div>
        <form
          hx-post="/hx/workbench/${r.id}/settings?step=${t}&reviewTab=${n?.reviewTab??`adlaw`}"
          hx-trigger="change"
          hx-target="#main-view"
          hx-swap="innerHTML"
          class="flex shrink-0 items-center gap-1.5 text-xs md:gap-3"
        >
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">目标市场</span>
            <select name="market" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${MARKETS.map(e=>`<option value="${e}" ${r.market===e?`selected`:``}>${MARKET_META[e].label}</option>`).join(``)}
            </select>
          </label>
          <label class="inline-flex items-center gap-1.5 text-muted-foreground">
            <span class="sr-only md:not-sr-only">语气</span>
            <select name="tone" class="select h-8 w-[5.3rem] truncate pr-6 text-xs sm:w-28">
              ${TONES.map(e=>`<option value="${e}" ${r.tone===e?`selected`:``}>${e}</option>`).join(``)}
            </select>
          </label>
        </form>
      </div>
    </div>`;return renderWorkspaceShell({activeProjectId:r.id,step:t,header:d,body:`<section role="tabpanel" class="px-4 py-5 sm:px-6 sm:py-6">${u}</section>`,rightPanel:r.scenario===`product`?renderProductLivePanel(r,t,n?.reviewTab??`adlaw`):void 0})}var VALID_STEPS=[`materials`,`insights`,`content`,`review`];function dispatchHx(e,t,n){let r=new URL(t,`http://localhost`),i=r.pathname,a=r.searchParams;if(e===`GET`&&(i===`/hx/landing`||i===`/hx/home`))return{html:renderLanding()};if(e===`GET`&&(i===`/hx/projects`||i===`/hx/home/projects`)){let e=a.get(`filter`);return{html:renderProjectsPage(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&i===`/hx/modal/close`)return{html:``};if(e===`GET`&&i===`/hx/modal/new-project`)return{html:renderNewProjectModal(a.get(`scenario`)===`drama`?`drama`:`product`)};if(e===`GET`&&i===`/hx/modal/api-settings`)return{html:renderApiSettingsModal()};if(e===`GET`&&i===`/hx/modal/architecture`)return{html:renderArchitectureModal()};let o=i.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&o){let e=a.get(`tab`);if(store.get(o[1]).scenario===`product`)return{html:renderProductExportModal(o[1],e)};let t=e===`compliance`||e===`glossary`?e:`primary`;return{html:renderExportModal(o[1],t)}}if(e===`POST`&&i===`/hx/settings/llm`){let e=n.get(`provider`);return saveLlmConfig({provider:e===`gemini`||e===`openai`?e:`codex-cli`,baseUrl:n.get(`baseUrl`)??``,apiKey:n.get(`apiKey`)??``,model:n.get(`model`)??``}),{html:``,toast:`已保存 AI 引擎配置`,closeModal:!0}}if(e===`POST`&&i===`/hx/projects/reset`)return store.resetDefaults(),{html:renderProjectsPage(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&i===`/hx/projects/create`){let e=n.get(`scenario`)===`drama`?`drama`:`product`,t=n.get(`market`),r=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=[];try{i=JSON.parse(n.get(`filesJson`)??`[]`)}catch{i=[]}let a=store.createProject(n.get(`name`)??``,e,r,n.get(`rawText`)??``,Array.isArray(i)?i:[]);return{html:renderWorkbench(a.id,`materials`),toast:`已创建项目「${a.name}」（共 ${a.sources.length} 份素材，请先核验事实）`,closeModal:!0}}let s=i.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&s)return store.deleteProject(s[1]),{html:renderProjectsPage(`all`),toast:`已删除项目`};let c=i.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&c){let[,e,t]=c,n=VALID_STEPS.includes(t)?t:`materials`,r=store.list().find(t=>t.id===e);if(!r)return{html:renderProjectsPage(),toast:`找不到项目`};let i=store.isStepUnlocked(r,n)?n:`materials`;return{html:renderWorkbench(e,i,{reviewTab:a.get(`tab`)===`customs`?`customs`:`adlaw`}),...i===n?{}:{toast:`请先点击右上角「下一步」由 AI 生成本步骤内容`}}}let l=i.match(/^\/hx\/workbench\/([^/]+)\/(sources|facts)\/([^/]+)\/(paste|decide)$/);if(e===`POST`&&l){let[,e,t,r,i]=l;if(!store.list(`product`).find(t=>t.id===e))return{html:renderProjectsPage(`all`),toast:`找不到产品项目`};let a=t===`sources`&&i===`paste`?store.pasteProductSource(e,r,n.get(`text`)??``):t===`facts`&&i===`decide`&&store.decideProductFact(e,r,n.get(`optionId`)??``,n.get(`customValue`)??``);return{html:renderWorkbench(e,`materials`),toast:a?i===`paste`?`已补录正文并重新提取事实`:`已保存拍板`:`提交未保存，请检查内容后重试`}}let u=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&u)return store.confirmAllFacts(u[1]),{html:renderWorkbench(u[1],`materials`),toast:store.get(u[1]).scenario===`product`?`已确认全部明确规格`:`已一键确认全部事实与设定`};let d=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&d)return store.addFact(d[1],n.get(`label`)??``,n.get(`value`)??``),{html:renderWorkbench(d[1],`materials`),toast:`已新增核验项`};let f=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&f)return store.toggleFact(f[1],f[2]),{html:renderWorkbench(f[1],`materials`),toast:`已更新核验状态`};let p=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&p)return store.deleteFact(p[1],p[2]),{html:renderWorkbench(p[1],`materials`),toast:`已删除该项`};let m=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&m)return store.addInsight(m[1],n.get(`term`)??``,n.get(`literal`)??``,n.get(`localized`)??``,n.get(`reason`)??``),{html:renderWorkbench(m[1],`insights`),toast:`已添加自定义转译规则`};let h=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&h)return store.toggleInsight(h[1],decodeURIComponent(h[2])),{html:renderWorkbench(h[1],`insights`),toast:`已更新规则状态`};let g=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&g)return store.deleteInsight(g[1],decodeURIComponent(g[2])),{html:renderWorkbench(g[1],`insights`),toast:`已删除规则`};let _=i.match(/^\/hx\/workbench\/([^/]+)\/product\/(save|poster|sync|guard\/fix|image\/clear)$/);if(e===`POST`&&_){let[,e,t]=_,r=store.list(`product`).find(t=>t.id===e);if(!r)return{html:renderProjectsPage(),toast:`找不到产品项目`};let i=t===`poster`||t===`image/clear`,o=a.get(`step`)??`content`,s=VALID_STEPS.includes(o)&&store.isStepUnlocked(r,o)?o:`materials`,c=a.get(`tab`)===`customs`?`customs`:`adlaw`;if(!r.productCopy||!i&&!store.isStepUnlocked(r,`content`))return{html:renderWorkbench(e,s,{reviewTab:c}),toast:`请先进入产品成品工作台`};let l;if(t===`save`){let t=Object.fromEntries(productTextFields.flatMap(e=>{let t=n.get(e.replace(`:`,``));return t===null?[]:[[e,t]]}));store.updateProductCopy(e,editProductFields(r.productCopy,t)),l=`已保存文案并重绘海报`}else if(t===`poster`){let t=productPosterRatios.find(([e])=>e===a.get(`ratio`))?.[0],n=productPosterThemes.find(([e])=>e===a.get(`theme`))?.[0],r=productPosterLayouts.find(([e])=>e===a.get(`layout`))?.[0];store.updateProductCopy(e,{...t?{posterRatio:t}:{},...n?{posterTheme:n}:{},...r?{posterLayout:r}:{}})}else if(t===`sync`)store.updateProductCopy(e,assembleProductCopy(r,{preserveUserEdits:a.get(`regenerate`)!==`1`})),l=`已按最新上游规则同步文案`;else if(t===`guard/fix`){let t=fixProductCopy(r,a.get(`id`)??n.get(`id`)??``);if(t){let{copy:n,warning:i}=t;store.updateProductCopy(e,n),store.recordProductGuard(r,[{field:i.fieldKey,excerpt:i.excerpt,replacement:readProductField(n,i.fieldKey)}])}l=t?`已换回安全表达`:`这条告警已更新`}else l=store.setProductImage(e)?`已移除产品图`:`浏览器存储空间不足`;return{html:renderWorkbench(e,i?s:`content`,{reviewTab:c}),toast:l}}let v=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&v){let e=n.get(`zh`)??``,t=(n.get(`en`)??``).trim()||localTranslateLine(e);return store.addDramaCue(v[1],n.get(`speaker`)??``,e,t),{html:renderWorkbench(v[1],`content`),toast:`已新增字幕条`}}let y=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&y)return store.deleteDramaCue(y[1],y[2]),{html:renderWorkbench(y[1],`content`),toast:`已删除字幕条`};let b=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&b)return store.updateDramaCue(b[1],b[2],{timecode:n.get(`timecode`)??void 0,speaker:n.get(`speaker`)??void 0,zh:n.get(`zh`)??void 0,en:n.get(`en`)??void 0}),{html:renderWorkbench(b[1],`content`),toast:`已保存字幕并重算语速`};let x=i.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&x){let e=a.get(`tab`)===`customs`?`customs`:`adlaw`;return store.rescanProject(x[1]),{html:renderWorkbench(x[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let S=i.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&S){let e=store.resolveAdLaw(S[1],S[2],a.get(`option`)??``);return{html:renderWorkbench(S[1],`review`,{reviewTab:`adlaw`}),toast:e.scenario===`product`?`已保存合规处理方案`:`已应用合规方案并同步更新正文`}}let C=i.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&C){let e=store.resolveCultural(C[1],C[2],a.get(`option`)??``);return{html:renderWorkbench(C[1],`review`,{reviewTab:`customs`}),toast:e.scenario===`product`?`已保存礼节处理方案`:`已应用礼节改写并同步更新正文`}}let w=i.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&w){let e=a.get(`step`)??`materials`,t=VALID_STEPS.includes(e)?e:`materials`,r=a.get(`reviewTab`)===`customs`?`customs`:`adlaw`,i=n.get(`market`),o=i===`US`||i===`GCC`||i===`JP`||i===`EU`?i:void 0;return store.updateSettings(w[1],o,n.get(`tone`)??void 0),{html:renderWorkbench(w[1],t,{reviewTab:r}),toast:o?`已切换目标市场为 ${o}，规则已同步`:`已更新语气配置`}}return{html:renderLanding()}}function installHtmxMockAdapter(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
`:super.getAllResponseHeaders()}getResponseHeader(e){return this._isMock?e.toLowerCase()===`content-type`?`text/html; charset=utf-8`:null:super.getResponseHeader(e)}send(t){if(!this._isMock){super.send(t);return}let n=new URLSearchParams;if(typeof t==`string`)for(let[e,r]of new URLSearchParams(t).entries())n.append(e,r);else t instanceof FormData&&t.forEach((e,t)=>{typeof e==`string`&&n.append(t,e)});let r=dispatchHx(this._mockMethod,this._mockUrl,n);queueMicrotask(()=>{Object.defineProperty(this,"readyState",{value:4,configurable:!0}),Object.defineProperty(this,"status",{value:200,configurable:!0}),Object.defineProperty(this,"statusText",{value:`OK`,configurable:!0}),Object.defineProperty(this,"responseText",{value:r.html,configurable:!0}),Object.defineProperty(this,"response",{value:r.html,configurable:!0}),Object.defineProperty(this,"responseURL",{value:new URL(this._mockUrl,window.location.origin).href,configurable:!0}),this.dispatchEvent(new Event(`readystatechange`)),this.dispatchEvent(new ProgressEvent(`load`)),this.dispatchEvent(new ProgressEvent(`loadend`)),r.closeModal&&e.onCloseModal(),r.toast&&e.onToast(r.toast)})}}window.XMLHttpRequest=n}var wait=e=>new Promise(t=>setTimeout(t,e));async function runWithAiTransition(e,t,n){let r=document.getElementById(`ai-loader-root`);if(!r)return n();let i=activeEngineLabel(),a=performance.now();r.innerHTML=`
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
  `;let o=(e,t)=>{let n=document.getElementById(`ai-loader-bar`),i=document.getElementById(`ai-loader-pct`);n&&(n.style.width=`${t}%`),i&&(i.textContent=`${t}%`),r.querySelectorAll(`[data-stage-idx]`).forEach(t=>{let n=Number(t.dataset.stageIdx),r=t.querySelector(`.stage-dot`);n<e?(t.className=`flex items-center gap-2.5 text-muted-foreground transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground`,r.innerHTML=`<svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`)):n===e&&(t.className=`flex items-center gap-2.5 text-foreground font-medium transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border border-primary bg-secondary text-primary`,r.innerHTML=`<span class="size-1.5 rounded-full bg-primary animate-pulse"></span>`))})},s=n(),c=Math.max(260,Math.round(840/Math.max(t.length,1)));for(let e=0;e<t.length;e++)o(e,Math.min(88,Math.round((e+.5)/t.length*85)+10)),await wait(c);let l=await s;o(t.length,100),await wait(performance.now()-a<700?220:140);let u=document.getElementById(`ai-loader-overlay`);return u&&(u.style.opacity=`0`,await wait(160)),r.innerHTML=``,l}function refreshStudio(e){document.querySelector(`[data-product-studio]`)?.getAttribute(`data-product-studio`)===e&&htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`})}function handleProductEdit(e){let t=e.target;if(!(t instanceof HTMLInputElement||t instanceof HTMLTextAreaElement))return;let n=productTextFields.find(e=>e===t.dataset.productField),r=t.closest(`[data-product-studio]`);if(!n||!r?.dataset.productStudio)return;let i=store.get(r.dataset.productStudio);if(i.scenario!==`product`||!i.productCopy)return;let a=editProductFields(i.productCopy,{[n]:t.value});store.updateProductCopy(i.id,a);let o=document.getElementById(`live-poster-canvas`);o&&(o.innerHTML=buildProductPosterSvg(a,`live-poster`));let s=document.querySelector(`[data-live-guard-record]`);s&&(s.innerHTML=renderLiveGuardRecord(i,a));let c=r.querySelector(`[data-product-guard]`);if(c){let e=renderProductGuard(i);c.dataset.rendered!==e&&(c.dataset.rendered=e,c.innerHTML=e,htmx.process(c))}let l=t.closest(`[data-trace-group]`);if(a.userEditedFields?.includes(n)){l?.querySelector(`[data-trace-badge]`)?.remove();let e=l?.querySelector(`[data-trace-status]`);e&&(e.textContent=`卖点已手改，请查阅实时守门结果`)}}var rewriteFields=[`headline`,`subheadline`,`cta`],imageJobs=new WeakMap;async function uploadProductImage(e,t,n){let r=store.get(e),i=t.files?.[0];if(r.id!==e||r.scenario!==`product`||!r.productCopy||!i)return;let a=r.productCopy.productImageDataUrl,o=Symbol();imageJobs.set(r,o),t.value=``;try{let s=await encodeProductImage(i);if(imageJobs.get(r)!==o||!t.isConnected||r.productCopy.productImageDataUrl!==a)return;if(!store.setProductImage(e,s)){n(`浏览器存储空间不足，产品图未保存`);return}let c=t.dataset.refreshUrl;c&&htmx.ajax(`get`,c,{target:`#main-view`,swap:`innerHTML`}),n(`已保存产品图并重绘海报`)}catch(e){imageJobs.get(r)===o&&t.isConnected&&n(e instanceof Error&&/[\p{Script=Han}]/u.test(e.message)?e.message:`无法读取产品图，请检查文件格式`)}}async function rewriteProductCopy(e,t){let n=store.get(e);if(n.id!==e||n.scenario!==`product`||!n.productCopy)return;let r=n.productCopy,i=`已检查文案。连接实时 AI 引擎后可润色英文表达`;await runWithAiTransition(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达`,`重新执行实时风控守门`],async()=>{if(hasLiveLlm())try{let t=n.market,a=await callLlmChat(`Polish only the headline, subheadline and CTA for ${MARKET_META[t].label}. Tone: ${n.tone}. Preserve every verified fact, qualification and planned-vs-current distinction. Do not add claims or facts. Return JSON with keys headline, subheadline, cta.`,JSON.stringify({headline:r.headline,subheadline:r.subheadline,cta:r.cta}),400),o=JSON.parse(a?.match(/\{[\s\S]*\}/)?.[0]??`{}`);if(n.market!==t||n.productCopy!==r){i=`文案已更新，请重新发起润色`;return}let s=n.culturalFindings.filter(e=>e.market===t&&e.selectedOption),c={...r},l=[];for(let e of rewriteFields){let t=o?.[e];if(typeof t!=`string`||!t.trim()||/\p{Script=Han}/u.test(t)||r.userEditedFields?.includes(e)||e===`subheadline`&&r.supplementalTraces?.length||e===`headline`&&s.some(e=>e.dimension===`符号数字色彩`)||e===`cta`&&s.some(e=>e.dimension===`幽默与语境`))continue;let a={...c,[e]:t.trim()},u=scanProductCopyGuard({...n,productCopy:a}).find(t=>t.fieldKey===e);u?(l.push({field:e,excerpt:u.excerpt}),i=`守门器拦截了含高风险宣称或不一致参数的润色`):c[e]=a[e]}rewriteFields.some(e=>c[e]!==r[e])&&(store.updateProductCopy(e,c),i.startsWith(`守门器`)||(i=`实时 AI 润色完成并已刷新海报`)),store.recordProductGuard(n,l)}catch{i=`AI 润色未完成，已重新检查文案`}}),refreshStudio(e),t(i)}window.htmx=htmx;var toastTimer;function showToast(e){let t=document.getElementById(`toast-root`);if(!t)return;toastTimer&&window.clearTimeout(toastTimer),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),toastTimer=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=showToast,window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),showToast(`已下载 ${e}`)},window.zbDownloadPosterPng=async(e,t)=>{try{downloadBlob(e,await posterPng(t)),showToast(`已导出高清海报 ${e}`)}catch{showToast(`PNG 渲染失败，请改用 SVG 下载`)}},window.zbDownloadPosterPdf=async(e,t,n)=>{try{downloadBlob(e,await posterPdf(t,n)),showToast(`已导出高清海报 ${e}`)}catch{showToast(`PDF 导出失败，请重试`)}};async function readFilesAsPayloads(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}window.zbChangeUploadScenario=e=>{let t=e.form?.querySelector(`#proj-file-input`);t&&(t.accept=e.value===`drama`?`.srt,.md,.txt,.csv`:PRODUCT_FILE_ACCEPT);let n=e.form?.querySelector(`#proj-file-label`),r=e.form?.querySelector(`#proj-files-json`);n&&r?.value===`[]`&&(n.textContent=`点击选择文件（`+t?.accept+`）`)},window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=Array.from(e.files),n=e.form,r=n?.querySelector(`#proj-scenario`),i=r?.value===`product`,a=document.getElementById(`proj-files-json`),o=document.getElementById(`proj-file-list`),s=document.getElementById(`proj-file-label`),c=document.getElementById(`proj-text`),l=[];try{l=JSON.parse(a?.value||`[]`)}catch{l=[]}let u;if(i){let i=n?.querySelector(`button[type="submit"]`);e.disabled=!0,i&&(i.disabled=!0),r&&(r.disabled=!0),s&&(s.textContent=`正在读取素材…`);try{u=await parseProductFiles(t,l)}catch(e){s&&(s.textContent=`点击选择文件（可继续追加）`),showToast(e instanceof Error?e.message:`无法读取文件`);return}finally{e.disabled=!1,i&&(i.disabled=!1),r&&(r.disabled=!1),e.value=``}if(!e.isConnected)return}else u=await readFilesAsPayloads(e.files);let d=[...l,...u];if(a&&(a.value=JSON.stringify(d)),s&&(s.textContent=`已选择 ${d.length} 份文件（可继续点击追加）`),o&&(o.innerHTML=d.map(e=>`<span class="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">${escapeHtml(e.name)} (${escapeHtml(e.size)})${e.status&&e.status!==`parsed`?` <span title="${escapeHtml(e.note??``)}" class="text-destructive">无法读出文字</span>`:``}</span>`).join(``)),c&&!i){let e=d.map(e=>e.content).filter(Boolean).join(`

`);e&&(c.value=e.slice(0,1e4))}e.value=``,showToast(`已读取 ${u.length} 份文件（共 ${d.length} 份）`)},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=store.get(e).scenario===`product`,r;if(n){t.disabled=!0,showToast(`正在解析素材…`);try{r=await parseProductFiles(Array.from(t.files))}catch(e){showToast(e instanceof Error?e.message:`无法读取文件`);return}finally{t.disabled=!1,t.value=``}if(!store.list(`product`).some(t=>t.id===e))return}else r=await readFilesAsPayloads(t.files);store.appendSources(e,r),t.value=``,(!n||t.isConnected)&&htmx.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML`});let i=r.filter(e=>e.status&&e.status!==`parsed`).length;showToast(i?`已追加 ${r.length} 份素材，${i} 份需要补录`:`已追加 ${r.length} 份素材并提取新事实`)},window.zbAdvanceStep=async(e,t)=>{let n=store.get(e);if(n.scenario===`product`&&t===`content`){let e=productBlockers(n).length;if(e&&!await confirmProductRisk(e))return}let r={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`]},insights:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,n.scenario===`product`?`按术语检索知乎讨论`:`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`]},content:{title:n.scenario===`drama`?`正在生成海外双语 SRT 字幕…`:`正在生成英文广告文案与海报…`,stages:n.scenario===`drama`?[`应用启用中的知乎语境规则`,`优化海外台词节奏与 CPS 语速`,`装配双语时间轴字幕`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`]},review:{title:`正在执行 ${MARKET_META[n.market].short} 双引擎合规排查…`,stages:[`加载 ${MARKET_META[n.market].short} 当地广告法条款`,`执行 5 维礼节与风俗禁忌扫描`,`生成可一键应用的改写方案`]}}[t],i=``;await runWithAiTransition(r.title,r.stages,async()=>{if(t===`insights`&&n.scenario===`product`)await refreshProductInsights(n),store.save();else if(t===`insights`){let t=(await searchZhihuInternal(`${n.name} ${MARKET_META[n.market].short} 出海 翻译 避坑`))[0];if(hasLiveLlm())try{let r=await callLlmChat(`Give 1 concise cultural localization tip in JSON {"term":"...","localized":"...","reason":"..."} (Chinese reason <= 25 chars) for ${MARKET_META[n.market].label}.`,`Project: ${n.name}, Facts: ${n.facts.map(e=>e.value).filter(Boolean).join(`; `).slice(0,240)}`,160);if(r){let n=JSON.parse(r.match(/\{[\s\S]*\}/)?.[0]??r);n.term&&n.localized&&(store.addInsight(e,n.term,n.term,n.localized,n.reason??`实时 AI 语境洞察`,t?.title??`知乎跨文化转译讨论`,t?.url),i=`（已调用 Codex + 知乎站内检索）`)}}catch{}if(t){for(let e of n.insights)e.zhihuUrl||=t.url;store.save()}}else if(t===`review`){if(store.rescanProject(e),n.scenario===`drama`){let t=await searchZhihuInternal(`${n.name} ${MARKET_META[n.market].short} 广告法 合规 风俗 避坑`);t[0]&&(store.attachZhihuToFindings(e,t[0].title,t[0].url),i=`（已配合知乎站内检索标注高风险依据）`)}}else t===`content`&&n.scenario===`product`&&!store.isStepUnlocked(n,`content`)&&store.updateProductCopy(e,assembleProductCopy(n,{preserveUserEdits:!0}));store.unlockStep(e,t)}),htmx.ajax(`get`,`/hx/workbench/${e}/${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已进入下一步${i}`)},window.zbRescanWithAi=async(e,t)=>{await runWithAiTransition(`正在按 ${MARKET_META[store.get(e).market].short} 规则重新扫描…`,[`读取当前最新文案与字幕`,`校验当地广告法条款红线`,`更新 5 维礼节习俗排查清单`],async()=>{store.rescanProject(e)}),htmx.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已完成最新内容合规与礼节扫描`)},document.addEventListener(`input`,handleProductEdit),window.zbUploadProductImage=(e,t)=>uploadProductImage(e,t,showToast),window.zbAiRewriteProduct=e=>rewriteProductCopy(e,showToast),window.zbAiTranslateDrama=async e=>{let t=store.get(e);if(!t.dramaCues||t.dramaCues.length===0)return;let n=!1;await runWithAiTransition(`正在重译 AI 短剧双语字幕…`,[`解析角色语气与情绪冲突`,`按海外观众习惯重构台词`,`校验每条字幕 CPS 阅读速率`],async()=>{if(hasLiveLlm())try{let e=t.dramaCues.map(e=>`${e.index}. ${e.zh}`).join(`
`),r=await callLlmChat(`You are a top short-drama subtitle localizer for ${MARKET_META[t.market].label}. Keep each subtitle punchy (<45 chars). Return one translated English line per input line without numbering.`,e,320);if(r){let e=r.split(`
`).map(e=>e.replace(/^\d+[\.\)]\s*/,``).trim()).filter(Boolean);t.dramaCues.forEach((t,n)=>{e[n]&&(t.en=e[n],t.note=`已由实时 AI 重译`)}),store.save(),n=!0;return}}catch{}t.dramaCues.forEach(e=>{e.en=localTranslateLine(e.zh),e.note=`已由本地语境规则重译`}),store.save()}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(n?`实时 AI 字幕重译完成`:`已由本地规则引擎重译字幕（可在侧边栏「AI 引擎配置」接入 Gemini）`)};function hashToHxUrl(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}var desktopWorkspace=window.matchMedia(`(min-width: 64rem)`),sidebarCollapsed=!1;function syncSidebarCollapse(e){let t=e.querySelector(`[data-workspace-collapse]`);e.toggleAttribute(`data-sidebar-collapsed`,sidebarCollapsed);let n=sidebarCollapsed?`展开侧边栏`:`折叠侧边栏`;t?.setAttribute(`aria-label`,n),t?.setAttribute(`aria-expanded`,String(!sidebarCollapsed)),t&&(t.title=n)}function setWorkspaceDrawer(e,t){let n=e.querySelector(`[data-workspace-main]`),r=e.querySelector(`[data-workspace-drawer-open]`);e.toggleAttribute(`data-drawer-open`,t),n&&(n.inert=t),r?.setAttribute(`aria-expanded`,String(t)),t?window.requestAnimationFrame(()=>{e.hasAttribute(`data-drawer-open`)&&e.querySelector(`button[data-workspace-drawer-close]`)?.focus({preventScroll:!0})}):desktopWorkspace.matches||r?.focus({preventScroll:!0})}desktopWorkspace.addEventListener(`change`,()=>{let e=document.querySelector(`[data-workspace-shell][data-drawer-open]`);e&&setWorkspaceDrawer(e,!1)});var mainView=document.getElementById(`main-view`),desktopPreview=window.matchMedia(`(min-width: 80rem)`),activeLiveTab=`poster`,desktopPreviewOpen=!0;try{desktopPreviewOpen=localStorage.getItem(`zb-right-panel`)!==`closed`,activeLiveTab=localStorage.getItem(`zb-right-panel-tab`)===`changes`?`changes`:`poster`}catch{}var rightPanel=()=>document.getElementById(`workspace-right-panel`),rightScroll=()=>document.getElementById(`workspace-right-scroll`),liveScroll={poster:0,changes:0};function rememberLiveScroll(){let e=rightScroll();e?.getClientRects().length&&(liveScroll[activeLiveTab]=e.scrollTop)}function syncLiveTab(e){for(let t of e.querySelectorAll(`[data-live-tab]`)){let e=t.dataset.liveTab===activeLiveTab;t.setAttribute(`aria-selected`,String(e)),t.tabIndex=e?0:-1;let n=document.getElementById(t.getAttribute(`aria-controls`)??``);n&&(n.hidden=!e)}let t=rightScroll();t&&(t.scrollTop=liveScroll[activeLiveTab])}function setRightPanel(e,t,n=!1){let r=rightPanel();if(!r)return;let i=t&&!desktopPreview.matches;e.toggleAttribute(`data-right-panel-open`,t),e.toggleAttribute(`data-right-panel-enter`,i&&n),i?(r.setAttribute(`role`,`dialog`),r.setAttribute(`aria-modal`,`true`)):(r.removeAttribute(`role`),r.removeAttribute(`aria-modal`));for(let t of e.querySelectorAll(`#workspace-sidebar, [data-workspace-header], #workspace-scroll`))t.inert=i;for(let n of e.querySelectorAll(`[data-right-panel-toggle]`)){n.setAttribute(`aria-expanded`,String(t)),n.hasAttribute(`data-right-panel-open-only`)&&(n.hidden=t);let e=n.querySelector(`[data-right-panel-label]`);e&&(e.textContent=t?`收起预览`:`展开预览`)}t&&syncLiveTab(r)}function closeRightDrawer(e){rememberLiveScroll(),setRightPanel(e,!1),e.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}function selectLiveTab(e,t=!1){let n=rightPanel();if(n){rememberLiveScroll(),activeLiveTab=e;try{localStorage.setItem(`zb-right-panel-tab`,e)}catch{}syncLiveTab(n),t&&document.getElementById(`live-tab-`+e)?.focus({preventScroll:!0})}}desktopPreview.addEventListener(`change`,()=>{let e=rightPanel(),t=e?.closest(`[data-workspace-shell]`);if(!e||!t)return;let n=e.contains(document.activeElement);rememberLiveScroll(),!desktopPreview.matches&&n?closeRightDrawer(t):setRightPanel(t,desktopPreview.matches&&desktopPreviewOpen)});var mainSwaps=new WeakMap,workspaceScroll=()=>document.getElementById(`workspace-scroll`),sidebarScroll=()=>document.getElementById(`workspace-projects`),workbenchTabs=()=>mainView.querySelector(`[data-workspace-header] [role='tablist']`);function revealActiveWorkbenchTab(e=workbenchTabs()){let t=e?.querySelector(`[aria-selected="true"]`);if(!e||!t)return;let n=e.getBoundingClientRect(),r=t.getBoundingClientRect();r.right>n.right?e.scrollLeft+=r.right-n.right:r.left<n.left&&(e.scrollLeft+=r.left-n.left)}window.addEventListener(`resize`,()=>revealActiveWorkbenchTab()),history.scrollRestoration=`manual`,mainView.addEventListener(`htmx:beforeSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==mainView)return;let r=mainView.firstElementChild;rememberLiveScroll();let i=document.activeElement;mainSwaps.set(n,{route:r?.dataset.viewRoute,windowY:window.scrollY,workspaceY:workspaceScroll()?.scrollTop??0,sidebarY:sidebarScroll()?.scrollTop??0,tabsX:workbenchTabs()?.scrollLeft??0,drawerOpen:r?.hasAttribute(`data-drawer-open`)??!1,rightOpen:r?.hasAttribute(`data-right-panel-open`)??!1,rightFocus:i&&rightPanel()?.contains(i)?i.id:void 0})}),mainView.addEventListener(`htmx:afterSwap`,e=>{let{target:t,xhr:n}=e.detail;if(t!==mainView)return;let r=mainSwaps.get(n);mainSwaps.delete(n);let i=mainView.firstElementChild,a=i?.dataset.viewRoute;if(!i||!a)return;let o=`#/${a}`,s=a===r?.route;location.hash!==o&&(!r?.route||s?history.replaceState(null,``,o):history.pushState(null,``,o));let c=workspaceScroll();if(c){syncSidebarCollapse(i),s||a.startsWith(`workbench/`)&&a.split(`/`)[1]===r?.route?.split(`/`)[1]||(liveScroll={poster:0,changes:0});let e=desktopPreview.matches?desktopPreviewOpen:s&&r.rightOpen;if(setRightPanel(i,e),e&&s&&r.rightFocus!==void 0){let e=document.getElementById(r.rightFocus)??document.getElementById(`workspace-right-dismiss`);e?.getClientRects().length&&e.focus({preventScroll:!0})}c.scrollTop=s?r.workspaceY:0;let t=sidebarScroll();t&&(t.scrollTop=r?.sidebarY??0);let n=workbenchTabs();s&&n?n.scrollLeft=r.tabsX:revealActiveWorkbenchTab(n),r?.drawerOpen&&i.querySelector(`[data-workspace-drawer-open]`)?.focus({preventScroll:!0})}window.scrollTo({top:s?r.windowY:0,behavior:`instant`})}),installHtmxMockAdapter({onToast:showToast,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}}),window.addEventListener(`hashchange`,()=>{htmx.ajax(`get`,hashToHxUrl(location.hash),{target:`#main-view`,swap:`innerHTML`})}),mainView.addEventListener(`click`,e=>{let t=e.target;if(t.closest(`[data-theme-toggle]`)){let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}return}let n=t.closest(`[data-landing-section]`)?.dataset.landingSection;if(n){document.getElementById(n)?.scrollIntoView({block:`start`});return}let r=t.closest(`[data-workspace-shell]`);if(r){if(t.closest(`[data-right-panel-toggle]`)){rememberLiveScroll();let e=!r.hasAttribute(`data-right-panel-open`);if(desktopPreview.matches){desktopPreviewOpen=e;try{localStorage.setItem(`zb-right-panel`,e?`open`:`closed`)}catch{}}setRightPanel(r,e,!0),e&&!desktopPreview.matches?document.getElementById(`workspace-right-dismiss`)?.focus({preventScroll:!0}):t.closest(`[data-right-panel-open-only]`)&&r.querySelector(`[data-workspace-header] [data-right-panel-toggle]`)?.focus({preventScroll:!0})}else t.closest(`[data-right-panel-close], [data-right-panel-backdrop]`)||!desktopPreview.matches&&t.closest(`[data-right-panel-jump]`)?closeRightDrawer(r):t.closest(`[data-live-tab]`)?selectLiveTab(t.closest(`[data-live-tab="changes"]`)?`changes`:`poster`):t.closest(`[data-workspace-collapse]`)?(sidebarCollapsed=!sidebarCollapsed,syncSidebarCollapse(r),revealActiveWorkbenchTab()):t.closest(`[data-workspace-drawer-open]`)?setWorkspaceDrawer(r,!0):(t.closest(`[data-workspace-drawer-close]`)||r.hasAttribute(`data-drawer-open`)&&t.closest(`[hx-target="#modal-root"]`))&&setWorkspaceDrawer(r,!1)}}),mainView.addEventListener(`keydown`,e=>{let t=rightPanel();if(e.target.closest(`[data-live-tab]`)&&[`ArrowLeft`,`ArrowRight`,`Home`,`End`].includes(e.key)){e.preventDefault(),selectLiveTab(e.key===`Home`?`poster`:e.key===`End`||activeLiveTab===`poster`?`changes`:`poster`,!0);return}if(t?.getAttribute(`aria-modal`)===`true`){if(e.key===`Escape`){e.stopPropagation();let n=t.closest(`[data-workspace-shell]`);n&&closeRightDrawer(n)}else if(e.key===`Tab`){let n=[...t.querySelectorAll(`button, a[href], [tabindex]`)].filter(e=>e.tabIndex>=0&&!e.hasAttribute(`disabled`)&&e.getClientRects().length);document.activeElement===(e.shiftKey?n[0]:n.at(-1))&&(e.preventDefault(),(e.shiftKey?n.at(-1):n[0])?.focus())}return}let n=mainView.querySelector(`[data-workspace-shell][data-drawer-open]`);if(n){if(e.key===`Escape`)e.stopPropagation(),setWorkspaceDrawer(n,!1);else if(e.key===`Tab`){let t=Array.from(n.querySelectorAll(`#workspace-sidebar a, #workspace-sidebar button`)).filter(e=>e.getClientRects().length>0),r=e.shiftKey?t[0]:t.at(-1);document.activeElement===r&&(e.preventDefault(),(e.shiftKey?t.at(-1):t[0])?.focus())}}}),window.addEventListener(`keydown`,e=>{if(e.key===`Escape`){let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{let t=e.target;if(handleProductExportAction(e,showToast),t.hasAttribute(`data-modal-backdrop`)||t.closest(`[data-product-export] [data-export-fix]`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var HERO_STORY_SEQUENCE=[{act:`left`,duration:3400},{act:`center`,duration:850},{act:`right`,duration:3400},{act:`center`,duration:850}],storyStep=0,heroPointerActive=!1,targetNx=0,targetNy=0,curNx=0,curNy=0;function setHeroAct(e){let t=document.getElementById(`hero-story-stage`);if(!t||t.dataset.heroAct===e)return;t.dataset.heroAct=e;let n=document.getElementById(`kanshan-f-left`),r=document.getElementById(`kanshan-f-center`),i=document.getElementById(`kanshan-f-right`),a=document.getElementById(`hero-tap-ripple`);n&&(n.style.opacity=e===`left`?`1`:`0`),r&&(r.style.opacity=e===`center`?`1`:`0`),i&&(i.style.opacity=e===`right`?`1`:`0`),a&&(a.style.display=e===`left`?`block`:`none`)}function tickHeroStory(){let e=HERO_STORY_SEQUENCE[storyStep%HERO_STORY_SEQUENCE.length];!heroPointerActive&&document.getElementById(`hero-story-stage`)&&setHeroAct(e.act),storyStep=(storyStep+1)%HERO_STORY_SEQUENCE.length,window.setTimeout(tickHeroStory,e.duration)}window.setTimeout(tickHeroStory,300);function updateHeroGridForPointer(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function tickAmbientGridTiles(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=7,n=new Set;for(;n.size<Math.min(7,t.length);)n.add(Math.floor(Math.random()*t.length));t.forEach((e,t)=>{let r=n.has(t),i=Math.floor(Math.random()*480);window.setTimeout(()=>{e.dataset.ambient=r?`1`:`0`,heroPointerActive||(r?(e.classList.add(t%3==0?`is-lit`:`is-open`),t%3==0?e.classList.remove(`is-open`):e.classList.remove(`is-lit`)):e.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(tickAmbientGridTiles,1650)}window.setTimeout(tickAmbientGridTiles,260),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){heroPointerActive=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(heroPointerActive=!0,targetNx=Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),targetNy=Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1)),setHeroAct(targetNx<-.22?`left`:targetNx>.22?`right`:`center`),updateHeroGridForPointer(e.clientX,e.clientY)):(heroPointerActive&&updateHeroGridForPointer(null,null),heroPointerActive=!1,targetNx=0,targetNy=0)});function animateHeroParallax(){curNx+=(targetNx-curNx)*.12,curNy+=(targetNy-curNy)*.12;let e=document.getElementById(`hero-3d-rig`);if(e){let t=+(curNx*16).toFixed(2),n=+(-curNy*10).toFixed(2),r=+(curNx*16).toFixed(2),i=+(curNy*9).toFixed(2);e.style.transform=`translate3d(${r}px, ${i}px, 0) rotateY(${t}deg) rotateX(${n}deg)`;let a=document.getElementById(`hero-prop-left`),o=document.getElementById(`hero-prop-right`);a&&(a.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`),o&&(o.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`)}window.requestAnimationFrame(animateHeroParallax)}window.requestAnimationFrame(animateHeroParallax);var initialUrl=hashToHxUrl(window.location.hash);htmx.ajax(`get`,initialUrl,{target:`#main-view`,swap:`innerHTML`});