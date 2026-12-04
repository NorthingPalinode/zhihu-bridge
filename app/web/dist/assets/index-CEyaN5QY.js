(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var htmx=(function(){const htmx={onLoad:null,process:null,on:null,off:null,trigger:null,ajax:null,find:null,findAll:null,closest:null,values:function(e,t){return getInputValues(e,t||`post`).values},remove:null,addClass:null,removeClass:null,toggleClass:null,takeClass:null,swap:null,defineExtension:null,removeExtension:null,logAll:null,logNone:null,logger:null,config:{historyEnabled:!0,historyCacheSize:10,refreshOnHistoryMiss:!1,defaultSwapStyle:`innerHTML`,defaultSwapDelay:0,defaultSettleDelay:20,includeIndicatorStyles:!0,indicatorClass:`htmx-indicator`,requestClass:`htmx-request`,addedClass:`htmx-added`,settlingClass:`htmx-settling`,swappingClass:`htmx-swapping`,allowEval:!0,allowScriptTags:!0,inlineScriptNonce:``,inlineStyleNonce:``,attributesToSettle:[`class`,`style`,`width`,`height`],withCredentials:!1,timeout:0,wsReconnectDelay:`full-jitter`,wsBinaryType:`blob`,disableSelector:`[hx-disable], [data-hx-disable]`,scrollBehavior:`instant`,defaultFocusScroll:!1,getCacheBusterParam:!1,globalViewTransitions:!1,methodsThatUseUrlParams:[`get`,`delete`],selfRequestsOnly:!0,ignoreTitle:!1,scrollIntoViewOnBoost:!0,triggerSpecsCache:null,disableInheritance:!1,responseHandling:[{code:`204`,swap:!1},{code:`[23]..`,swap:!0},{code:`[45]..`,swap:!1,error:!0}],allowNestedOobSwaps:!0,historyRestoreAsHxRequest:!0,reportValidityOfForms:!1},parseInterval:null,location,_:null,version:`2.0.11`};htmx.onLoad=onLoadHelper,htmx.process=processNode,htmx.on=addEventListenerImpl,htmx.off=removeEventListenerImpl,htmx.trigger=triggerEvent,htmx.ajax=ajaxHelper,htmx.find=find,htmx.findAll=findAll,htmx.closest=closest,htmx.remove=removeElement,htmx.addClass=addClassToElement,htmx.removeClass=removeClassFromElement,htmx.toggleClass=toggleClassOnElement,htmx.takeClass=takeClassForElement,htmx.swap=swap,htmx.defineExtension=defineExtension,htmx.removeExtension=removeExtension,htmx.logAll=logAll,htmx.logNone=logNone,htmx.parseInterval=parseInterval,htmx._=internalEval;const internalAPI={addTriggerHandler,bodyContains,canAccessLocalStorage,findThisElement,filterValues,swap,hasAttribute,getAttributeValue,getClosestAttributeValue,getClosestMatch,getExpressionVars,getHeaders,getInputValues,getInternalData,getSwapSpecification,getTriggerSpecs,getTarget,makeFragment,mergeObjects,makeSettleInfo,oobSwap,querySelectorExt,settleImmediately,shouldCancel,triggerEvent,triggerErrorEvent,withExtensions},VERBS=[`get`,`post`,`put`,`delete`,`patch`],VERB_SELECTOR=VERBS.map(function(e){return`[hx-`+e+`], [data-hx-`+e+`]`}).join(`, `);function parseInterval(e){if(e==null)return;let t=NaN;return t=e.slice(-2)==`ms`?parseFloat(e.slice(0,-2)):e.slice(-1)==`s`?parseFloat(e.slice(0,-1))*1e3:e.slice(-1)==`m`?parseFloat(e.slice(0,-1))*1e3*60:parseFloat(e),isNaN(t)?void 0:t}function getRawAttribute(e,t){return e instanceof Element&&e.getAttribute(t)}function hasAttribute(e,t){return!!e.hasAttribute&&(e.hasAttribute(t)||e.hasAttribute(`data-`+t))}function getAttributeValue(e,t){return getRawAttribute(e,t)||getRawAttribute(e,`data-`+t)}function parentElt(e){let t=e.parentElement;return!t&&e.parentNode instanceof ShadowRoot?e.parentNode:t}function getDocument(){return document}function getRootNode(e,t){return e.getRootNode?e.getRootNode({composed:t}):getDocument()}function getClosestMatch(e,t){for(;e&&!t(e);)e=parentElt(e);return e||null}function getAttributeValueWithDisinheritance(e,t,n){let r=getAttributeValue(t,n),i=getAttributeValue(t,`hx-disinherit`);var a=getAttributeValue(t,`hx-inherit`);if(e!==t){if(htmx.config.disableInheritance)return a&&(a===`*`||a.split(` `).indexOf(n)>=0)?r:null;if(i&&(i===`*`||i.split(` `).indexOf(n)>=0))return`unset`}return r}function getClosestAttributeValue(e,t){let n=null;if(getClosestMatch(e,function(r){return!!(n=getAttributeValueWithDisinheritance(e,asElement(r),t))}),n!==`unset`)return n}function matches(e,t){return e instanceof Element&&e.matches(t)}function getStartTag(e){let t=/<([a-z][^\/\0>\x20\t\r\n\f]*)/i.exec(e);return t?t[1].toLowerCase():``}function parseHTML(e){return`parseHTMLUnsafe`in Document?Document.parseHTMLUnsafe(e):new DOMParser().parseFromString(e,`text/html`)}function takeChildrenFor(e,t){for(;t.childNodes.length>0;)e.append(t.childNodes[0])}function duplicateScript(e){let t=getDocument().createElement(`script`);return forEach(e.attributes,function(e){t.setAttribute(e.name,e.value)}),t.textContent=e.textContent,t.async=!1,htmx.config.inlineScriptNonce&&(t.nonce=htmx.config.inlineScriptNonce),t}function isJavaScriptScriptNode(e){return e.matches(`script`)&&(e.type===`text/javascript`||e.type===`module`||e.type===``)}function normalizeScriptTags(e){htmx.config.allowScriptTags?Array.from(e.querySelectorAll(`script`)).forEach(e=>{if(isJavaScriptScriptNode(e)){let t=duplicateScript(e),n=e.parentNode;try{n.insertBefore(t,e)}catch(e){logError(e)}finally{e.remove()}}}):e.querySelectorAll(`script`).forEach(e=>e.remove())}function makeFragment(e){e=e.replace(/<hx-([a-z]+)((?:\s[^>]*)?)>/gi,`<template hx type="$1"$2>`).replace(/<\/hx-[a-z]+>/gi,`</template>`);let t=e.replace(/<head(\s[^>]*)?>[\s\S]*?<\/head>/i,``),n=getStartTag(t),r;if(n===`html`){r=new DocumentFragment;let t=parseHTML(e);takeChildrenFor(r,t.body),r.title=t.title}else if(n===`body`){r=new DocumentFragment;let e=parseHTML(t);takeChildrenFor(r,e.body),r.title=e.title}else{let e=parseHTML(`<body><template class="internal-htmx-wrapper">`+t+`</template></body>`);r=e.querySelector(`template`).content,r.title=e.title;var i=r.querySelector(`title`);i&&i.parentNode===r&&(i.remove(),r.title=i.innerText)}return r&&normalizeScriptTags(r),r}function maybeCall(e){e&&e()}function isType(e,t){return Object.prototype.toString.call(e)===`[object `+t+`]`}function isFunction(e){return typeof e==`function`}function isRawObject(e){return isType(e,`Object`)}function getInternalData(e){let t=`htmx-internal-data`,n=e[t];return n||=e[t]={},n}function toArray(e){let t=[];if(e)for(let n=0;n<e.length;n++)t.push(e[n]);return t}function forEach(e,t){if(e)for(let n=0;n<e.length;n++)t(e[n])}function isScrolledIntoView(e){let t=e.getBoundingClientRect(),n=t.top,r=t.bottom;return n<window.innerHeight&&r>=0}function bodyContains(e){return e.getRootNode({composed:!0})===document}function splitOnWhitespace(e){return e.trim().split(/\s+/)}function mergeObjects(e,t){return Object.assign({},e,t)}function parseJSON(e){try{return JSON.parse(e)}catch(e){return logError(e),null}}function canAccessLocalStorage(){let e=`htmx:sessionStorageTest`;try{return sessionStorage.setItem(e,e),sessionStorage.removeItem(e),!0}catch{return!1}}function normalizePath(e){try{let t=new URL(e,window.location.href);e=t.pathname+t.search}catch{}return e!=`/`&&(e=e.replace(/\/+$/,``)),e}function internalEval(str){return maybeEval(getDocument().body,function(){return eval(str)})}function onLoadHelper(e){return htmx.on(`htmx:load`,function(t){e(t.detail.elt)})}function logAll(){htmx.logger=function(e,t,n){console&&console.log(t,e,n)}}function logNone(){htmx.logger=null}function find(e,t){return typeof e==`string`?find(getDocument(),e):e.querySelector(t)}function findAll(e,t){return typeof e==`string`?findAll(getDocument(),e):e.querySelectorAll(t)}function getWindow(){return window}function removeElement(e,t){e=resolveTarget(e),t?getWindow().setTimeout(function(){removeElement(e),e=null},t):parentElt(e).removeChild(e)}function asElement(e){return e instanceof Element?e:null}function asHtmlElement(e){return e instanceof HTMLElement?e:null}function asString(e){return typeof e==`string`?e:null}function asParentNode(e){return e instanceof Element||e instanceof Document||e instanceof DocumentFragment?e:null}function addClassToElement(e,t,n){e=asElement(resolveTarget(e)),e&&(n?getWindow().setTimeout(function(){addClassToElement(e,t),e=null},n):e.classList&&e.classList.add(t))}function removeClassFromElement(e,t,n){let r=asElement(resolveTarget(e));r&&(n?getWindow().setTimeout(function(){removeClassFromElement(r,t),r=null},n):r.classList&&(r.classList.remove(t),r.classList.length===0&&r.removeAttribute(`class`)))}function toggleClassOnElement(e,t){e=resolveTarget(e),e.classList.toggle(t)}function takeClassForElement(e,t){e=resolveTarget(e),forEach(e.parentElement.children,function(e){removeClassFromElement(e,t)}),addClassToElement(asElement(e),t)}function closest(e,t){return e=asElement(resolveTarget(e)),e?e.closest(t):null}function startsWith(e,t){return e.substring(0,t.length)===t}function endsWith(e,t){return e.substring(e.length-t.length)===t}function normalizeSelector(e){let t=e.trim();return startsWith(t,`<`)&&endsWith(t,`/>`)?t.substring(1,t.length-2):t}function querySelectorAllExt(e,t,n){if(t.indexOf(`global `)===0)return querySelectorAllExt(e,t.slice(7),!0);e=resolveTarget(e);let r=[];{let e=0,n=0;for(let i=0;i<t.length;i++){let a=t[i];a===`,`&&e===0?(r.push(t.substring(n,i)),n=i+1):a===`<`?e++:a===`/`&&i<t.length-1&&t[i+1]===`>`&&e--}n<t.length&&r.push(t.substring(n))}let i=[],a=[];for(;r.length>0;){let t=normalizeSelector(r.shift()),o;t.indexOf(`closest `)===0?o=closest(asElement(e),normalizeSelector(t.slice(8))):t.indexOf(`find `)===0?o=find(asParentNode(e),normalizeSelector(t.slice(5))):t===`next`||t===`nextElementSibling`?o=asElement(e).nextElementSibling:t.indexOf(`next `)===0?o=scanForwardQuery(e,normalizeSelector(t.slice(5)),!!n):t===`previous`||t===`previousElementSibling`?o=asElement(e).previousElementSibling:t.indexOf(`previous `)===0?o=scanBackwardsQuery(e,normalizeSelector(t.slice(9)),!!n):t===`document`?o=document:t===`window`?o=window:t===`body`?o=document.body:t===`root`?o=getRootNode(e,!!n):t===`host`?o=e.getRootNode().host:a.push(t),o&&i.push(o)}if(a.length>0){let t=a.join(`,`),r=asParentNode(getRootNode(e,!!n));i.push(...toArray(r.querySelectorAll(t)))}return i}var scanForwardQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=0;t<r.length;t++){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_PRECEDING)return n}},scanBackwardsQuery=function(e,t,n){let r=asParentNode(getRootNode(e,n)).querySelectorAll(t);for(let t=r.length-1;t>=0;t--){let n=r[t];if(n.compareDocumentPosition(e)===Node.DOCUMENT_POSITION_FOLLOWING)return n}};function querySelectorExt(e,t){return typeof e==`string`?querySelectorAllExt(getDocument().body,e)[0]:querySelectorAllExt(e,t)[0]}function resolveTarget(e,t){return typeof e==`string`?find(asParentNode(t)||document,e):e}function processEventArgs(e,t,n,r){return isFunction(t)?{target:getDocument().body,event:asString(e),listener:t,options:n}:{target:resolveTarget(e),event:asString(t),listener:n,options:r}}function addEventListenerImpl(e,t,n,r){return ready(function(){let i=processEventArgs(e,t,n,r);i.target.addEventListener(i.event,i.listener,i.options)}),isFunction(t)?t:n}function removeEventListenerImpl(e,t,n){return ready(function(){let r=processEventArgs(e,t,n);r.target.removeEventListener(r.event,r.listener)}),isFunction(t)?t:n}const DUMMY_ELT=getDocument().createElement(`output`);function findAttributeTargets(e,t){let n=getClosestAttributeValue(e,t);if(n){if(n===`this`)return[findThisElement(e,t)];{let r=querySelectorAllExt(e,n);if(/(^|,)(\s*)inherit(\s*)($|,)/.test(n)){let n=asElement(getClosestMatch(e,function(n){return n!==e&&hasAttribute(asElement(n),t)}));n&&r.push(...findAttributeTargets(n,t))}return r.length===0?(logError(`The selector "`+n+`" on `+t+` returned no matches!`),[DUMMY_ELT]):r}}}function findThisElement(e,t){return asElement(getClosestMatch(e,function(e){return getAttributeValue(asElement(e),t)!=null}))}function getTarget(e){let t=getClosestAttributeValue(e,`hx-target`);return t?t===`this`?findThisElement(e,`hx-target`):querySelectorExt(e,t):getInternalData(e).boosted?getDocument().body:e}function shouldSettleAttribute(e){return htmx.config.attributesToSettle.includes(e)}function cloneAttributes(e,t){forEach(Array.from(e.attributes),function(n){!t.hasAttribute(n.name)&&shouldSettleAttribute(n.name)&&e.removeAttribute(n.name)}),forEach(t.attributes,function(t){shouldSettleAttribute(t.name)&&e.setAttribute(t.name,t.value)})}function isInlineSwap(e,t){let n=getExtensions(t);for(let t=0;t<n.length;t++){let r=n[t];try{if(r.isInlineSwap(e))return!0}catch(e){logError(e)}}return e===`outerHTML`}function oobSwap(e,t,n,r){r||=getDocument();let i=`#`+CSS.escape(getRawAttribute(t,`id`)),a=`outerHTML`;e===`true`||(e.indexOf(`:`)>0?(a=e.substring(0,e.indexOf(`:`)),i=e.substring(e.indexOf(`:`)+1)):a=e),t.removeAttribute(`hx-swap-oob`),t.removeAttribute(`data-hx-swap-oob`);let o=querySelectorAllExt(r,i,!1);return o.length?(forEach(o,function(e){let r,i=t.cloneNode(!0);r=getDocument().createDocumentFragment(),r.appendChild(i),isInlineSwap(a,e)||(r=asParentNode(i));let o={shouldSwap:!0,target:e,fragment:r};triggerEvent(e,`htmx:oobBeforeSwap`,o)&&(e=o.target,o.shouldSwap&&(handlePreservedElements(r),swapWithStyle(a,e,e,r,n),restorePreservedElements()),forEach(n.elts,function(e){triggerEvent(e,`htmx:oobAfterSwap`,o)}))}),t.parentNode.removeChild(t)):(t.parentNode.removeChild(t),triggerErrorEvent(getDocument().body,`htmx:oobErrorNoTarget`,{content:t,target:i})),e}function restorePreservedElements(){let e=find(`#--htmx-preserve-pantry--`);if(e){for(let t of[...e.children]){let e=find(`#`+t.id);e.parentNode.moveBefore(t,e),e.remove()}e.remove()}}function handlePreservedElements(e){forEach(findAll(e,`[hx-preserve], [data-hx-preserve]`),function(e){let t=getAttributeValue(e,`id`),n=getDocument().getElementById(t);if(n!=null){if(e.moveBefore){let e=find(`#--htmx-preserve-pantry--`);e??=(getDocument().body.insertAdjacentHTML(`afterend`,`<div id='--htmx-preserve-pantry--'></div>`),find(`#--htmx-preserve-pantry--`)),e.moveBefore(n,null)}else e.parentNode.replaceChild(n,e)}})}function handleAttributes(e,t,n){forEach(t.querySelectorAll(`[id]`),function(t){let r=getRawAttribute(t,`id`);if(r&&r.length>0){let i=asParentNode(e),a=i&&i.querySelector(CSS.escape(t.tagName)+`#`+CSS.escape(r));if(a&&a!==i){let e=t.cloneNode();cloneAttributes(t,a),n.tasks.push(function(){cloneAttributes(t,e)})}}})}function makeAjaxLoadTask(e){return function(){removeClassFromElement(e,htmx.config.addedClass),processNode(asElement(e)),processFocus(asParentNode(e)),triggerEvent(e,`htmx:load`)}}function processFocus(e){let t=`[autofocus]`;asHtmlElement(matches(e,t)?e:e.querySelector(t))?.focus()}function insertNodesBefore(e,t,n,r){for(handleAttributes(e,n,r);n.childNodes.length>0;){let i=n.firstChild;addClassToElement(asElement(i),htmx.config.addedClass),e.insertBefore(i,t),i.nodeType!==Node.TEXT_NODE&&i.nodeType!==Node.COMMENT_NODE&&r.tasks.push(makeAjaxLoadTask(i))}}function stringHash(e,t){let n=0;for(;n<e.length;)t=(t<<5)-t+e.charCodeAt(n++)|0;return t}function attributeHash(e){let t=0;for(let n=0;n<e.attributes.length;n++){let r=e.attributes[n];r.value&&(t=stringHash(r.name,t),t=stringHash(r.value,t))}return t}function deInitOnHandlers(e){let t=getInternalData(e);if(t.onHandlers){for(let n=0;n<t.onHandlers.length;n++){let r=t.onHandlers[n];removeEventListenerImpl(e,r.event,r.listener)}delete t.onHandlers}}function deInitNode(e){let t=getInternalData(e);t.timeout&&clearTimeout(t.timeout),t.listenerInfos&&forEach(t.listenerInfos,function(e){e.on&&removeEventListenerImpl(e.on,e.trigger,e.listener)}),deInitOnHandlers(e),forEach(Object.keys(t),function(e){e!==`firstInitCompleted`&&delete t[e]})}function cleanUpElement(e){triggerEvent(e,`htmx:beforeCleanupElement`),deInitNode(e),forEach(e.children,function(e){cleanUpElement(e)})}function swapOuterHTML(e,t,n){if(e.tagName===`BODY`)return swapInnerHTML(e,t,n);let r,i=e.previousSibling,a=parentElt(e);if(a){for(insertNodesBefore(a,e,t,n),r=i==null?a.firstChild:i.nextSibling,n.elts=n.elts.filter(function(t){return t!==e});r&&r!==e;)r instanceof Element&&n.elts.push(r),r=r.nextSibling;cleanUpElement(e),e.remove()}}function swapAfterBegin(e,t,n){return insertNodesBefore(e,e.firstChild,t,n)}function swapBeforeBegin(e,t,n){return insertNodesBefore(parentElt(e),e,t,n)}function swapBeforeEnd(e,t,n){return insertNodesBefore(e,null,t,n)}function swapAfterEnd(e,t,n){return insertNodesBefore(parentElt(e),e.nextSibling,t,n)}function swapDelete(e){cleanUpElement(e);let t=parentElt(e);if(t)return t.removeChild(e)}function swapInnerHTML(e,t,n){let r=e.firstChild;if(insertNodesBefore(e,r,t,n),r){for(;r.nextSibling;)cleanUpElement(r.nextSibling),e.removeChild(r.nextSibling);cleanUpElement(r),e.removeChild(r)}}function swapWithStyle(e,t,n,r,i){switch(e){case`none`:return;case`outerHTML`:swapOuterHTML(n,r,i);return;case`afterbegin`:swapAfterBegin(n,r,i);return;case`beforebegin`:swapBeforeBegin(n,r,i);return;case`beforeend`:swapBeforeEnd(n,r,i);return;case`afterend`:swapAfterEnd(n,r,i);return;case`delete`:swapDelete(n);return;default:var a=getExtensions(t);for(let t=0;t<a.length;t++){let o=a[t];try{let t=o.handleSwap(e,n,r,i);if(t){if(Array.isArray(t))for(let e=0;e<t.length;e++){let n=t[e];n.nodeType!==Node.TEXT_NODE&&n.nodeType!==Node.COMMENT_NODE&&i.tasks.push(makeAjaxLoadTask(n))}return}}catch(e){logError(e)}}e===`innerHTML`?swapInnerHTML(n,r,i):swapWithStyle(htmx.config.defaultSwapStyle,t,n,r,i)}}function findAndSwapPartials(e,t,n){var r=findAll(e,`template[hx]`);return forEach(r,function(e){var r=getRawAttribute(e,`type`);if(r===`partial`){var i=getAttributeValue(e,`hx-target`)||(e.id?`#`+CSS.escape(e.id):null);if(i){var a=getSwapSpecification(e,getAttributeValue(e,`hx-swap`)),o=querySelectorAllExt(n||getDocument().body,i,!1);o.length===0&&triggerErrorEvent(getDocument().body,`htmx:partialErrorNoTarget`,{template:e,targetSelector:i,sourceElement:n}),forEach(o,function(n){if(n=asElement(n),n){var r=e.content.cloneNode(!0);normalizeScriptTags(r);var i={shouldSwap:!0,target:n,fragment:r};if(!triggerEvent(n,`htmx:partialBeforeSwap`,i))return;n=i.target,i.shouldSwap&&swap(n,i.fragment,a,{contextElement:n,afterSwapCallback:function(){forEach(t.elts,function(e){triggerEvent(e,`htmx:partialAfterSwap`,i)})}})}})}}else triggerEvent(getDocument().body,`htmx:processTemplate`,{type:r,template:e,settleInfo:t,sourceElement:n});e.parentNode.removeChild(e)}),r.length>0}function findAndSwapOobElements(e,t,n){var r=findAll(e,`[hx-swap-oob], [data-hx-swap-oob]`);return forEach(r,function(e){if(htmx.config.allowNestedOobSwaps||e.parentElement===null){let r=getAttributeValue(e,`hx-swap-oob`);r!=null&&oobSwap(r,e,t,n)}else e.removeAttribute(`hx-swap-oob`),e.removeAttribute(`data-hx-swap-oob`)}),r.length>0}function swap(e,t,n,r){r||={};let i=null,a=null,o=function(){maybeCall(r.beforeSwapCallback),e=resolveTarget(e);let a=r.contextElement&&r.contextElement.isConnected?getRootNode(r.contextElement,!1):getDocument(),o=document.activeElement,s={};s={elt:o,start:o?o.selectionStart:null,end:o?o.selectionEnd:null};let c=makeSettleInfo(e);if(n.swapStyle===`textContent`)e.textContent=t;else{let i=typeof t==`string`?makeFragment(t):t;if(c.title=r.title||i.title,r.historyRequest&&(i=i.querySelector(`[hx-history-elt],[data-hx-history-elt]`)||i),r.selectOOB){let e=r.selectOOB.split(`,`);for(let t=0;t<e.length;t++){let n=e[t].split(`:`,2),r=n[0].trim();r.indexOf(`#`)===0&&(r=r.substring(1));let o=n[1]||`true`,s=i.querySelector(`#`+r);s&&oobSwap(o,s,c,a)}}findAndSwapOobElements(i,c,a),forEach(findAll(i,`template`),function(e){e.content&&findAndSwapOobElements(e.content,c,a)&&e.remove()});var l=findAndSwapPartials(i,c,r.contextElement||asElement(e));if(r.select){let e=getDocument().createDocumentFragment();forEach(i.querySelectorAll(r.select),function(t){e.appendChild(t)}),i=e}handlePreservedElements(i),l&&!i.childElementCount&&!i.textContent.trim()?c.elts=[asElement(e)]:swapWithStyle(n.swapStyle,r.contextElement,e,i,c),restorePreservedElements()}if(s.elt&&!bodyContains(s.elt)&&getRawAttribute(s.elt,`id`)){let e=document.getElementById(getRawAttribute(s.elt,`id`)),t={preventScroll:n.focusScroll===void 0?!htmx.config.defaultFocusScroll:!n.focusScroll};if(e){if(s.start&&e.setSelectionRange)try{e.setSelectionRange(s.start,s.end)}catch{}e.focus(t)}}removeClassFromElement(e,htmx.config.swappingClass),forEach(c.elts,function(e){e.classList&&addClassToElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSwap`,r.eventInfo)}),maybeCall(r.afterSwapCallback),n.ignoreTitle||handleTitle(c.title);let u=function(){if(forEach(c.tasks,function(e){e.call()}),forEach(c.elts,function(e){e.classList&&removeClassFromElement(e,htmx.config.settlingClass),triggerEvent(e,`htmx:afterSettle`,r.eventInfo)}),r.anchor){let e=asElement(resolveTarget(`#`+r.anchor));e&&e.scrollIntoView({block:`start`,behavior:`auto`})}updateScrollState(c.elts,n),maybeCall(r.afterSettleCallback),maybeCall(i)};n.settleDelay>0?getWindow().setTimeout(u,n.settleDelay):u()},s=htmx.config.globalViewTransitions;n.hasOwnProperty(`transition`)&&(s=n.transition);let c=r.contextElement||getDocument();if(s&&triggerEvent(c,`htmx:beforeTransition`,r.eventInfo)&&typeof Promise<`u`&&document.startViewTransition){let e=new Promise(function(e,t){i=e,a=t}),t=o;o=function(){document.startViewTransition(function(){return t(),e})}}try{n?.swapDelay&&n.swapDelay>0?getWindow().setTimeout(o,n.swapDelay):o()}catch(e){throw triggerErrorEvent(c,`htmx:swapError`,r.eventInfo),maybeCall(a),e}}function handleTriggerHeader(e,t,n){let r=e.getResponseHeader(t);if(r.indexOf(`{`)===0){let e=parseJSON(r)||{};for(let t of Object.keys(e)){let r=e[t];isRawObject(r)?n=r.target===void 0?n:r.target:r={value:r},triggerEvent(n,t,r)}}else{let e=r.split(`,`);for(let t=0;t<e.length;t++)triggerEvent(n,e[t].trim(),[])}}const WHITESPACE=/\s/,WHITESPACE_OR_COMMA=/[\s,]/,SYMBOL_START=/[_$a-zA-Z]/,SYMBOL_CONT=/[_$a-zA-Z0-9]/,STRINGISH_START=[`"`,`'`,`/`],NOT_WHITESPACE=/[^\s]/,COMBINED_SELECTOR_START=/[{(]/,COMBINED_SELECTOR_END=/[})]/;function tokenizeString(e){let t=[],n=0;for(;n<e.length;){if(SYMBOL_START.exec(e.charAt(n))){for(var r=n;SYMBOL_CONT.exec(e.charAt(n+1));)n++;t.push(e.substring(r,n+1))}else if(STRINGISH_START.indexOf(e.charAt(n))!==-1){let i=e.charAt(n);var r=n;for(n++;n<e.length&&e.charAt(n)!==i;)e.charAt(n)===`\\`&&n++,n++;t.push(e.substring(r,n+1))}else{let r=e.charAt(n);t.push(r)}n++}return t}function isPossibleRelativeReference(e,t,n){return SYMBOL_START.exec(e.charAt(0))&&e!==`true`&&e!==`false`&&e!==`this`&&e!==n&&t!==`.`}function maybeGenerateConditional(e,t,n){if(t[0]===`[`){t.shift();let r=1,i=` return (function(`+n+`){ return (`,a=null;for(;t.length>0;){let o=t[0];if(o===`]`){if(r--,r===0){a===null&&(i+=`true`),t.shift(),i+=`)})`;try{let t=maybeEval(e,function(){return Function(i)()},function(){return!0});return t.source=i,t}catch(e){return triggerErrorEvent(getDocument().body,`htmx:syntax:error`,{error:e,source:i}),null}}}else o===`[`&&r++;isPossibleRelativeReference(o,a,n)?i+=`((`+n+`.`+o+`) ? (`+n+`.`+o+`) : (window.`+o+`))`:i+=o,a=t.shift()}}}function consumeUntil(e,t){let n=``;for(;e.length>0&&!t.test(e[0]);)n+=e.shift();return n}function consumeCSSSelector(e){let t;return e.length>0&&COMBINED_SELECTOR_START.test(e[0])?(e.shift(),t=consumeUntil(e,COMBINED_SELECTOR_END).trim(),e.shift()):t=consumeUntil(e,WHITESPACE_OR_COMMA),t}const INPUT_SELECTOR=`input, textarea, select`;function parseAndCacheTrigger(e,t,n){let r=[],i=tokenizeString(t);do{consumeUntil(i,NOT_WHITESPACE);let t=i.length,n=consumeUntil(i,/[,\[\s]/);if(n!==``){if(n===`every`){let t={trigger:`every`};consumeUntil(i,NOT_WHITESPACE),t.pollInterval=parseInterval(consumeUntil(i,/[,\[\s]/)),consumeUntil(i,NOT_WHITESPACE);var a=maybeGenerateConditional(e,i,`event`);a&&(t.eventFilter=a),r.push(t)}else{let t={trigger:n};var a=maybeGenerateConditional(e,i,`event`);for(a&&(t.eventFilter=a),consumeUntil(i,NOT_WHITESPACE);i.length>0&&i[0]!==`,`;){let n=i.shift();if(n===`changed`)t.changed=!0;else if(n===`once`)t.once=!0;else if(n===`consume`)t.consume=!0;else if(n===`delay`&&i[0]===`:`)i.shift(),t.delay=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA));else if(n===`from`&&i[0]===`:`){if(i.shift(),COMBINED_SELECTOR_START.test(i[0]))var o=consumeCSSSelector(i);else{var o=consumeUntil(i,WHITESPACE_OR_COMMA);if(o===`closest`||o===`find`||o===`next`||o===`previous`){i.shift();let e=consumeCSSSelector(i);e.length>0&&(o+=` `+e)}}t.from=o}else n===`target`&&i[0]===`:`?(i.shift(),t.target=consumeCSSSelector(i)):n===`throttle`&&i[0]===`:`?(i.shift(),t.throttle=parseInterval(consumeUntil(i,WHITESPACE_OR_COMMA))):n===`queue`&&i[0]===`:`?(i.shift(),t.queue=consumeUntil(i,WHITESPACE_OR_COMMA)):n===`root`&&i[0]===`:`?(i.shift(),t[n]=consumeCSSSelector(i)):n===`threshold`&&i[0]===`:`?(i.shift(),t[n]=consumeUntil(i,WHITESPACE_OR_COMMA)):triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()});consumeUntil(i,NOT_WHITESPACE)}r.push(t)}}i.length===t&&triggerErrorEvent(e,`htmx:syntax:error`,{token:i.shift()}),consumeUntil(i,NOT_WHITESPACE)}while(i[0]===`,`&&i.shift());return n&&(n[t]=r),r}function getTriggerSpecs(e){let t=getAttributeValue(e,`hx-trigger`),n=[];if(t){let r=htmx.config.triggerSpecsCache;n=r&&r[t]||parseAndCacheTrigger(e,t,r)}return n.length>0?n:matches(e,`form`)?[{trigger:`submit`}]:matches(e,`input[type="button"], input[type="submit"]`)?[{trigger:`click`}]:matches(e,INPUT_SELECTOR)?[{trigger:`change`}]:[{trigger:`click`}]}function cancelPolling(e){getInternalData(e).cancelled=!0}function processPolling(e,t,n){let r=getInternalData(e);r.timeout=getWindow().setTimeout(function(){bodyContains(e)&&r.cancelled!==!0&&(maybeFilterEvent(n,e,makeEvent(`hx:poll:trigger`,{triggerSpec:n,target:e}))||t(e),processPolling(e,t,n))},n.pollInterval)}function isLocalLink(e){return location.hostname===e.hostname&&getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)!==0}function eltIsDisabled(e){return closest(e,htmx.config.disableSelector)}function boostElement(e,t,n){if(e instanceof HTMLAnchorElement&&isLocalLink(e)&&(e.target===``||e.target===`_self`)||e.tagName===`FORM`&&String(getRawAttribute(e,`method`)).toLowerCase()!==`dialog`){t.boosted=!0;let r,i;if(e.tagName===`A`)r=`get`,i=getRawAttribute(e,`href`);else{let t=getRawAttribute(e,`method`);r=t?t.toLowerCase():`get`,i=getRawAttribute(e,`action`),(i==null||i===``)&&(i=location.href),r===`get`&&i.includes(`?`)&&(i=i.replace(/\?[^#]+/,``))}n.forEach(function(n){addEventListener(e,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(r,i,n,t)},t,n,!0)})}}function shouldCancel(e,t){if(e.type===`submit`&&t.tagName===`FORM`)return!0;if(e.type===`click`){let e=t.closest(`input[type="submit"], button`);if(e&&e.form&&e.type===`submit`)return!0;let n=t.closest(`a`);if(n&&n.href&&!/^#.+/.test(n.getAttribute(`href`)))return!0}return!1}function ignoreBoostedAnchorCtrlClick(e,t){return getInternalData(e).boosted&&e instanceof HTMLAnchorElement&&t.type===`click`&&(t.ctrlKey||t.metaKey)}function maybeFilterEvent(e,t,n){let r=e.eventFilter;if(r)try{return r.call(t,n)!==!0}catch(e){let t=r.source;return triggerErrorEvent(getDocument().body,`htmx:eventFilter:error`,{error:e,source:t}),!0}return!1}function addEventListener(e,t,n,r,i){let a=getInternalData(e),o;o=r.from?querySelectorAllExt(e,r.from):[e],r.changed&&(`lastValue`in a||(a.lastValue=new WeakMap),o.forEach(function(e){a.lastValue.has(r)||a.lastValue.set(r,new WeakMap),a.lastValue.get(r).set(e,e.value)})),forEach(o,function(o){let s=function(n){if(!bodyContains(e)){o.removeEventListener(r.trigger,s);return}if(ignoreBoostedAnchorCtrlClick(e,n)||((i||shouldCancel(n,o))&&n.preventDefault(),maybeFilterEvent(r,e,n)))return;let c=getInternalData(n);if(c.triggerSpec=r,c.handledFor??=[],c.handledFor.indexOf(e)<0){if(c.handledFor.push(e),r.consume&&n.stopPropagation(),r.target&&n.target&&!matches(asElement(n.target),r.target))return;if(r.once){if(a.triggeredOnce)return;a.triggeredOnce=!0}if(r.changed){let e=n.target,t=e.value,i=a.lastValue.get(r);if(i.has(e)&&i.get(e)===t)return;i.set(e,t)}if(a.delayed&&clearTimeout(a.delayed),a.throttle)return;r.throttle>0?a.throttle||=(triggerEvent(e,`htmx:trigger`),t(e,n),getWindow().setTimeout(function(){a.throttle=null},r.throttle)):r.delay>0?a.delayed=getWindow().setTimeout(function(){triggerEvent(e,`htmx:trigger`),t(e,n)},r.delay):(triggerEvent(e,`htmx:trigger`),t(e,n))}};n.listenerInfos??=[],n.listenerInfos.push({trigger:r.trigger,listener:s,on:o}),o.addEventListener(r.trigger,s)})}let windowIsScrolling=!1,scrollHandler=null;function initScrollHandler(){scrollHandler||(scrollHandler=function(){windowIsScrolling=!0},window.addEventListener(`scroll`,scrollHandler),window.addEventListener(`resize`,scrollHandler),setInterval(function(){windowIsScrolling&&(windowIsScrolling=!1,forEach(getDocument().querySelectorAll(`[hx-trigger*='revealed'],[data-hx-trigger*='revealed']`),function(e){maybeReveal(e)}))},200))}function maybeReveal(e){!hasAttribute(e,`data-hx-revealed`)&&isScrolledIntoView(e)&&(e.setAttribute(`data-hx-revealed`,`true`),getInternalData(e).initHash?triggerEvent(e,`revealed`):e.addEventListener(`htmx:afterProcessNode`,function(){triggerEvent(e,`revealed`)},{once:!0}))}function loadImmediately(e,t,n,r){let i=function(){n.loaded||(n.loaded=!0,triggerEvent(e,`htmx:trigger`),t(e))};r>0?getWindow().setTimeout(i,r):i()}function processVerbs(e,t,n){let r=!1;return forEach(VERBS,function(i){if(hasAttribute(e,`hx-`+i)){let a=getAttributeValue(e,`hx-`+i);r=!0,t.path=a,t.verb=i,n.forEach(function(n){addTriggerHandler(e,n,t,function(e,t){let n=asElement(e);eltIsDisabled(n)?cleanUpElement(n):issueAjaxRequest(i,a,n,t)})})}}),r}function addTriggerHandler(e,t,n,r){if(t.trigger===`revealed`)initScrollHandler(),addEventListener(e,r,n,t),maybeReveal(asElement(e));else if(t.trigger===`intersect`){let i={};t.root&&(i.root=querySelectorExt(e,t.root)),t.threshold&&(i.threshold=parseFloat(t.threshold)),new IntersectionObserver(function(t){for(let n=0;n<t.length;n++)if(t[n].isIntersecting){triggerEvent(e,`intersect`);break}},i).observe(asElement(e)),addEventListener(asElement(e),r,n,t)}else!n.firstInitCompleted&&t.trigger===`load`?maybeFilterEvent(t,e,makeEvent(`load`,{elt:e}))||loadImmediately(asElement(e),r,n,t.delay):t.pollInterval>0?(n.polling=!0,processPolling(asElement(e),r,t)):addEventListener(e,r,n,t)}function shouldProcessHxOn(e){let t=asElement(e);if(!t)return!1;let n=t.attributes;for(let e=0;e<n.length;e++){let t=n[e].name;if(startsWith(t,`hx-on:`)||startsWith(t,`data-hx-on:`)||startsWith(t,`hx-on-`)||startsWith(t,`data-hx-on-`))return!0}return!1}const HX_ON_QUERY=new XPathEvaluator().createExpression(`.//*[@*[ starts-with(name(), "hx-on:") or starts-with(name(), "data-hx-on:") or starts-with(name(), "hx-on-") or starts-with(name(), "data-hx-on-") ]]`);function processHXOnRoot(e,t){shouldProcessHxOn(e)&&t.push(asElement(e));let n=HX_ON_QUERY.evaluate(e),r=null;for(;r=n.iterateNext();)t.push(asElement(r))}function findHxOnWildcardElements(e){let t=[];if(e instanceof DocumentFragment)for(let n of e.childNodes)processHXOnRoot(n,t);else processHXOnRoot(e,t);return t}function findElementsToProcess(e){if(e.querySelectorAll){let n=`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost]`,r=[];for(let e of Object.keys(extensions)){let n=extensions[e];if(n.getSelectors){var t=n.getSelectors();t&&r.push(t)}}return e.querySelectorAll(VERB_SELECTOR+`, [hx-boost] a, [data-hx-boost] a, a[hx-boost], a[data-hx-boost], form, [type='submit'], [hx-ext], [data-hx-ext], [hx-trigger], [data-hx-trigger]`+r.flat().map(e=>`, `+e).join(``))}return[]}function maybeSetLastButtonClicked(e){let t=getTargetButton(e.target),n=getRelatedFormData(e);n&&(n.lastButtonClicked=t)}function maybeUnsetLastButtonClicked(e){let t=getRelatedFormData(e);t&&(t.lastButtonClicked=null)}function getTargetButton(e){return closest(asElement(e),`button, input[type='submit']`)}function getRelatedForm(e){return e.form||closest(e,`form`)}function getRelatedFormData(e){let t=getTargetButton(e.target);if(!t)return;let n=getRelatedForm(t);if(n)return getInternalData(n)}function initButtonTracking(e){e.addEventListener(`click`,maybeSetLastButtonClicked),e.addEventListener(`focusin`,maybeSetLastButtonClicked),e.addEventListener(`focusout`,maybeUnsetLastButtonClicked)}function addHxOnEventHandler(e,t,n){let r=getInternalData(e);Array.isArray(r.onHandlers)||(r.onHandlers=[]);let i,a=function(t){maybeEval(e,function(){eltIsDisabled(e)||(i||=Function(`event`,n),i.call(e,t))})};e.addEventListener(t,a),r.onHandlers.push({event:t,listener:a})}function processHxOnWildcard(e){deInitOnHandlers(e);for(let t=0;t<e.attributes.length;t++){let n=e.attributes[t].name,r=e.attributes[t].value;if(startsWith(n,`hx-on`)||startsWith(n,`data-hx-on`)){let t=n.indexOf(`-on`)+3,i=n.slice(t,t+1);if(i===`-`||i===`:`){let i=n.slice(t+1);startsWith(i,`:`)?i=`htmx`+i:startsWith(i,`-`)?i=`htmx:`+i.slice(1):startsWith(i,`htmx-`)&&(i=`htmx:`+i.slice(5)),addHxOnEventHandler(e,i,r)}}}}function initNode(e){triggerEvent(e,`htmx:beforeProcessNode`);let t=getInternalData(e),n=getTriggerSpecs(e);processVerbs(e,t,n)||(getClosestAttributeValue(e,`hx-boost`)===`true`?boostElement(e,t,n):hasAttribute(e,`hx-trigger`)&&n.forEach(function(n){addTriggerHandler(e,n,t,function(){})})),(e.tagName===`FORM`||getRawAttribute(e,`type`)===`submit`&&hasAttribute(e,`form`))&&initButtonTracking(e),t.firstInitCompleted=!0,triggerEvent(e,`htmx:afterProcessNode`)}function maybeDeInitAndHash(e){if(!(e instanceof Element))return!1;let t=getInternalData(e),n=attributeHash(e);return t.initHash!==n&&(deInitNode(e),t.initHash=n,!0)}function processNode(e){if(e=resolveTarget(e),eltIsDisabled(e)){cleanUpElement(e);return}let t=[];maybeDeInitAndHash(e)&&t.push(e),forEach(findElementsToProcess(e),function(e){eltIsDisabled(e)?cleanUpElement(e):maybeDeInitAndHash(e)&&t.push(e)}),forEach(findHxOnWildcardElements(e),processHxOnWildcard),forEach(t,initNode)}function kebabEventName(e){return e.replace(/([a-z0-9])([A-Z])/g,`$1-$2`).toLowerCase()}function makeEvent(e,t){return new CustomEvent(e,{bubbles:!0,cancelable:!0,composed:!0,detail:t})}function triggerErrorEvent(e,t,n){triggerEvent(e,t,mergeObjects({error:t},n))}function ignoreEventForLogging(e){return e===`htmx:afterProcessNode`}function withExtensions(e,t,n){forEach(getExtensions(e,[],n),function(e){try{t(e)}catch(e){logError(e)}})}function logError(e){console.error(e)}function triggerEvent(e,t,n){e=resolveTarget(e),n??={},n.elt=e;let r=makeEvent(t,n);htmx.logger&&!ignoreEventForLogging(t)&&htmx.logger(e,t,n),n.error&&(logError(n.error+(n.target?`, `+n.target:``)),triggerEvent(e,`htmx:error`,{errorInfo:n}));let i=e.dispatchEvent(r),a=kebabEventName(t);if(i&&a!==t){let t=makeEvent(a,r.detail);i&&=e.dispatchEvent(t)}return withExtensions(asElement(e),function(e){i=i&&e.onEvent(t,r)!==!1&&!r.defaultPrevented}),i}let currentPathForHistory;function setCurrentPathForHistory(e){currentPathForHistory=e,canAccessLocalStorage()&&sessionStorage.setItem(`htmx-current-path-for-history`,e)}setCurrentPathForHistory(location.pathname+location.search);function getHistoryElement(){return getDocument().querySelector(`[hx-history-elt],[data-hx-history-elt]`)||getDocument().body}function saveToHistoryCache(e,t){if(!canAccessLocalStorage())return;let n=cleanInnerHtmlForHistory(t),r=getDocument().title,i=window.scrollY;if(htmx.config.historyCacheSize<=0){sessionStorage.removeItem(`htmx-history-cache`);return}e=normalizePath(e);let a=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let t=0;t<a.length;t++)if(a[t].url===e){a.splice(t,1);break}let o={url:e,content:n,title:r,scroll:i};for(triggerEvent(getDocument().body,`htmx:historyItemCreated`,{item:o,cache:a}),a.push(o);a.length>htmx.config.historyCacheSize;)a.shift();for(;a.length>0;)try{sessionStorage.setItem(`htmx-history-cache`,JSON.stringify(a));break}catch(e){triggerErrorEvent(getDocument().body,`htmx:historyCacheError`,{cause:e,cache:a}),a.shift()}}function getCachedHistory(e){if(!canAccessLocalStorage())return null;e=normalizePath(e);let t=parseJSON(sessionStorage.getItem(`htmx-history-cache`))||[];for(let n=0;n<t.length;n++)if(t[n].url===e)return t[n];return null}function cleanInnerHtmlForHistory(e){let t=htmx.config.requestClass,n=e.cloneNode(!0);return forEach(findAll(n,`.`+t),function(e){removeClassFromElement(e,t)}),forEach(findAll(n,`[data-disabled-by-htmx]`),function(e){e.removeAttribute(`disabled`)}),n.innerHTML}function saveCurrentPageToHistory(){let e=getHistoryElement(),t=currentPathForHistory;canAccessLocalStorage()&&(t=sessionStorage.getItem(`htmx-current-path-for-history`)),t||=location.pathname+location.search,getDocument().querySelector(`[hx-history="false" i],[data-hx-history="false" i]`)||(triggerEvent(getDocument().body,`htmx:beforeHistorySave`,{path:t,historyElt:e}),saveToHistoryCache(t,e)),htmx.config.historyEnabled&&history.replaceState({htmx:!0},getDocument().title,location.href)}function pushUrlIntoHistory(e){htmx.config.getCacheBusterParam&&(e=e.replace(/org\.htmx\.cache-buster=[^&]*&?/,``),(endsWith(e,`&`)||endsWith(e,`?`))&&(e=e.slice(0,-1))),htmx.config.historyEnabled&&history.pushState({htmx:!0},``,e),setCurrentPathForHistory(e)}function replaceUrlInHistory(e){htmx.config.historyEnabled&&history.replaceState({htmx:!0},``,e),setCurrentPathForHistory(e)}function settleImmediately(e){forEach(e,function(e){e.call(void 0)})}function loadHistoryFromServer(e){let t=new XMLHttpRequest,n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0},r={path:e,xhr:t,historyElt:getHistoryElement(),swapSpec:n};t.open(`GET`,e,!0),htmx.config.historyRestoreAsHxRequest&&t.setRequestHeader(`HX-Request`,`true`),t.setRequestHeader(`HX-History-Restore-Request`,`true`),t.setRequestHeader(`HX-Current-URL`,location.href),t.onload=function(){this.status>=200&&this.status<400?(r.response=this.response,triggerEvent(getDocument().body,`htmx:historyCacheMissLoad`,r),swap(r.historyElt,r.response,n,{contextElement:r.historyElt,historyRequest:!0}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,{path:e,cacheMiss:!0,serverResponse:r.response})):triggerErrorEvent(getDocument().body,`htmx:historyCacheMissLoadError`,r)},triggerEvent(getDocument().body,`htmx:historyCacheMiss`,r)&&t.send()}function restoreHistory(e){saveCurrentPageToHistory(),e||=location.pathname+location.search;let t=getCachedHistory(e);if(t){let n={swapStyle:`innerHTML`,swapDelay:0,settleDelay:0,scroll:t.scroll},r={path:e,item:t,historyElt:getHistoryElement(),swapSpec:n};triggerEvent(getDocument().body,`htmx:historyCacheHit`,r)&&(swap(r.historyElt,t.content,n,{contextElement:r.historyElt,title:t.title}),setCurrentPathForHistory(r.path),triggerEvent(getDocument().body,`htmx:historyRestore`,r))}else htmx.config.refreshOnHistoryMiss?htmx.location.reload(!0):loadHistoryFromServer(e)}function addRequestIndicatorClasses(e){let t=findAttributeTargets(e,`hx-indicator`);return t??=[e],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,addClassToElement(e,htmx.config.requestClass)}),t}function disableElements(e){let t=findAttributeTargets(e,`hx-disabled-elt`);return t??=[],forEach(t,function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||0)+1,e.hasAttribute(`disabled`)||(e.setAttribute(`disabled`,``),e.setAttribute(`data-disabled-by-htmx`,``))}),t}function removeRequestIndicators(e,t){forEach(e.concat(t),function(e){let t=getInternalData(e);t.requestCount=(t.requestCount||1)-1}),forEach(e,function(e){getInternalData(e).requestCount===0&&removeClassFromElement(e,htmx.config.requestClass)}),forEach(t,function(e){getInternalData(e).requestCount===0&&e.hasAttribute(`data-disabled-by-htmx`)&&(e.removeAttribute(`disabled`),e.removeAttribute(`data-disabled-by-htmx`))})}function haveSeenNode(e,t){for(let n=0;n<e.length;n++)if(e[n].isSameNode(t))return!0;return!1}function shouldInclude(e){let t=e;return t.name===``||t.name==null||t.disabled||closest(t,`fieldset[disabled]`)||t.type===`button`||t.type===`submit`||t.tagName===`image`||t.tagName===`reset`||t.tagName===`file`?!1:t.type===`checkbox`||t.type===`radio`?t.checked:!0}function addValueToFormData(e,t,n){e!=null&&t!=null&&(Array.isArray(t)?t.forEach(function(t){n.append(e,t)}):n.append(e,t))}function removeValueFromFormData(e,t,n){if(e!=null&&t!=null){let r=n.getAll(e);r=Array.isArray(t)?r.filter(e=>t.indexOf(e)<0):r.filter(e=>e!==t),n.delete(e),forEach(r,t=>n.append(e,t))}}function getValueFromInput(e){return e instanceof HTMLSelectElement&&e.multiple?toArray(e.querySelectorAll(`option:checked`)).map(function(e){return e.value}):e instanceof HTMLInputElement&&e.files?toArray(e.files):e.value}function processInputValue(e,t,n,r,i){r==null||haveSeenNode(e,r)||(e.push(r),shouldInclude(r)&&(addValueToFormData(getRawAttribute(r,`name`),getValueFromInput(r),t),i&&validateElement(r,n)),r instanceof HTMLFormElement&&(forEach(r.elements,function(r){e.indexOf(r)>=0?removeValueFromFormData(r.name,getValueFromInput(r),t):e.push(r),i&&validateElement(r,n)}),new FormData(r).forEach(function(e,n){e instanceof File&&e.name===``||addValueToFormData(n,e,t)})))}function validateElement(e,t){let n=e;n.willValidate&&(triggerEvent(n,`htmx:validation:validate`),n.checkValidity()||(triggerEvent(n,`htmx:validation:failed`,{message:n.validationMessage,validity:n.validity})&&!t.length&&htmx.config.reportValidityOfForms&&n.reportValidity(),t.push({elt:n,message:n.validationMessage,validity:n.validity})))}function overrideFormData(e,t){for(let n of t.keys())e.delete(n);return t.forEach(function(t,n){e.append(n,t)}),e}function getInputValues(e,t){let n=[],r=new FormData,i=new FormData,a=[],o=getInternalData(e);o.lastButtonClicked&&!bodyContains(o.lastButtonClicked)&&(o.lastButtonClicked=null);let s=e instanceof HTMLFormElement&&e.noValidate!==!0||getAttributeValue(e,`hx-validate`)===`true`;if(o.lastButtonClicked&&(s&&=o.lastButtonClicked.formNoValidate!==!0),t!==`get`&&processInputValue(n,i,a,getRelatedForm(e),s),processInputValue(n,r,a,e,s),o.lastButtonClicked||e.tagName===`BUTTON`||e.tagName===`INPUT`&&getRawAttribute(e,`type`)===`submit`){let t=o.lastButtonClicked||e;addValueToFormData(getRawAttribute(t,`name`),t.value,i)}return forEach(findAttributeTargets(e,`hx-include`),function(e){processInputValue(n,r,a,asElement(e),s),matches(e,`form`)||forEach(asParentNode(e).querySelectorAll(INPUT_SELECTOR),function(e){processInputValue(n,r,a,e,s)})}),overrideFormData(r,i),{errors:a,formData:r,values:formDataProxy(r)}}function appendParam(e,t,n){e!==``&&(e+=`&`),String(n)===`[object Object]`&&(n=JSON.stringify(n));let r=encodeURIComponent(n);return e+=encodeURIComponent(t)+`=`+r,e}function urlEncode(e){e=formDataFromObject(e);let t=``;return e.forEach(function(e,n){t=appendParam(t,n,e)}),t}function getHeaders(e,t,n){let r={"HX-Request":`true`,"HX-Trigger":getRawAttribute(e,`id`),"HX-Trigger-Name":getRawAttribute(e,`name`),"HX-Target":getAttributeValue(t,`id`),"HX-Current-URL":location.href};return getValuesForElement(e,`hx-headers`,!1,r),n!==void 0&&(r[`HX-Prompt`]=n),getInternalData(e).boosted&&(r[`HX-Boosted`]=`true`),r}function filterValues(e,t){let n=getClosestAttributeValue(t,`hx-params`);if(n){if(n===`none`)return new FormData;if(n===`*`)return e;if(n.indexOf(`not `)===0)return forEach(n.slice(4).split(`,`),function(t){t=t.trim(),e.delete(t)}),e;{let t=new FormData;return forEach(n.split(`,`),function(n){n=n.trim(),e.has(n)&&e.getAll(n).forEach(function(e){t.append(n,e)})}),t}}return e}function isAnchorLink(e){return!!getRawAttribute(e,`href`)&&getRawAttribute(e,`href`).indexOf(`#`)>=0}function getSwapSpecification(e,t){let n=t||getClosestAttributeValue(e,`hx-swap`),r={swapStyle:getInternalData(e).boosted?`innerHTML`:htmx.config.defaultSwapStyle,swapDelay:htmx.config.defaultSwapDelay,settleDelay:htmx.config.defaultSettleDelay};if(htmx.config.scrollIntoViewOnBoost&&getInternalData(e).boosted&&!isAnchorLink(e)&&(r.show=`top`),n){let e=splitOnWhitespace(n);if(e.length>0)for(let t=0;t<e.length;t++){let n=e[t];if(n.indexOf(`swap:`)===0)r.swapDelay=parseInterval(n.slice(5));else if(n.indexOf(`settle:`)===0)r.settleDelay=parseInterval(n.slice(7));else if(n.indexOf(`transition:`)===0)r.transition=n.slice(11)===`true`;else if(n.indexOf(`ignoreTitle:`)===0)r.ignoreTitle=n.slice(12)===`true`;else if(n.indexOf(`scroll:`)===0){var i=n.slice(7).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.scroll=e,r.scrollTarget=a}else if(n.indexOf(`show:`)===0){var i=n.slice(5).split(`:`);let e=i.pop();var a=i.length>0?i.join(`:`):null;r.show=e,r.showTarget=a}else n.indexOf(`focus-scroll:`)===0?r.focusScroll=n.slice(13)==`true`:t==0?r.swapStyle=n:logError(`Unknown modifier in hx-swap: `+n)}}return r}function usesFormData(e){return getClosestAttributeValue(e,`hx-encoding`)===`multipart/form-data`||matches(e,`form`)&&getRawAttribute(e,`enctype`)===`multipart/form-data`}function encodeParamsForBody(e,t,n){let r=null;return withExtensions(t,function(i){r??=i.encodeParameters(e,n,t)}),r??(usesFormData(t)?overrideFormData(new FormData,formDataFromObject(n)):urlEncode(n))}function makeSettleInfo(e){return{tasks:[],elts:[e]}}function updateScrollState(e,t){let n=e[0],r=e[e.length-1];if(t.scroll){var i=null;t.scrollTarget&&(i=asElement(querySelectorExt(n,t.scrollTarget))),t.scroll===`top`&&(n||i)&&(i||=n,i.scrollTop=0),t.scroll===`bottom`&&(r||i)&&(i||=r,i.scrollTop=i.scrollHeight),typeof t.scroll==`number`&&getWindow().setTimeout(function(){window.scrollTo(0,t.scroll)},0)}if(t.show){var i=null;if(t.showTarget){let e=t.showTarget;t.showTarget===`window`&&(e=`body`),i=asElement(querySelectorExt(n,e))}t.show===`top`&&(n||i)&&(i||=n,i.scrollIntoView({block:`start`,behavior:htmx.config.scrollBehavior})),t.show===`bottom`&&(r||i)&&(i||=r,i.scrollIntoView({block:`end`,behavior:htmx.config.scrollBehavior}))}}function getValuesForElement(e,t,n,r,i){if(r??={},e==null)return r;let a=getAttributeValue(e,t);if(a){let t=a.trim(),o=n;if(t===`unset`)return null;t.indexOf(`javascript:`)===0?(t=t.slice(11),o=!0):t.indexOf(`js:`)===0&&(t=t.slice(3),o=!0),t.indexOf(`{`)!==0&&(t=`{`+t+`}`);let s;s=o?maybeEval(e,function(){return i?Function(`event`,`return (`+t+`)`).call(e,i):Function(`return (`+t+`)`).call(e)},{}):parseJSON(t);for(let e of Object.keys(s))r[e]??(r[e]=s[e])}return getValuesForElement(asElement(parentElt(e)),t,n,r,i)}function maybeEval(e,t,n){return htmx.config.allowEval?t():(triggerErrorEvent(e,`htmx:evalDisallowedError`),n)}function getHXVarsForElement(e,t,n){return getValuesForElement(e,`hx-vars`,!0,n,t)}function getHXValsForElement(e,t,n){return getValuesForElement(e,`hx-vals`,!1,n,t)}function getExpressionVars(e,t){return mergeObjects(getHXVarsForElement(e,t),getHXValsForElement(e,t))}function safelySetHeaderValue(e,t,n){if(n!==null)try{e.setRequestHeader(t,n)}catch{e.setRequestHeader(t,encodeURIComponent(n)),e.setRequestHeader(t+`-URI-AutoEncoded`,`true`)}}function getPathFromResponse(e){if(e.responseURL)try{let t=new URL(e.responseURL);return t.pathname+t.search}catch{triggerErrorEvent(getDocument().body,`htmx:badResponseUrl`,{url:e.responseURL})}}function hasHeader(e,t){return e.getResponseHeader(t)!==null}function ajaxHelper(e,t,n){if(e=e.toLowerCase(),n){if(n instanceof Element||typeof n==`string`)return issueAjaxRequest(e,t,null,null,{targetOverride:resolveTarget(n)||DUMMY_ELT,returnPromise:!0});{let r=resolveTarget(n.target);return(n.target&&!r||n.source&&!r&&!resolveTarget(n.source))&&(r=DUMMY_ELT),issueAjaxRequest(e,t,resolveTarget(n.source),n.event,{handler:n.handler,headers:n.headers,values:n.values,targetOverride:r,swapOverride:n.swap,select:n.select,returnPromise:!0,push:n.push,replace:n.replace,selectOOB:n.selectOOB})}}return issueAjaxRequest(e,t,null,null,{returnPromise:!0})}function hierarchyForElt(e){let t=[];for(;e;)t.push(e),e=e.parentElement;return t}function verifyPath(e,t,n){let r=new URL(t,location.protocol===`about:`?window.origin:location.href),i=(location.protocol===`about:`?window.origin:location.origin)===r.origin;return htmx.config.selfRequestsOnly&&!i?!1:triggerEvent(e,`htmx:validateUrl`,mergeObjects({url:r,sameHost:i},n))}function formDataFromObject(e){if(e instanceof FormData)return e;let t=new FormData;for(let n of Object.keys(e))e[n]&&typeof e[n].forEach==`function`?e[n].forEach(function(e){t.append(n,e)}):typeof e[n]==`object`&&!(e[n]instanceof Blob)?t.append(n,JSON.stringify(e[n])):t.append(n,e[n]);return t}function formDataArrayProxy(e,t,n){return new Proxy(n,{get:function(n,r){return typeof r==`number`?n[r]:r===`length`?n.length:r===`push`?function(r){n.push(r),e.append(t,r)}:typeof n[r]==`function`?function(){n[r].apply(n,arguments),e.delete(t),n.forEach(function(n){e.append(t,n)})}:n[r]&&n[r].length===1?n[r][0]:n[r]},set:function(n,r,i){return n[r]=i,e.delete(t),n.forEach(function(n){e.append(t,n)}),!0}})}function formDataProxy(e){return new Proxy(e,{get:function(t,n){if(typeof n==`symbol`){let r=Reflect.get(t,n);return typeof r==`function`?function(){return r.apply(e,arguments)}:r}if(n===`toJSON`)return()=>Object.fromEntries(e);if(n in t&&typeof t[n]==`function`)return function(){return e[n].apply(e,arguments)};let r=e.getAll(n);if(r.length!==0)return r.length===1?r[0]:formDataArrayProxy(t,n,r)},set:function(e,t,n){return typeof t==`string`&&(e.delete(t),n&&typeof n.forEach==`function`?n.forEach(function(n){e.append(t,n)}):typeof n==`object`&&!(n instanceof Blob)?e.append(t,JSON.stringify(n)):e.append(t,n),!0)},deleteProperty:function(e,t){return typeof t==`string`&&e.delete(t),!0},ownKeys:function(e){return Reflect.ownKeys(Object.fromEntries(e))},getOwnPropertyDescriptor:function(e,t){return Reflect.getOwnPropertyDescriptor(Object.fromEntries(e),t)}})}function issueAjaxRequest(e,t,n,r,i,a){let o=null,s=null;if(i??={},i.returnPromise&&typeof Promise<`u`)var c=new Promise(function(e,t){o=e,s=t});n??=getDocument().body;let l=i.handler||handleAjaxResponse,u=i.select||null;if(!bodyContains(n))return maybeCall(o),c;let d=i.targetOverride||asElement(getTarget(n));if(d==null||d==DUMMY_ELT)return triggerErrorEvent(n,`htmx:targetError`,{target:getClosestAttributeValue(n,`hx-target`)}),maybeCall(s),c;let f=getInternalData(n),p=f.lastButtonClicked;if(p){let n=getRawAttribute(p,`formaction`);n!=null&&(t=n);let r=getRawAttribute(p,`formmethod`);if(r!=null){if(VERBS.includes(r.toLowerCase()))e=r;else return maybeCall(o),c}}let m=getClosestAttributeValue(n,`hx-confirm`);if(a===void 0&&triggerEvent(n,`htmx:confirm`,{target:d,elt:n,path:t,verb:e,triggeringEvent:r,etc:i,issueRequest:function(a){return issueAjaxRequest(e,t,n,r,i,!!a)},question:m})===!1)return maybeCall(o),c;let h=n,g=getClosestAttributeValue(n,`hx-sync`),_=null,v=!1;if(g){let e=g.split(`:`),t=e[0].trim();if(h=t===`this`?findThisElement(n,`hx-sync`):asElement(querySelectorExt(n,t)),g=(e[1]||`drop`).trim(),f=getInternalData(h),g===`drop`&&f.xhr&&f.abortable!==!0)return maybeCall(o),c;if(g===`abort`){if(f.xhr)return maybeCall(o),c;v=!0}else g===`replace`?triggerEvent(h,`htmx:abort`):g.indexOf(`queue`)===0&&(_=(g.split(` `)[1]||`last`).trim())}if(f.xhr){if(f.abortable)triggerEvent(h,`htmx:abort`);else{if(_==null){if(r){let e=getInternalData(r);e&&e.triggerSpec&&e.triggerSpec.queue&&(_=e.triggerSpec.queue)}_??=`last`}return f.queuedRequests??(f.queuedRequests=[]),_===`first`&&f.queuedRequests.length===0||_===`all`?f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)}):_===`last`&&(f.queuedRequests=[],f.queuedRequests.push(function(){issueAjaxRequest(e,t,n,r,i)})),maybeCall(o),c}}let y=new XMLHttpRequest;f.xhr=y,f.abortable=v;let b=function(){f.xhr=null,f.abortable=!1,f.queuedRequests!=null&&f.queuedRequests.length>0&&f.queuedRequests.shift()()},x=getClosestAttributeValue(n,`hx-prompt`);if(x){var S=prompt(x);if(S===null||!triggerEvent(n,`htmx:prompt`,{prompt:S,target:d}))return maybeCall(o),b(),c}if(m&&!a&&!confirm(m))return maybeCall(o),b(),c;let C=getHeaders(n,d,S);e!==`get`&&!usesFormData(n)&&(C[`Content-Type`]=`application/x-www-form-urlencoded`),i.headers&&(C=mergeObjects(C,i.headers));let w=getInputValues(n,e),T=w.errors,E=w.formData;i.values&&overrideFormData(E,formDataFromObject(i.values));let D=overrideFormData(E,formDataFromObject(getExpressionVars(n,r))),O=filterValues(D,n);htmx.config.getCacheBusterParam&&e===`get`&&O.set(`org.htmx.cache-buster`,getRawAttribute(d,`id`)||`true`),(t==null||t===``)&&(t=location.href);let k=getValuesForElement(n,`hx-request`),A=getInternalData(n).boosted,j=htmx.config.methodsThatUseUrlParams.indexOf(e)>=0,M={boosted:A,useUrlParams:j,formData:O,parameters:formDataProxy(O),unfilteredFormData:D,unfilteredParameters:formDataProxy(D),headers:C,elt:n,target:d,verb:e,errors:T,withCredentials:i.credentials||k.credentials||htmx.config.withCredentials,timeout:i.timeout||k.timeout||htmx.config.timeout,path:t,triggeringEvent:r};if(!triggerEvent(n,`htmx:configRequest`,M))return maybeCall(o),b(),c;if(t=M.path,e=M.verb,C=M.headers,O=formDataFromObject(M.parameters),T=M.errors,j=M.useUrlParams,T&&T.length>0)return triggerEvent(n,`htmx:validation:halted`,M),maybeCall(o),b(),c;let N=t.split(`#`),P=N[0],F=N[1],I=t;if(j&&(I=P,O.keys().next().done||(I.indexOf(`?`)<0?I+=`?`:I+=`&`,I+=urlEncode(O),F&&(I+=`#`+F))),!verifyPath(n,I,M))return triggerErrorEvent(n,`htmx:invalidPath`,M),maybeCall(s),b(),c;if(y.open(e.toUpperCase(),I,!0),y.overrideMimeType(`text/html`),y.withCredentials=M.withCredentials,y.timeout=M.timeout,!k.noHeaders)for(let e of Object.keys(C))safelySetHeaderValue(y,e,C[e]);let L={xhr:y,target:d,requestConfig:M,etc:i,boosted:A,select:u,pathInfo:{requestPath:t,finalRequestPath:I,responsePath:null,anchor:F}};if(y.onload=function(){try{let e=hierarchyForElt(n);if(L.pathInfo.responsePath=getPathFromResponse(y),l(n,L),L.keepIndicators!==!0&&removeRequestIndicators(R,z),triggerEvent(n,`htmx:afterRequest`,L),triggerEvent(n,`htmx:afterOnLoad`,L),!bodyContains(n)){let t=null;for(;e.length>0&&t==null;){let n=e.shift();bodyContains(n)&&(t=n)}t&&(triggerEvent(t,`htmx:afterRequest`,L),triggerEvent(t,`htmx:afterOnLoad`,L))}maybeCall(o)}catch(e){throw triggerErrorEvent(n,`htmx:onLoadError`,mergeObjects({error:e},L)),e}finally{b()}},y.onerror=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendError`,L),maybeCall(s),b()},y.onabort=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:sendAbort`,L),maybeCall(s),b()},y.ontimeout=function(){removeRequestIndicators(R,z),triggerErrorEvent(n,`htmx:afterRequest`,L),triggerErrorEvent(n,`htmx:timeout`,L),maybeCall(s),b()},!triggerEvent(n,`htmx:beforeRequest`,L))return maybeCall(o),b(),c;var R=addRequestIndicatorClasses(n),z=disableElements(n);forEach([`loadstart`,`loadend`,`progress`,`abort`],function(e){forEach([y,y.upload],function(t){t.addEventListener(e,function(t){triggerEvent(n,`htmx:xhr:`+e,{lengthComputable:t.lengthComputable,loaded:t.loaded,total:t.total})})})}),triggerEvent(n,`htmx:beforeSend`,L);let B=j?null:encodeParamsForBody(y,n,O);return y.send(B),c}function determineHistoryUpdates(e,t){let n=t.xhr,r=null,i=null;if(hasHeader(n,`HX-Push`)?(r=n.getResponseHeader(`HX-Push`),i=`push`):hasHeader(n,`HX-Push-Url`)?(r=n.getResponseHeader(`HX-Push-Url`),i=`push`):hasHeader(n,`HX-Replace-Url`)&&(r=n.getResponseHeader(`HX-Replace-Url`),i=`replace`),r)return r===`false`?{}:{type:i,path:r};let a=t.pathInfo.finalRequestPath,o=t.pathInfo.responsePath,s=t.etc.push||getClosestAttributeValue(e,`hx-push-url`),c=t.etc.replace||getClosestAttributeValue(e,`hx-replace-url`);c===`false`&&(c=null);let l=getInternalData(e).boosted,u=null,d=null;return s?(u=`push`,d=s):c?(u=`replace`,d=c):l&&(u=`push`,d=o||a),d?d===`false`?{}:(d===`true`&&(d=o||a),t.pathInfo.anchor&&d.indexOf(`#`)===-1&&(d=d+`#`+t.pathInfo.anchor),{type:u,path:d}):{}}function codeMatches(e,t){return new RegExp(e.code).test(t.toString(10))}function resolveResponseHandling(e){for(var t=0;t<htmx.config.responseHandling.length;t++){var n=htmx.config.responseHandling[t];if(codeMatches(n,e.status))return n}return{swap:!1}}function handleTitle(e){if(e){let t=find(`title`);t?t.textContent=e:window.document.title=e}}function resolveRetarget(e,t){if(t===`this`)return e;let n=asElement(querySelectorExt(e,t));if(n==null)throw triggerErrorEvent(e,`htmx:targetError`,{target:t}),Error(`Invalid re-target ${t}`);return n}function handleAjaxResponse(e,t){let n=t.xhr,r=t.target,i=t.etc,a=t.select;if(!triggerEvent(e,`htmx:beforeOnLoad`,t))return;if(hasHeader(n,`HX-Trigger`)&&handleTriggerHeader(n,`HX-Trigger`,e),hasHeader(n,`HX-Location`)){let e=n.getResponseHeader(`HX-Location`);var o={};e.indexOf(`{`)===0&&(o=parseJSON(e),e=o.path,delete o.path),o.push=o.push??`true`,ajaxHelper(`get`,e,o);return}let s=hasHeader(n,`HX-Refresh`)&&n.getResponseHeader(`HX-Refresh`)===`true`;if(hasHeader(n,`HX-Redirect`)){t.keepIndicators=!0,htmx.location.href=n.getResponseHeader(`HX-Redirect`),s&&htmx.location.reload();return}if(s){t.keepIndicators=!0,htmx.location.reload();return}let c=determineHistoryUpdates(e,t),l=resolveResponseHandling(n),u=l.swap,d=!!l.error,f=htmx.config.ignoreTitle||l.ignoreTitle,p=l.select;l.target&&(t.target=resolveRetarget(e,l.target));var m=i.swapOverride;m==null&&l.swapOverride&&(m=l.swapOverride),hasHeader(n,`HX-Retarget`)&&(t.target=resolveRetarget(e,n.getResponseHeader(`HX-Retarget`))),hasHeader(n,`HX-Reswap`)&&(m=n.getResponseHeader(`HX-Reswap`));var h=n.response,g=mergeObjects({shouldSwap:u,serverResponse:h,isError:d,ignoreTitle:f,selectOverride:p,swapOverride:m},t);if((!l.event||triggerEvent(r,l.event,g))&&triggerEvent(r,`htmx:beforeSwap`,g)){if(r=g.target,h=g.serverResponse,d=g.isError,f=g.ignoreTitle,p=g.selectOverride,m=g.swapOverride,t.target=r,t.failed=d,t.successful=!d,g.shouldSwap){n.status===286&&cancelPolling(e),withExtensions(e,function(t){h=t.transformResponse(h,n,e)}),c.type&&saveCurrentPageToHistory();var _=getSwapSpecification(e,m);_.hasOwnProperty(`ignoreTitle`)||(_.ignoreTitle=f),addClassToElement(r,htmx.config.swappingClass),a&&(p=a),hasHeader(n,`HX-Reselect`)&&(p=n.getResponseHeader(`HX-Reselect`));let o=i.selectOOB||getClosestAttributeValue(e,`hx-select-oob`),s=getClosestAttributeValue(e,`hx-select`);swap(r,h,_,{select:p===`unset`?null:p||s,selectOOB:o,eventInfo:t,anchor:t.pathInfo.anchor,contextElement:e,afterSwapCallback:function(){if(hasHeader(n,`HX-Trigger-After-Swap`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Swap`,t)}},afterSettleCallback:function(){if(hasHeader(n,`HX-Trigger-After-Settle`)){let t=e;bodyContains(e)||(t=getDocument().body),handleTriggerHeader(n,`HX-Trigger-After-Settle`,t)}},beforeSwapCallback:function(){c.type&&(triggerEvent(getDocument().body,`htmx:beforeHistoryUpdate`,mergeObjects({history:c},t)),c.type===`push`?(pushUrlIntoHistory(c.path),triggerEvent(getDocument().body,`htmx:pushedIntoHistory`,{path:c.path})):(replaceUrlInHistory(c.path),triggerEvent(getDocument().body,`htmx:replacedInHistory`,{path:c.path})))}})}d&&triggerErrorEvent(e,`htmx:responseError`,mergeObjects({error:`Response Status Error Code `+n.status+` from `+t.pathInfo.requestPath},t))}}const extensions={};function extensionBase(){return{init:function(e){return null},getSelectors:function(){return null},onEvent:function(e,t){return!0},transformResponse:function(e,t,n){return e},isInlineSwap:function(e){return!1},handleSwap:function(e,t,n,r){return!1},encodeParameters:function(e,t,n){return null}}}function defineExtension(e,t){t.init&&t.init(internalAPI),extensions[e]=mergeObjects(extensionBase(),t)}function removeExtension(e){delete extensions[e]}function getExtensions(e,t,n){if(t??=[],e==null)return t;n??=[];let r=getAttributeValue(e,`hx-ext`);return r&&forEach(r.split(`,`),function(e){if(e=e.replace(/ /g,``),e.slice(0,7)==`ignore:`)n.push(e.slice(7));else if(n.indexOf(e)<0){let n=extensions[e];n&&t.indexOf(n)<0&&t.push(n)}}),getExtensions(asElement(parentElt(e)),t,n)}var isReady=!1;getDocument().addEventListener(`DOMContentLoaded`,function(){isReady=!0});function ready(e){isReady||getDocument().readyState===`complete`?e():getDocument().addEventListener(`DOMContentLoaded`,e)}function insertIndicatorStyles(){if(htmx.config.includeIndicatorStyles!==!1){let e=htmx.config.inlineStyleNonce?` nonce="${htmx.config.inlineStyleNonce}"`:``,t=htmx.config.indicatorClass,n=htmx.config.requestClass;getDocument().head.insertAdjacentHTML(`beforeend`,`<style${e}>.${t}{opacity:0;visibility: hidden} .${n} .${t}, .${n}.${t}{opacity:1;visibility: visible;transition: opacity 200ms ease-in}</style>`)}}function getMetaConfig(){let e=getDocument().querySelector(`meta[name="htmx-config"]`);return e?parseJSON(e.content):null}function mergeMetaConfig(){let e=getMetaConfig();e&&(htmx.config=mergeObjects(htmx.config,e))}return ready(function(){mergeMetaConfig(),insertIndicatorStyles();let e=getDocument().body;processNode(e);let t=getDocument().querySelectorAll(`[hx-trigger='restored'],[data-hx-trigger='restored']`);e.addEventListener(`htmx:abort`,function(e){let t=getInternalData(e.detail.elt||e.target);t&&t.xhr&&t.xhr.abort()});let n=window.onpopstate?window.onpopstate.bind(window):null;window.onpopstate=function(e){e.state&&e.state.htmx?(restoreHistory(),forEach(t,function(e){triggerEvent(e,`htmx:restored`,{document:getDocument(),triggerEvent})})):n&&n(e)},getWindow().setTimeout(function(){triggerEvent(e,`htmx:load`,{}),e=null},0)}),htmx})();async function searchZhihuInternal(e){let t=loadLlmConfig();try{let n=await fetch(`/api/zhihu-search`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({query:e,accessSecret:t.zhihuSecret||``})});if(!n.ok)return[];let r=await n.json();return r.ok&&Array.isArray(r.items)?r.items:[]}catch{return[]}}var STORAGE_KEY$1=`zb-llm-config-v3`;function loadLlmConfig(){try{let e=localStorage.getItem(STORAGE_KEY$1);if(e){let t=JSON.parse(e),n=t.provider===`gemini`||t.provider===`openai`?t.provider:`codex-cli`;return{provider:n,baseUrl:t.baseUrl??`https://generativelanguage.googleapis.com/v1beta`,apiKey:t.apiKey??``,model:t.model??(n===`codex-cli`?`codex-cli (本地后台)`:`gemini-4-neon-medium`)}}}catch{}return{provider:`codex-cli`,baseUrl:`https://generativelanguage.googleapis.com/v1beta`,apiKey:``,model:`codex-cli (本地后台)`}}function saveLlmConfig(e){try{localStorage.setItem(STORAGE_KEY$1,JSON.stringify(e))}catch{}}function hasLiveLlm(){let e=loadLlmConfig();return e.provider===`codex-cli`||!!(e.apiKey.trim()&&e.model.trim())}function activeEngineLabel(){let e=loadLlmConfig();return e.provider===`codex-cli`?`Codex Agent · 本地后台 CLI`:e.apiKey.trim()?e.provider===`gemini`?`Gemini · ${e.model}`:`LLM · ${e.model}`:`本地智能规则引擎`}async function callLlmChat(e,t,n=320,r=`chat`){let i=loadLlmConfig();if(i.provider===`codex-cli`){let n=await fetch(`/api/local-agent/chat`,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemPrompt:e,userPrompt:t,task:r})}),i=await n.text(),a={};try{a=JSON.parse(i)}catch{throw n.ok?Error(`Codex Agent 返回了非 JSON 响应: ${i.slice(0,140)}`):Error(`Codex Agent HTTP ${n.status}: ${i.slice(0,180)}`)}if(!n.ok||!a.ok||!a.content)throw Error(a.error||`Codex Agent HTTP ${n.status} (空响应)`);return a.content.trim()}if(!i.apiKey.trim())return null;if(i.provider===`gemini`){let r=(i.baseUrl.trim()||`https://generativelanguage.googleapis.com/v1beta`).replace(/\/+$/,``),a=i.model.trim()||`gemini-4-neon-medium`,o=`${r}/models/${encodeURIComponent(a)}:generateContent?key=${encodeURIComponent(i.apiKey.trim())}`,s=await fetch(o,{method:`POST`,headers:{"Content-Type":`application/json`},body:JSON.stringify({systemInstruction:{parts:[{text:e}]},contents:[{role:`user`,parts:[{text:t}]}],generationConfig:{temperature:.3,maxOutputTokens:n}})});if(!s.ok){let e=await s.text().catch(()=>``);throw Error(`Gemini HTTP ${s.status}: ${e.slice(0,160)}`)}return(await s.json()).candidates?.[0]?.content?.parts?.[0]?.text?.trim()??null}let a=(i.baseUrl.trim()||`https://api.siliconflow.cn/v1`).replace(/\/+$/,``),o=await fetch(`${a}/chat/completions`,{method:`POST`,headers:{"Content-Type":`application/json`,Authorization:`Bearer ${i.apiKey.trim()}`},body:JSON.stringify({model:i.model.trim(),temperature:.3,max_tokens:n,messages:[{role:`system`,content:e},{role:`user`,content:t}]})});if(!o.ok){let e=await o.text().catch(()=>``);throw Error(`API HTTP ${o.status}: ${e.slice(0,160)}`)}return(await o.json()).choices?.[0]?.message?.content?.trim()??null}function fmtSrtTime(e){let t=Math.max(0,e),n=Math.floor(t/3600),r=Math.floor(t%3600/60),i=Math.floor(t%60),a=Math.round((t-Math.floor(t))*1e3),o=+(a===1e3);return`${String(n).padStart(2,`0`)}:${String(r).padStart(2,`0`)}:${String(i+o).padStart(2,`0`)},${String(o?0:a).padStart(3,`0`)}`}function planTimelineFixes(e,t=`overlaps`){if(e.length===0)return[];let n=e.map(e=>{let t=parseTimecodeRange(e.timecode);return{cue:e,origStart:t?.startSec??0,origEnd:t?.endSec??Math.max(1.2,e.durationSec),start:t?.startSec??0,end:t?.endSec??Math.max(1.2,e.durationSec),action:``}}),r=0,i=0;for(let e=0;e<n.length;e++){let t=n[e];e>0&&t.origStart+r<i-2&&(r=+(i+.5-t.origStart).toFixed(3)),r>0&&(t.start=+(t.origStart+r).toFixed(3),t.end=+(t.origEnd+r).toFixed(3),t.action=`多集归零顺延拼接`),t.end<=t.start+.2&&(t.end=+(t.start+1.5).toFixed(3),t.action=t.action||`修正起止倒挂`),i=Math.max(i,t.end)}for(let e=0;e<n.length-1;e++){let t=n[e],r=n[e+1];if(t.end>r.start-.02){if(r.start-t.start>=.65)t.end=+(r.start-.05).toFixed(3),t.action=t.action||`截断重叠尾帧`;else{let e=Math.max(.9,r.end-r.start);r.start=+(t.end+.05).toFixed(3),r.end=+(r.start+e).toFixed(3),r.action=r.action||`后移避开冲突`}}}if(t===`all`)for(let e=0;e<n.length;e++){let t=n[e],r=n[e+1];if(t.end-t.start<.8){let e=r?Math.min(t.start+.95,r.start-.05):t.start+1;e>t.end+.05&&(t.end=+e.toFixed(3),t.action=t.action||`拉长过短轴至可读时长`)}}let a=[];for(let e of n){let t=`${fmtSrtTime(e.start)} --> ${fmtSrtTime(e.end)}`;t!==e.cue.timecode&&a.push({cueIndex:e.cue.index,zh:e.cue.zh,beforeTimecode:e.cue.timecode,afterTimecode:t,beforeDurationSec:+Math.max(.1,e.origEnd-e.origStart).toFixed(2),newDurationSec:+Math.max(.2,e.end-e.start).toFixed(2),actionLabel:e.action||`时间轴校准`})}return a}function auditDramaFileHealth(e){let t=[],n=null,r=null,i=0;for(let a of e){let e=parseTimecodeRange(a.timecode);if(a.zh.trim()||t.push({id:`audit-empty-${a.index}`,severity:`warn`,type:`空台词`,cueIndexes:[a.index],summary:`第 #${String(a.index).padStart(2,`0`)} 条字幕缺少中文原台词`,detail:`时间码 ${a.timecode} 为空行，建议补充台词或删除冗余时间轴。`}),e){if(e.endSec<=e.startSec?t.push({id:`audit-inv-${a.index}`,severity:`error`,type:`时长异常`,cueIndexes:[a.index],summary:`第 #${String(a.index).padStart(2,`0`)} 条时间轴起止倒挂`,detail:`当前时间码 ${a.timecode} 的结束时间早于开始时间，会导致播放器无法显示。`}):e.durationSec<.8&&t.push({id:`audit-short-${a.index}`,severity:`warn`,type:`时长异常`,cueIndexes:[a.index],summary:`第 #${String(a.index).padStart(2,`0`)} 条时长仅 ${e.durationSec}s（< 0.8s 易一闪而过）`,detail:`台词「${a.zh.slice(0,18)}」展示时间过短，建议使用方案 B 利用后方空隙补足至 ≥ 0.9s。`}),r!==null&&r-e.startSec>=.05){let o=n!==null&&e.startSec<n-1.5;t.push({id:`audit-ovl-${i}-${a.index}`,severity:`error`,type:`时间轴冲突`,cueIndexes:[i,a.index],summary:o?`检测到多文件时间码归零：#${String(i).padStart(2,`0`)} 结束于 ${r.toFixed(2)}s，但 #${String(a.index).padStart(2,`0`)} 重新从 ${e.startSec.toFixed(2)}s 开始`:`第 #${String(i).padStart(2,`0`)} 条与 #${String(a.index).padStart(2,`0`)} 条时间戳真实重叠`,detail:o?`上传了多集独立从 00:00:00 计时的 SRT，直接合并会导致两集字幕叠在一起；可将后续集整体向后顺延。`:`#${i} 结束于 ${r.toFixed(2)}s，但 #${a.index} 已在 ${e.startSec.toFixed(2)}s 开始（真实重叠 ${(r-e.startSec).toFixed(2)}s），压制时会上下叠字。`})}n=e.startSec,r=e.endSec,i=a.index}}return t}function extractCharacterProfiles(e,t=`en`){let n=new Map;for(let t of e){let e=(t.speaker||`未命名角色`).replace(/[（(][^）)]*[）)]/g,``).trim()||`未命名角色`;n.set(e,(n.get(e)??0)+1)}let r=t===`ja`?`自然でテンポの良い会話調`:t===`ar`?`نبرة درامية واضحة`:`Crisp spoken dialogue`;return Array.from(n.entries()).slice(0,10).map(([e,t])=>({speaker:e,targetName:e,voiceStyle:r,lineCount:t}))}function buildZhihuSearchUrl(e){return`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(e.trim())}`}var IDIOM_PROVERB_CORPUS=[{id:`kb-idiom-yinhun`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`阴魂不散`,pattern:/阴魂不散/,literal:`lingering ghost won't disperse`,literalByLang:{en:`lingering ghost won't disperse`,ja:`幽霊が散らない（直訳）`,ar:`شبح لا يتبدد (ترجمة حرفية)`,es:`fantasma que no se dispersa`},localized:`just won't go away / like a bad penny`,localizedByLang:{en:`just won't go away / like a bad penny`,ja:`しつこく付きまとう / まるで亡霊のようだ`,ar:`لا يفارقني أبدًا / يلاحقني كالظل`,es:`no me deja en paz / sigue apareciendo`},reason:`直译“幽灵不散”在现代都市短剧中会显得像恐怖片，应按目标语种转译为高频口语表达缠人不放。`,zhihuQuery:`阴魂不散 翻译 影视字幕 本地化`},{id:`kb-idiom-ruzhizhang`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`了如指掌 / 如指掌`,pattern:/了?如指掌/,literal:`clear like pointing at palm`,literalByLang:{en:`clear like pointing at palm`,ja:`手のひらを指すように明らか（直訳）`,ar:`واضح مثل الإشارة إلى الكف`,es:`claro como señalar la palma`},localized:`know it like the back of my hand`,localizedByLang:{en:`know it like the back of my hand`,ja:`手に取るようにわかる`,ar:`أعرفه عن ظهر قلب`,es:`lo conozco como la palma de mi mano`},reason:`各语种都有精准原生习语，直接采用目标语对应惯用句更符合当地观众直觉。`,zhihuQuery:`了如指掌 习语 日语 英语 地道翻译`},{id:`kb-idiom-jifeidanda`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`鸡飞蛋打`,pattern:/鸡飞蛋打/,literal:`the chicken flies and eggs break`,literalByLang:{en:`the chicken flies and eggs break`,ja:`鶏が飛んで卵が割れる（直訳）`,ar:`طار الدجاج وتكسر البيض`,es:`el pollo vuela y los huevos se rompen`},localized:`end up with nothing / lose it all`,localizedByLang:{en:`end up with nothing / lose it all`,ja:`元も子もなくす / 虻蜂取らず`,ar:`تخسر كل شيء في النهاية`,es:`quedarse sin nada / perderlo todo`},reason:`海外观众不熟悉“鸡飞蛋打”意象，需直接转译为目标语“两头落空”的高频习语。`,zhihuQuery:`鸡飞蛋打 谚语 意译 影视字幕`},{id:`kb-idiom-fengchang`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`逢场作戏`,pattern:/逢场作戏/,literal:`put on a play at the venue`,literalByLang:{en:`put on a play at the venue`,ja:`その場で芝居を打つ（直訳）`,ar:`تمثيل مسرحية في المكان`,es:`hacer teatro en el lugar`},localized:`just playing a part / strictly for show`,localizedByLang:{en:`just playing a part / strictly for show`,ja:`その場しのぎの演技 / ただの契約関係`,ar:`مجرد تمثيل / علاقة شكلية فقط`,es:`solo es un montaje / pura apariencia`},reason:`契约婚姻/豪门短剧高频词，按目标语种转为“逢场演戏/契约作秀”更具剧感。`,zhihuQuery:`逢场作戏 霸总短剧 字幕翻译`},{id:`kb-idiom-daiman`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`不可怠慢 / 怠慢`,pattern:/不能怠慢|别怠慢|怠慢/,literal:`do not be slow and neglectful`,literalByLang:{en:`do not be slow and neglectful`,ja:`遅く怠けてはいけない（直訳）`,ar:`لا تكن بطيئًا ومهملًا`,es:`no seas lento ni descuidado`},localized:`can't afford to offend / treat with top respect`,localizedByLang:{en:`can't afford to offend / treat with top respect`,ja:`決して失礼があってはならない`,ar:`لا يمكننا التقصير في ضيافته`,es:`no podemos darnos el lujo de ofenderlo`},reason:`中文“怠慢”指礼数不周导致得罪贵客，应使用目标语中表达敬重与郑重的礼节句式。`,zhihuQuery:`怠慢 礼节 日语 英语 影视翻译`},{id:`kb-idiom-buke-duode`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`不可多得的人才`,pattern:/不可多得的人才|不可多得/,literal:`rarely obtainable talent`,literalByLang:{en:`rarely obtainable talent`,ja:`多く得られない人材（直訳）`,ar:`موهبة يصعب الحصول عليها كثيرًا`,es:`talento raramente obtenible`},localized:`one-in-a-million talent`,localizedByLang:{en:`one-in-a-million talent`,ja:`めったにいない逸材`,ar:`موهبة نادرة لا تُعوّض`,es:`un talento único en su clase`},reason:`夸赞顶尖人才使用目标语地道赞誉词比字面直译自然得多。`,zhihuQuery:`不可多得 逸材 字幕 地道表达`},{id:`kb-idiom-huadabing`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`画大饼`,pattern:/画大饼/,literal:`draw a big pancake`,literalByLang:{en:`draw a big pancake`,ja:`大きなお好み焼きを描く（直訳）`,ar:`يرسم فطيرة كبيرة`,es:`dibujar un gran panqueque`},localized:`empty promises / dangling a carrot`,localizedByLang:{en:`empty promises / dangling a carrot`,ja:`絵に描いた餅 / 空手形を切る`,ar:`وعود فارغة لا أساس لها`,es:`promesas vacías / vender humo`},reason:`职场 AI 短剧高频词，按目标语种转译为“空头支票/画饼充饥”的原生习语。`,zhihuQuery:`画大饼 职场 英语 日语 翻译`},{id:`kb-idiom-shuaiguo`,pack:`idioms`,packLabel:`民族谚语与成语`,term:`甩锅 / 背锅`,pattern:/甩锅|背锅/,literal:`throw the pot / carry the pot`,literalByLang:{en:`throw the pot / carry the pot`,ja:`鍋を投げる / 鍋を背負う（直訳）`,ar:`يرمي القدر / يحمل القدر`,es:`lanzar la olla / cargar la olla`},localized:`shift the blame / take the fall`,localizedByLang:{en:`shift the blame / take the fall`,ja:`責任を押し付ける / 貧乏くじを引く`,ar:`إلقاء اللوم على غيره / تحمّل الذنب`,es:`echar la culpa / cargar con el muerto`},reason:`职场与悬疑短剧高频词，按目标语种转译为“推卸责任/替人担责”。`,zhihuQuery:`甩锅 背锅 字幕 口语翻译`},{id:`kb-trope-social-id`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`大合照评论里回我ID / 要ID`,pattern:/回我\s*ID|有她\s*ID|大合照/,literal:`reply my ID in the group photo comment`,literalByLang:{en:`reply my ID in the group photo comment`,ja:`集合写真のコメントにIDを返して（直訳）`,ar:`رد على رقمي في تعليق الصورة الجماعية`,es:`responde mi ID en la foto grupal`},localized:`drop her @ / tag me in that group pic`,localizedByLang:{en:`drop her @ / tag me in that group pic`,ja:`集合写真にアカウントをメンションして / ID教えて`,ar:`اذكر حسابها في التعليقات / سوّي لي تاغ`,es:`pasa su @ / etiquétame en esa foto`},reason:`社媒语境应采用当地平台高频说法，避免生硬直译“回复ID”。`,zhihuQuery:`短视频 社媒 黑话 handle メンション 字幕翻译`},{id:`kb-trope-layoff`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`被裁 / 毕业 / 人员优化`,pattern:/被裁|裁员|人员优化/,literal:`be cut / optimized`,literalByLang:{en:`be cut / optimized`,ja:`人員最適化された（直訳）`,ar:`تم تحسين الموظفين (ترجمة حرفية)`,es:`optimización de personal`},localized:`laid off / let go`,localizedByLang:{en:`laid off / let go`,ja:`リストラされた / クビになった`,ar:`تم تسريحي من العمل`,es:`me despidieron / recorte de personal`},reason:`职场裁员切忌字面直译“优化”，应转为目标语境下真实的解雇/裁员口语。`,zhihuQuery:`裁员 优化 职场 日语 英语 翻译`},{id:`kb-trope-sannian`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`三年之期已到`,pattern:/三年之期已到/,literal:`The period of three years has arrived`,literalByLang:{en:`The period of three years has arrived`,ja:`三年の期限がすでに到着した（直訳）`,ar:`لقد وصلت فترة الثلاث سنوات`,es:`El período de tres años ha llegado`},localized:`Three years are up.`,localizedByLang:{en:`Three years are up.`,ja:`約束の3年が経った。`,ar:`انتهت السنوات الثلاث.`,es:`Se cumplieron los tres años.`},reason:`短剧前 3 秒黄金钩子，必须极简有力，严格控制字符数以匹配强节奏剪辑。`,zhihuQuery:`短剧出海 黄金三秒 字幕翻译 技巧`},{id:`kb-trope-dalian`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`打脸 / 逆袭`,pattern:/打脸|逆袭/,literal:`slap face / counter-attack`,literalByLang:{en:`slap face / counter-attack`,ja:`顔を叩く / 逆襲する（直訳）`,ar:`صفع الوجه / هجوم مضاد`,es:`abofetear la cara / contraataque`},localized:`prove them wrong / ultimate comeback`,localizedByLang:{en:`prove them wrong / ultimate comeback`,ja:`見返してやる / 大逆転`,ar:`سأثبت خطأهم / عودة منتصرة`,es:`demostrarles que se equivocan / gran revancha`},reason:`爆款爽剧核心情绪词，应传达反转爽感而非字面肢体暴力。`,zhihuQuery:`短剧 打脸 逆袭 出海 本地化`},{id:`kb-trope-lvcha`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`绿茶 / 白莲花`,pattern:/绿茶|白莲花/,literal:`green tea / white lotus`,literalByLang:{en:`green tea / white lotus`,ja:`緑茶 / 白い蓮の花（直訳）`,ar:`شاي أخضر / زهرة اللوتس البيضاء`,es:`té verde / loto blanco`},localized:`two-faced schemer / playing the innocent`,localizedByLang:{en:`two-faced schemer / playing the innocent`,ja:`あざとい女 / ぶりっ子`,ar:`متصنّعة البراءة / ذات وجهين`,es:`hipócrita / se hace la inocente`},reason:`海外受众无法从茶饮或植物联想心机人设，必须按目标语境直接译出人物性格。`,zhihuQuery:`绿茶 白莲花 日语 あざとい 英语 短剧翻译`},{id:`kb-trope-shaonainai`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`少奶奶 / 大小姐 / 总裁`,pattern:/少奶奶|大小姐|江总|霸总/,literal:`Young Grandma / Big Little Sister`,literalByLang:{en:`Young Grandma / Big Little Sister`,ja:`若いおばあさん / 大きいお姉さん（直訳）`,ar:`الجدة الشابة / الأخت الكبرى`,es:`abuela joven / hermana mayor`},localized:`Mrs. Jiang / the heiress / CEO`,localizedByLang:{en:`Mrs. Jiang / the heiress / CEO`,ja:`若奥様 / お嬢様 / 社長`,ar:`السيدة جيانغ / الوريثة / الرئيس التنفيذي`,es:`la Sra. Jiang / la heredera / el CEO`},reason:`中式豪门称谓极易产生辈分误解，需按目标语种锁定全集一致称谓。`,zhihuQuery:`短剧出海 豪门称谓 大小姐 少奶奶 翻译`},{id:`kb-trope-xianxia`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`金丹 / 宗门大比 / 内门`,pattern:/金丹|宗门大比|入内门|筑基/,literal:`Gold Pill / Sect Big Match`,literalByLang:{en:`Gold Pill / Sect Big Match`,ja:`金の薬 / 門派の大試合（直訳）`,ar:`الحبة الذهبية / مباراة الطائفة`,es:`píldora de oro / gran partido`},localized:`Golden Core / Grand Sect Tournament / Inner Sect`,localizedByLang:{en:`Golden Core / Grand Sect Tournament / Inner Sect`,ja:`金丹期 / 宗門大戦 / 内門弟子`,ar:`النواة الذهبية / بطولة الطائفة الكبرى`,es:`Núcleo Dorado / Gran Torneo de la Secta`},reason:`遵循海外仙侠网文既定译名体系，保证全集世界观术语统一。`,zhihuQuery:`仙侠网文出海 金丹 筑基 英文 日文 译法`},{id:`kb-trope-caili`,pack:`drama_tropes`,packLabel:`短剧与社媒黑话`,term:`彩礼 / 过门`,pattern:/彩礼|进.{0,3}门/,literal:`bride price to enter the door`,literalByLang:{en:`bride price to enter the door`,ja:`門に入るための花嫁代金（直訳）`,ar:`ثمن العروس لدخول الباب`,es:`precio de la novia para entrar`},localized:`pre-nup / marry into this family`,localizedByLang:{en:`pre-nup / marry into this family`,ja:`結納金 / 嫁入り`,ar:`المهر / الزواج من العائلة`,es:`acuerdo prenupcial / casarse con esta familia`},reason:`按目标文化精准映射婚俗概念（欧美婚前协议、日本结纳金、中东聘礼）。`,zhihuQuery:`彩礼 日语 结纳金 欧美 婚前协议 本地化`}],PLATFORM_LEGAL_RULES=[{id:`law-drama-free-bait`,scenario:`drama`,markets:[`US`,`EU`,`JP`,`GCC`],severity:`blocker`,pattern:/(免费看全集|零元解锁全集|100%\s*免费观看)/i,clauseByMarket:{US:`Meta / TikTok Ads · Misleading Subscription Policy`,EU:`EU Omnibus Directive · Transparent Pricing`,JP:`日本《景品表示法》· 有利误认`,GCC:`UAE Media Council · Truthful Ad Standards`,default:`Meta / TikTok Ads · Misleading Claims`},title:`短剧投流诱导「免费看全集」触碰平台拒审红线`,reason:`付费解锁短剧若在片头/投流文案写“免费看全集”，在 TikTok/Meta/App Store 极易触发误导性定价拒审与用户投诉退款。`,prCaseNote:`出海公关提示：明确标出免费试看集数（如 Episodes 1–5 free）可同时降低投流拒审率与差评率。`,zhihuQuery:`短剧出海 投流 免费看全集 Meta TikTok 拒审`,options:[{id:`opt-free-a`,label:`改为明确免费试看集数（推荐）`,preview:`Watch Episodes 1–5 free. Unlock the full season in-app.`},{id:`opt-free-b`,label:`改为悬念引导不提免费`,preview:`Tap to see how she takes back everything tonight.`}]},{id:`law-drama-violence`,scenario:`drama`,markets:[`US`,`EU`,`JP`,`GCC`],severity:`high`,pattern:/(弄死|杀了[你他她]|去死吧|跳楼|割腕|毁了我们|对我下手)/i,clauseByMarket:{US:`YouTube / TikTok Community Guidelines · Violent Threats`,EU:`EU DSA · Harmful Content Moderation`,JP:`YouTube / TikTok JP 暴力与自伤分级规范`,GCC:`UAE Media Council · Violence & Public Order`,default:`TikTok / YouTube · Violent Language Policy`},title:`台词含暴力威胁/伤害表述，易触发短视频平台限流或黄标`,reason:`海外短视频平台算法会对 kill / die / destroy 等强暴力直译自动降权或触发年龄限制，影响短剧投流跑量。`,prCaseNote:`出海公关提示：用高张力的商战/法律威慑（ruin us / come after me / pay the price）替代血腥直译，既保爽感又保流量。`,zhihuQuery:`短剧出海 YouTube TikTok 暴力台词 黄标 限流 规避`,options:[{id:`opt-vio-a`,label:`转为高张力商战/危机威慑（推荐）`,preview:`Looks like they're coming after me—this could ruin everything.`},{id:`opt-vio-b`,label:`转为克制悬疑警告`,preview:`Don't push your luck. You'll regret crossing that line.`}]},{id:`law-drama-ableism`,scenario:`drama`,markets:[`US`,`EU`],severity:`high`,pattern:/(疯子|神经病|傻子|智障|残废|脑子有病)/i,clauseByMarket:{US:`TikTok / Meta Hate Speech & Harassment · Ableism Guidelines`,EU:`EU Audiovisual Media Services · Anti-Discrimination`,default:`Platform Harassment & Ableism Policy`},title:`含精神疾病/残障污名化骂词，易触碰欧美平台反歧视与审核红线`,reason:`中文短剧常见骂人词“疯子/神经病”若直译为 psycho / lunatic / retard，在欧美审核与观众社区易触发 Ableism（残障歧视）举报或广告限流。`,prCaseNote:`出海公关提示：改用针对行为而非精神状态的讽刺（unhinged / troublemaker / out of line），保留反派尖酸感同时零公关风险。`,zhihuQuery:`欧美影视字幕 疯子 神经病 翻译 政治正确 DEI 避坑`,options:[{id:`opt-abl-a`,label:`转为针对行为的讽刺（推荐）`,preview:`Who let that troublemaker crash this event?`},{id:`opt-abl-b`,label:`转为轻蔑质问语气`,preview:`What on earth is he doing causing a scene here?`}]},{id:`law-prod-medical`,scenario:`product`,markets:[`US`,`EU`,`JP`,`GCC`],severity:`blocker`,pattern:/(医疗级[^\n。！,，]{0,10}|medical[- ]?grade|clinical[- ]?grade|3\s*天抚平法令纹|逆转肌龄|根治)/i,clauseByMarket:{US:`US FTC §255 & FDA General Wellness Policy`,JP:`日本《药机法》第 66 条（夸大疗效禁止）`,EU:`EU Cosmetics Regulation (EC) No 1223/2009`,GCC:`UAE MOHAP Medical Advertising Rules`,default:`FTC / FDA Wellness Advertising Rules`},title:`越界医疗/速效疗效宣称（缺少临床注册依据）`,reason:`普通消费电子与护肤品严禁宣称医疗级诊断或改变生理结构，须限定在日常健康追踪或视觉保湿体验。`,prCaseNote:`出海公关提示：北美硬件/美妆多次因未经 FDA 批准使用 medical-grade 被下架并面临集体诉讼风险。`,zhihuQuery:`硬件 美妆 出海 FDA FTC 医疗级宣称 避坑`,options:[{id:`opt-med-a`,label:`改为日常健康/视觉体验（推荐）`,preview:`Helps visibly hydrate and support daily wellness insights.`},{id:`opt-med-b`,label:`仅保留温和实测参数描述`,preview:`Dermatologist-tested gentle formula for everyday comfort.`}]},{id:`law-prod-absolute`,scenario:`both`,markets:[`US`,`EU`,`JP`,`GCC`],severity:`high`,pattern:/(全网最强|行业第一|吊打[^\n。！,，]{0,10}|100%\s*保证见效|世界第一|绝对有效)/i,clauseByMarket:{JP:`日本《景品表示法》第 5 条 · 优良误认`,US:`US FTC Endorsement Guides §255`,EU:`EU Unfair Commercial Practices Directive`,GCC:`UAE Media Council · Art. 19`,default:`Advertising Substantiation Rules`},title:`绝对化/贬损竞品宣称缺少独立第三方依据`,reason:`缺少第三方样本来源的“行业第一/吊打”在欧美与日本极易触发监管罚单或竞品投诉下架。`,prCaseNote:`出海公关提示：日本《景品表示法》对“No.1”要求极其严苛，改用具体实测数据与工艺描述更安全。`,zhihuQuery:`日本景品表示法 行业第一 绝对化用词 出海合规`,options:[{id:`opt-abs-a`,label:`转为具体工艺与实测表现（推荐）`,preview:`Crafted for reliable performance, verified in internal testing.`},{id:`opt-abs-b`,label:`补充测试条件边界`,preview:`Tested under controlled lab conditions for everyday reliability.`}]},{id:`law-prod-personal-attr`,scenario:`product`,markets:[`US`,`EU`],severity:`blocker`,pattern:/(你是不是也[^\n。？！]{0,14}|限时\s*50%\s*OFF|100%\s*Eco-friendly)/i,clauseByMarket:{EU:`EU Omnibus Directive 2019/2161 & Green Claims`,US:`Meta / TikTok Ads · Personal Attributes Policy`,default:`Meta / EU Advertising Compliance`},title:`触碰个人特征断言、虚假紧迫感或无认证环保（洗绿）红线`,reason:`Meta/TikTok 禁止反问用户外貌缺陷；欧盟要求划线折扣标注 30 天最低价，且严查无认证的 100% Eco-friendly。`,prCaseNote:`出海公关提示：欧洲环保机构与媒体对“洗绿（Greenwashing）”零容忍，须绑定 FSC/GRS 等具体认证。`,zhihuQuery:`Meta 广告拒审 Personal Attributes 欧盟 Omnibus 洗绿`,options:[{id:`opt-pa-a`,label:`转为正向体验与具体认证（推荐）`,preview:`Upgrade your daily routine with FSC-certified packaging.`},{id:`opt-pa-b`,label:`改为第一人称真实分享`,preview:`Why I switched my daily setup—backed by a 2-year warranty.`}]}],CULTURAL_PR_RULES=[{id:`pr-dei-kneel`,scenario:`drama`,markets:[`US`,`EU`],dimension:`价值观与 DEI`,severity:`blocker`,pattern:/(跪下磕头[^\n。！]{0,8}|跪下认错|野丫头|奴才|贱人|掌嘴)/i,title:`下跪羞辱/人格贬损桥段易引发欧美观众反感与公关差评`,reason:`欧美现代价值观对人身依附、下跪磕头与极端人格羞辱高度排斥，直译会导致短剧评分骤降并在 Reddit/TikTok 遭群嘲。`,prCaseNote:`出海公关案例：爆款海外短剧普遍将“下跪磕头”本地化为“当众签署和解协议 / 交出公司控制权”，保留爽感且口碑翻倍。`,zhihuQuery:`短剧出海 欧美观众 反感 下跪 霸凌 剧情本地化`,options:[{id:`opt-kn-a`,label:`转为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement right now.`},{id:`opt-kn-b`,label:`转为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}]},{id:`pr-dei-colorism`,scenario:`both`,markets:[`US`,`EU`],dimension:`价值观与 DEI`,severity:`blocker`,pattern:/(脸黄暗沉|白到发光|一白遮百丑|去黄美白)/i,title:`肤色焦虑/“美白即高级”表述易触碰欧美 Colorism 公关危机`,reason:`欧美多元文化市场严厉抵制将浅肤色等同于美的表达，容易引发社交平台抵制与品牌 PR 危机。`,prCaseNote:`出海公关案例：国际大牌已全面将 Whitening 替换为 Brightening / Radiance / Even Tone（匀净光泽）。`,zhihuQuery:`出海美妆 美白 Whitening Colorism 欧美公关 避坑`,options:[{id:`opt-col-a`,label:`改为匀净光泽表达（推荐）`,preview:`Supports a visibly brighter, more even-looking glow.`},{id:`opt-col-b`,label:`聚焦水润健康肌感`,preview:`Deep hydration for a fresh, radiant finish.`}]},{id:`pr-gcc-halal`,scenario:`both`,markets:[`GCC`],dimension:`宗教与节庆`,severity:`blocker`,pattern:/(香槟|红酒|喝酒|敬酒|露肩礼服|比基尼|猪肉|champagne|wine)/i,title:`饮酒/猪肉/暴露着装在中东（GCC）触碰宗教与文化红线`,reason:`海湾六国（沙特/阿联酋等）严禁公开宣扬酒精、猪肉与暴露着装，违者不仅内容下架，还会对品牌造成长期负面舆情。`,prCaseNote:`出海公关案例：出海短剧与游戏在中东本地化时，通常将香槟敬酒改为气泡椰枣汁/阿拉伯咖啡，并替换为得体礼服描述。`,zhihuQuery:`中东出海 沙特 阿联酋 宗教禁忌 酒精 着装 本地化`,options:[{id:`opt-gcc-a`,label:`替换为无酒精晚宴/气泡饮品（推荐）`,preview:`Raise a glass of sparkling date juice to tonight's gala.`},{id:`opt-gcc-b`,label:`改为纯对话推进规避敏感道具`,preview:`Welcome everyone—let's celebrate tonight's milestone together.`}]},{id:`pr-jp-numbers`,scenario:`both`,markets:[`JP`],dimension:`符号数字色彩`,severity:`high`,pattern:/(4\s*大必买|第\s*4\s*条|不买就亏了|白菊|送钟)/i,title:`日本受众忌讳数字「4/9」、白菊意象及压迫式催单`,reason:`日语中 4（し）谐音“死”，且日本消费者反感强压迫式推销口吻，偏好克制礼貌的建议语气。`,prCaseNote:`出海公关提示：日本出海文案将“4大卖点”改为“3大核心亮点”并使用礼貌提案体，转化率与好感度显著更高。`,zhihuQuery:`日本出海 文化禁忌 数字4 营销语气 本地化`,options:[{id:`opt-jp-a`,label:`改为 3 大亮点 + 礼貌提案语气（推荐）`,preview:`3 Thoughtful Features — Designed to fit your daily routine.`},{id:`opt-jp-b`,label:`取消数字编号改为场景描述`,preview:`Crafted for effortless comfort throughout your day.`}]},{id:`pr-context-culture`,scenario:`drama`,markets:[`US`,`EU`,`JP`,`GCC`],dimension:`幽默与语境`,severity:`medium`,pattern:/(彩礼|金丹|宗门大比|大梁古国|破译.{0,4}文字|文史研究院)/i,title:`中式文化专有词/历史机构名需对齐海外认知锚点`,reason:`若直接音译或生硬直译古代国号、修仙境界或研究机构名，海外观众在 2 秒字幕内无法理解人物权威感与戏剧冲突。`,prCaseNote:`出海公关提示：用海外熟悉的等价锚点（如 National Institute of History / Ancient Liang Script / Golden Core）一秒建立权威感。`,zhihuQuery:`中文影视 短剧 专有名词 历史古国 英文 字幕翻译`,options:[{id:`opt-ctx-a`,label:`转为海外秒懂的权威锚点译法（推荐）`,preview:`Ms. Shen deciphered the ancient Liang script—she's the top scholar at the National History Institute.`},{id:`opt-ctx-b`,label:`精简背景信息突出人物冲突`,preview:`She cracked the ancient script—the institute's top expert is right here today.`}]},{id:`pr-eu-units`,scenario:`product`,markets:[`EU`],dimension:`度量衡习惯`,severity:`medium`,pattern:/([0-9.]+\s*(?:lbs|oz|°F))/i,title:`欧盟市场检测到英制单位（lbs/oz/°F），需换算为公制（g/ml/°C）`,reason:`欧洲大陆用户习惯公制单位，直接照搬北美英制规格会降低本地信任感。`,prCaseNote:`出海公关提示：欧盟法规同时要求产品参数以公制为主标注，英国可括号附注英制。`,zhihuQuery:`欧洲独立站 本地化 公英制单位 合规`,options:[{id:`opt-euu-a`,label:`换算为标准公制单位（推荐）`,preview:`Lightweight 360g portable body with USB-C fast charging.`},{id:`opt-euu-b`,label:`公英制双标兼容英欧市场`,preview:`360g (0.8 lbs) portable body with USB-C fast charging.`}]}];function extractMatchedCorpusInsights(e,t,n=`en`){let r=[];for(let i of IDIOM_PROVERB_CORPUS)(!i.markets||i.markets.includes(t))&&i.pattern.test(e)&&r.push({id:`ins-${i.id}-${n}`,term:i.term,literal:i.literalByLang[n]||i.literal,localized:i.localizedByLang[n]||i.localized,reason:`[${i.packLabel}] ${i.reason}`,zhihuCite:`知乎站内检索：${i.zhihuQuery.slice(0,18)}`,zhihuUrl:buildZhihuSearchUrl(i.zhihuQuery),enabled:!0,lang:n,origin:`auto`});return r}function buildSingleCorpusInsight(e,t=`en`){let n=IDIOM_PROVERB_CORPUS.find(t=>t.id===e);return n?{id:`ins-pick-${n.id}-${Date.now().toString(36).slice(-3)}`,term:n.term,literal:n.literalByLang[t]||n.literal,localized:n.localizedByLang[t]||n.localized,reason:`[${n.packLabel}] ${n.reason}`,zhihuCite:`知乎站内检索：${n.zhihuQuery.slice(0,18)}`,zhihuUrl:buildZhihuSearchUrl(n.zhihuQuery),enabled:!0,lang:t,origin:`corpus`}:null}function getPresetPackInsights(e,t,n=`en`){return IDIOM_PROVERB_CORPUS.filter(n=>n.pack===e&&!t.has(n.term)).slice(0,5).map(e=>({id:`ins-pack-${e.id}-${Date.now().toString(36).slice(-3)}`,term:e.term,literal:e.literalByLang[n]||e.literal,localized:e.localizedByLang[n]||e.localized,reason:`[${e.packLabel}] ${e.reason}`,zhihuCite:`知乎站内检索：${e.zhihuQuery.slice(0,18)}`,zhihuUrl:buildZhihuSearchUrl(e.zhihuQuery),enabled:!0,lang:n,origin:`corpus`}))}var PLATFORM_ALGORITHMIC_RULES=[{id:`plat-tt-violence`,platforms:[`tiktok`],scenario:`both`,severity:`high`,pattern:/(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|血腥|kill|murder|suicide)/i,badge:`TikTok 防限流 · Algospeak`,title:`TikTok 机审高危暴力/毁灭词，建议替换为当下爆火安全表达`,reason:`TikTok 算法会隐形限流（Shadowban）直白暴力或死亡词汇；海外爆款短剧常用 cooked / done for / take them down 保持爽感且不掉推荐流。`,zhihuQuery:`TikTok 防限流 Algospeak 敏感词 替代词 短剧出海`,options:[{id:`opt-ttv-a`,label:`TikTok 爆火热词替换（推荐）`,preview:`You realize we're totally cooked if this gets out?`},{id:`opt-ttv-b`,label:`ReelShort 强冲突商战表达`,preview:`This move is going to end everything we built.`}]},{id:`plat-tt-ableism`,platforms:[`tiktok`],scenario:`both`,severity:`high`,pattern:/(疯子|神经病|傻子|智障|残废|crazy|psycho|insane)/i,badge:`TikTok 防限流 · 爆款口语`,title:`精神污名词易触发 TikTok 骚扰限流，建议替换为当下流行热词`,reason:`直译 psycho / lunatic 易被 TikTok 反骚扰算法降权；换成 Z 世代高频热词 unhinged / out of pocket / delulu 既合规又更有爆款网感。`,zhihuQuery:`TikTok 英文热词 unhinged delulu out of pocket 短剧字幕`,options:[{id:`opt-tta-a`,label:`替换为 TikTok 高频热词 unhinged（推荐）`,preview:`Who let this unhinged troublemaker crash the party?`},{id:`opt-tta-b`,label:`替换为热词 out of pocket`,preview:`That guy is completely out of pocket—get him out.`}]},{id:`plat-tt-id-bait`,platforms:[`tiktok`],scenario:`both`,severity:`medium`,pattern:/(回我\s*ID|有她\s*ID|加微信|加V|私聊|扣1|免费看全集)/i,badge:`TikTok 导流合规`,title:`站外引流/要 ID/诱导词易触发 TikTok 营销限流`,reason:`TikTok 严查站外导流（加V/微信）与虚假免费解锁；海外原生社媒说法用 drop her @ / link in bio / Ep 1–5 free 更自然安全。`,zhihuQuery:`TikTok 站外引流 限流 link in bio 短剧投流`,options:[{id:`opt-tti-a`,label:`转为 TikTok 原生社媒热词（推荐）`,preview:`Drop her @ in the comments—or tag me right now!`},{id:`opt-tti-b`,label:`规范引导至主页链接`,preview:`Watch Episodes 1–5 free—full season in bio.`}]},{id:`plat-yt-yellow-violence`,platforms:[`youtube`],scenario:`both`,severity:`blocker`,pattern:/(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|战争|血|kill|death|war|blood)/i,badge:`YouTube 防黄标 · 黄金 30 秒`,title:`触碰 YouTube 广告主友好指南（前 30 秒出现极易触发黄标 Limited Ads）`,reason:`YouTube 机审对视频前 7–30 秒内的死亡/暴力/战争直白词汇审查最严，极易导致广告收益归零（黄标）；建议改用 take down / eliminate / clash 等安全表达。`,zhihuQuery:`YouTube 黄标 敏感词 前30秒 规避 字幕翻译`,options:[{id:`opt-ytv-a`,label:`替换为 YT 绿标安全表达（推荐）`,preview:`Looks like they're moving to take us down—this will ruin everything.`},{id:`opt-ytv-b`,label:`转为悬疑冲突表述（零黄标风险）`,preview:`This clash could cost us everything we worked for.`}]},{id:`plat-yt-profanity`,platforms:[`youtube`],scenario:`both`,severity:`high`,pattern:/(疯子|神经病|闭嘴|滚蛋|贱人|他妈|shit|fuck|damn)/i,badge:`YouTube 防黄标 · 语言分级`,title:`强攻击/粗口台词在 YouTube 开头易触发广告降权`,reason:`YouTube CC 字幕会直接参与广告分级机审；将粗口或污名骂词转为克制但锋利的戏剧台词（cut it out / lose control / out of line）可稳保绿标收益。`,zhihuQuery:`YouTube 字幕 粗口 黄标 审核机制 创作者避坑`,options:[{id:`opt-ytp-a`,label:`转为 YT 绿标高张力台词（推荐）`,preview:`Enough—stop making a scene before this gets out of hand.`},{id:`opt-ytp-b`,label:`改为冷静压迫感表达`,preview:`Watch your tone. You have no idea who you're dealing with.`}]},{id:`plat-yt-money-bait`,platforms:[`youtube`],scenario:`both`,severity:`medium`,pattern:/(暴富|稳赚|免费看全集|300亿|70万|赚钱)/i,badge:`YouTube 商业内容合规`,title:`夸大金钱/免费噱头易被 YouTube 判定为低质诱导（Clickbait）`,reason:`YouTube 近年来严打夸大收益与诱导点击；短剧剧情中保留具体资产设定即可，避免在标题/引导字幕里出现“免费全集/暴富”类投流词。`,zhihuQuery:`YouTube 标题党 诱导点击 限流 避坑`,options:[{id:`opt-ytm-a`,label:`保留剧情资产细节，去诱导词（推荐）`,preview:`This limited piece just arrived—valued at 700K.`},{id:`opt-ytm-b`,label:`改为客观剧情叙述`,preview:`High-stakes family wealth at the center of tonight's clash.`}]},{id:`plat-bili-violence`,platforms:[`bilibili`],scenario:`both`,severity:`high`,pattern:/(弄死|杀了[你他她]|去死|跳楼|割腕|毁了我们|对我下手|血腥)/i,badge:`B站 防限流 · 弹幕友好`,title:`B站审片对直白暴力/死亡词敏感，建议替换为 B站高热安全说法`,reason:`B站自动审片会拦截或限流直白暴力威慑词；UP 主普遍用「领盒饭 / 杀青 / 凉透 / 寄了」或商战隐喻替代，既过审又自带弹幕玩梗氛围。`,zhihuQuery:`B站 敏感词 限流 替代词 领盒饭 避坑指南`,options:[{id:`opt-bv-a`,label:`B站热门安全梗替换（推荐）`,preview:`We're completely done for—looks like it's game over for us. (要彻底凉透了)`},{id:`opt-bv-b`,label:`转为克制剧情冲突词`,preview:`They're making a move against us—stay sharp.`}]},{id:`plat-bili-toxic`,platforms:[`bilibili`],scenario:`both`,severity:`high`,pattern:/(疯子|神经病|滚蛋|开盒|人肉|拉踩|网暴|闭嘴)/i,badge:`B站 社区公约 · 防引战`,title:`人身攻击/引战词易触发 B站社区限流，建议转为 B站爆火委婉表达`,reason:`B站重点打击网暴与极端辱骂；把直白骂词软化为 B站高赞热词「破防 / 急了 / 太抽象了」（英文 lost it / completely unhinged）既安全又容易引发弹幕共鸣。`,zhihuQuery:`B站 引战 敏感词 破防 抽象 视频限流`,options:[{id:`opt-bt-a`,label:`替换为 B站高共鸣热词（推荐）`,preview:`Look how rattled they are—this is getting absurd. (这波属实破防/抽象了)`},{id:`opt-bt-b`,label:`改为克制讽刺台词`,preview:`Quiet down—you're only embarrassing yourself here.`}]},{id:`plat-bili-guide`,platforms:[`bilibili`],scenario:`both`,severity:`blocker`,pattern:/(三连必回|点赞送|加微信|加V|群号|私聊|扣1|免费看全集|全网最低)/i,badge:`B站 导流与诱导红线`,title:`站外私域导流/物质诱导互动会触发 B站隐形限流（沉默池）`,reason:`B站严禁「加V/扣1送资料/点赞抽奖/免费看全集」等强诱导与站外导流，且切忌短时间内频繁修改稿件；建议改为「主页合集追更 / 评论区置顶」。`,zhihuQuery:`B站 诱导三连 私域导流 限流 沉默池 规则`,options:[{id:`opt-bg-a`,label:`改为 B站合规引导（推荐）`,preview:`Full series in our profile playlist—check the pinned comment.`},{id:`opt-bg-b`,label:`转为轻量互动口播`,preview:`Drop your thoughts in the comments if you want Ep 2 next.`}]},{id:`plat-meta-ads`,platforms:[`meta`],scenario:`both`,severity:`blocker`,pattern:/(你是不是也[^\n。？！]{0,14}|免费看全集|脸黄|脱发|肥胖|暴富|100%\s*有效)/i,badge:`Meta / Reels 投流防拒审`,title:`触碰 Meta Ads 个人特征断言或夸大诱导红线（极易封户/拒审）`,reason:`Meta/IG Reels 对外貌痛点反问、免费全集误导与夸大承诺采取自动拒审；改用第一人称体验或正向剧情悬念可显著提升过审率。`,zhihuQuery:`Meta 广告 拒审 个人特征 Instagram Reels 避坑`,options:[{id:`opt-ma-a`,label:`转为正向悬念/体验表达（推荐）`,preview:`Watch Episodes 1–5 free—discover how she flips the table.`},{id:`opt-ma-b`,label:`改为第一人称真实口碑`,preview:`Why everyone is hooked on this new series tonight.`}]}];function scanWithKnowledgeBase(e,t,n,r,i=`general`){let a=[],o=[],s=Date.now().toString(36),c=e.replace(/[（(]注[：:][^）)]*[）)]/g,``);if(i!==`general`)for(let e of PLATFORM_ALGORITHMIC_RULES){if(!e.platforms.includes(i)||e.scenario!==`both`&&e.scenario!==r)continue;let o=c.match(e.pattern);o&&a.push({id:`${e.id}-${s}`,market:t,severity:e.severity,clause:e.badge,title:e.title,location:`${n} · 平台限流扫描`,excerpt:o[0],reason:e.reason,zhihuCite:`知乎站内检索：${e.zhihuQuery.slice(0,20)}`,zhihuUrl:buildZhihuSearchUrl(e.zhihuQuery),options:e.options,selectedOption:null})}for(let e of PLATFORM_LEGAL_RULES){if(e.scenario!==`both`&&e.scenario!==r||!e.markets.includes(t))continue;let i=c.match(e.pattern);i&&(a.some(e=>e.excerpt===i[0])||a.push({id:`${e.id}-${s}`,market:t,severity:e.severity,clause:e.clauseByMarket[t]??e.clauseByMarket.default,title:e.title,location:`${n} · 实测检出片段`,excerpt:i[0],reason:`${e.reason} ${e.prCaseNote}`,zhihuCite:`知乎站内检索：${e.zhihuQuery.slice(0,20)}`,zhihuUrl:buildZhihuSearchUrl(e.zhihuQuery),options:e.options,selectedOption:null}))}if(a.length===0){let e=r===`drama`?`短剧出海 ${t} TikTok ReelShort 字幕审核 违禁词`:`产品出海 ${t} 广告法 合规 避坑`;a.push({id:`law-pass-${s}`,market:t,severity:`medium`,clause:r===`drama`?`${t} 短剧平台审核基线（TikTok / ReelShort / YouTube）`:t===`JP`?`日本《景品表示法》合规基线`:t===`EU`?`EU Omnibus Directive 合规基线`:t===`GCC`?`UAE Media Council 合规基线`:`US FTC Truth-in-Advertising 合规基线`,title:`当前正文未检出高危违禁词（已通过预置法规库扫描）`,location:`${n} · 全文扫描`,excerpt:`未命中高危平台违禁词或广告法红线`,reason:r===`drama`?`当前剧集台词未检出暴力威胁、诱导免费解锁或残障污名化违禁词，可直接进入双语字幕精译。`:`当前产品文案未检出医疗越界或绝对化违禁词，建议保留标准适用条件脚注。`,zhihuCite:`知乎站内检索：${e.slice(0,20)}`,zhihuUrl:buildZhihuSearchUrl(e),options:r===`drama`?[{id:`opt-pass-a`,label:`保持当前台词进入精译（推荐）`,preview:`All lines cleared against platform policy baseline.`},{id:`opt-pass-b`,label:`在片尾追加分级提示`,preview:`Viewer discretion advised. Fictional drama.`}]:[{id:`opt-pass-a`,label:`保持当前合规文案（推荐）`,preview:`Standard terms apply based on verified specifications.`},{id:`opt-pass-b`,label:`追加实测条件脚注`,preview:`Results based on internal lab testing conditions.`}],selectedOption:`opt-pass-a`})}for(let e of CULTURAL_PR_RULES){if(e.scenario!==`both`&&e.scenario!==r||!e.markets.includes(t))continue;let i=c.match(e.pattern);i&&o.push({id:`${e.id}-${s}`,market:t,dimension:e.dimension,severity:e.severity,title:e.title,location:`${n} · 实测检出片段`,excerpt:i[0],reason:`${e.reason} ${e.prCaseNote}`,zhihuCite:`知乎站内检索：${e.zhihuQuery.slice(0,20)}`,zhihuUrl:buildZhihuSearchUrl(e.zhihuQuery),options:e.options,selectedOption:null})}if(o.length===0){let e=r===`drama`?`中国短剧出海 ${t} 文化差异 礼节风俗 本地化`:`跨境出海 ${t} 跨文化礼节 公关避坑`;o.push({id:`cul-pass-${s}`,market:t,dimension:`幽默与语境`,severity:`medium`,title:`未检出明显礼节红线（已通过 5 维文化风俗库扫描）`,location:`${n} · 5 维文化排查`,excerpt:`未命中宗教禁忌、DEI 污名或符号忌讳`,reason:r===`drama`?`当前剧集未检出明显跨国公关红线；建议在下一步精译中保留已启用的成语/谚语语料库，提升美剧口语地道度。`:`当前文案未触碰目标市场文化禁忌，建议保持本地化度量衡与克制语气。`,zhihuCite:`知乎站内检索：${e.slice(0,20)}`,zhihuUrl:buildZhihuSearchUrl(e),options:[{id:`opt-cpass-a`,label:`采用自然本地语境（推荐）`,preview:`Keep culturally natural phrasing aligned with target market.`},{id:`opt-cpass-b`,label:`强化本地口语习惯`,preview:`Adapt idiomatic expressions for native readability.`}],selectedOption:`opt-cpass-a`})}return{adLaw:a,cultural:o}}var LANG_META={en:{label:`英语（EN）`,short:`英语`,englishName:`English`,maxCps:22,maxCpl:64},ja:{label:`日语（JA）`,short:`日语`,englishName:`Japanese`,maxCps:11,maxCpl:32},ar:{label:`阿拉伯语（AR）`,short:`阿语`,englishName:`Arabic`,maxCps:20,maxCpl:58},es:{label:`西班牙语（ES）`,short:`西语`,englishName:`Spanish`,maxCps:22,maxCpl:64}};function defaultLangForMarket(e){return e===`JP`?`ja`:e===`GCC`?`ar`:`en`}var PLATFORM_META={general:{label:`默认通用平台`,short:`通用平台`,policyHint:`跨平台通用法规与文化基线`,aiStyleHint:`Use clean, natural, compliance-safe phrasing suitable across major global platforms.`},tiktok:{label:`TikTok / ReelShort`,short:`TikTok`,policyHint:`TikTok 防限流 Algospeak（避开暴力/精神污名/站外导流，推荐 cooked / unhinged / out of pocket 等爆款口语）`,aiStyleHint:`Target TikTok / ReelShort vertical drama audience. Avoid shadowban triggers (kill/murder/suicide/psycho/free full episodes); prefer viral, punchy Gen-Z/drama phrasing like 'cooked', 'unhinged', 'out of pocket', 'take them down', 'drop her @'.`},youtube:{label:`YouTube（防黄标）`,short:`YouTube`,policyHint:`YouTube 广告主友好规范（重点严防前 30 秒暴力/粗口/战争词汇触发 Limited Ads 黄标）`,aiStyleHint:`Target YouTube Advertiser-Friendly (green-icon) monetization standards. Strictly avoid graphic violence, death, war, or profanity especially in the opening 30 seconds; use clean high-tension phrasing like 'take down', 'clash', 'lose control', 'cross the line'.`},bilibili:{label:`B站（哔哩哔哩）`,short:`B站`,policyHint:`B站防隐形限流与社区友好规范（严防暴力直白词/拉踩网暴/诱导三连/私域导流，适配弹幕玩梗语境）`,aiStyleHint:`Target Bilibili bilingual/drama audience. Avoid graphic violence, harassment, or off-platform funneling; keep English crisp and witty so it pairs naturally with popular Bilibili-safe phrasing (game over / rattled / absurd).`},meta:{label:`Meta / IG Reels`,short:`Meta`,policyHint:`Meta Ads 防拒审红线（严禁 Personal Attributes 外貌痛点断言、免费全集误导与夸大承诺）`,aiStyleHint:`Target Meta / Instagram Reels ad & drama policy. Never assert user personal attributes or misleading free promises; frame hooks around curiosity, story conflict, and positive aspiration.`}},SCENARIO_META={product:{label:`产品广告与海报`,short:`广告与海报`,defaultChannel:`TikTok / Meta Ads & 海报`},drama:{label:`AI 短剧字幕`,short:`AI 短剧`,defaultChannel:`ReelShort / YouTube 短剧`}},MARKET_META={US:{label:`北美（US）`,short:`北美 US`,lawFramework:`美国 FTC §255 + FDA + Meta/TikTok 投流政策`},GCC:{label:`中东（GCC）`,short:`中东 GCC`,lawFramework:`阿联酋 UAE 媒体委员会广告准则 + GCC 宗教内容规范`},JP:{label:`日本（JP）`,short:`日本 JP`,lawFramework:`日本《景品表示法》+《药机法》广告审查标准`},EU:{label:`欧盟（EU）`,short:`欧盟 EU`,lawFramework:`欧盟 Omnibus 消费者指令 + CE/GDPR 宣称规范`}},TONE_OPTIONS=[`自然生活化`,`强冲突快节奏`,`克制专业`,`高转化口播`],DEFAULT_TONE=`自然生活化`,CULTURAL_DIMS=[`宗教与节庆`,`价值观与 DEI`,`符号数字色彩`,`幽默与语境`,`度量衡习惯`],STORAGE_KEY=`zb-projects-v5`,INITIAL_PROJECTS=[{id:`pulsering-x1`,name:`PulseRing X1 智能戒指 · 出海广告与海报`,scenario:`product`,market:`US`,channel:`Kickstarter / Meta Ads`,tone:`克制专业`,updatedAt:`内置示例`,isDemo:!0,sources:[{id:`s1`,name:`PulseRing_X1_产品说明_v1.2.md`,size:`2.0 KB`,type:`MD`},{id:`s2`,name:`中文预热营销初稿.docx`,size:`1.3 KB`,type:`DOCX`}],facts:[{id:`f1`,label:`PCB 结构`,value:`定制 6 层高密度主板，五级钛合金外壳`,source:`产品说明 P1`,status:`confirmed`},{id:`f2`,label:`防水与续航`,value:`5 ATM 游泳级防水，实验室典型续航 5–7 天`,source:`硬件规格表`,status:`confirmed`},{id:`f3`,label:`认证边界`,value:`日常健康追踪（非 FDA 医疗诊断器械）`,source:`认证清单`,status:`pending`}],insights:[{id:`i1`,term:`高密度堆料主板`,literal:`High-density stacking motherboard`,localized:`Custom 6-layer PCB with curated components`,reason:`英文语境下 stacking 易产生歧义，改为具体层数与选型更可信。`,zhihuCite:`知乎硬件出海讨论 · 1.2k 赞同`,enabled:!0},{id:`i2`,term:`全天候医疗级预警`,literal:`24/7 medical-grade cardiac alert`,localized:`Continuous wellness insights (non-medical)`,reason:`避开 FDA 医疗器械审核红线，防止海外众筹与投流被下架。`,zhihuCite:`知乎跨境硬件合规帖 · 980 赞同`,enabled:!0}],productCopy:{brand:`PULSERING X1`,eyebrow:`Smart Health Ring · Kickstarter Launch`,headline:`Precision Wellness, Engineered on a 6-Layer PCB.`,subheadline:`Featherweight titanium shell with high-precision optical sensors for sleep, HRV, and daily recovery.`,bullets:[`Custom 6-layer PCB with curated low-power components`,`5 ATM water resistance (164 ft) for daily swim tracking`,`Up to 5–7 days lab-tested battery life without screens`],cta:`Reserve Early Bird`,posterRatio:`portrait`,posterTheme:`zhihu-blue`},adLawFindings:[{id:`p-law-1`,market:`US`,severity:`blocker`,clause:`FDA General Wellness Policy`,title:`初稿含“医疗级预警”，无 FDA 认证禁止投放`,location:`产品广告初稿 · 核心卖点`,excerpt:`全天候医疗级心电预警`,reason:`北美平台严格区分一般健康追踪（Wellness）与医疗器械，须改为日常健康洞察并补充免责。`,options:[{id:`pl-1a`,label:`改为日常健康追踪（推荐）`,preview:`High-precision optical sensors for daily wellness insights (not a medical device).`},{id:`pl-1b`,label:`仅陈述传感器规格`,preview:`Dual-wavelength optical PPG sensors for sleep and HRV tracking.`}],selectedOption:null}],culturalFindings:[{id:`p-cul-1`,market:`US`,dimension:`度量衡习惯`,severity:`medium`,title:`美区海报建议补充英制单位（oz / ft）`,location:`海报卖点第 2 条`,excerpt:`仅标注 3.8g / 50 米防水`,reason:`北美消费者对 50m 缺乏直观体感，补充 164 ft 更容易理解。`,zhihuCite:`知乎 Kickstarter 众筹复盘 · 860 赞同`,options:[{id:`pc-1a`,label:`采用美英双单位（推荐）`,preview:`5 ATM water resistance (164 ft) for daily swim tracking`},{id:`pc-1b`,label:`保持国际标准公制`,preview:`5 ATM (50 m) water resistance for daily swim tracking`}],selectedOption:`pc-1a`}]},{id:`heir-ep01`,name:`《豪门真千金归来》第 1 集 · 短剧字幕`,scenario:`drama`,market:`US`,channel:`ReelShort / YouTube 短剧`,tone:`强冲突快节奏`,updatedAt:`内置示例`,isDemo:!0,sources:[{id:`s1`,name:`EP01_原始时间轴.srt`,size:`18 KB`,type:`SRT`},{id:`s2`,name:`人物关系与人设表.csv`,size:`6 KB`,type:`CSV`}],facts:[{id:`f1`,label:`核心爽点`,value:`女主隐忍 3 年后以家族信托唯一受益人身份回归`,source:`剧本 S01`,status:`confirmed`},{id:`f2`,label:`字幕规范`,value:`单行 ≤ 42 字符，阅读速率 CPS ≤ 17 字符/秒`,source:`ReelShort 规范`,status:`confirmed`},{id:`f3`,label:`角色译名`,value:`林晚 → Evelyn；继母 → Victoria`,source:`人设表`,status:`pending`}],insights:[{id:`i1`,term:`三年之期已到，恭迎小姐回府`,literal:`The 3-year period has arrived, welcome Miss back to the mansion`,localized:`Three years are up. The estate is hers.`,reason:`直译节奏拖沓；压缩为短句更符合北美短剧前 3 秒钩子节奏。`,zhihuCite:`知乎海外短剧编剧讨论 · 2.4k 赞同`,enabled:!0},{id:`i2`,term:`还不快给老爷跪下磕头认错`,literal:`Kneel down and kowtow to the master to admit your mistake`,localized:`Drop the act and sign the settlement.`,reason:`欧美观众对“下跪磕头”极易产生封建压迫反感，改为签和解协议保留冲突张力。`,zhihuCite:`知乎短剧出海本土化专栏 · 1.8k 赞同`,enabled:!0}],dramaCues:[{id:`c1`,index:1,timecode:`00:00:01,200 --> 00:00:04,000`,durationSec:2.8,speaker:`管家 · Arthur`,zh:`三年之期已到，恭迎大小姐回府！`,en:`Three years are up. The estate is hers.`,note:`前 3 秒钩子 · 语速达标`},{id:`c2`,index:2,timecode:`00:00:04,300 --> 00:00:07,500`,durationSec:3.2,speaker:`继母 · Victoria`,zh:`一个被赶出门的野丫头，还不快跪下磕头认错！`,en:`Drop the act and sign the settlement now.`,note:`礼节适配 · 已去除下跪羞辱表述`},{id:`c3`,index:3,timecode:`00:00:07,800 --> 00:00:11,200`,durationSec:3.4,speaker:`女主 · Evelyn`,zh:`看清楚，这份家族信托的唯一签字人，是我。`,en:`Look closer. Only one name is on that trust—mine.`,note:`爽点反转 · Trust Fund 锚点`}],adLawFindings:[{id:`d-law-1`,market:`US`,severity:`high`,clause:`TikTok / YouTube Paid Drama Disclosure`,title:`切片投流结尾禁止使用“免费看全集”误导`,location:`EP01 结尾 00:58 引导贴片`,excerpt:`点击免费看全集！`,reason:`按集解锁的短剧在北美严禁宣称“免费看全集”，须标明试看集数。`,options:[{id:`dl-1a`,label:`改为试看引导（推荐）`,preview:`Watch Episodes 1–5 free. Unlock the full season in-app.`},{id:`dl-1b`,label:`强调立即追更`,preview:`Stream the next episode now in the app.`}],selectedOption:null}],culturalFindings:[{id:`d-cul-1`,market:`US`,dimension:`价值观与 DEI`,severity:`blocker`,title:`“跪下磕头”与羞辱女性台词易触发北美差评`,location:`EP01 · 字幕 #02`,excerpt:`一个被赶出门的野丫头，还不快跪下磕头认错！`,reason:`欧美女性向短剧观众对下跪顺从、人格羞辱高度敏感，易引发 Toxic 差评。`,zhihuCite:`知乎海外短剧复盘 · 1.8k 赞同`,options:[{id:`dc-1a`,label:`转为法律/财务压迫感（推荐）`,preview:`Drop the act and sign the settlement now.`},{id:`dc-1b`,label:`改为冷峻驱逐台词`,preview:`You don't belong here. Leave before I call security.`}],selectedOption:`dc-1a`},{id:`d-cul-2`,market:`US`,dimension:`幽默与语境`,severity:`medium`,title:`“彩礼 / 过门”缺乏北美观众生活锚点`,location:`EP01 · 后续剧情`,excerpt:`连一分钱彩礼都没给就想进门？`,reason:`建议转为婚前协议（Pre-nup）或信托条款冲突，海外观众一秒看懂。`,zhihuCite:`知乎中美婚恋文化对比 · 940 赞同`,options:[{id:`dc-2a`,label:`改为婚前协议冲突（推荐）`,preview:`You expect to join this family without signing the pre-nup?`},{id:`dc-2b`,label:`改为家族董事会席位`,preview:`You think a ring alone earns you a seat on the board?`}],selectedOption:null}]}],ProjectStore=class{projects=[];constructor(){this.load()}load(){try{let e=localStorage.getItem(STORAGE_KEY);if(e){let t=JSON.parse(e);if(Array.isArray(t)&&t.length>0){this.projects=t;let e=!1;for(let t of this.projects){let n=this.getTargetLang(t),r=JSON.stringify(t.dramaCues);this.relocalizeCorpusInsightsForLang(t,n),JSON.stringify(t.dramaCues)!==r&&(e=!0);let i=t.facts.length;t.facts=t.facts.filter(e=>!(/^\d{1,2}$/.test(e.label.trim())&&e.value.includes(`-->`))),t.facts.length!==i&&(t.needsAiFactExtraction=!0,e=!0)}e&&this.save();return}}}catch{}this.projects=structuredClone(INITIAL_PROJECTS)}save(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(this.projects))}catch{}}resetDefaults(){this.projects=structuredClone(INITIAL_PROJECTS),this.save()}list(e=`all`){return e===`all`?this.projects:this.projects.filter(t=>t.scenario===e)}get(e){return this.projects.find(t=>t.id===e)??this.projects[0]}deleteProject(e){this.projects=this.projects.filter(t=>t.id!==e),this.projects.length===0&&(this.projects=structuredClone(INITIAL_PROJECTS)),this.save()}collectAllText(e){let t=[e.name];for(let n of e.facts)t.push(n.value);for(let n of e.sources)n.content&&t.push(n.content);if(e.productCopy&&t.push(e.productCopy.headline,e.productCopy.subheadline,...e.productCopy.bullets,e.productCopy.cta),e.dramaCues)for(let n of e.dramaCues)t.push(n.zh,n.en);return t.join(`
`)}getAdLawFindings(e){let t=e.adLawFindings.filter(t=>t.market===e.market);if(t.length>0)return t;let n=scanComplianceRules(this.collectAllText(e),e.market,e.name,e.scenario,e.platform??`general`);return e.adLawFindings.push(...n.adLaw),this.save(),n.adLaw}getCulturalFindings(e){let t=e.culturalFindings.filter(t=>t.market===e.market);if(t.length>0)return t;let n=scanComplianceRules(this.collectAllText(e),e.market,e.name,e.scenario,e.platform??`general`);return e.culturalFindings.push(...n.cultural),this.save(),n.cultural}rescanProject(e){let t=this.get(e),n=scanComplianceRules(this.collectAllText(t),t.market,t.name,t.scenario,t.platform??`general`);return t.adLawFindings=[...t.adLawFindings.filter(e=>e.market!==t.market),...n.adLaw],t.culturalFindings=[...t.culturalFindings.filter(e=>e.market!==t.market),...n.cultural],t.updatedAt=`刚刚重新扫描`,this.save(),t}openCount(e){let t=e.facts.filter(e=>e.status===`pending`).length,n=this.getAdLawFindings(e).filter(e=>!e.selectedOption).length,r=this.getCulturalFindings(e).filter(e=>!e.selectedOption).length;return t+n+r}progressPct(e){let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e),r=e.facts.length+t.length+n.length;if(r===0)return 100;let i=e.facts.filter(e=>e.status===`confirmed`).length+t.filter(e=>!!e.selectedOption).length+n.filter(e=>!!e.selectedOption).length;return Math.round(i/r*100)}isStepUnlocked(e,t){return e.isDemo?!0:(e.unlockedSteps??[`materials`]).includes(t)}unlockStep(e,t){let n=this.get(e);return n.unlockedSteps||=[`materials`],n.unlockedSteps.includes(t)||n.unlockedSteps.push(t),this.save(),n}confirmAllFacts(e){let t=this.get(e);for(let e of t.facts)e.status=`confirmed`;return t.updatedAt=`已一键确认全部事实`,this.save(),t}attachZhihuToFindings(e,t,n){let r=this.get(e);for(let e of this.getAdLawFindings(r))e.zhihuUrl||=(e.zhihuCite=t,n);for(let e of this.getCulturalFindings(r))e.zhihuUrl||=n;this.save()}toggleFact(e,t){let n=this.get(e),r=n.facts.find(e=>e.id===t);return r&&(r.status=r.status===`confirmed`?`pending`:`confirmed`),this.save(),n}addFact(e,t,n){let r=this.get(e);return t.trim()&&n.trim()&&(r.facts.push({id:`f-${Date.now().toString(36)}`,label:t.trim(),value:n.trim(),source:`人工补充`,status:`confirmed`}),r.updatedAt=`刚刚更新`,this.save()),r}updateFact(e,t,n,r){let i=this.get(e),a=i.facts.find(e=>e.id===t);return a&&(n.trim()&&(a.label=n.trim()),r.trim()&&(a.value=r.trim()),a.source=a.source.includes(`已矫正`)?a.source:`${a.source} · 已矫正`,a.status=`confirmed`,i.updatedAt=`已矫正核心事实`,this.save()),i}replaceAiExtractedFacts(e,t){let n=this.get(e),r=n.facts.filter(e=>e.label===`目标市场`||e.source.includes(`人工`)||e.source.includes(`已矫正`)||e.status===`confirmed`&&!/^(SRT 字幕规模|核心内容摘要)$/.test(e.label)),i=new Set(r.map(e=>e.label)),a=[];for(let e of t){let t=(e.label||``).trim().slice(0,24),n=(e.value||``).trim().slice(0,200);t&&n&&!i.has(t)&&(i.add(t),a.push({id:`f-ai-${Date.now().toString(36)}-${a.length+1}`,label:t,value:n,source:e.source||`AI Agent 提取`,status:`pending`}))}return n.facts=[...a,...r],n.needsAiFactExtraction=!1,n.aiFactExtractError=void 0,n.updatedAt=`AI 已提取 ${a.length} 条核心事实`,this.save(),n}setAiFactExtractError(e,t){let n=this.get(e);return n.needsAiFactExtraction=!1,n.aiFactExtractError=t,this.save(),n}deleteFact(e,t){let n=this.get(e);return n.facts=n.facts.filter(e=>e.id!==t),this.save(),n}getTargetLang(e){return e.targetLang??defaultLangForMarket(e.market)}getCharacters(e){return e.characters&&e.characters.length>0?e.characters:!e.dramaCues||e.dramaCues.length===0?[]:(e.characters=extractCharacterProfiles(e.dramaCues,this.getTargetLang(e)),this.save(),e.characters)}updateCharacter(e,t,n,r){let i=this.get(e),a=this.getCharacters(i).find(e=>e.speaker===t);return a&&(n.trim()&&(a.targetName=n.trim()),r.trim()&&(a.voiceStyle=r.trim()),i.updatedAt=`已更新人物设定一致性`,this.save()),i}fixTimelineOverlaps(e,t=`overlaps`){let n=this.get(e);if(!n.dramaCues||n.dramaCues.length===0)return{count:0,summary:``};let r=planTimelineFixes(n.dramaCues,t);if(r.length===0)return{count:0,summary:`当前所有时间轴均正常，无需调整`};let i=new Set;for(let e of r){let t=n.dramaCues.find(t=>t.index===e.cueIndex);t&&(t.timecode=e.afterTimecode,t.durationSec=e.newDurationSec,t.note=`已自动校准时间轴（${e.actionLabel}）`,i.add(e.actionLabel))}let a=`已按「${Array.from(i).join(` + `)}」修正 ${r.length} 条时间轴（首条变更：#${r[0].cueIndex} → ${r[0].afterTimecode}）`;return n.lastTimelineFixNote=a,n.lastTimelineFixes=r,n.updatedAt=`已校准 ${r.length} 条时间轴`,this.save(),{count:r.length,summary:a}}undoTimelineFix(e){let t=this.get(e),n=t.lastTimelineFixes;if(!t.dramaCues||!n||n.length===0)return 0;let r=0;for(let e of n){let n=t.dramaCues.find(t=>t.index===e.cueIndex);n&&(n.timecode=e.beforeTimecode,n.durationSec=e.beforeDurationSec,n.note=`已撤销自动校准，恢复原始时间轴`,r++)}return t.lastTimelineFixNote=void 0,t.lastTimelineFixes=void 0,t.updatedAt=`已撤销 ${r} 条时间轴修改`,this.save(),r}syncCorpusInsights(e){let t=this.get(e),n=this.getTargetLang(t),r=new Set(t.insights.map(e=>e.term)),i=extractMatchedCorpusInsights(this.collectAllText(t),t.market,n).filter(e=>!r.has(e.term));return i.length>0&&(t.insights.push(...i),this.save()),i.length}toggleCorpusEntry(e,t){let n=this.get(e),r=this.getTargetLang(n),i=IDIOM_PROVERB_CORPUS.find(e=>e.id===t);if(!i)return{added:!1,term:``};let a=n.insights.findIndex(e=>e.term===i.term);if(a>=0)return n.insights[a].origin!==`ai`&&(n.insights.splice(a,1),this.save()),{added:!1,term:i.term};let o=buildSingleCorpusInsight(t,r);return o?(n.insights.push(o),n.updatedAt=`已选用语料：${i.term}`,this.save(),{added:!0,term:i.term}):{added:!1,term:``}}applyCorpusPack(e,t){let n=this.get(e),r=this.getTargetLang(n),i=getPresetPackInsights(t,new Set(n.insights.map(e=>e.term)),r);return i.length>0&&(n.insights.push(...i),n.updatedAt=`已补充预置语料`,this.save()),i.length}relocalizeCorpusInsightsForLang(e,t){let n={en:{literal:`逐字直译中文长句（易超 17 字符/秒）`,localized:`Concise, punchy spoken English aligned with reading speed`},ja:{literal:`中国語の長文をそのまま直訳（1秒7文字を超過しやすい）`,localized:`自然でテンポの良い日本語字幕（1秒7文字以内）`},ar:{literal:`ترجمة حرفية طويلة تفوق سرعة القراءة`,localized:`ترجمة عربية طبيعية وسريعة الإيقاع للعرض الرأسي`},es:{literal:`Traducción literal larga que excede el ritmo de lectura`,localized:`Subtítulos naturales y concisos en español`}};for(let r of e.insights){if(r.origin===`ai`||r.origin===`manual`)continue;let i=IDIOM_PROVERB_CORPUS.find(e=>e.term===r.term||e.pattern.test(r.term));i?(r.literal=i.literalByLang[t]||i.literal,r.localized=i.localizedByLang[t]||i.localized,r.lang=t):/短剧口语节奏|卖点本地化表达|中式强冲突台词|国内爆款绝对化卖点/.test(r.term)&&(r.term=e.scenario===`drama`?`${LANG_META[t].short}短剧口语节奏`:`${LANG_META[t].short}卖点本地化表达`,r.literal=n[t].literal,r.localized=n[t].localized,r.lang=t)}if(e.dramaCues){let n=e=>/^[A-Za-z0-9\s.,!?'"—\-:;\(\)@\/&%$#]+$/.test(e.trim());for(let r of e.dramaCues){let e=r.en.trim(),i=/^(Localized English line|\(Pending AI|\(Pendiente de|（日本語訳待ち|（بانتظار الترجمة)/i.test(e),a=(t===`ja`||t===`ar`)&&n(e);(i||a)&&(r.en=localTranslateLine(r.zh,t))}}}toggleInsight(e,t){let n=this.get(e),r=n.insights.find(e=>e.id===t);return r&&(r.enabled=!r.enabled),this.save(),n}addInsight(e,t,n,r,i,a,o,s=`manual`){let c=this.get(e),l=this.getTargetLang(c);return t.trim()&&r.trim()&&(c.insights.unshift({id:`ins-${Date.now().toString(36)}`,term:t.trim(),literal:n.trim()||t.trim(),localized:r.trim(),reason:i.trim()||`自定义本地化表达规则`,zhihuCite:a||`知乎跨文化转译讨论`,zhihuUrl:o||`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t.trim()+` 出海 翻译`)}`,enabled:!0,lang:l,origin:s}),this.save()),c}deleteInsight(e,t){let n=this.get(e);return n.insights=n.insights.filter(e=>e.id!==t),this.save(),n}updateProductCopy(e,t){let n=this.get(e);return n.productCopy&&(n.productCopy={...n.productCopy,...t},n.updatedAt=`刚刚更新`,this.save()),n}updateDramaCue(e,t,n){let r=this.get(e),i=r.dramaCues?.find(e=>e.id===t);if(i){if(Object.assign(i,n),n.timecode){let e=parseTimecodeRange(n.timecode);e&&(i.durationSec=e.durationSec)}r.updatedAt=`刚刚更新`,this.save()}return r}findTargetDramaCue(e,t,n){let r=e.dramaCues;if(!r||r.length===0)return;let i=(n??``).match(/#0?(\d+)|第\s*(\d+)\s*条/);if(i){let e=Number(i[1]||i[2]),t=r.find(t=>t.index===e);if(t)return t}let a=(t??``).replace(/[「」『』“”"']/g,``).trim();if(a){let e=r.find(e=>e.zh.includes(a)||e.en.toLowerCase().includes(a.toLowerCase()));if(e)return e;let t=a.split(/[\s，。！？、·/]+/).map(e=>e.trim()).filter(e=>e.length>=2);for(let e of t){let t=r.find(t=>t.zh.includes(e)||t.en.toLowerCase().includes(e.toLowerCase()));if(t)return t}if(a.length>=3){let e=a.slice(0,3),t=r.find(t=>t.zh.includes(e));if(t)return t}}}addDramaCue(e,t,n,r){let i=this.get(e);i.dramaCues||=[];let a=i.dramaCues.length+1,o=a*3+1,s=e=>`00:00:${String(e).padStart(2,`0`)},000`;return i.dramaCues.push({id:`cue-${Date.now().toString(36)}`,index:a,timecode:`${s(o)} --> ${s(o+3)}`,durationSec:3,speaker:t.trim()||`角色 ${a}`,zh:n.trim()||`新增中文台词`,en:r.trim()||`New English subtitle line.`,note:`手动新增字幕`}),this.save(),i}deleteDramaCue(e,t){let n=this.get(e);return n.dramaCues&&(n.dramaCues=n.dramaCues.filter(e=>e.id!==t).map((e,t)=>({...e,index:t+1})),this.save()),n}resolveAdLaw(e,t,n){let r=this.get(e),i=this.getAdLawFindings(r).find(e=>e.id===t);if(i){i.selectedOption=n;let e=i.options.find(e=>e.id===n);if(e&&r.scenario===`drama`&&r.dramaCues&&r.dramaCues.length>0){let t=this.findTargetDramaCue(r,i.excerpt,i.location)??r.dramaCues[r.dramaCues.length-1];t.en=e.preview,t.complianceTag=`广告法已改写 · ${i.clause.split(`·`)[0].trim()}`,t.note=`已按 ${i.clause} 自动替换高风险台词`}else e&&r.productCopy&&(r.productCopy.subheadline=e.preview);r.updatedAt=`已应用合规改写`,this.save()}return r}resolveCultural(e,t,n){let r=this.get(e),i=this.getCulturalFindings(r).find(e=>e.id===t);if(i){i.selectedOption=n;let e=i.options.find(e=>e.id===n);if(e&&r.scenario===`drama`&&r.dramaCues&&r.dramaCues.length>0){let t=this.findTargetDramaCue(r,i.excerpt,i.location);t&&(t.en=e.preview,t.complianceTag=`礼节已改写 · ${i.dimension}`,t.note=`已应用风俗改写（${i.dimension}）`)}else e&&r.productCopy&&r.productCopy.bullets.length>0&&(r.productCopy.bullets[1]=e.preview);r.updatedAt=`已应用风俗适配`,this.save()}return r}updateSettings(e,t,n,r,i){let a=this.get(e),o=!1;if(t&&MARKET_META[t]&&a.market!==t&&(a.market=t,o=!0,!i)){let e=defaultLangForMarket(t);a.targetLang=e,this.relocalizeCorpusInsightsForLang(a,e)}if(i&&LANG_META[i]&&this.getTargetLang(a)!==i&&(a.targetLang=i,this.relocalizeCorpusInsightsForLang(a,i)),r&&PLATFORM_META[r]&&(a.platform??`general`)!==r&&(a.platform=r,o=!0),n&&(a.tone=n),o){let e=scanComplianceRules(this.collectAllText(a),a.market,a.name,a.scenario,a.platform??`general`);a.adLawFindings=[...a.adLawFindings.filter(e=>e.market!==a.market),...e.adLaw],a.culturalFindings=[...a.culturalFindings.filter(e=>e.market!==a.market),...e.cultural],a.updatedAt=`已按 ${PLATFORM_META[a.platform??`general`].short} 重扫`}return this.save(),a}appendSources(e,t){let n=this.get(e);if(!t.length)return n;for(let e of t){n.sources.push({id:`s-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,5)}`,name:e.name,size:e.size,type:e.type,content:e.content});let t=extractStructuredFacts(e.content,e.name,n.scenario);for(let e of t)n.facts.some(t=>t.label===e.label)||n.facts.push(e);if(n.scenario===`drama`&&e.content.trim()){let t=parseSrtOrScript(e.content,this.getTargetLang(n));n.dramaCues||=[];let r=n.dramaCues.length;n.dramaCues.push(...t.map((e,t)=>({...e,index:r+t+1})))}}return n.needsAiFactExtraction=!0,n.updatedAt=`已追加素材`,this.save(),n}createProject(e,t,n,r,i=[],a,o,s){let c=`proj-${Date.now().toString(36)}`,l=e.trim()||(t===`drama`?`未命名短剧字幕`:`未命名产品广告`),u=SCENARIO_META[t],d=i.map(e=>e.content).filter(Boolean).join(`

`).trim(),f=(r.trim()||d).trim(),p=i.length>0?i.map((e,t)=>({id:`s-${c}-${t+1}`,name:e.name,size:e.size,type:e.type,content:e.content})):[{id:`s-${c}-1`,name:t===`drama`?`粘贴剧本字幕.srt`:`粘贴产品资料.md`,size:`${Math.max(1,Math.ceil((f.length||200)/1024))} KB`,type:t===`drama`?`SRT`:`MD`,content:f}],m=extractStructuredFacts(f,p[0]?.name??`初始输入`,t);m.push({id:`f-${c}-market`,label:`目标市场`,value:`${MARKET_META[n].label} · ${u.defaultChannel}`,source:`项目配置`,status:`confirmed`});let h=a??defaultLangForMarket(n),g=o??(t===`drama`?`tiktok`:`general`),_=s?.trim()||`自然生活化`,v=t===`drama`?parseSrtOrScript(f||`角色 1：请在下方新增或导入本集 .srt 字幕文件。`,h):void 0,y=t===`product`?buildProductCopyFromRaw(l,n,f,m):void 0,b=scanComplianceRules(`${l}\n${f}`,n,l,t,g),x=extractMatchedCorpusInsights(f,n,h),S=t===`drama`?`${MARKET_META[n].short} ${LANG_META[h].short} 短剧字幕 成语 本地化`:`${MARKET_META[n].short} ${LANG_META[h].short} 产品出海 本地化`,C=x.length>0?x:[{id:`i-${c}-1`,term:t===`drama`?`${LANG_META[h].short}短剧口语节奏`:`${LANG_META[h].short}卖点本地化表达`,literal:t===`drama`?`逐字直译中文长句（易超阅读速率）`:`中式堆砌形容词与绝对化卖点`,localized:h===`ja`?`自然でテンポの良い日本語字幕（1秒7文字以内）`:h===`ar`?`ترجمة عربية طبيعية وسريعة الإيقاع للعرض الرأسي`:`Concise, punchy spoken lines aligned with target reading speed`,reason:`当前原文未直接命中高频成语词条；可展开下方「预置语义语料库」按需点选，或由 AI 自动提炼。`,zhihuCite:`知乎站内检索：${S.slice(0,18)}`,zhihuUrl:buildZhihuSearchUrl(S),enabled:!0,lang:h,origin:`auto`}],w={id:c,name:l,scenario:t,market:n,targetLang:h,platform:g,channel:u.defaultChannel,tone:_,updatedAt:`刚刚创建`,unlockedSteps:[`materials`],needsAiFactExtraction:f.length>=10,sources:p,facts:m,insights:C,characters:v?extractCharacterProfiles(v,h):void 0,productCopy:y,dramaCues:v,adLawFindings:b.adLaw,culturalFindings:b.cultural};return this.projects.unshift(w),this.save(),w}buildDramaExportByFormat(e,t){return buildDramaExport(e.dramaCues??[],t,e.name)}buildPrimaryExport(e){if(e.scenario===`drama`&&e.dramaCues)return buildDramaExport(e.dramaCues,`srt-bi`,e.name);let t=e.productCopy;return{label:`英文广告文案 (MD)`,ext:`md`,content:[`# ${e.name} (${MARKET_META[e.market].label})`,``,`**Brand**: ${t?.brand??e.name}`,`**Eyebrow**: ${t?.eyebrow??``}`,``,`## Headline`,t?.headline??``,``,`## Subheadline`,t?.subheadline??``,``,`## Key Selling Points`,...(t?.bullets??[]).map(e=>`- ${e}`),``,`**CTA**: ${t?.cta??``}`].join(`
`)}}buildComplianceReport(e){let t=this.getAdLawFindings(e),n=this.getCulturalFindings(e);return[`# 合规与礼节习俗排查报告 · ${e.name}`,`适用市场：${MARKET_META[e.market].label}`,`法规框架：${MARKET_META[e.market].lawFramework}`,``,`## 一、当地广告法排查 (${t.length} 项)`,...t.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.clause}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`}),``,`## 二、当地礼节与风俗禁忌排查 (${n.length} 项)`,...n.map(e=>{let t=e.options.find(t=>t.id===e.selectedOption);return`- [${e.dimension}] ${e.title} → ${t?`已应用：${t.preview}`:`待拍板`}`})].join(`
`)}},store=new ProjectStore,SENTENCE_RULES=[[/三年之期已到.*回府/,`Three years are up. The estate is hers again.`],[/三年之期已到.*金丹/,`Three years are up—you've finally reached Golden Core.`],[/三年之期已到.*签字/,`Three years are up. Sign the buyout agreement tonight.`],[/跪下磕头认错/,`Drop the act and sign the settlement right now.`],[/家族信托.*唯一签字人/,`Look closer. Only one name is on that trust—mine.`],[/家族信托归我/,`This family trust belongs to me now.`],[/彩礼.*进.*门/,`You expect to join this family without signing the pre-nup?`],[/庄园归我管.*搬出去/,`This estate is mine now. You have ten minutes to leave.`],[/免费看全集/,`Watch Episodes 1–5 free. Unlock the full season in-app.`],[/欢迎各位来到.*晚宴/,`Welcome everyone to tonight's corporate gala.`],[/举起香槟庆祝/,`Raise your glasses to celebrate tonight's milestone.`],[/晚宴露肩礼服/,`She steps into the grand hall in a striking evening gown.`],[/顶级红酒.*敬酒/,`Pour a glass—I'm making a toast to the chairman.`],[/入内门.*旧账.*清算/,`Now that I'm in the inner sect, it's time to settle old scores.`],[/宗门大比.*擂台/,`Hold on. Sect rules stand—settle this in tomorrow's tournament.`],[/明日擂台.*真正.*实力/,`Tomorrow's arena will show everyone what I can truly do.`],[/2%\s*植物胜肽.*玻尿酸/,`2% plant peptides + hyaluronic acid, fragrance-free & alcohol-free`],[/28\s*天.*保湿提亮/,`28-day user-tested hydration and visibly brighter tone`],[/26g.*钛合金/,`26g featherweight titanium memory frame`],[/IP68.*防水.*32GB/,`IP68 swim-ready waterproofing with built-in 32GB offline storage`],[/10\s*小时.*续航/,`Up to 10 hours lab-tested battery life with magnetic fast charge`],[/20\s*Bar.*180\s*秒/,`20-bar stable extraction heating cold water to 92°C in 180 seconds`],[/0\.8\s*lbs.*5\s*杯/,`Lightweight 360g portable body, up to 5 espressos per USB-C charge`],[/6\s*层.*主板.*钛合金/,`Custom 6-layer PCB housed in a Grade-5 titanium chassis`],[/5\s*ATM.*防水/,`5 ATM water resistance (164 ft) for daily swim tracking`]];function localTranslateLine(e,t=`en`){let n=e.replace(/^[-*•\d.\s]+/,``).trim();if(!n)return``;if(!/[\u4e00-\u9fa5]/.test(n))return n;if(t===`en`){for(let[e,t]of SENTENCE_RULES)if(e.test(n))return t}for(let e of IDIOM_PROVERB_CORPUS)if(e.pattern.test(n))return(e.localizedByLang[t]||e.localized).split(`/`)[0].trim();let r=n.match(/[A-Za-z0-9][A-Za-z0-9.%/-]{1,24}/g)??[];return r.length>0&&t===`en`?`${r.join(` · `)}`:t===`ja`?`（日本語訳待ち：${n.slice(0,10)}）`:t===`ar`?`（بانتظار الترجمة العربية）`:t===`es`?`(Pendiente de traducción)`:`(Pending AI translation)`}var SRT_TIMECODE_LINE_RE=/^\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/,DRAMA_META_KEYS_RE=/^(剧名|片名|题材|类型|主角|角色设定|人物关系|故事背景|核心冲突|集数|世界观|禁忌|备注|目标市场|出品方|关键词)$/;function extractStructuredFacts(e,t,n=`product`){let r=e.replace(/\r\n/g,`
`),i=/\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/.test(r),a=r.split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)&&!/^\d+$/.test(e)&&!SRT_TIMECODE_LINE_RE.test(e)&&!e.includes(`-->`)),o=[],s=new Set;for(let e of a){let r=e.replace(/^[-*•]\s*/,``).trim();if(/^\d{1,2}[:：]\d{2}/.test(r))continue;let a=r.match(/^([^：:]{2,14})[：:]\s*(.{3,120})$/);if(a){let e=a[1].trim(),r=a[2].trim();if(/^\d+$/.test(e)||(i||n===`drama`)&&!DRAMA_META_KEYS_RE.test(e))continue;!s.has(e)&&!/^(角色|台词|注|spk\d+)/i.test(e)&&(s.add(e),o.push({id:`f-${Date.now().toString(36)}-${o.length+1}`,label:e,value:r,source:t,status:`pending`}))}if(o.length>=6)break}if(o.length===0){if(i||n===`drama`){let e=(r.match(/\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}\s*-->\s*\d{1,2}:\d{2}:\d{2}[,.]\d{2,3}/g)??[]).length,n=a.filter(e=>!/^spk\d+/i.test(e)&&e.length>=4).slice(0,2).join(` / `).slice(0,86);o.push({id:`f-${Date.now().toString(36)}-srt-meta`,label:`SRT 字幕规模`,value:e>0?`已识别 ${e} 条字幕时间轴${n?`（首段对白：${n}…）`:``}，等待 AI Agent 提取人物与核心设定`:n||`已导入剧本素材，等待 AI Agent 提取核心剧情设定`,source:t,status:`pending`})}else{let e=a.find(e=>e.length>4)??`已导入初始资料`;o.push({id:`f-${Date.now().toString(36)}-1`,label:`核心内容摘要`,value:e.replace(/^[-*•]\s*/,``).slice(0,90),source:t,status:`pending`})}}return o}function buildProductCopyFromRaw(e,t,n,r){let i=(e.match(/[A-Za-z][A-Za-z0-9 ]{1,18}/)?.[0]||n.match(/[A-Za-z][A-Za-z0-9 ]{2,18}/)?.[0]||`ZHIHU BRIDGE`).trim().toUpperCase(),a=[];for(let e of r){if(e.label===`目标市场`||e.label===`产品名称`)continue;let t=localTranslateLine(e.value);if(t&&!a.includes(t)&&a.push(t),a.length>=3)break}for(;a.length<3;)a.push([`Verified specifications backed by real testing data`,`Culturally localized messaging aligned with target market standards`,`Compliance-checked copy ready for social ads and landing pages`][a.length]);let o=/精华|serum|护肤|胜肽/i.test(`${e} ${n}`)?`${i}: Gentle Peptide Hydration, Zero Irritation.`:/耳机|buds|声学|音频/i.test(`${e} ${n}`)?`${i}: Open-Ear Comfort Built for Every Mile.`:/咖啡|espresso|brew/i.test(`${e} ${n}`)?`${i}: Real 20-Bar Espresso, Anywhere Off the Grid.`:`${i}: Engineered for Everyday Clarity.`,s=a[0]&&a[1]?`${a[0]}. ${a[1]}.`:`Clean, compliance-ready English copy localized for your target market.`;return{brand:i,eyebrow:`${MARKET_META[t].short} Launch Campaign`,headline:o,subheadline:s,bullets:a.slice(0,3),cta:`Learn More`,posterRatio:`portrait`,posterTheme:`zhihu-blue`}}function parseTimecodeRange(e){let t=e.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);if(!t)return null;let n=Number(t[1])*3600+Number(t[2])*60+Number(t[3])+Number(t[4])/1e3,r=Number(t[5])*3600+Number(t[6])*60+Number(t[7])+Number(t[8])/1e3;return{startSec:+n.toFixed(3),endSec:+r.toFixed(3),durationSec:+Math.max(.2,r-n).toFixed(2)}}function analyzeDramaCue(e,t,n=`en`){let r=LANG_META[n],i=parseTimecodeRange(e.timecode),a=i?.startSec??0,o=i?.endSec??e.durationSec,s=i?i.durationSec:Math.max(.4,e.durationSec),c=e.en.trim(),l=c.split(`
`).map(e=>e.trim()).reduce((e,t)=>Math.max(e,t.length),0),u=+(c.replace(/\n/g,` `).length/Math.max(s,.4)).toFixed(1),d=Math.max(n===`ja`?14:24,Math.min(r.maxCpl,Math.floor(s*r.maxCps))),f=u<=r.maxCps,p=l<=r.maxCpl,m=s<.8,h=t!==void 0&&i!==null&&t-a>=.05;return{startSec:a,endSec:o,durationSec:s,cps:u,cpl:l,maxChars:d,cpsOk:f,cplOk:p,tooShort:m,overlap:h,needsFix:!f||!p||m||h}}function localCondenseEnglish(e,t){let n=e.replace(/\s+/g,` `).replace(/\b(just|really|actually|literally|basically|very|right now|everyone|please)\b/gi,``).replace(/\bdo not\b/gi,`don't`).replace(/\bcannot\b/gi,`can't`).replace(/\byou are\b/gi,`you're`).replace(/\bi am\b/gi,`I'm`).replace(/\bit is\b/gi,`it's`).replace(/\s+([.,!?—])/g,`$1`).replace(/\s{2,}/g,` `).trim();if(n.length<=t)return n||e;let r=n.split(` `),i=``;for(let e of r){if((i?`${i} ${e}`:e).length>t-1)break;i=i?`${i} ${e}`:e}let a=i.replace(/[,;:\-]+$/,``).trim();return a?/[.!?]$/.test(a)?a:`${a}.`:n.slice(0,t).trim()}function toAssTime(e){let t=e.match(/(\d{2}):(\d{2}):(\d{2})[,.](\d{3})/);if(!t)return`0:00:00.00`;let n=Number(t[1]),r=Math.floor(Number(t[4])/10);return`${n}:${t[2]}:${t[3]}.${String(r).padStart(2,`0`)}`}function buildDramaExport(e,t,n){if(t===`srt-en`)return{ext:`srt`,label:`纯英文 SRT（上架/投流）`,content:e.map((e,t)=>`${t+1}\n${e.timecode}\n${e.en}`).join(`

`)};if(t===`vtt`)return{ext:`vtt`,label:`WebVTT 双语字幕`,content:`WEBVTT\n\n${e.map((e,t)=>`${t+1}\n${e.timecode.replace(/,/g,`.`)}\n${e.en}\n${e.zh}`).join(`

`)}`};if(t===`ass`){let t=[`[Script Info]`,`Title: ${n}`,`ScriptType: v4.00+`,`PlayResX: 1080`,`PlayResY: 1920`,`WrapStyle: 2`,`ScaledBorderAndShadow: yes`,``,`[V4+ Styles]`,`Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding`,`Style: EnMain,Inter,54,&H00FFFFFF,&H000000FF,&H00121826,&H80000000,-1,0,0,0,100,100,0,0,1,3,1,2,60,150,340,1`,`Style: ZhSub,PingFang SC,36,&H00D8E2F0,&H000000FF,&H00121826,&H80000000,0,0,0,0,100,100,0,0,1,2,0,2,60,150,285,1`,``,`[Events]`,`Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text`],r=[];for(let t of e){let[e,n]=t.timecode.split(`-->`).map(e=>e.trim()),i=toAssTime(e??``),a=toAssTime(n??``),o=t.en.replace(/\n/g,`\\N`),s=t.zh.replace(/\n/g,`\\N`);r.push(`Dialogue: 0,${i},${a},EnMain,${t.speaker},0,0,0,,${o}`),r.push(`Dialogue: 0,${i},${a},ZhSub,${t.speaker},0,0,0,,${s}`)}return{ext:`ass`,label:`9:16 竖屏 ASS（含安全区边距）`,content:[...t,...r].join(`
`)}}return{ext:`srt`,label:`中英双语 SRT`,content:e.map((e,t)=>`${t+1}\n${e.timecode}\n${e.en}\n${e.zh}`).join(`

`)}}function parseSrtOrScript(e,t=`en`){let n=e.replace(/\r\n/g,`
`).trim();if(!n)return[];let r=/(\d+)\s*\n(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{3})\s*\n([\s\S]*?)(?=\n\n|\n*$)/g,i=[],a,o=e=>{let[t,n,r]=e.replace(`,`,`.`).split(`:`);return Number(t)*3600+Number(n)*60+Number(r)};for(;(a=r.exec(n))!==null;){let e=i.length+1,n=a[2].replace(`.`,`,`),r=a[3].replace(`.`,`,`),s=Math.max(1.2,+(o(r)-o(n)).toFixed(1)),c=a[4].split(`
`).map(e=>e.trim()).filter(Boolean),l=c[0]??``,u=l.match(/^([^：:]{1,14})[：:]\s*(.+)$/),d=u?u[1].trim():`角色 ${e}`,f=u?u[2].trim():l,p=c[1]??localTranslateLine(f,t);i.push({id:`cue-${Date.now().toString(36)}-${e}`,index:e,timecode:`${n} --> ${r}`,durationSec:s,speaker:d,zh:f,en:p,note:`已从 SRT 时间轴自动解析`})}return i.length>0?i:n.split(`
`).map(e=>e.trim()).filter(e=>e&&!e.startsWith(`#`)).slice(0,30).map((e,n)=>{let r=e.match(/^([^：:]{1,12})[：:]\s*(.+)$/),i=r?r[1].trim():`角色 ${n+1}`,a=r?r[2].trim():e,o=n*3+1,s=o+3,c=e=>`00:00:${String(e).padStart(2,`0`)},000`;return{id:`cue-${Date.now().toString(36)}-${n+1}`,index:n+1,timecode:`${c(o)} --> ${c(s)}`,durationSec:3,speaker:i,zh:a,en:localTranslateLine(a,t),note:`已从剧本文本自动拆句生成`}})}function scanComplianceRules(e,t,n,r=`product`,i=`general`){return scanWithKnowledgeBase(e,t,n,r,i)}var PATHS={arrowLeft:`<path d="m12 19-7-7 7-7"/><path d="M19 12H5"/>`,arrowRight:`<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>`,check:`<path d="M20 6 9 17l-5-5"/>`,file:`<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/>`,layers:`<path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/>`,globe:`<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>`,shield:`<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>`,download:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/>`,alert:`<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>`,x:`<path d="M18 6 6 18"/><path d="m6 6 12 12"/>`,chevronDown:`<path d="m6 9 6 6 6-6"/>`,copy:`<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>`,plus:`<path d="M5 12h14"/><path d="M12 5v14"/>`,book:`<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20"/>`,upload:`<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/>`,trash:`<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>`,refresh:`<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>`,sparkles:`<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>`,sliders:`<line x1="4" x2="4" y1="21" y2="14"/><line x1="4" x2="4" y1="10" y2="3"/><line x1="12" x2="12" y1="21" y2="12"/><line x1="12" x2="12" y1="8" y2="3"/><line x1="20" x2="20" y1="21" y2="16"/><line x1="20" x2="20" y1="12" y2="3"/><line x1="2" x2="6" y1="14" y2="14"/><line x1="10" x2="14" y1="8" y2="8"/><line x1="18" x2="22" y1="16" y2="16"/>`,lock:`<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>`,external:`<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>`};function icon(e,t=`size-4`){return`<svg class="${t} shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[e]}</svg>`}function escapeHtml(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}var STEP_LABELS=[[`materials`,`01 资料`],[`insights`,`02 转译`],[`review`,`03 排查`],[`content`,`04 成品`]];function nextResumeStep(e){return e.facts.some(e=>e.status===`pending`)||!store.isStepUnlocked(e,`insights`)?`materials`:store.isStepUnlocked(e,`review`)?store.isStepUnlocked(e,`content`)?`content`:`review`:`insights`}function renderStepPills(e){return`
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
  `}function renderNewProjectModal(e=`product`){return wrapDialog(`新建出海项目`,`上传真实文档/SRT 字幕或粘贴中文内容，先选目标地区（筛选禁忌与民俗）再选目标语种与发布平台。`,`
      <form
        hx-post="/hx/projects/create"
        hx-target="#main-view"
        hx-swap="innerHTML"
        class="space-y-4"
      >
        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-name" class="text-xs font-medium text-foreground">项目名称</label>
            <input id="proj-name" name="name" type="text" required placeholder="${e===`drama`?`例如：《逆袭千金》第 2 集`:`例如：AeroBuds 降噪耳机海外海报`}" class="input w-full" />
          </div>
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
        </div>

        <div class="grid gap-3 sm:grid-cols-2">
          <div class="space-y-1.5">
            <label for="proj-market" class="text-xs font-medium text-foreground">目标地区（民俗与法规）</label>
            <select
              id="proj-market"
              name="market"
              class="select w-full"
              onchange="var lg=document.getElementById('proj-lang'); if(lg){ lg.value = this.value==='JP' ? 'ja' : this.value==='GCC' ? 'ar' : 'en'; }"
            >
              ${[`US`,`GCC`,`JP`,`EU`].map(e=>`<option value="${e}">${MARKET_META[e].label}</option>`).join(``)}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-lang" class="text-xs font-medium text-foreground">目标语种（转译输出）</label>
            <select id="proj-lang" name="targetLang" class="select w-full">
              ${[`en`,`ja`,`ar`,`es`].map(e=>`<option value="${e}">${LANG_META[e].label}</option>`).join(``)}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-platform" class="text-xs font-medium text-foreground">发布平台（防限流词库）</label>
            <select id="proj-platform" name="platform" class="select w-full">
              ${[`general`,`tiktok`,`youtube`,`bilibili`,`meta`].map(t=>`<option value="${t}" ${e===`drama`&&t===`tiktok`||e===`product`&&t===`general`?`selected`:``}>${PLATFORM_META[t].label}</option>`).join(``)}
            </select>
          </div>
          <div class="space-y-1.5">
            <label for="proj-tone" class="text-xs font-medium text-foreground">表达语气（默认自然生活化）</label>
            <select id="proj-tone" name="tone" class="select w-full">
              ${TONE_OPTIONS.map(e=>`<option value="${e}" ${e===`自然生活化`?`selected`:``}>${e}</option>`).join(``)}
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
            onchange="var ext=document.getElementById('llm-external-fields'),u=document.getElementById('llm-url'),m=document.getElementById('llm-model'); if(this.value==='codex-cli'){if(ext)ext.classList.add('hidden');if(m)m.value='codex-cli (本地后台)';}else{if(ext)ext.classList.remove('hidden');if(this.value==='gemini'){if(u)u.value='https://generativelanguage.googleapis.com/v1beta';if(m)m.value='gemini-4-neon-medium';}else{if(u)u.value='https://api.siliconflow.cn/v1';if(m)m.value='deepseek-ai/DeepSeek-V3';}}"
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
    `)}var STEPS=[{key:`materials`,num:`01`,label:`资料与设定`},{key:`insights`,num:`02`,label:`知乎转译`},{key:`review`,num:`03`,label:`法规与礼节排查`},{key:`content`,num:`04`,label:`成品工作台`}];function zhihuLinkHref(e,t){return e&&/^https?:\/\//.test(e)?e:`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(t)}`}var MARKETS=[`US`,`GCC`,`JP`,`EU`],LANGS=[`en`,`ja`,`ar`,`es`],PLATFORMS=[`general`,`tiktok`,`youtube`,`bilibili`,`meta`],TONES=[...TONE_OPTIONS];function renderMaterialsStep(e){let t=e.facts.filter(e=>e.status===`confirmed`).length;return`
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
          <div>
            <h2 class="text-sm font-semibold text-foreground">核心事实与设定核验</h2>
            <p class="text-[11px] text-muted-foreground mt-0.5">由 AI Agent 直接解析素材提炼，支持逐条确认或点击「编辑」手动矫正。</p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onclick="window.zbAiExtractFacts?.('${e.id}')"
              class="btn"
              data-variant="outline"
              data-size="xs"
            >
              ${icon(`sparkles`,`size-3`)}
              <span>AI 重新提取</span>
            </button>
            <span class="text-xs text-muted-foreground">已确认 ${t}/${e.facts.length}</span>
            ${t<e.facts.length?`<button
                    type="button"
                    hx-post="/hx/workbench/${e.id}/facts/confirm-all"
                    hx-target="#main-view"
                    hx-swap="innerHTML show:none"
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
              <div class="p-4 space-y-2.5" data-fact-row="${t.id}">
                <div id="fact-view-${t.id}" class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div class="space-y-1 min-w-0">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="text-sm font-medium text-foreground">${escapeHtml(t.label)}</span>
                      <span class="badge" data-variant="${t.source.includes(`AI`)?`secondary`:`outline`}">${escapeHtml(t.source)}</span>
                    </div>
                    <p class="text-sm text-muted-foreground break-words">${escapeHtml(t.value)}</p>
                  </div>
                  <div class="flex items-center gap-1.5 shrink-0 self-start sm:self-center">
                    <button
                      type="button"
                      onclick="document.getElementById('fact-view-${t.id}')?.classList.add('hidden'); document.getElementById('fact-edit-${t.id}')?.classList.remove('hidden');"
                      class="btn"
                      data-variant="ghost"
                      data-size="sm"
                      title="矫正这条核心事实"
                    >编辑</button>
                    <button
                      type="button"
                      hx-post="/hx/workbench/${e.id}/facts/${t.id}/toggle"
                      hx-target="#main-view"
                      hx-swap="innerHTML show:none"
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
                      hx-swap="innerHTML show:none"
                      class="btn text-muted-foreground hover:text-destructive"
                      data-variant="ghost"
                      data-size="icon-sm"
                      title="删除"
                      aria-label="删除事实"
                    >${icon(`trash`,`size-3.5`)}</button>
                  </div>
                </div>

                <!-- Inline Fact Correction Form -->
                <form
                  id="fact-edit-${t.id}"
                  hx-post="/hx/workbench/${e.id}/facts/${t.id}/update"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="hidden space-y-2.5 rounded-lg border border-primary/30 bg-secondary/20 p-3"
                >
                  <div class="grid gap-2 sm:grid-cols-12">
                    <input
                      name="label"
                      type="text"
                      required
                      value="${escapeHtml(t.label)}"
                      placeholder="项名称"
                      class="input sm:col-span-4 text-sm"
                    />
                    <input
                      name="value"
                      type="text"
                      required
                      value="${escapeHtml(t.value)}"
                      placeholder="矫正后的事实或设定内容"
                      class="input sm:col-span-8 text-sm"
                    />
                  </div>
                  <div class="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onclick="document.getElementById('fact-edit-${t.id}')?.classList.add('hidden'); document.getElementById('fact-view-${t.id}')?.classList.remove('hidden');"
                      class="btn"
                      data-variant="ghost"
                      data-size="xs"
                    >取消</button>
                    <button type="submit" class="btn" data-variant="primary" data-size="xs">保存矫正并确认</button>
                  </div>
                </form>
              </div>`}).join(``)}
        </div>

        <!-- Add New Fact Form -->
        <form
          hx-post="/hx/workbench/${e.id}/facts/add"
          hx-target="#main-view"
          hx-swap="innerHTML show:none"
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
  `}function renderTimelineVisualizer(e,t,n,r,i,a,o){let s=e?`多集拼接时间码归零撞车`:`相邻两条字幕时间轴重叠`,c=e?`为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`:`为什么会冲突？上一条字幕（${n.label}）尚未消失，下一条（${r.label}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`;return`
    <div
      id="zb-tl-viz"
      data-tl-mode="conflict"
      data-multi-ep="${e?`1`:`0`}"
      data-has-short="${t?`1`:`0`}"
      data-sample-a="${escapeHtml(n.label)}"
      data-sample-b="${escapeHtml(r.label)}"
      data-sample-short="${escapeHtml(i.label)}"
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
      <div class="grid gap-4 p-4 lg:grid-cols-12 items-center">
        <!-- Left 7 Cols: Animated Multi-Track Millisecond Timeline -->
        <div class="lg:col-span-7 space-y-2.5">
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
                <span class="font-mono text-[10px] font-bold text-primary shrink-0">${escapeHtml(n.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(n.text)}</span>
              </div>
            </div>

            <!-- Track 2: Colliding Next Cue (or Ep02 Reset Cue) -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-b"
                class="zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden"
                style="left: ${e?`6%`:`36%`}; width: 38%;"
              >
                <span id="zb-tl-bar-b-tag" class="font-mono text-[10px] font-bold text-destructive shrink-0">${escapeHtml(r.label)}</span>
                <span class="text-[11px] text-foreground truncate">${escapeHtml(r.text)}</span>
              </div>
            </div>

            <!-- Track 3: Ultra-short <0.8s Flash Cue -->
            <div class="relative h-8 flex items-center">
              <div
                id="zb-tl-bar-short"
                class="zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden"
                style="left: 80%; width: 9%;"
                title="${escapeHtml(i.label)}：${escapeHtml(i.text)}"
              >
                <span id="zb-tl-short-tag" class="font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0">${escapeHtml(i.label)}</span>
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
        <div class="lg:col-span-5">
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
              >${escapeHtml(n.text)}</div>
              <!-- Subtitle B colliding on top of Subtitle A in conflict mode, cleanly separated/hidden in Plan A & B -->
              <div
                id="zb-tl-screen-sub-b"
                class="zb-tl-screen-sub max-w-[84%] rounded px-2 py-0.5 text-[10px] font-medium bg-destructive/85 border border-red-300/70 text-white truncate"
                style="transform: translate(10px, -6px); opacity: 0.95;"
              >${escapeHtml(r.text)}</div>
            </div>

            <div id="zb-tl-screen-note" class="text-[10px] text-white/75 leading-snug">
              同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。
            </div>
          </div>
        </div>
      </div>

      <!-- Plain-Language Explanation Footer -->
      <div class="border-t border-border bg-muted/20 px-4 py-2.5 text-[11px] text-muted-foreground leading-relaxed" id="zb-tl-caption">
        ${escapeHtml(c)}
      </div>
    </div>
  `}function renderInsightsStep(e){let t=store.getTargetLang(e),n=LANG_META[t],r=e.insights.filter(e=>e.enabled).length,i=new Set(e.insights.map(e=>e.term)),a=e.scenario===`drama`,o=e.dramaCues??[],s=a?auditDramaFileHealth(o):[],c=a?planTimelineFixes(o,`overlaps`):[],l=a?planTimelineFixes(o,`all`):[],u=e.lastTimelineFixes??[],d=a?store.getCharacters(e):[],f=s.some(e=>e.type.includes(`归零`)||e.summary.includes(`多集`)),p=s.some(e=>e.type.includes(`过短`)||e.summary.includes(`短轴`)),m=c[0],h=l.find(e=>e.actionLabel.includes(`拉长`)||e.actionLabel.includes(`补齐`)),g=m?o.find(e=>e.index===Math.max(1,m.cueIndex-+!!f))??o[0]:o[0],_=m?o.find(e=>e.index===m.cueIndex+ +!f)??o[1]??o[0]:o[1]??o[0],v=h?o.find(e=>e.index===h.cueIndex):o.find(e=>e.durationSec<.8),y={label:g?`#${String(g.index).padStart(2,`0`)}`:`#01`,text:g?.zh?.slice(0,18)||`上一句台词尚未结束…`},b={label:_?`#${String(_.index).padStart(2,`0`)}`:`#02`,text:_?.zh?.slice(0,18)||`下一句台词提前撞入！`},x={label:v?`#${String(v.index).padStart(2,`0`)}`:`短轴`,text:v?.zh?.slice(0,12)||`嗯！`},S=e=>e.length===0?`<div class="px-3 py-2.5 text-[11px] text-muted-foreground">本方案无需改动任何时间轴。</div>`:e.slice(0,6).map(e=>`
          <div class="px-3 py-2 space-y-0.5">
            <div class="flex items-center justify-between gap-2">
              <div class="min-w-0 flex items-center gap-1.5">
                <span class="text-primary font-semibold shrink-0">#${String(e.cueIndex).padStart(2,`0`)}</span>
                <span class="font-sans text-foreground truncate">${escapeHtml(e.zh)}</span>
              </div>
              <span class="badge font-sans shrink-0" data-variant="outline">${e.actionLabel}</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5 text-[10px]">
              <span class="text-muted-foreground line-through">${escapeHtml(e.beforeTimecode)} (${e.beforeDurationSec}s)</span>
              <span class="text-primary">→</span>
              <span class="text-primary font-semibold">${escapeHtml(e.afterTimecode)} (${e.newDurationSec}s)</span>
            </div>
          </div>`).join(``)+(e.length>6?`<div class="px-3 py-1.5 text-[10px] font-sans text-muted-foreground bg-muted/20">其余 ${e.length-6} 条按相同规则一并校准…</div>`:``);return`
    <div class="space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-2 px-0.5">
        <div>
          <h2 class="text-sm font-semibold text-foreground">知乎语境转译 · 语义吻合与一致性校验（地区：${MARKET_META[e.market].short} · 语种：${n.label}）</h2>
          <p class="text-xs text-muted-foreground mt-0.5">本步专注确保核心含义准确、人物称谓统一及真实时间戳体检；地区民俗禁忌、法规与平台防限流统一放在「03 法规与礼节排查」。</p>
        </div>
        <span class="badge" data-variant="secondary">已启用 ${r}/${e.insights.length} 条规则</span>
      </div>

      ${a?`
        <!-- Collapsible Module 1: Strict Timestamp-Verified File Audit + Animated Visual Explainer + Side-by-Side Solution A & B Cards -->
        <details data-drawer-id="timeline-audit" class="surface-card rounded-xl overflow-hidden group" ${s.length>0||e.lastTimelineFixNote?`open`:``}>
          <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-xs font-semibold text-foreground">文件与时间戳前置体检</span>
              <span class="badge" data-variant="${s.length===0?`secondary`:`destructive`}">
                ${s.length===0?`已实测 ${o.length} 条时间戳 · 0 处冲突`:`实测检出 ${s.length} 处时间戳异常`}
              </span>
              ${e.lastTimelineFixNote?`<span class="badge" data-variant="outline">已执行校准</span>`:``}
            </div>
            <span class="text-[11px] text-muted-foreground">点击展开 / 收起明细</span>
          </summary>
          <div class="border-t border-border px-4 py-3.5 space-y-3.5">
            ${e.lastTimelineFixNote?`<div class="rounded-lg border border-primary/30 bg-secondary/40 p-3 space-y-2.5">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <div class="flex items-center gap-2 text-foreground font-medium">
                        <span class="text-primary">${icon(`check`,`size-3.5`)}</span>
                        <span>${escapeHtml(e.lastTimelineFixNote)}</span>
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
                    ${u.length>0?`<details data-drawer-id="applied-timeline-diff" class="rounded-md border border-border bg-card overflow-hidden">
                            <summary class="px-3 py-1.5 text-[11px] font-medium text-primary cursor-pointer select-none list-none hover:bg-muted/30">
                              查看本次已执行的 ${u.length} 条时间轴改动明细（改前 → 改后）
                            </summary>
                            <div class="border-t border-border divide-y divide-border font-mono max-h-48 overflow-y-auto">
                              ${S(u)}
                            </div>
                          </details>`:``}
                  </div>`:``}
            ${s.length===0?`<p class="text-xs text-muted-foreground">已逐条核对全部 ${o.length} 条字幕的起止时间戳：无重叠冲突（≥50ms）、无起止倒挂、无空台词，无需改动。</p>`:`
                  <!-- Animated Interactive Timeline Conflict Visualizer -->
                  ${renderTimelineVisualizer(f,p,y,b,x,c.length,l.length)}

                  <div class="space-y-2">
                    ${s.slice(0,6).map(e=>`
                      <div class="rounded-lg border ${e.severity===`error`?`border-destructive/35 bg-destructive/5`:`border-border bg-muted/35`} px-3 py-2 text-xs flex flex-col gap-0.5">
                        <div class="flex items-center gap-2">
                          <span class="badge" data-variant="${e.severity===`error`?`destructive`:`outline`}">${e.type}</span>
                          <span class="font-medium text-foreground">${escapeHtml(e.summary)}</span>
                        </div>
                        <span class="text-[11px] text-muted-foreground">${escapeHtml(e.detail)}</span>
                      </div>`).join(``)}
                    ${s.length>6?`<div class="text-[11px] text-muted-foreground px-1">其余 ${s.length-6} 处同类异常将在应用下方方案时一并处理。</div>`:``}
                  </div>

                  <!-- Side-by-Side Concrete Solution A vs Solution B Comparison Cards -->
                  <div class="grid gap-3 lg:grid-cols-2">
                    <!-- Solution A Card -->
                    <div class="rounded-lg border ${c.length>0?`border-primary/40 bg-secondary/15`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 A：保守去重叠 / 多集顺延拼接</span>
                          <span class="badge" data-variant="${c.length>0?`secondary`:`outline`}">涉及 ${c.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          只修复真实重叠（≥50ms）与多集归零问题，严格保留原单句时长，不改动短轴，最适合已对齐原片音画的工程。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${S(c)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${c.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=overlaps"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${c.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${c.length>0?`应用方案 A（改 ${c.length} 条）`:`当前无重叠冲突`}</button>
                      </div>
                    </div>

                    <!-- Solution B Card -->
                    <div class="rounded-lg border ${l.length>0?`border-border bg-card/60`:`border-border bg-muted/15 opacity-75`} overflow-hidden flex flex-col justify-between">
                      <div>
                        <div class="px-3.5 py-2.5 border-b border-border flex items-center justify-between gap-2 bg-card/80">
                          <span class="text-xs font-semibold text-foreground">方案 B：去重叠 + 拉长 &lt;0.8s 短轴</span>
                          <span class="badge" data-variant="${l.length>0?`secondary`:`outline`}">涉及 ${l.length} 条</span>
                        </div>
                        <p class="px-3.5 py-2 text-[11px] text-muted-foreground border-b border-border/60">
                          在方案 A 基础上，额外利用后方静音空隙将 &lt;0.8s 一闪而过的极短字幕补齐至 ≥0.9s，提升竖屏外语阅读舒适度。
                        </p>
                        <div class="divide-y divide-border font-mono max-h-44 overflow-y-auto bg-card/40">
                          ${S(l)}
                        </div>
                      </div>
                      <div class="px-3.5 py-2.5 border-t border-border bg-card/70 flex justify-end">
                        <button
                          type="button"
                          ${l.length===0?`disabled`:``}
                          hx-post="/hx/workbench/${e.id}/timeline/fix?mode=all"
                          hx-target="#main-view"
                          hx-swap="innerHTML show:none"
                          class="btn"
                          data-variant="${c.length===0&&l.length>0?`primary`:`outline`}"
                          data-size="xs"
                        >${l.length>0?`应用方案 B（改 ${l.length} 条）`:`当前无需调整`}</button>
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
              <span class="badge" data-variant="outline">共识别 ${d.length} 位角色</span>
            </div>
            <span class="text-[11px] text-muted-foreground">展开锁定角色 ${n.short} 译名与口吻</span>
          </summary>
          <div class="border-t border-border p-4 space-y-2.5">
            <p class="text-[11px] text-muted-foreground">锁定角色译名与说话口吻后，AI 精译整集字幕时将严格保持同一人物称谓与语气一致，不漂移。</p>
            <div class="divide-y divide-border rounded-lg border border-border overflow-hidden">
              ${d.map(t=>`
                <form
                  hx-post="/hx/workbench/${e.id}/characters/save"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="p-2.5 grid gap-2 sm:grid-cols-12 items-center bg-card text-xs"
                >
                  <input type="hidden" name="speaker" value="${escapeHtml(t.speaker)}" />
                  <div class="sm:col-span-3 flex items-center gap-1.5 min-w-0">
                    <span class="font-medium text-foreground truncate">${escapeHtml(t.speaker)}</span>
                    <span class="text-[10px] text-muted-foreground shrink-0">${t.lineCount}句</span>
                  </div>
                  <input name="targetName" type="text" value="${escapeHtml(t.targetName)}" placeholder="${n.short}固定译名" class="input h-7 sm:col-span-3 text-xs" />
                  <input name="voiceStyle" type="text" value="${escapeHtml(t.voiceStyle)}" placeholder="角色口吻（如：冷峻/尖酸/礼貌）" class="input h-7 sm:col-span-4 text-xs" />
                  <button type="submit" class="btn sm:col-span-2 justify-center" data-variant="outline" data-size="xs">锁定</button>
                </form>`).join(``)}
            </div>
          </div>
        </details>
      `:``}

      <!-- Active Translation & Idiom Rules (Preserves AI-retrieved insights strictly; dynamically renders active targetLang for corpus cards!) -->
      <div class="grid gap-4">
        ${e.insights.map(r=>{let i=r.origin!==`ai`&&r.origin!==`manual`?IDIOM_PROVERB_CORPUS.find(e=>e.term===r.term||e.pattern.test(r.term)):void 0,a=i&&i.literalByLang[t]||r.literal,o=i&&i.localizedByLang[t]||r.localized,s=r.origin===`ai`?`<span class="badge" data-variant="primary">AI 检索生成</span>`:r.origin===`corpus`?`<span class="badge" data-variant="outline">语料库选用</span>`:r.origin===`manual`?`<span class="badge" data-variant="outline">手动添加</span>`:`<span class="badge" data-variant="secondary">原文自动命中</span>`,c=r.origin===`ai`&&r.lang&&r.lang!==t?`<span class="badge" data-variant="outline">原语种：${LANG_META[r.lang].short}</span>`:``;return`
          <article class="surface-card rounded-xl p-5 space-y-4 ${r.enabled?``:`opacity-60`}">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-semibold text-foreground">${escapeHtml(r.term)}</span>
                ${s}
                ${c}
                <span class="badge" data-variant="${r.enabled?`secondary`:`outline`}">${r.enabled?`已启用`:`已停用`}</span>
              </div>
              <div class="flex items-center gap-1">
                <button
                  type="button"
                  hx-post="/hx/workbench/${e.id}/insights/${r.id}/toggle"
                  hx-target="#main-view"
                  hx-swap="innerHTML show:none"
                  class="btn"
                  data-variant="ghost"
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
                >${icon(`trash`,`size-3.5`)}</button>
              </div>
            </div>

            <div class="grid gap-3 sm:grid-cols-2">
              <div class="rounded-lg bg-muted/70 px-4 py-3">
                <div class="text-[11px] text-muted-foreground mb-1">常见直译（${n.short}易失真）</div>
                <div class="text-[13px] text-muted-foreground line-through decoration-muted-foreground/60">${escapeHtml(a)}</div>
              </div>
              <div class="rounded-lg border border-primary/25 bg-secondary/50 px-4 py-3">
                <div class="text-[11px] font-medium text-primary mb-1">推荐本地化表达（${n.short}）</div>
                <div class="text-sm font-medium text-foreground">${escapeHtml(o)}</div>
              </div>
            </div>

            <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs text-muted-foreground">
              <span>${escapeHtml(r.reason)}</span>
              <a
                href="${escapeHtml(zhihuLinkHref(r.zhihuUrl,`${r.term} ${n.short} 本地化 翻译`))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 font-medium text-primary hover:underline"
                title="${escapeHtml(r.zhihuCite)}"
              >
                ${icon(`book`,`size-3.5`)}
                <span>${escapeHtml(r.zhihuCite.split(`·`)[0].trim())}</span>
                ${icon(`external`,`size-3`)}
              </a>
            </div>
          </article>`}).join(``)}
      </div>

      <!-- Collapsible Module 3: Optional Semantic Corpus Drawer (Idioms & Drama Tropes ONLY, synced to active Target Language!) -->
      <details data-drawer-id="semantic-corpus" class="surface-card rounded-xl overflow-hidden">
        <summary class="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 cursor-pointer select-none hover:bg-muted/30 transition-colors list-none">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold text-foreground">参考语料抽屉：民族谚语与短剧黑话（已切换为 ${n.label}）</span>
            <span class="badge" data-variant="outline">${IDIOM_PROVERB_CORPUS.length} 条可选</span>
          </div>
          <span class="text-[11px] text-primary font-medium">展开按需勾选 / 收起</span>
        </summary>
        <div class="border-t border-border p-4 space-y-3">
          <p class="text-[11px] text-muted-foreground">
            所有预置词条均已按当前目标语种（<strong>${n.label}</strong>）适配；点击单项「选用」仅追加该条，<strong>不会覆盖或清除</strong>你之前由 AI 检索生成的规则，且抽屉将保持展开方便连续勾选。
          </p>
          <div class="grid gap-2.5 sm:grid-cols-2">
            ${IDIOM_PROVERB_CORPUS.map(n=>{let r=i.has(n.term),a=n.localizedByLang[t]||n.localized;return`
                <div class="rounded-lg border ${r?`border-primary/40 bg-secondary/35`:`border-border bg-muted/20`} p-3 flex items-start justify-between gap-3">
                  <div class="min-w-0 space-y-1">
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-semibold text-foreground">${escapeHtml(n.term)}</span>
                      <span class="text-[10px] text-muted-foreground">· ${n.packLabel}</span>
                    </div>
                    <div class="text-xs text-primary font-medium break-words">${escapeHtml(a)}</div>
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
  `}function renderDramaContent(e){let t=store.getTargetLang(e),n=LANG_META[t],r=t===`ar`,i=e.platform===`tiktok`||e.platform===`meta`,a=e.dramaCues??[],o,s=a.map(e=>{let n=analyzeDramaCue(e,o,t);return o=n.endSec,{cue:e,metrics:n}}),c=s.filter(e=>!e.metrics.needsFix).length,l=s.length-c,u=e.insights.filter(e=>e.enabled).length,d=s[0],f=s.map(({cue:e,metrics:t})=>({id:e.id,index:e.index,timecode:e.timecode,startSec:t.startSec,endSec:t.endSec,durationSec:t.durationSec,speaker:e.speaker,zh:e.zh,en:e.en,cps:t.cps,cpl:t.cpl,cplOk:t.cplOk,cpsOk:t.cpsOk,maxCps:n.maxCps,maxCpl:n.maxCpl})),p=JSON.stringify(f).replace(/</g,`\\u003c`);return`
    <div class="space-y-4">
      <!-- Top Studio Header: Diagnostics + AI Glossary Translate + Multi-Format Export -->
      <div class="surface-card rounded-xl p-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div class="space-y-1">
          <div class="flex flex-wrap items-center gap-2">
            <h2 class="text-sm font-semibold text-foreground">AI 短剧双语字幕（中文 + ${n.label}）</h2>
            <span class="badge" data-variant="secondary">已关联 ${u} 条术语</span>
            <span class="badge" data-variant="${l===0?`outline`:`destructive`}">
              ${l===0?`全部 ${a.length} 条达标`:`${l} 条偏长或过短`}
            </span>
          </div>
          <p class="text-xs text-muted-foreground">
            已按 ${n.short} 放宽舒适阈值（CPS ≤ ${n.maxCps} · 单条 ≤ ${n.maxCpl} 字符）；右侧支持自定义字号、行距、位置及全屏预览。
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onclick="window.zbAiTranslateDrama?.('${e.id}')"
            class="btn"
            data-variant="primary"
            data-size="sm"
          >
            ${icon(`sparkles`,`size-3.5`)}
            <span>AI 分批精译为${n.short}</span>
          </button>

          <div class="inline-flex items-center rounded-lg border border-border bg-muted/40 p-0.5 text-xs">
            <button
              type="button"
              onclick="window.zbExportDrama?.('${e.id}', 'srt-bi')"
              class="px-2.5 py-1 rounded-md font-medium text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载双语 SRT"
            >双语 SRT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${e.id}', 'srt-en')"
              class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载纯${n.short}上架 SRT"
            >纯${n.short} SRT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${e.id}', 'vtt')"
              class="px-2.5 py-1 rounded-md font-medium text-muted-foreground hover:text-foreground hover:bg-card transition-colors cursor-pointer"
              title="下载 WebVTT 字幕"
            >VTT</button>
            <button
              type="button"
              onclick="window.zbExportDrama?.('${e.id}', 'ass')"
              class="px-2.5 py-1 rounded-md font-medium text-primary hover:bg-card transition-colors cursor-pointer"
              title="下载 9:16 竖屏 ASS（可直接进剪映/FFmpeg 压制）"
            >9:16 ASS</button>
          </div>
        </div>
      </div>

      <!-- 2-Column Studio Body: Left Timeline Editor + Right Customizable Previewer -->
      <div class="grid gap-6 lg:grid-cols-12 items-start">
        <!-- LEFT: Editable Timeline Cues -->
        <div class="lg:col-span-7 space-y-4">
          <div class="surface-card rounded-xl divide-y divide-border overflow-hidden">
            ${s.map(({cue:t,metrics:i},a)=>`
                <form
                  id="drama-cue-card-${t.id}"
                  data-cue-index="${a}"
                  hx-post="/hx/workbench/${e.id}/drama/${t.id}"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  onclick="window.zbDramaSelectCue?.(${a})"
                  class="p-4 space-y-3 transition-colors hover:bg-muted/20 ${a===0?`bg-secondary/20`:``}"
                >
                  <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div class="flex flex-wrap items-center gap-2">
                      <span class="font-mono font-semibold text-primary">#${String(t.index).padStart(2,`0`)}</span>
                      <input name="timecode" type="text" value="${escapeHtml(t.timecode)}" class="input h-7 w-56 font-mono text-[11px]" />
                      <input name="speaker" type="text" value="${escapeHtml(t.speaker)}" class="input h-7 w-28 text-xs" />
                      <span class="text-[11px] font-mono text-muted-foreground">${i.durationSec}s</span>
                    </div>

                    <div class="flex flex-wrap items-center gap-1.5">
                      <span class="text-xs font-medium ${i.cpsOk?`text-primary`:`text-destructive`}">
                        ${i.cps} CPS
                      </span>
                      <span class="text-[11px] ${i.cplOk?`text-muted-foreground`:`text-destructive font-medium`}">
                        · ${i.cpl} 字符
                      </span>
                      ${i.overlap?`<span class="badge" data-variant="destructive">时间轴重叠</span>`:``}
                      ${i.tooShort?`<span class="badge" data-variant="outline">时长 &lt; 0.8s</span>`:``}
                      ${t.complianceTag?`<span class="badge" data-variant="secondary">${escapeHtml(t.complianceTag)}</span>`:``}
                      ${!i.cpsOk||!i.cplOk?`<button
                              type="button"
                              onclick="event.stopPropagation(); window.zbCondenseDramaCue?.('${e.id}', '${t.id}')"
                              class="btn"
                              data-variant="secondary"
                              data-size="xs"
                              title="压缩至 ≤ ${i.maxChars} 字符以达标"
                            >AI 压字</button>`:``}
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
                      >${icon(`trash`,`size-3.5`)}</button>
                    </div>
                  </div>

                  <div class="grid gap-2.5 sm:grid-cols-2">
                    <div class="rounded-lg bg-muted/60 px-3 py-2">
                      <div class="text-[11px] text-muted-foreground mb-1">中文原台词</div>
                      <textarea
                        name="zh"
                        rows="2"
                        oninput="window.zbDramaLiveEdit?.(${a}, 'zh', this.value)"
                        class="w-full resize-none bg-transparent text-xs leading-relaxed text-foreground focus:outline-none"
                      >${escapeHtml(t.zh)}</textarea>
                    </div>
                    <div class="rounded-lg border ${i.cpsOk&&i.cplOk?`border-primary/25 bg-secondary/40`:`border-destructive/40 bg-destructive/5`} px-3 py-2">
                      <div class="flex items-center justify-between text-[11px] mb-1">
                        <span class="font-medium ${i.cpsOk&&i.cplOk?`text-primary`:`text-destructive`}">目标语字幕（${n.short}）</span>
                        <span class="font-mono text-muted-foreground">参考 ≤ ${i.maxChars} 字符</span>
                      </div>
                      <textarea
                        name="en"
                        rows="2"
                        ${r?`dir="rtl"`:``}
                        oninput="window.zbDramaLiveEdit?.(${a}, 'en', this.value)"
                        class="w-full resize-none bg-transparent text-xs leading-relaxed font-medium text-foreground focus:outline-none"
                      >${escapeHtml(t.en)}</textarea>
                    </div>
                  </div>
                  ${t.note?`<div class="text-[11px] text-muted-foreground">${escapeHtml(t.note)}</div>`:``}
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
              ${icon(`plus`,`size-3.5`)}
              <span>新增字幕</span>
            </button>
          </form>
        </div>

        <!-- RIGHT: Customizable Previewer + Optional Safe-Zone + Typography Sliders + Fullscreen Mode -->
        <aside class="lg:col-span-5 lg:sticky lg:top-20 surface-card rounded-xl p-4 sm:p-5 space-y-3.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 class="text-sm font-semibold text-foreground">实时字幕预览与排版</h3>
              <p class="text-[11px] text-muted-foreground">默认紧凑影院排版，支持导入 MP4、微调字号行距与全屏预览</p>
            </div>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                onclick="window.zbDramaOpenFullscreen?.()"
                class="btn"
                data-variant="secondary"
                data-size="xs"
                title="全屏沉浸式查看（支持 9:16 与 16:9 切换）"
              >全屏查看</button>
              <label class="btn cursor-pointer" data-variant="outline" data-size="xs">
                ${icon(`upload`,`size-3`)}
                <span id="drama-video-label">导入视频</span>
                <input
                  type="file"
                  accept="video/mp4,video/webm,video/quicktime"
                  class="sr-only"
                  onchange="window.zbDramaLoadVideo?.(this)"
                />
              </label>
            </div>
          </div>

          <!-- Display & Optional Safe-Zone Toggles -->
          <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div class="inline-flex items-center rounded-md bg-muted p-0.5">
              <button
                type="button"
                id="drama-mode-bi"
                onclick="window.zbDramaSetDisplay?.('bi')"
                class="px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer"
              >双语字幕</button>
              <button
                type="button"
                id="drama-mode-en"
                onclick="window.zbDramaSetDisplay?.('en')"
                class="px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer"
              >纯${n.short}上架版</button>
            </div>

            <button
              type="button"
              id="drama-safe-toggle"
              data-active="${i?`1`:`0`}"
              onclick="window.zbDramaToggleSafeZone?.()"
              class="btn"
              data-variant="${i?`secondary`:`outline`}"
              data-size="xs"
            >平台禁区参考线：${i?`开`:`关`}</button>
          </div>

          <!-- 9:16 Phone Viewport (Clean Compact Default Typography) -->
          <div class="relative mx-auto w-full max-w-[244px] aspect-[9/16] rounded-[22px] border-2 border-border bg-[#0A0E17] overflow-hidden shadow-md select-none">
            <video
              id="drama-preview-video"
              class="hidden absolute inset-0 h-full w-full object-cover"
              playsinline
              ontimeupdate="window.zbDramaOnVideoTime?.(this.currentTime)"
            ></video>

            <div id="drama-storyboard-bg" class="absolute inset-0 bg-gradient-to-b from-[#111A2E] via-[#0B1220] to-[#070B12] flex flex-col items-center justify-center p-5 text-center">
              <div class="size-9 rounded-xl border border-primary/35 bg-primary/15 flex items-center justify-center text-primary mb-2">
                ${icon(`sparkles`,`size-4`)}
              </div>
              <div id="drama-stage-speaker" class="text-xs font-semibold tracking-wide text-white/90">
                ${escapeHtml(d?.cue.speaker??`角色 1`)}
              </div>
              <div id="drama-stage-tc" class="mt-1 font-mono text-[10px] text-white/50">
                ${escapeHtml(d?.cue.timecode??`00:00:00,000 --> 00:00:03,000`)}
              </div>
              <p class="mt-2.5 text-[10px] text-white/40 max-w-[180px] leading-relaxed">
                支持导入本地 MP4 或点击右上「全屏查看」
              </p>
            </div>

            <!-- Top Status Pill -->
            <div class="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between text-[10px] font-mono text-white/75">
              <span class="rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">${MARKET_META[e.market].short} · ${n.short}</span>
              <span id="drama-stage-counter" class="rounded-full bg-black/45 px-2 py-0.5 backdrop-blur-xs">
                #01 / ${String(a.length).padStart(2,`0`)}
              </span>
            </div>

            <!-- Optional Platform Safe-Zone Overlay (OFF by default when not TikTok/Meta!) -->
            <div id="drama-safe-overlay" class="${i?``:`hidden `}pointer-events-none absolute inset-0 z-10">
              <div class="absolute right-0 top-[36%] bottom-[19%] w-[18%] border-l border-y border-dashed border-primary/70 bg-primary/10 flex flex-col items-center justify-center gap-2.5">
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="size-4 rounded-full border border-white/30 bg-white/10"></span>
                <span class="text-[8px] text-primary/90 font-medium [writing-mode:vertical-rl]">互动栏禁区</span>
              </div>
              <div class="absolute inset-x-0 bottom-0 h-[18%] border-t border-dashed border-primary/70 bg-primary/10 flex items-end justify-between px-3 pb-2">
                <div class="space-y-1">
                  <div class="h-1.5 w-16 rounded-full bg-white/25"></div>
                  <div class="h-1.5 w-28 rounded-full bg-white/15"></div>
                </div>
                <span class="text-[8px] text-primary/95 font-medium">底部禁区</span>
              </div>
            </div>

            <!-- Live Subtitle Layer (Crisp, smaller font, tight line-height, user-adjustable via sliders) -->
            <div
              id="drama-sub-overlay"
              class="pointer-events-none absolute ${i?`left-3 right-[20%]`:`inset-x-3`} z-20 flex flex-col items-center text-center"
              style="bottom: ${i?`21`:`13`}%; gap: 2px;"
            >
              <div
                id="drama-stage-en"
                ${r?`dir="rtl"`:``}
                class="inline-block max-w-full rounded px-2 py-0.5 font-medium text-white shadow-xs break-words"
                style="font-size: 11px; line-height: 1.22; background: rgba(0, 0, 0, 0.52);"
              >${escapeHtml(d?.cue.en??``)}</div>
              <div
                id="drama-stage-zh"
                class="block max-w-full text-white/80 drop-shadow-[0_1px_2px_rgba(0,0,0,0.92)] break-words"
                style="font-size: 9.5px; line-height: 1.18;"
              >${escapeHtml(d?.cue.zh??``)}</div>
            </div>
          </div>

          <!-- Collapsible Live Typography & Spacing Controls -->
          <details class="rounded-lg border border-border bg-muted/25 overflow-hidden">
            <summary class="px-3 py-2 text-xs font-medium text-foreground cursor-pointer select-none list-none flex items-center justify-between hover:bg-muted/40 transition-colors">
              <span>字幕排版与间距微调（字号 / 行距 / 位置 / 底色）</span>
              <span class="text-[11px] text-primary">展开 / 收起</span>
            </summary>
            <div class="border-t border-border p-3 space-y-2.5 text-[11px]">
              <div class="grid grid-cols-2 gap-2.5">
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>${n.short}字号</span><span id="lbl-sub-en-size" class="font-mono text-foreground">11px</span></div>
                  <input id="ctl-sub-en-size" type="range" min="9" max="17" step="0.5" value="11" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>中文字号</span><span id="lbl-sub-zh-size" class="font-mono text-foreground">9.5px</span></div>
                  <input id="ctl-sub-zh-size" type="range" min="8" max="14" step="0.5" value="9.5" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>行间距</span><span id="lbl-sub-lh" class="font-mono text-foreground">1.22</span></div>
                  <input id="ctl-sub-lh" type="range" min="1.05" max="1.65" step="0.05" value="1.22" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>中英间距</span><span id="lbl-sub-gap" class="font-mono text-foreground">2px</span></div>
                  <input id="ctl-sub-gap" type="range" min="0" max="10" step="1" value="2" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>底部高度</span><span id="lbl-sub-bottom" class="font-mono text-foreground">${i?`21`:`13`}%</span></div>
                  <input id="ctl-sub-bottom" type="range" min="6" max="36" step="1" value="${i?`21`:`13`}" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
                <label class="space-y-1">
                  <div class="flex justify-between text-muted-foreground"><span>底色透明</span><span id="lbl-sub-bg" class="font-mono text-foreground">52%</span></div>
                  <input id="ctl-sub-bg" type="range" min="0" max="85" step="5" value="52" oninput="window.zbDramaApplyStyle?.()" class="w-full accent-primary cursor-pointer" />
                </label>
              </div>
              <div class="flex justify-end">
                <button type="button" onclick="window.zbDramaResetStyle?.(${i?`true`:`false`})" class="btn" data-variant="ghost" data-size="xs">恢复推荐默认排版</button>
              </div>
            </div>
          </details>

          <!-- Playback & Status Footer Controls -->
          <div class="space-y-2.5">
            <div id="drama-safe-status" class="rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs flex items-center justify-between gap-2">
              <span class="text-muted-foreground">语速与长度检测</span>
              <span class="font-medium ${d&&d.metrics.cpsOk&&d.metrics.cplOk?`text-primary`:`text-destructive`}">
                ${d&&d.metrics.cpsOk&&d.metrics.cplOk?`阅读速率舒适达标`:`当前字幕偏长，可微调或压字`}
              </span>
            </div>

            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="window.zbDramaStepCue?.(-1)" class="btn" data-variant="outline" data-size="xs">上一条</button>
                <button type="button" id="drama-play-btn" onclick="window.zbDramaTogglePlay?.()" class="btn" data-variant="primary" data-size="xs">自动试播</button>
                <button type="button" onclick="window.zbDramaStepCue?.(1)" class="btn" data-variant="outline" data-size="xs">下一条</button>
              </div>
              <span id="drama-stage-cps" class="text-xs font-mono text-muted-foreground">
                ${d?`${d.metrics.cps} CPS · ${d.metrics.cpl} 字符`:`--`}
              </span>
            </div>
          </div>

          <script type="application/json" id="drama-cues-data">${p}<\/script>
        </aside>
      </div>

      <!-- Immersive Full-Screen Theater Preview Lightbox (9:16 Vertical or 16:9 Widescreen) -->
      <div id="drama-fs-modal" class="hidden fixed inset-0 z-50 bg-black/92 backdrop-blur-sm flex flex-col items-center justify-between p-4 sm:p-6 select-none">
        <div class="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 text-xs text-white/85">
          <div class="flex items-center gap-2.5">
            <span class="font-semibold text-white">${escapeHtml(e.name)}</span>
            <span class="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[11px]">${MARKET_META[e.market].short} · ${n.short}</span>
            <span id="drama-fs-counter" class="font-mono text-white/60">#01 / ${String(a.length).padStart(2,`0`)}</span>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <div class="inline-flex items-center rounded-md bg-white/10 p-0.5">
              <button type="button" id="drama-fs-ratio-916" onclick="window.zbDramaFsSetRatio?.('9:16')" class="px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer">9:16 竖屏</button>
              <button type="button" id="drama-fs-ratio-169" onclick="window.zbDramaFsSetRatio?.('16:9')" class="px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer">16:9 宽屏</button>
            </div>
            <button type="button" onclick="window.zbDramaToggleSafeZone?.()" class="rounded-md border border-white/20 bg-white/10 px-2.5 py-1 text-white hover:bg-white/20 cursor-pointer">切换禁区线</button>
            <button type="button" onclick="window.zbDramaCloseFullscreen?.()" class="rounded-md bg-white/15 px-3 py-1 font-medium text-white hover:bg-white/25 cursor-pointer">退出全屏 (Esc)</button>
          </div>
        </div>

        <div id="drama-fs-frame" class="relative my-3 h-[74vh] aspect-[9/16] max-w-full rounded-2xl border border-white/15 bg-[#090D16] overflow-hidden shadow-2xl flex items-center justify-center">
          <video id="drama-fs-video" class="hidden absolute inset-0 h-full w-full object-contain bg-black" playsinline ontimeupdate="window.zbDramaOnVideoTime?.(this.currentTime)"></video>
          <div id="drama-fs-bg" class="absolute inset-0 bg-gradient-to-b from-[#131F38] via-[#0B1220] to-[#060911] flex flex-col items-center justify-center p-8 text-center">
            <div id="drama-fs-speaker" class="text-sm font-semibold text-white/90">${escapeHtml(d?.cue.speaker??``)}</div>
            <div id="drama-fs-tc" class="mt-1 font-mono text-xs text-white/50">${escapeHtml(d?.cue.timecode??``)}</div>
          </div>

          <div id="drama-fs-safe-overlay" class="${i?``:`hidden `}pointer-events-none absolute inset-0 z-10">
            <div class="absolute right-0 top-[36%] bottom-[19%] w-[16%] border-l border-y border-dashed border-primary/70 bg-primary/10"></div>
            <div class="absolute inset-x-0 bottom-0 h-[18%] border-t border-dashed border-primary/70 bg-primary/10"></div>
          </div>

          <div
            id="drama-fs-sub-overlay"
            class="pointer-events-none absolute inset-x-6 z-20 flex flex-col items-center text-center"
            style="bottom: ${i?`21`:`12`}%; gap: 3px;"
          >
            <div
              id="drama-fs-en"
              ${r?`dir="rtl"`:``}
              class="inline-block max-w-[90%] rounded-md px-3.5 py-1 font-medium text-white break-words"
              style="font-size: 18px; line-height: 1.24; background: rgba(0, 0, 0, 0.55);"
            >${escapeHtml(d?.cue.en??``)}</div>
            <div
              id="drama-fs-zh"
              class="block max-w-[90%] text-white/80 drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] break-words"
              style="font-size: 14px; line-height: 1.2;"
            >${escapeHtml(d?.cue.zh??``)}</div>
          </div>
        </div>

        <div class="flex items-center gap-3 text-xs">
          <button type="button" onclick="window.zbDramaStepCue?.(-1)" class="rounded-md border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">← 上一条</button>
          <button type="button" id="drama-fs-play-btn" onclick="window.zbDramaTogglePlay?.()" class="rounded-md bg-primary px-4 py-1.5 font-medium text-white hover:opacity-90 cursor-pointer">自动试播</button>
          <button type="button" onclick="window.zbDramaStepCue?.(1)" class="rounded-md border border-white/20 bg-white/10 px-3.5 py-1.5 text-white hover:bg-white/20 cursor-pointer">下一条 →</button>
        </div>
      </div>
    </div>
  `}function renderReviewStep(e,t=`adlaw`){let n=store.getAdLawFindings(e),r=store.getCulturalFindings(e),i=n.filter(e=>!e.selectedOption).length,a=r.filter(e=>!e.selectedOption).length,o=[...n,...r].filter(e=>e.severity===`blocker`&&!e.selectedOption).length,s=MARKET_META[e.market],c=PLATFORM_META[e.platform??`general`],l=new Set(r.map(e=>e.dimension));return`
    <div class="space-y-6">
      <div class="surface-card rounded-xl grid grid-cols-3 divide-x divide-border">
        <div class="px-4 py-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1">
          <span class="text-xs text-muted-foreground">法规与平台限流待处理</span>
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

      <!-- Active Platform Anti-Shadowban Lexicon Banner + Collapsible Reference Drawer -->
      <details data-drawer-id="platform-lexicon" class="rounded-lg border border-primary/20 bg-secondary/35 overflow-hidden">
        <summary class="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs cursor-pointer select-none list-none hover:bg-secondary/50 transition-colors">
          <div class="flex flex-wrap items-center gap-2">
            <span class="badge" data-variant="secondary">${escapeHtml(c.label)}</span>
            <span class="text-foreground">${escapeHtml(c.policyHint)}</span>
          </div>
          <span class="text-[11px] font-medium text-primary shrink-0">展开查看本平台限流敏感词与热词对照 / 收起</span>
        </summary>
        <div class="border-t border-primary/15 bg-card/85 px-4 py-3 space-y-2">
          ${PLATFORM_ALGORITHMIC_RULES.filter(t=>(e.platform??`general`)===`general`||t.platforms.includes(e.platform??`general`)).slice(0,6).map(e=>`
            <div class="rounded-md border border-border bg-muted/25 px-3 py-2 text-xs flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <div class="space-y-0.5">
                <div class="flex items-center gap-1.5">
                  <span class="badge" data-variant="outline">${escapeHtml(e.badge)}</span>
                  <span class="font-medium text-foreground">${escapeHtml(e.title)}</span>
                </div>
                <div class="text-[11px] text-muted-foreground">推荐安全热词：${escapeHtml(e.options[0]?.preview??``)}</div>
              </div>
              <a
                href="${escapeHtml(zhihuLinkHref(void 0,e.zhihuQuery))}"
                target="_blank"
                rel="noopener noreferrer"
                class="shrink-0 inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline"
              >知乎讨论 ${icon(`external`,`size-3`)}</a>
            </div>`).join(``)}
        </div>
      </details>

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="inline-flex items-center rounded-lg bg-muted p-1 self-start" role="tablist">
          <button
            type="button"
            hx-get="/hx/workbench/${e.id}/review?tab=adlaw"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${t===`adlaw`?`bg-card text-foreground shadow-xs`:`text-muted-foreground hover:text-foreground`}"
          >法规与平台限流 (${n.length})</button>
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
                        hx-swap="innerHTML show:none"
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
            ${CULTURAL_DIMS.map(e=>{let t=l.has(e);return`<span class="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${t?`border-primary/40 bg-secondary/60 text-primary font-medium`:`border-border bg-card text-muted-foreground`}">${icon(t?`alert`:`check`,`size-3`)}<span>${e}</span></span>`}).join(``)}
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
                          hx-swap="innerHTML show:none"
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

        <div class="space-y-2.5">
          <!-- 4-Axis Strategy Controls: Region (Customs/Laws) -> Target Language -> Platform -> Tone -->
          <form
            hx-post="/hx/workbench/${r.id}/settings?step=${t}&reviewTab=${n?.reviewTab??`adlaw`}"
            hx-trigger="change"
            hx-target="#main-view"
            hx-swap="innerHTML"
            class="flex flex-wrap items-center gap-3 rounded-lg border border-border/80 bg-muted/30 px-3.5 py-2 text-xs"
          >
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="用于筛选目标地区的禁忌、民俗与当地法规">
              <span>目标地区</span>
              <select name="market" class="select h-7 text-xs">
                ${MARKETS.map(e=>`<option value="${e}" ${r.market===e?`selected`:``}>${MARKET_META[e].label}</option>`).join(``)}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="紧跟地区之后选择转译输出的目标语种">
              <span>目标语种</span>
              <select name="targetLang" class="select h-7 text-xs">
                ${LANGS.map(e=>`<option value="${e}" ${store.getTargetLang(r)===e?`selected`:``}>${LANG_META[e].label}</option>`).join(``)}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground" title="选择发布网站以启用对应防限流/防黄标敏感词库">
              <span>发布平台</span>
              <select name="platform" class="select h-7 text-xs">
                ${PLATFORMS.map(e=>`<option value="${e}" ${(r.platform??`general`)===e?`selected`:``}>${PLATFORM_META[e].label}</option>`).join(``)}
              </select>
            </label>
            <label class="inline-flex items-center gap-1.5 text-muted-foreground">
              <span>语气</span>
              <select name="tone" class="select h-7 text-xs">
                ${TONES.map(e=>`<option value="${e}" ${r.tone===e?`selected`:``}>${e}</option>`).join(``)}
              </select>
            </label>
          </form>

          <div class="flex items-center gap-1 overflow-x-auto border-b border-border" role="tablist" aria-label="工作台四步流程">
            ${STEPS.map(e=>{let n=e.key===t,i=store.isStepUnlocked(r,e.key),a=e.key===`content`?r.scenario===`drama`?`双语字幕`:`文案与海报`:e.label;return i?`
                <button
                  type="button"
                  role="tab"
                  aria-selected="${n}"
                  hx-get="/hx/workbench/${r.id}/${e.key}"
                  hx-target="#main-view"
                  hx-swap="innerHTML"
                  class="inline-flex items-center gap-2 whitespace-nowrap border-b-2 px-3.5 py-2.5 text-sm transition-colors cursor-pointer -mb-px ${n?`border-primary text-primary font-medium`:`border-transparent text-muted-foreground hover:text-foreground`}"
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
                    class="inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 border-transparent px-3.5 py-2.5 text-sm text-muted-foreground/50 cursor-not-allowed select-none -mb-px"
                  >
                    ${icon(`lock`,`size-3`)}
                    <span class="font-mono text-xs">${e.num}</span>
                    <span>${a}</span>
                  </button>`}).join(``)}
          </div>
        </div>
      </section>

      <section
        role="tabpanel"
        ${n?.autoTranslate?`data-auto-translate-drama="${r.id}"`:``}
        ${t===`materials`&&r.needsAiFactExtraction?`data-auto-extract-facts="${r.id}"`:``}
      >
        ${s}
      </section>
    </div>
  `}var VALID_STEPS=[`materials`,`insights`,`content`,`review`];function dispatchHx(e,t,n){let r=new URL(t,`http://localhost`),i=r.pathname,a=r.searchParams;if(e===`GET`&&(i===`/hx/landing`||i===`/hx/home`))return{html:renderLanding()};if(e===`GET`&&(i===`/hx/projects`||i===`/hx/home/projects`)){let e=a.get(`filter`);return{html:renderProjectsPage(e===`product`||e===`drama`?e:`all`)}}if(e===`GET`&&i===`/hx/modal/close`)return{html:``};if(e===`GET`&&i===`/hx/modal/new-project`)return{html:renderNewProjectModal(a.get(`scenario`)===`drama`?`drama`:`product`)};if(e===`GET`&&i===`/hx/modal/api-settings`)return{html:renderApiSettingsModal()};if(e===`GET`&&i===`/hx/modal/architecture`)return{html:renderArchitectureModal()};let o=i.match(/^\/hx\/modal\/export\/([^/]+)$/);if(e===`GET`&&o){let e=a.get(`tab`),t=e===`compliance`||e===`glossary`?e:`primary`;return{html:renderExportModal(o[1],t)}}if(e===`POST`&&i===`/hx/settings/llm`){let e=n.get(`provider`);return saveLlmConfig({provider:e===`gemini`||e===`openai`?e:`codex-cli`,baseUrl:n.get(`baseUrl`)??``,apiKey:n.get(`apiKey`)??``,model:n.get(`model`)??``}),{html:``,toast:`已保存 AI 引擎配置`,closeModal:!0}}if(e===`POST`&&i===`/hx/projects/reset`)return store.resetDefaults(),{html:renderProjectsPage(`all`),toast:`已重置为默认示例项目`};if(e===`POST`&&i===`/hx/projects/create`){let e=n.get(`scenario`)===`drama`?`drama`:`product`,t=n.get(`market`),r=t===`GCC`||t===`JP`||t===`EU`?t:`US`,i=n.get(`targetLang`),a=i===`en`||i===`ja`||i===`ar`||i===`es`?i:void 0,o=n.get(`platform`),s=o===`general`||o===`tiktok`||o===`youtube`||o===`bilibili`||o===`meta`?o:void 0,c=(n.get(`tone`)??``).trim()||void 0,l=[];try{l=JSON.parse(n.get(`filesJson`)??`[]`)}catch{l=[]}let u=store.createProject(n.get(`name`)??``,e,r,n.get(`rawText`)??``,Array.isArray(l)?l:[],a,s,c);return{html:renderWorkbench(u.id,`materials`),toast:`已创建项目「${u.name}」（语气：${u.tone} · 正在调用 AI 提取核心事实）`,closeModal:!0,navigateTo:`/hx/workbench/${u.id}/materials`}}let s=i.match(/^\/hx\/projects\/([^/]+)\/delete$/);if(e===`POST`&&s)return store.deleteProject(s[1]),{html:renderProjectsPage(`all`),toast:`已删除项目`};let c=i.match(/^\/hx\/workbench\/([^/]+)\/([^/]+)$/);if(e===`GET`&&c){let[,e,t]=c,n=VALID_STEPS.includes(t)?t:`materials`,r=store.get(e),i=store.isStepUnlocked(r,n)?n:`materials`;return{html:renderWorkbench(e,i,{reviewTab:a.get(`tab`)===`customs`?`customs`:`adlaw`}),...i===n?{}:{toast:`请先点击右上角「下一步」由 AI 生成本步骤内容`}}}let l=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/confirm-all$/);if(e===`POST`&&l)return store.confirmAllFacts(l[1]),{html:renderWorkbench(l[1],`materials`),toast:`已一键确认全部事实与设定`};let u=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/add$/);if(e===`POST`&&u)return store.addFact(u[1],n.get(`label`)??``,n.get(`value`)??``),{html:renderWorkbench(u[1],`materials`),toast:`已新增核验项`};let d=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/toggle$/);if(e===`POST`&&d)return store.toggleFact(d[1],d[2]),{html:renderWorkbench(d[1],`materials`),toast:`已更新核验状态`};let f=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/update$/);if(e===`POST`&&f)return store.updateFact(f[1],f[2],n.get(`label`)??``,n.get(`value`)??``),{html:renderWorkbench(f[1],`materials`),toast:`已保存核心事实矫正并确认`};let p=i.match(/^\/hx\/workbench\/([^/]+)\/facts\/([^/]+)\/delete$/);if(e===`POST`&&p)return store.deleteFact(p[1],p[2]),{html:renderWorkbench(p[1],`materials`),toast:`已删除该项`};let m=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/entry$/);if(e===`POST`&&m){let e=a.get(`entry`)??``,t=store.toggleCorpusEntry(m[1],e);return{html:renderWorkbench(m[1],`insights`),toast:t.term?t.added?`已选用语料「${t.term}」（不影响已有 AI 检索结果）`:`已取消选用「${t.term}」`:`语料未变更`}}let h=i.match(/^\/hx\/workbench\/([^/]+)\/characters\/save$/);if(e===`POST`&&h)return store.updateCharacter(h[1],n.get(`speaker`)??``,n.get(`targetName`)??``,n.get(`voiceStyle`)??``),{html:renderWorkbench(h[1],`insights`),toast:`已锁定该角色全集译名与口吻`};let g=i.match(/^\/hx\/workbench\/([^/]+)\/timeline\/undo$/);if(e===`POST`&&g){let e=store.undoTimelineFix(g[1]);return{html:renderWorkbench(g[1],`insights`),toast:e>0?`已撤销本次修改，恢复 ${e} 条原始时间轴`:`暂无可撤销的时间轴记录`}}let _=i.match(/^\/hx\/workbench\/([^/]+)\/timeline\/fix$/);if(e===`POST`&&_){let e=a.get(`mode`)===`all`?`all`:`overlaps`,t=store.fixTimelineOverlaps(_[1],e);return{html:renderWorkbench(_[1],`insights`),toast:t.count>0?t.summary:`当前时间轴无需调整`}}let v=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/pack$/);if(e===`POST`&&v){let e=a.get(`pack`),t=[`idioms`,`drama_tropes`,`platform_redlines`,`pr_customs`].includes(e)?e:`idioms`,n=store.applyCorpusPack(v[1],t);return{html:renderWorkbench(v[1],`insights`),toast:n>0?`已挂载 ${n} 条预置语料规则（可在下方自由停用或编辑）`:`该语料包中的规则已全部挂载`}}let y=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/add$/);if(e===`POST`&&y)return store.addInsight(y[1],n.get(`term`)??``,n.get(`literal`)??``,n.get(`localized`)??``,n.get(`reason`)??``),{html:renderWorkbench(y[1],`insights`),toast:`已添加自定义转译规则`};let b=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/toggle$/);if(e===`POST`&&b)return store.toggleInsight(b[1],b[2]),{html:renderWorkbench(b[1],`insights`),toast:`已更新规则状态`};let x=i.match(/^\/hx\/workbench\/([^/]+)\/insights\/([^/]+)\/delete$/);if(e===`POST`&&x)return store.deleteInsight(x[1],x[2]),{html:renderWorkbench(x[1],`insights`),toast:`已删除规则`};let S=i.match(/^\/hx\/workbench\/([^/]+)\/product\/save$/);if(e===`POST`&&S){let e=[n.get(`bullet0`)??``,n.get(`bullet1`)??``,n.get(`bullet2`)??``].filter(e=>e.trim().length>0);return store.updateProductCopy(S[1],{brand:n.get(`brand`)??``,eyebrow:n.get(`eyebrow`)??``,headline:n.get(`headline`)??``,subheadline:n.get(`subheadline`)??``,bullets:e,cta:n.get(`cta`)??``}),{html:renderWorkbench(S[1],`content`),toast:`已保存文案并重绘海报`}}let C=i.match(/^\/hx\/workbench\/([^/]+)\/product\/poster$/);if(e===`POST`&&C){let e=a.get(`ratio`),t=a.get(`theme`);return store.updateProductCopy(C[1],{...e?{posterRatio:e}:{},...t?{posterTheme:t}:{}}),{html:renderWorkbench(C[1],`content`),toast:`已更新海报样式`}}let w=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/add$/);if(e===`POST`&&w){let e=n.get(`zh`)??``,t=(n.get(`en`)??``).trim()||localTranslateLine(e);return store.addDramaCue(w[1],n.get(`speaker`)??``,e,t),{html:renderWorkbench(w[1],`content`),toast:`已新增字幕条`}}let T=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)\/delete$/);if(e===`POST`&&T)return store.deleteDramaCue(T[1],T[2]),{html:renderWorkbench(T[1],`content`),toast:`已删除字幕条`};let E=i.match(/^\/hx\/workbench\/([^/]+)\/drama\/([^/]+)$/);if(e===`POST`&&E)return store.updateDramaCue(E[1],E[2],{timecode:n.get(`timecode`)??void 0,speaker:n.get(`speaker`)??void 0,zh:n.get(`zh`)??void 0,en:n.get(`en`)??void 0}),{html:renderWorkbench(E[1],`content`),toast:`已保存字幕并重算语速`};let D=i.match(/^\/hx\/workbench\/([^/]+)\/review\/rescan$/);if(e===`POST`&&D){let e=a.get(`tab`)===`customs`?`customs`:`adlaw`;return store.rescanProject(D[1]),{html:renderWorkbench(D[1],`review`,{reviewTab:e}),toast:`已基于最新内容重新扫描合规与礼节`}}let O=i.match(/^\/hx\/workbench\/([^/]+)\/review\/adlaw\/([^/]+)$/);if(e===`POST`&&O)return store.resolveAdLaw(O[1],O[2],a.get(`option`)??``),{html:renderWorkbench(O[1],`review`,{reviewTab:`adlaw`}),toast:`已应用合规方案并同步更新正文`};let k=i.match(/^\/hx\/workbench\/([^/]+)\/review\/customs\/([^/]+)$/);if(e===`POST`&&k)return store.resolveCultural(k[1],k[2],a.get(`option`)??``),{html:renderWorkbench(k[1],`review`,{reviewTab:`customs`}),toast:`已应用礼节改写并同步更新正文`};let A=i.match(/^\/hx\/workbench\/([^/]+)\/settings$/);if(e===`POST`&&A){let e=a.get(`step`)??`materials`,t=VALID_STEPS.includes(e)?e:`materials`,r=a.get(`reviewTab`)===`customs`?`customs`:`adlaw`,i=store.get(A[1]),o=i.market,s=i.platform??`general`,c=store.getTargetLang(i),l=n.get(`market`),u=l===`US`||l===`GCC`||l===`JP`||l===`EU`?l:void 0,d=n.get(`targetLang`),f=d===`en`||d===`ja`||d===`ar`||d===`es`?d:void 0,p=n.get(`platform`),m=p===`general`||p===`tiktok`||p===`youtube`||p===`bilibili`||p===`meta`?p:void 0,h=f&&f!==c?f:void 0;store.updateSettings(A[1],u,n.get(`tone`)??void 0,m,h);let g=store.getTargetLang(store.get(A[1])),_=store.get(A[1]),v=!!h&&t===`content`&&_.scenario===`drama`,y=h?v?`已切换为「${LANG_META[h].label}」，正在并发精译全集字幕…`:`已切换目标语种为「${LANG_META[h].label}」（已保留你原有的 AI 检索结果）`:m&&m!==s?`已切换发布平台为「${PLATFORM_META[m].label}」，已按专属防限流词库重扫`:u&&u!==o?`已切换目标市场为 ${u}（语种同步为 ${LANG_META[g].short}，AI 检索结果已保留）`:`已更新语气配置（点击 AI 精译即可按新语气重译）`;return{html:renderWorkbench(A[1],t,{reviewTab:r,autoTranslate:v}),toast:y}}return{html:renderLanding()}}function installHtmxMockAdapter(e){let t=window.XMLHttpRequest;class n extends t{_mockMethod=`GET`;_mockUrl=``;_isMock=!1;open(e,t,n=!0,r,i){let a=typeof t==`string`?t:t.toString();a.startsWith(`/hx/`)||a.includes(`/hx/`)?(this._isMock=!0,this._mockMethod=e.toUpperCase(),this._mockUrl=a):(this._isMock=!1,super.open(e,a,n,r??null,i??null))}setRequestHeader(e,t){this._isMock||super.setRequestHeader(e,t)}overrideMimeType(e){this._isMock||super.overrideMimeType(e)}getAllResponseHeaders(){return this._isMock?`content-type: text/html; charset=utf-8\r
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
  `;let o=(e,t)=>{let n=document.getElementById(`ai-loader-bar`),i=document.getElementById(`ai-loader-pct`);n&&(n.style.width=`${t}%`),i&&(i.textContent=`${t}%`),r.querySelectorAll(`[data-stage-idx]`).forEach(t=>{let n=Number(t.dataset.stageIdx),r=t.querySelector(`.stage-dot`);n<e?(t.className=`flex items-center gap-2.5 text-muted-foreground transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground`,r.innerHTML=`<svg class="size-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`)):n===e&&(t.className=`flex items-center gap-2.5 text-foreground font-medium transition-colors`,r&&(r.className=`stage-dot flex size-4 shrink-0 items-center justify-center rounded-full border border-primary bg-secondary text-primary`,r.innerHTML=`<span class="size-1.5 rounded-full bg-primary animate-pulse"></span>`))})},s=n(),c=Math.max(260,Math.round(840/Math.max(t.length,1)));for(let e=0;e<t.length;e++)o(e,Math.min(88,Math.round((e+.5)/t.length*85)+10)),await wait(c);let l=await s;o(t.length,100),await wait(performance.now()-a<700?220:140);let u=document.getElementById(`ai-loader-overlay`);return u&&(u.style.opacity=`0`,await wait(160)),r.innerHTML=``,l}window.htmx=htmx;var toastTimer;function showToast(e){let t=document.getElementById(`toast-root`);if(!t)return;toastTimer&&window.clearTimeout(toastTimer),t.innerHTML=``;let n=document.createElement(`div`);n.className=`pointer-events-auto inline-flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-xs font-medium text-foreground shadow-md transition-opacity duration-200`,n.innerHTML=`<span class="size-1.5 rounded-full bg-primary shrink-0"></span><span></span>`;let r=n.querySelector(`span:last-child`);r&&(r.textContent=e),t.appendChild(n),toastTimer=window.setTimeout(()=>{n.style.opacity=`0`,window.setTimeout(()=>{t.contains(n)&&n.remove()},200)},2200)}window.zbToast=showToast;function reportDevAiError(e,t){return t instanceof Error?t.message:String(t||`Unknown AI error`)}window.zbDownloadText=(e,t)=>{let n=new Blob([t],{type:`text/plain;charset=utf-8`}),r=URL.createObjectURL(n),i=document.createElement(`a`);i.href=r,i.download=e,i.click(),URL.revokeObjectURL(r),showToast(`已下载 ${e}`)},window.zbDownloadPosterPng=(e,t)=>{let n=t.trim();if(!n.startsWith(`<svg`)){showToast(`海报尚未就绪`);return}let r=new Blob([n],{type:`image/svg+xml;charset=utf-8`}),i=URL.createObjectURL(r),a=new Image;a.onload=()=>{let t=document.createElement(`canvas`);t.width=a.naturalWidth||720,t.height=a.naturalHeight||900;let n=t.getContext(`2d`);n&&(n.drawImage(a,0,0),t.toBlob(t=>{if(t){let n=URL.createObjectURL(t),r=document.createElement(`a`);r.href=n,r.download=e,r.click(),URL.revokeObjectURL(n),showToast(`已导出高清海报 ${e}`)}},`image/png`)),URL.revokeObjectURL(i)},a.onerror=()=>{URL.revokeObjectURL(i),showToast(`PNG 渲染失败，请改用 SVG 下载`)},a.src=i};async function readFilesAsPayloads(e){let t=Array.from(e);return Promise.all(t.map(e=>new Promise(t=>{let n=new FileReader,r=(e.name.split(`.`).pop()??`TXT`).toUpperCase(),i=e.size>=1024?`${(e.size/1024).toFixed(1)} KB`:`${e.size} B`;n.onload=()=>{t({name:e.name,size:i,type:r,content:typeof n.result==`string`?n.result.slice(0,12e3):``})},n.onerror=()=>t({name:e.name,size:i,type:r,content:``}),n.readAsText(e,`utf-8`)})))}window.zbReadUploadFiles=async e=>{if(!e.files||e.files.length===0)return;let t=await readFilesAsPayloads(e.files),n=document.getElementById(`proj-files-json`),r=document.getElementById(`proj-file-list`),i=document.getElementById(`proj-file-label`),a=document.getElementById(`proj-text`),o=[];try{o=JSON.parse(n?.value||`[]`)}catch{o=[]}let s=[...o,...t];if(n&&(n.value=JSON.stringify(s)),i&&(i.textContent=`已选择 ${s.length} 份文件（可继续点击追加）`),r&&(r.innerHTML=s.map(e=>`<span class="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">${e.name} (${e.size})</span>`).join(``)),a){let e=s.map(e=>e.content).filter(Boolean).join(`

`);e&&(a.value=e.slice(0,1e4))}e.value=``,showToast(`已读取 ${t.length} 份文件（共 ${s.length} 份）`)},window.zbAppendProjectFiles=async(e,t)=>{if(!t.files||t.files.length===0)return;let n=await readFilesAsPayloads(t.files);store.appendSources(e,n),t.value=``,htmx.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML show:none`}),showToast(`已追加 ${n.length} 份素材，正在调用 AI 提取核心事实…`)};var activeFactExtractions=new Set;window.zbAiExtractFacts=async e=>{if(activeFactExtractions.has(e))return;activeFactExtractions.add(e);let t=store.get(e),n=``;if(t.scenario===`drama`&&t.dramaCues&&t.dramaCues.length>0){let e=t.dramaCues,r=Math.max(1,Math.floor(e.length/36));n=e.filter((t,n)=>n%r===0||n<10||n>=e.length-6).slice(0,42).map(e=>`#${e.index} [${e.speaker}] ${e.zh}`).join(`
`)}else n=t.sources.map(e=>`【${e.name}】\n${(e.content||``).slice(0,1200)}`).join(`

`);if(n=n.slice(0,2600).trim(),!n){activeFactExtractions.delete(e),showToast(`当前素材为空，无法提取核心事实`);return}let r=0,i=``;try{await runWithAiTransition(`正在调用 AI Agent 深度提取核心事实与设定…`,[`读取全部 ${t.sources.length} 份真实素材内容`,t.scenario===`drama`?`识别人物关系、主线冲突与称谓设定`:`提炼产品核心参数、卖点与合规事实`,`生成可逐条矫正的核验清单`],async()=>{if(!hasLiveLlm())throw Error(`未配置可用的实时 AI 引擎（请确认本地 Codex CLI 或在顶栏配置 API Key）`);let i=await callLlmChat(t.scenario===`drama`?`你是资深短剧本地化制片统筹。请从用户上传的中文短剧字幕中，精准提取 4 到 6 条「翻译前必须锁定的核心事实与剧情设定」。
严格要求：
1. 只返回合法 JSON 数组，格式：[{"label":"简短类别(4-10字)","value":"具体可核验的剧情/人物/设定描述(15-65字)"}]，不要输出任何额外文字或解释。
2. 类别建议涵盖：主角与人物关系、核心剧情冲突、故事背景与行业设定、固定称谓/口吻规则、关键道具或反转线索。
3. 严禁出现时间码（如 00:00:03）或编造原文不存在的信息，全部依据给定台词提炼。`:`你是资深出海产品文案与合规审核官。请从用户提供的产品资料中提取 4 到 6 条核心可核验事实。
严格要求：只返回合法 JSON 数组：[{"label":"简短类别(4-10字)","value":"具体参数或事实描述(15-65字)"}]，不要输出额外解释。`,`项目名称：${t.name}\n目标地区：${MARKET_META[t.market].label}\n目标语种：${LANG_META[store.getTargetLang(t)].label}\n素材文件：${t.sources.map(e=>e.name).join(`、`)}\n\n真实素材节选：\n${n}`,700,`extract-facts`);if(!i)throw Error(`AI Agent 返回空内容`);let a=i.replace(/```json\s*/gi,``).replace(/```/g,``).trim(),o=a.match(/\[[\s\S]*\]/);if(!o)throw Error(`AI 返回格式不是 JSON 数组：${a.slice(0,140)}`);let s=JSON.parse(o[0]),c=(Array.isArray(s)?s:[]).filter(e=>e&&typeof e.label==`string`&&typeof e.value==`string`&&e.label.trim().length>=2&&e.value.trim().length>=4&&!e.value.includes(`-->`));if(c.length===0)throw Error(`AI 提取结果为空或未通过校验`);store.replaceAiExtractedFacts(e,c.slice(0,6).map(e=>({label:e.label,value:e.value,source:`AI Agent 提取`}))),r=Math.min(c.length,6)})}catch(t){i=reportDevAiError(`Step 01 核心事实提取`,t),store.setAiFactExtractError(e,i)}finally{activeFactExtractions.delete(e)}htmx.ajax(`get`,`/hx/workbench/${e}/materials`,{target:`#main-view`,swap:`innerHTML show:none`}),showToast(i?`AI 核心事实提取暂时不可用，请稍后重试或手动添加`:`AI Agent 已提取 ${r} 条核心事实（可点击「编辑」直接矫正）`)},window.zbAdvanceStep=async(e,t)=>{let n=store.get(e),r={materials:{title:`正在整理项目素材与事实…`,stages:[`读取已上传文件`,`提取结构化核心设定`,`准备核验清单`]},insights:{title:`正在分析知乎跨文化语境…`,stages:[`汇总已核验事实与原始素材`,`匹配知乎高赞海外踩坑经验`,`生成本地化转译策略`]},content:{title:n.scenario===`drama`?`正在生成海外双语 SRT 字幕…`:`正在生成英文广告文案与海报…`,stages:n.scenario===`drama`?[`应用启用中的知乎语境规则`,`优化海外台词节奏与 CPS 语速`,`装配双语时间轴字幕`]:[`融合已确认事实与转译规则`,`撰写目标市场英文广告文案`,`实时渲染高清宣传海报`]},review:{title:`正在执行 ${MARKET_META[n.market].short} 双引擎合规排查…`,stages:[`加载 ${MARKET_META[n.market].short} 当地广告法条款`,`执行 5 维礼节与风俗禁忌扫描`,`生成可一键应用的改写方案`]}}[t],i=``;await runWithAiTransition(r.title,r.stages,async()=>{if(t===`insights`){let t=LANG_META[store.getTargetLang(n)],r=store.syncCorpusInsights(e),a=(await searchZhihuInternal(n.scenario===`drama`?`${n.name} ${t.short} 短剧字幕 成语 本地化`:`${n.name} ${t.short} 产品出海 本地化 翻译`)).find(e=>e.source===`zhihu_open_api`);if(hasLiveLlm())try{let o=n.scenario===`drama`?(n.dramaCues??[]).slice(0,6).map(e=>e.zh).join(` / `):n.facts.map(e=>e.value).join(`; `).slice(0,240),s=await callLlmChat(`Give 1 concise cultural localization tip in JSON {"term":"...","literal":"...","localized":"...","reason":"..."} (Chinese reason <= 30 chars) translating into ${t.englishName} (${t.label}) for ${MARKET_META[n.market].label} based on an actual idiom or expression in the input. IMPORTANT: "localized" MUST be written in ${t.englishName}.`,`Project: ${n.name}, Scenario: ${n.scenario}, Target Language: ${t.englishName}, Content: ${o}`,180,`insight-extract`);if(s){let n=JSON.parse(s.match(/\{[\s\S]*\}/)?.[0]??s);n.term&&n.localized&&(store.addInsight(e,n.term,n.literal||n.term,n.localized,n.reason??`基于正文提炼的 ${t.short} 语境表达`,a?.title??`知乎站内检索：${n.term}`,a?.url??`https://www.zhihu.com/search?type=content&q=${encodeURIComponent(`${n.term} ${t.short} 翻译`)}`,`ai`),i=r>0?`（命中 ${r} 条语料 + AI 提炼 1 条 ${t.short} 规则）`:`（已生成 ${t.short} 语境转译规则）`)}}catch(e){reportDevAiError(`Step 02 知乎语境提炼`,e)}else r>0&&(i=`（已按 ${t.short} 自动命中 ${r} 条成语/黑话）`);if(a){for(let e of n.insights)e.zhihuUrl||=a.url;store.save()}}else if(t===`review`){store.rescanProject(e);let t=(await searchZhihuInternal(n.scenario===`drama`?`${MARKET_META[n.market].short} 短剧出海 字幕 违禁词 文化禁忌`:`${n.name} ${MARKET_META[n.market].short} 广告法 合规 风俗`)).find(e=>e.source===`zhihu_open_api`);t?(store.attachZhihuToFindings(e,t.title,t.url),i=`（已配合知乎 OpenAPI 实时检索标注高风险依据）`):i=`（已按预置法规与公关知识库完成精准扫描）`}else if(t===`content`&&n.scenario===`product`&&n.productCopy&&hasLiveLlm())try{let t=await callLlmChat(`Return ONLY JSON {"headline":"...","cta":"..."} for ${MARKET_META[n.market].label}. Keep headline concise (<55 chars).`,`Refine compliant headline for ${n.name}: ${n.productCopy.headline}`,140,`product-headline`);if(t){let r=JSON.parse(t.match(/\{[\s\S]*\}/)?.[0]??t);r.headline&&(store.updateProductCopy(e,{headline:r.headline,cta:r.cta||n.productCopy.cta}),i=`（已由 AI 引擎生成最终合规标题）`)}}catch(e){reportDevAiError(`Step 04 产品标题 AI 优化`,e)}else t===`content`&&n.scenario===`drama`&&n.dramaCues&&n.dramaCues.length>0&&hasLiveLlm()&&await runDramaAiTranslation(n)&&(i=`（已注入知乎术语与角色设定精译字幕）`);store.unlockStep(e,t)}),htmx.ajax(`get`,`/hx/workbench/${e}/${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已进入下一步${i}`)},window.zbRescanWithAi=async(e,t)=>{await runWithAiTransition(`正在按 ${MARKET_META[store.get(e).market].short} 规则重新扫描…`,[`读取当前最新文案与字幕`,`校验当地广告法条款红线`,`更新 5 维礼节习俗排查清单`],async()=>{store.rescanProject(e)}),htmx.ajax(`get`,`/hx/workbench/${e}/review?tab=${t}`,{target:`#main-view`,swap:`innerHTML`}),showToast(`已完成最新内容合规与礼节扫描`)},window.zbAiRewriteProduct=async e=>{let t=store.get(e);if(!t.productCopy)return;let n=!1;await runWithAiTransition(`正在润色英文广告与海报文案…`,[`读取已核验产品事实`,`优化英文表达节奏与转化力`,`重绘宣传海报预览`],async()=>{if(hasLiveLlm())try{let r=await callLlmChat(`You are a senior cross-border copywriter for ${MARKET_META[t.market].label}. Return ONLY valid JSON with keys: headline, subheadline, cta.`,`Polish this product ad copy so it complies with ${MARKET_META[t.market].lawFramework}:\nHeadline: ${t.productCopy.headline}\nSubheadline: ${t.productCopy.subheadline}\nCTA: ${t.productCopy.cta}`,240,`rewrite-product`);if(r){let i=JSON.parse(r.match(/\{[\s\S]*\}/)?.[0]??r);store.updateProductCopy(e,{headline:i.headline||t.productCopy.headline,subheadline:i.subheadline||t.productCopy.subheadline,cta:i.cta||t.productCopy.cta}),n=!0;return}}catch(e){reportDevAiError(`Step 04 产品文案 AI 润色`,e)}store.updateProductCopy(e,{headline:localTranslateLine(t.productCopy.headline),subheadline:localTranslateLine(t.productCopy.subheadline)})}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(n?`实时 AI 润色完成并已刷新海报`:`已由本地规则引擎优化文案（可在顶栏「API 配置」接入 Gemini）`)};function buildDramaBatchPrompt(e,t,n){let r=store.getTargetLang(e),i=LANG_META[r],a=e.facts.filter(e=>e.status===`confirmed`).slice(0,6).map(e=>`- ${e.label}: ${e.value}`).join(`
`),o=store.getCharacters(e).map(e=>`- ${e.speaker} => Name: "${e.targetName}", Persona: ${e.voiceStyle}`).join(`
`),s=e.insights.filter(e=>e.enabled).slice(0,12).map(e=>`- "${e.term}" => "${e.localized}"`).join(`
`),c=n.map(e=>`[Context] ${e.speaker}: ${e.zh} => ${e.en}`).join(`
`),l=t.map((e,t)=>{let n=analyzeDramaCue(e,void 0,r);return`${t+1}. [${e.speaker} | ${n.durationSec}s | <= ${n.maxChars} chars] ${e.zh}`}).join(`
`),u=PLATFORM_META[e.platform??`general`];return{systemPrompt:[`You are an elite short-drama subtitle localizer translating Chinese into ${i.englishName} (${i.label}) for ${MARKET_META[e.market].label} on ${u.label}.`,`Style & tone: ${e.tone}. Platform rule: ${u.aiStyleHint}`,`STRICT RULES:`,`1. Output strictly in ${i.englishName} ONLY (never output English if ${i.englishName} is not English).`,`2. Keep character names & voice personas consistent with the Character Bible.`,`3. Follow the Mandatory Glossary terms accurately.`,`4. Keep each line natural and within its character budget (CPS <= ${i.maxCps}).`,`5. Return EXACTLY ${t.length} numbered lines formatted as "1. <translation>" up to "${t.length}. <translation>". No commentary.`].join(`
`),userPrompt:[a?`Story Facts:\n${a}`:``,o?`Character Bible:\n${o}`:``,s?`Mandatory Glossary (${i.englishName}):\n${s}`:``,c?`Previous Context (do not re-translate):\n${c}`:``,`Translate these ${t.length} lines into ${i.englishName}:\n${l}`].filter(Boolean).join(`

`)}}function normalizeDigits(e){return e.replace(/[٠-٩]/g,e=>String(e.charCodeAt(0)-1632)).replace(/[۰-۹]/g,e=>String(e.charCodeAt(0)-1776)).replace(/[０-９]/g,e=>String(e.charCodeAt(0)-65296))}async function runDramaAiTranslation(e){if(!e.dramaCues||e.dramaCues.length===0||!hasLiveLlm())return!1;let t=store.getTargetLang(e),n=LANG_META[t],r=e.dramaCues,i=20,a=[];for(let e=0;e<r.length;e+=20)a.push({batch:r.slice(e,e+20),prevContext:e>0?r.slice(Math.max(0,e-2),e):[]});let o=!1;return o=(await Promise.all(a.map(async({batch:r,prevContext:i})=>{try{let{systemPrompt:a,userPrompt:o}=buildDramaBatchPrompt(e,r,i),s=await callLlmChat(a,o,1200,`drama-translate-${t}`);if(!s)return!1;let c=s.split(`
`).map(e=>e.trim()).filter(Boolean),l=new Map;c.forEach((e,t)=>{let n=normalizeDigits(e).match(/^(\d+)[\.\):：\-]\s*(.+)$/);n?l.set(Number(n[1])-1,n[2].replace(/^["'「]|["'」]$/g,``).trim()):l.has(t)||l.set(t,e.replace(/^\[[^\]]+\]\s*/,``).trim())});let u=!1;return r.forEach((t,r)=>{let i=l.get(r);i&&(t.en=i,t.note=`已按「${n.short} · ${PLATFORM_META[e.platform??`general`].short}」并发精译`,u=!0)}),u}catch(e){return reportDevAiError(`Step 04 短剧字幕翻译 (${n.short})`,e),!1}}))).some(Boolean),o&&store.save(),o}window.zbAiTranslateDrama=async e=>{let t=store.get(e);if(!t.dramaCues||t.dramaCues.length===0)return;let n=store.getTargetLang(t),r=LANG_META[n],i=!1;await runWithAiTransition(`正在按「${r.label}」分批精译全集字幕…`,[`注入人物一致性表与 ${r.short} 术语库`,`按 ${PLATFORM_META[t.platform??`general`].short} 风格滑动窗口分批翻译`,`校验 ${r.short} 舒适语速（CPS ≤ ${r.maxCps}）`],async()=>{i=await runDramaAiTranslation(t),i||(t.dramaCues.forEach(e=>{let t=analyzeDramaCue(e,void 0,n),i=localTranslateLine(e.zh,n);e.en=n===`en`&&i.length>t.maxChars?localCondenseEnglish(i,t.maxChars):i,e.note=`已按本地 ${r.short} 语料规则更新`}),store.save())}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(i?`AI ${r.short}分批精译完成（共 ${t.dramaCues.length} 条）`:`已按本地 ${r.short} 语料更新（可在顶栏「AI 引擎」检查后台接口）`)},window.zbCondenseDramaCue=async(e,t)=>{let n=store.get(e),r=n.dramaCues?.find(e=>e.id===t);if(!r)return;let i=store.getTargetLang(n),a=LANG_META[i],o=analyzeDramaCue(r,void 0,i).maxChars,s=!1;await runWithAiTransition(`正在压字精简 #${String(r.index).padStart(2,`0`)} 字幕（${a.short}）…`,[`目标上限：≤ ${o} 字符（满足 ${a.short} CPS ≤ ${a.maxCps}）`,`保留角色戏剧冲突与口语张力`],async()=>{if(hasLiveLlm())try{let n=(await callLlmChat(`You are a vertical short-drama subtitle editor. Shorten the ${a.englishName} subtitle to STRICTLY <= ${o} characters while keeping maximum dramatic punch in ${a.englishName}. Return ONLY the shortened ${a.englishName} line.`,`Speaker: ${r.speaker}\nOriginal Chinese: ${r.zh}\nCurrent ${a.englishName} (${r.en.length} chars): ${r.en}`,120,`condense-cue`))?.split(`
`)[0]?.replace(/^["'「]|["'」]$/g,``).trim();if(n&&n.length>2){store.updateDramaCue(e,t,{en:n,note:`已 AI 压字至 ${n.length} 字符（参考上限 ${o}）`}),s=!0;return}}catch(e){reportDevAiError(`Step 04 单条 AI 压字`,e)}let n=i===`en`?localCondenseEnglish(r.en,o):r.en.slice(0,o);store.updateDramaCue(e,t,{en:n,note:`已精简至 ${n.length} 字符（CPS ≤ ${a.maxCps}）`})}),htmx.ajax(`get`,`/hx/workbench/${e}/content`,{target:`#main-view`,swap:`innerHTML`}),showToast(s?`单条字幕 AI 压字完成`:`已精简该条字幕至舒适长度`)},window.zbExportDrama=(e,t)=>{let n=store.get(e),r=store.buildDramaExportByFormat(n,t);window.zbDownloadText(`${n.id}-${t}.${r.ext}`,r.content)};var dramaActiveIdx=0,dramaDisplayMode=`bi`,dramaSimTimer,dramaVideoUrl=null;function readDramaPreviewCues(){let e=document.getElementById(`drama-cues-data`);if(!e?.textContent)return[];try{return JSON.parse(e.textContent)}catch{return[]}}function renderDramaStageAt(e,t=!1){let n=readDramaPreviewCues();if(!n.length)return;let r=(e%n.length+n.length)%n.length;dramaActiveIdx=r;let i=n[r],a=`#${String(i.index).padStart(2,`0`)} / ${String(n.length).padStart(2,`0`)}`,o=[[`drama-stage-en`,i.en],[`drama-fs-en`,i.en],[`drama-stage-zh`,i.zh],[`drama-fs-zh`,i.zh],[`drama-stage-speaker`,i.speaker],[`drama-fs-speaker`,i.speaker],[`drama-stage-tc`,i.timecode],[`drama-fs-tc`,i.timecode],[`drama-stage-counter`,a],[`drama-fs-counter`,a]];for(let[e,t]of o){let n=document.getElementById(e);n&&(n.textContent=t)}for(let e of[`drama-stage-zh`,`drama-fs-zh`]){let t=document.getElementById(e);t&&(t.style.display=dramaDisplayMode===`bi`?`block`:`none`)}let s=i.maxCps??22,c=i.maxCpl??64,l=Math.max(...i.en.split(`
`).map(e=>e.trim().length),0),u=+(i.en.replace(/\n/g,` `).length/Math.max(i.durationSec,.4)).toFixed(1),d=document.getElementById(`drama-stage-cps`);d&&(d.textContent=`${u} CPS · ${l} 字符`);let f=document.getElementById(`drama-safe-status`);if(f){let e=u<=s&&l<=c,t=f.querySelector(`span:last-child`);t&&(t.className=`font-medium ${e?`text-primary`:`text-destructive`}`,t.textContent=e?`阅读速率舒适达标`:l>c?`超出建议 ${c} 字符，可微调字号或压字`:`当前 ${u} CPS > ${s}，建议压字`)}if(document.querySelectorAll(`[data-cue-index]`).forEach(e=>{let t=Number(e.dataset.cueIndex)===r;e.classList.toggle(`bg-secondary/20`,t)}),t)for(let e of[`drama-preview-video`,`drama-fs-video`]){let t=document.getElementById(e);if(t&&!t.classList.contains(`hidden`)&&Number.isFinite(i.startSec))try{t.currentTime=i.startSec}catch{}}}window.zbDramaApplyStyle=()=>{let e=Number(document.getElementById(`ctl-sub-en-size`)?.value||11),t=Number(document.getElementById(`ctl-sub-zh-size`)?.value||9.5),n=Number(document.getElementById(`ctl-sub-lh`)?.value||1.22),r=Number(document.getElementById(`ctl-sub-gap`)?.value||2),i=Number(document.getElementById(`ctl-sub-bottom`)?.value||13),a=Number(document.getElementById(`ctl-sub-bg`)?.value||52),o=(e,t)=>{let n=document.getElementById(e);n&&(n.textContent=t)};o(`lbl-sub-en-size`,`${e}px`),o(`lbl-sub-zh-size`,`${t}px`),o(`lbl-sub-lh`,n.toFixed(2)),o(`lbl-sub-gap`,`${r}px`),o(`lbl-sub-bottom`,`${i}%`),o(`lbl-sub-bg`,`${a}%`);let s=`rgba(0, 0, 0, ${(a/100).toFixed(2)})`,c=document.getElementById(`drama-sub-overlay`),l=document.getElementById(`drama-stage-en`),u=document.getElementById(`drama-stage-zh`);c&&(c.style.bottom=`${i}%`,c.style.gap=`${r}px`),l&&(l.style.fontSize=`${e}px`,l.style.lineHeight=String(n),l.style.background=s),u&&(u.style.fontSize=`${t}px`,u.style.lineHeight=String(Math.max(1.05,+(n-.04).toFixed(2))));let d=document.getElementById(`drama-fs-sub-overlay`),f=document.getElementById(`drama-fs-en`),p=document.getElementById(`drama-fs-zh`);d&&(d.style.bottom=`${i}%`,d.style.gap=`${Math.round(r*1.4)}px`),f&&(f.style.fontSize=`${Math.round(e*1.65)}px`,f.style.lineHeight=String(n),f.style.background=s),p&&(p.style.fontSize=`${Math.round(t*1.5)}px`,p.style.lineHeight=String(Math.max(1.05,+(n-.04).toFixed(2))))},window.zbDramaResetStyle=e=>{let t=(e,t)=>{let n=document.getElementById(e);n&&(n.value=t)};t(`ctl-sub-en-size`,`11`),t(`ctl-sub-zh-size`,`9.5`),t(`ctl-sub-lh`,`1.22`),t(`ctl-sub-gap`,`2`),t(`ctl-sub-bottom`,e?`21`:`13`),t(`ctl-sub-bg`,`52`),window.zbDramaApplyStyle?.(),showToast(`已恢复紧凑影院默认排版`)},window.zbDramaOpenFullscreen=()=>{let e=document.getElementById(`drama-fs-modal`);if(e){if(e.classList.remove(`hidden`),document.body.style.overflow=`hidden`,dramaVideoUrl){let e=document.getElementById(`drama-fs-video`),t=document.getElementById(`drama-fs-bg`);e&&(e.src=dramaVideoUrl,e.classList.remove(`hidden`),t?.classList.add(`hidden`))}renderDramaStageAt(dramaActiveIdx,!1),window.zbDramaApplyStyle?.()}},window.zbDramaCloseFullscreen=()=>{let e=document.getElementById(`drama-fs-modal`);e&&(e.classList.add(`hidden`),document.body.style.overflow=``,document.getElementById(`drama-fs-video`)?.pause())},window.zbDramaFsSetRatio=e=>{let t=document.getElementById(`drama-fs-frame`),n=document.getElementById(`drama-fs-ratio-916`),r=document.getElementById(`drama-fs-ratio-169`);t&&(e===`16:9`?(t.classList.remove(`aspect-[9/16]`,`h-[74vh]`),t.classList.add(`aspect-video`,`w-[min(92vw,1080px)]`)):(t.classList.remove(`aspect-video`,`w-[min(92vw,1080px)]`),t.classList.add(`aspect-[9/16]`,`h-[74vh]`)),n&&r&&(n.className=e===`9:16`?`px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer`:`px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer`,r.className=e===`16:9`?`px-2.5 py-1 rounded-sm font-medium bg-white text-black cursor-pointer`:`px-2.5 py-1 rounded-sm font-medium text-white/75 hover:text-white cursor-pointer`))},window.zbDramaSelectCue=e=>{renderDramaStageAt(e,!0)},window.zbDramaLiveEdit=(e,t,n)=>{let r=document.getElementById(`drama-cues-data`);if(r?.textContent)try{let i=JSON.parse(r.textContent);i[e]&&(i[e][t]=n,r.textContent=JSON.stringify(i),renderDramaStageAt(e,!1))}catch{}},window.zbDramaLoadVideo=e=>{let t=e.files?.[0];if(!t)return;let n=document.getElementById(`drama-preview-video`),r=document.getElementById(`drama-storyboard-bg`),i=document.getElementById(`drama-video-label`);if(!n)return;dramaVideoUrl&&URL.revokeObjectURL(dramaVideoUrl),dramaVideoUrl=URL.createObjectURL(t),n.src=dramaVideoUrl,n.classList.remove(`hidden`),r?.classList.add(`hidden`),i&&(i.textContent=t.name.slice(0,12)),n.play().catch(()=>{});let a=document.getElementById(`drama-play-btn`);a&&(a.textContent=`暂停预览`),showToast(`已载入本地视频「${t.name}」并同步时间轴字幕`)},window.zbDramaOnVideoTime=e=>{let t=readDramaPreviewCues();if(!t.length)return;let n=t.findIndex(t=>e>=t.startSec&&e<=t.endSec);n>=0&&n!==dramaActiveIdx&&renderDramaStageAt(n,!1)},window.zbDramaSetDisplay=e=>{dramaDisplayMode=e;let t=document.getElementById(`drama-mode-bi`),n=document.getElementById(`drama-mode-en`);t&&n&&(t.className=e===`bi`?`px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer`:`px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer`,n.className=e===`en`?`px-2.5 py-1 rounded-sm font-medium bg-card text-foreground shadow-xs cursor-pointer`:`px-2.5 py-1 rounded-sm font-medium text-muted-foreground hover:text-foreground cursor-pointer`),renderDramaStageAt(dramaActiveIdx,!1)},window.zbDramaToggleSafeZone=()=>{let e=document.getElementById(`drama-safe-overlay`),t=document.getElementById(`drama-fs-safe-overlay`),n=document.getElementById(`drama-sub-overlay`),r=document.getElementById(`drama-safe-toggle`);if(!e||!r)return;let i=r.dataset.active!==`1`;r.dataset.active=i?`1`:`0`,e.classList.toggle(`hidden`,!i),t?.classList.toggle(`hidden`,!i),n&&(n.classList.toggle(`left-3`,i),n.classList.toggle(`right-[20%]`,i),n.classList.toggle(`inset-x-3`,!i));let a=document.getElementById(`ctl-sub-bottom`);a&&(a.value=i?`21`:`13`,window.zbDramaApplyStyle?.()),r.textContent=i?`平台禁区参考线：开`:`平台禁区参考线：关`,r.setAttribute(`data-variant`,i?`secondary`:`outline`)},window.zbDramaStepCue=e=>{renderDramaStageAt(dramaActiveIdx+e,!0)},window.zbDramaTogglePlay=()=>{let e=document.getElementById(`drama-play-btn`),t=document.getElementById(`drama-preview-video`);if(t&&!t.classList.contains(`hidden`)){t.paused?(t.play().catch(()=>{}),e&&(e.textContent=`暂停预览`)):(t.pause(),e&&(e.textContent=`继续播放`));return}if(dramaSimTimer){window.clearTimeout(dramaSimTimer),dramaSimTimer=void 0,e&&(e.textContent=`自动试播`);return}e&&(e.textContent=`停止试播`);let n=()=>{let e=readDramaPreviewCues();if(!e.length||!document.getElementById(`drama-cues-data`)){dramaSimTimer=void 0;return}let t=e[dramaActiveIdx]??e[0];renderDramaStageAt(dramaActiveIdx,!1);let r=Math.max(1200,Math.min(4e3,Math.round(t.durationSec*1e3)));dramaSimTimer=window.setTimeout(()=>{dramaActiveIdx=(dramaActiveIdx+1)%e.length,n()},r)};n()};function updateNavActive(e){let t=new URL(e,window.location.origin).pathname,n=t.startsWith(`/hx/workbench/`)?`workbench`:t.startsWith(`/hx/projects`)?`projects`:`landing`;document.querySelectorAll(`[data-nav-key]`).forEach(e=>{e.dataset.active=String(e.dataset.navKey===n)}),document.querySelectorAll(`[data-mobile-nav-key]`).forEach(e=>{e.setAttribute(`data-variant`,e.dataset.mobileNavKey===n?`secondary`:`ghost`)})}function hashToHxUrl(e){let t=e.replace(/^#\/?/,``);return t.startsWith(`workbench/`)?`/hx/${t}`:t.startsWith(`projects`)?`/hx/projects`:`/hx/landing`}function hxUrlToHash(e){let t=new URL(e,window.location.origin).pathname;if(t===`/hx/landing`||t===`/hx/home`)return`#/landing`;if(t===`/hx/projects`)return`#/projects`;let n=t.match(/^\/hx\/(workbench\/[^/]+\/[^/]+)$/);return n?`#/${n[1]}`:null}var suppressHashChange=!1;installHtmxMockAdapter({onToast:showToast,onCloseModal:()=>{let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)},onNavigate:e=>{let t=hxUrlToHash(e);t&&(updateNavActive(e),window.location.hash!==t&&(suppressHashChange=!0,window.location.hash=t,queueMicrotask(()=>{suppressHashChange=!1})))}}),window.addEventListener(`hashchange`,()=>{if(suppressHashChange)return;let e=hashToHxUrl(window.location.hash);updateNavActive(e),htmx.ajax(`get`,e,{target:`#main-view`,swap:`innerHTML`})}),document.getElementById(`theme-toggle`)?.addEventListener(`click`,()=>{let e=document.documentElement.classList.toggle(`dark`);try{localStorage.setItem(`zb-theme`,e?`dark`:`light`)}catch{}});var mobileBtn=document.getElementById(`mobile-menu-toggle`),mobileNav=document.getElementById(`mobile-nav`);mobileBtn?.addEventListener(`click`,()=>{if(!mobileNav)return;let e=!mobileNav.classList.toggle(`hidden`);mobileBtn.setAttribute(`aria-expanded`,String(e))}),mobileNav?.addEventListener(`click`,e=>{e.target.closest(`[data-close-mobile-nav]`)&&(mobileNav.classList.add(`hidden`),mobileBtn?.setAttribute(`aria-expanded`,`false`))}),window.addEventListener(`keydown`,e=>{let t=document.getElementById(`drama-fs-modal`),n=!(!t||t.classList.contains(`hidden`));if(e.key===`Escape`){if(n){window.zbDramaCloseFullscreen?.();return}let e=document.getElementById(`modal-root`);e&&e.innerHTML&&(e.innerHTML=``)}else n&&e.key===`ArrowLeft`?window.zbDramaStepCue?.(-1):n&&e.key===`ArrowRight`&&window.zbDramaStepCue?.(1)}),document.getElementById(`modal-root`)?.addEventListener(`click`,e=>{if(e.target.hasAttribute(`data-modal-backdrop`)){let e=document.getElementById(`modal-root`);e&&(e.innerHTML=``)}});var HERO_STORY_SEQUENCE=[{act:`left`,duration:3400},{act:`center`,duration:850},{act:`right`,duration:3400},{act:`center`,duration:850}],storyStep=0,heroPointerActive=!1,targetNx=0,targetNy=0,curNx=0,curNy=0;function setHeroAct(e){let t=document.getElementById(`hero-story-stage`);if(!t||t.dataset.heroAct===e)return;t.dataset.heroAct=e;let n=document.getElementById(`kanshan-f-left`),r=document.getElementById(`kanshan-f-center`),i=document.getElementById(`kanshan-f-right`),a=document.getElementById(`hero-tap-ripple`);n&&(n.style.opacity=e===`left`?`1`:`0`),r&&(r.style.opacity=e===`center`?`1`:`0`),i&&(i.style.opacity=e===`right`?`1`:`0`),a&&(a.style.display=e===`left`?`block`:`none`)}function tickHeroStory(){let e=HERO_STORY_SEQUENCE[storyStep%HERO_STORY_SEQUENCE.length];!heroPointerActive&&document.getElementById(`hero-story-stage`)&&setHeroAct(e.act),storyStep=(storyStep+1)%HERO_STORY_SEQUENCE.length,window.setTimeout(tickHeroStory,e.duration)}window.setTimeout(tickHeroStory,300);function updateHeroGridForPointer(e,t){let n=document.getElementById(`hero-curved-grid`);if(!n)return;let r=n.querySelectorAll(`.zb-grid-tile`);if(!r.length)return;if(e===null||t===null){r.forEach(e=>{e.classList.remove(`is-lit`),e.dataset.outer===`1`&&e.dataset.ambient!==`1`&&e.classList.remove(`is-open`)});return}let i=n.getBoundingClientRect();if(!i.width||!i.height)return;let a=(e-i.left)/i.width*1350,o=(t-i.top)/i.height*560;r.forEach(e=>{let t=Number(e.dataset.cx||675),n=Number(e.dataset.cy||260),r=Math.hypot(a-t,o-n);r<135?(e.classList.add(`is-lit`),e.classList.remove(`is-open`)):r<270||e.dataset.outer===`1`?(e.classList.remove(`is-lit`),e.classList.add(`is-open`)):e.dataset.ambient!==`1`&&e.classList.remove(`is-lit`,`is-open`)})}function tickAmbientGridTiles(){let e=document.getElementById(`hero-curved-grid`);if(e){let t=Array.from(e.querySelectorAll(`.zb-grid-tile`));if(t.length>0){let e=7,n=new Set;for(;n.size<Math.min(7,t.length);)n.add(Math.floor(Math.random()*t.length));t.forEach((e,t)=>{let r=n.has(t),i=Math.floor(Math.random()*480);window.setTimeout(()=>{e.dataset.ambient=r?`1`:`0`,heroPointerActive||(r?(e.classList.add(t%3==0?`is-lit`:`is-open`),t%3==0?e.classList.remove(`is-open`):e.classList.remove(`is-lit`)):e.classList.remove(`is-open`,`is-lit`))},i)})}}window.setTimeout(tickAmbientGridTiles,1650)}window.setTimeout(tickAmbientGridTiles,260),window.addEventListener(`pointermove`,e=>{let t=document.getElementById(`hero-interactive-zone`);if(!t){heroPointerActive=!1;return}let n=t.getBoundingClientRect();e.clientX>=n.left&&e.clientX<=n.right&&e.clientY>=n.top&&e.clientY<=n.bottom?(heroPointerActive=!0,targetNx=Math.max(-1,Math.min(1,(e.clientX-n.left)/n.width*2-1)),targetNy=Math.max(-1,Math.min(1,(e.clientY-n.top)/n.height*2-1)),setHeroAct(targetNx<-.22?`left`:targetNx>.22?`right`:`center`),updateHeroGridForPointer(e.clientX,e.clientY)):(heroPointerActive&&updateHeroGridForPointer(null,null),heroPointerActive=!1,targetNx=0,targetNy=0)});function animateHeroParallax(){curNx+=(targetNx-curNx)*.12,curNy+=(targetNy-curNy)*.12;let e=document.getElementById(`hero-3d-rig`);if(e){let t=+(curNx*16).toFixed(2),n=+(-curNy*10).toFixed(2),r=+(curNx*16).toFixed(2),i=+(curNy*9).toFixed(2);e.style.transform=`translate3d(${r}px, ${i}px, 0) rotateY(${t}deg) rotateX(${n}deg)`;let a=document.getElementById(`hero-prop-left`),o=document.getElementById(`hero-prop-right`);a&&(a.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`),o&&(o.style.transform=`translate3d(${(curNx*6).toFixed(1)}px, calc(-50% + ${(curNy*5).toFixed(1)}px), 24px)`)}window.requestAnimationFrame(animateHeroParallax)}window.requestAnimationFrame(animateHeroParallax);var tlVizAutoTimer,TL_VIZ_ORDER=[`conflict`,`planA`,`planB`];function stopTlVizAuto(){tlVizAutoTimer&&=(window.clearInterval(tlVizAutoTimer),void 0);let e=document.getElementById(`zb-tl-auto-btn`);e&&(e.textContent=`▶ 自动演示`)}window.zbTlVizSetMode=e=>{let t=document.getElementById(`zb-tl-viz`);if(!t)return;t.dataset.tlMode=e;let n=t.dataset.multiEp===`1`,r=t.dataset.sampleA||`#01`,i=t.dataset.sampleB||`#02`,a=t.dataset.sampleShort||`短轴`;t.querySelectorAll(`[data-tl-tab]`).forEach(t=>{t.className=`rounded-md px-2.5 py-1 font-medium transition-colors cursor-pointer ${t.dataset.tlTab===e?e===`conflict`?`bg-card text-destructive shadow-xs`:`bg-card text-primary shadow-xs`:`text-muted-foreground hover:text-foreground`}`});let o=document.getElementById(`zb-tl-bar-a`),s=document.getElementById(`zb-tl-bar-b`),c=document.getElementById(`zb-tl-bar-b-tag`),l=document.getElementById(`zb-tl-bar-short`),u=document.getElementById(`zb-tl-short-tag`),d=document.getElementById(`zb-tl-short-dur`),f=document.getElementById(`zb-tl-short-hint`),p=document.getElementById(`zb-tl-collision-zone`),m=document.getElementById(`zb-tl-safe-gap`),h=document.getElementById(`zb-tl-safe-badge`),g=document.getElementById(`zb-tl-screen-sub-a`),_=document.getElementById(`zb-tl-screen-sub-b`),v=document.getElementById(`zb-tl-screen-status`),y=document.getElementById(`zb-tl-screen-note`),b=document.getElementById(`zb-tl-caption`);e===`conflict`?(o&&(o.style.left=`6%`,o.style.width=n?`40%`:`48%`),s&&(s.style.left=n?`6%`:`36%`,s.style.width=`38%`,s.className=`zb-tl-bar absolute h-7 rounded-md border border-destructive/60 bg-destructive/15 px-2 flex items-center gap-1.5 overflow-hidden`),c&&(c.className=`font-mono text-[10px] font-bold text-destructive shrink-0`),p&&(p.classList.remove(`is-resolved`),p.style.opacity=`1`,p.style.left=n?`6%`:`36%`,p.style.width=n?`38%`:`18%`),m&&(m.style.opacity=`0`),l&&(l.style.left=`80%`,l.style.width=`9%`,l.className=`zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden`),u&&(u.className=`font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0`),d&&(d.textContent=`0.4s`),f&&(f.textContent=`极短轴 <0.8s →`,f.className=`absolute text-[10px] text-amber-600 dark:text-amber-400 font-medium transition-opacity duration-300`,f.style.left=`56%`),g&&(g.style.transform=`translate(-10px, 8px)`),_&&(_.style.transform=`translate(10px, -6px)`,_.style.opacity=`0.95`),v&&(v.textContent=`⚠ 叠字撞车`,v.className=`rounded-full bg-destructive/90 px-2 py-0.5 text-[9px] font-semibold text-white`),y&&(y.textContent=`同一秒弹出两句字幕，观众看成一团乱码，平台机审也容易判为轨道损坏。`),b&&(b.textContent=n?`为什么会冲突？一次上传多集 SRT 时，第 2 集时间码重新从 00:00:00 归零，与第 1 集重叠在同一时间段；播放器会在同一秒硬塞两句字幕导致叠字与错位。`:`为什么会冲突？上一条字幕（${r}）尚未消失，下一条（${i}）就提前弹出，重叠区间内两句字幕同时撞在屏幕上造成叠字/闪烁。`)):e===`planA`?(o&&(o.style.left=`6%`,o.style.width=n?`38%`:`29%`),s&&(s.style.left=n?`47%`:`37%`,s.style.width=n?`31%`:`38%`,s.className=`zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden`),c&&(c.className=`font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0`),p&&(p.classList.add(`is-resolved`),p.style.opacity=`0`),m&&(m.style.left=n?`40%`:`31%`,m.style.opacity=`1`),h&&(h.textContent=n?`第 2 集顺延拼接 ✓`:`尾帧裁短 40ms ✓`),l&&(l.style.left=`80%`,l.style.width=`9%`,l.className=`zb-tl-bar zb-tl-short-warn absolute h-7 rounded-md border border-amber-500/70 bg-amber-500/15 px-1.5 flex items-center gap-1 overflow-hidden`),u&&(u.className=`font-mono text-[9px] font-bold text-amber-600 dark:text-amber-400 shrink-0`),d&&(d.textContent=`0.4s`),f&&(f.textContent=`短轴原样保留`,f.className=`absolute text-[10px] text-muted-foreground font-medium transition-opacity duration-300`,f.style.left=`58%`),g&&(g.style.transform=`translateY(0px)`),_&&(_.style.transform=`translateY(26px)`,_.style.opacity=`0`),v&&(v.textContent=`✓ 无叠字 · 严守音画`,v.className=`rounded-full bg-emerald-600 px-2 py-0.5 text-[9px] font-semibold text-white`),y&&(y.textContent=`任意时刻画面只显示 1 句干净字幕；原音画口型零偏移，但 <0.8s 极短字幕保持原速。`),b&&(b.textContent=n?`方案 A（保守拼接）：将归零的后集整体顺延接在前一集尾帧后，彻底消除撞车；不改动任何正常或极短单句时长，最适合严格卡原片音轨的工程。`:`方案 A（保守去重叠）：只把 ${r} 的尾帧向左裁短 40ms 让出安全间隙，彻底告别画面叠字，同时不拉长其他短轴，保持原始口型节奏。`)):(o&&(o.style.left=`6%`,o.style.width=n?`36%`:`29%`),s&&(s.style.left=n?`44%`:`37%`,s.style.width=n?`28%`:`35%`,s.className=`zb-tl-bar absolute h-7 rounded-md border border-emerald-500/60 bg-emerald-500/15 px-2 flex items-center gap-1.5 overflow-hidden`),c&&(c.className=`font-mono text-[10px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0`),p&&(p.classList.add(`is-resolved`),p.style.opacity=`0`),m&&(m.style.left=n?`38%`:`31%`,m.style.opacity=`1`),h&&(h.textContent=`去重叠 + 延展短轴 ✓`),l&&(l.style.left=`76%`,l.style.width=`21%`,l.className=`zb-tl-bar absolute h-7 rounded-md border border-primary/60 bg-primary/15 px-2 flex items-center gap-1.5 overflow-hidden`),u&&(u.className=`font-mono text-[9px] font-bold text-primary shrink-0`),d&&(d.textContent=`1.1s 读得清 ✓`),f&&(f.textContent=`已拉长至 ≥0.9s`,f.className=`absolute text-[10px] text-primary font-medium transition-opacity duration-300`,f.style.left=`52%`),g&&(g.style.transform=`translateY(0px)`),_&&(_.style.transform=`translateY(26px)`,_.style.opacity=`0`),v&&(v.textContent=`✓ 无叠字 + 易读延展`,v.className=`rounded-full bg-primary px-2 py-0.5 text-[9px] font-semibold text-white`),y&&(y.textContent=`画面清爽无叠字，且 ${a} 等一闪而过的极短台词被延长至 ≥0.9s，海外观众读外语不费眼。`),b&&(b.textContent=`方案 B（去重叠 + 拉长短轴）：先完成方案 A 全部去撞车操作，再利用后方静音空隙把 ${a} 这类 <0.8s 一闪而过的极短字幕温柔拉长到 ≥0.9s，显著提升竖屏外语阅读体验。`))},window.zbTlVizToggleAuto=()=>{if(tlVizAutoTimer){stopTlVizAuto();return}let e=document.getElementById(`zb-tl-auto-btn`);e&&(e.textContent=`⏸ 暂停演示`);let t=0;window.zbTlVizSetMode(`planA`),t=1,tlVizAutoTimer=window.setInterval(()=>{document.getElementById(`zb-tl-viz`)?(t=(t+1)%TL_VIZ_ORDER.length,window.zbTlVizSetMode(TL_VIZ_ORDER[t])):stopTlVizAuto()},2400)};var pendingUiState=null;document.body.addEventListener(`htmx:beforeRequest`,e=>{let t=e.detail,n=(t?.requestConfig?.verb||``).toUpperCase(),r=t?.requestConfig?.path||``;if(n===`POST`&&r.startsWith(`/hx/workbench/`)){let e=Array.from(document.querySelectorAll(`details[data-drawer-id][open]`)).map(e=>e.dataset.drawerId||``).filter(Boolean);pendingUiState={scrollY:window.scrollY,openDrawers:e}}else pendingUiState=null,stopTlVizAuto()}),document.body.addEventListener(`htmx:afterSwap`,()=>{if(pendingUiState){let{scrollY:e,openDrawers:t}=pendingUiState;pendingUiState=null;for(let e of t){let t=document.querySelector(`details[data-drawer-id="${e}"]`);t&&(t.open=!0)}window.scrollTo({top:e,behavior:`instant`}),window.requestAnimationFrame(()=>{window.scrollTo({top:e,behavior:`instant`})})}let e=document.querySelector(`[data-auto-extract-facts]`);if(e){let t=e.dataset.autoExtractFacts;e.removeAttribute(`data-auto-extract-facts`),t&&window.setTimeout(()=>window.zbAiExtractFacts?.(t),80)}let t=document.querySelector(`[data-auto-translate-drama]`);if(t){let e=t.dataset.autoTranslateDrama;t.removeAttribute(`data-auto-translate-drama`),e&&window.setTimeout(()=>window.zbAiTranslateDrama?.(e),60)}});var initialUrl=hashToHxUrl(window.location.hash);updateNavActive(initialUrl),htmx.ajax(`get`,initialUrl,{target:`#main-view`,swap:`innerHTML`}),(function(){let e=new URLSearchParams(window.location.search);if(e.get(`from`)!==`game`)return;let t=(e.get(`card`)||`C1_01`).trim(),n=e.get(`return`)||(document.referrer&&document.referrer.includes(`3001`)?document.referrer:`http://127.0.0.1:3001/`),r={C1_01:{word:`虾饺`,jyutping:`haa1 gaau2`,seed:`如何向海外食客转译广式早茶『虾饺十三道褶』与『一盅两件』背后的岭南慢生活文化？`},C1_02:{word:`烧卖`,jyutping:`siu1 maai2`,seed:`广式蟹籽干蒸烧卖与江南糯米烧麦的文化差异如何向海外读者解释？`},C1_03:{word:`叉烧包`,jyutping:`caa1 siu1 baau1`,seed:`为什么广式叉烧包讲究『高身雀笼型、顶裂三瓣开花』？如何做好海外美食文化转译？`},C1_04:{word:`饮茶`,jyutping:`jam2 caa4`,seed:`为什么广东人说『得闲饮茶』既是社交礼仪也是生活哲学？如何精准翻成地道英文？`},C1_05:{word:`唔该`,jyutping:`m4 goi1`,seed:`粤语『唔该』与『多谢』的使用边界是什么？跨文化转译时如何保留礼貌层次？`},C2_01:{word:`靓仔 / 靓女`,jyutping:`leng3 zai2 / neoi2`,seed:`为什么在广东从菜市场到茶餐厅无论老少都叫『靓仔/靓女』？这背后有什么人情味？`},C2_02:{word:`几多钱`,jyutping:`gei2 do1 cin2`,seed:`广东街市无标价菜摊问价与人情互动，如何向海外受众讲清楚粤式市井烟火？`},C2_03:{word:`平啲啦`,jyutping:`peng4 di1 laa1`,seed:`粤语街市砍价『平啲啦』为什么听起来像撒娇而不是吵架？`},C2_04:{word:`叉烧饭`,jyutping:`caa1 siu1 faan6`,seed:`从香港茶餐厅到周星驰电影『黯然销魂饭』，一碗半肥瘦叉烧饭承载了什么粤港记忆？`},C2_05:{word:`搭条葱`,jyutping:`daap3 tiu4 cung1`,seed:`为什么广东买菜喊一声『搭条葱』阿姨就大方送葱？如何向外国友人解释这种街坊默契？`},C3_01:{word:`鸡骨草`,jyutping:`gai1 gwat1 cou2`,seed:`广东人挂在嘴边的『上火/湿热』和凉茶『鸡骨草』如何跨文化转译给海外读者？`},C3_02:{word:`罗汉果`,jyutping:`lo4 hon3 gwo2`,seed:`桂林罗汉果如何走进岭南凉茶铺成为润喉护嗓国民茶饮？`},C3_03:{word:`菊花茶`,jyutping:`guk1 faa1 caa4`,seed:`大湾区熬夜年轻人与广式菊花凉茶的『赛博养生』文化该如何向海外讲述？`},C3_04:{word:`大火`,jyutping:`daai6 fo2`,seed:`粤菜与广东老火靓汤『大火滚起』的火候美学如何跨语言转译？`},C3_05:{word:`细火`,jyutping:`sai3 fo2`,seed:`『细火慢熬』如何体现广府饮食文化里的耐心与家庭温情？`}},i=r[t]||r.C1_01,a=document.createElement(`div`);a.id=`canton-game-bridge-banner`,a.className=`border-b border-primary/25 bg-primary/5 px-4 py-2.5 text-xs text-foreground`,a.innerHTML=`
    <div class="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
      <div class="flex flex-wrap items-center gap-2">
        <span class="inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 font-semibold text-primary-foreground">来自《揾食广东》图鉴 · ${t}</span>
        <strong class="text-sm">${i.word}</strong>
        <span class="text-muted-foreground">(${i.jyutping})</span>
        <span class="hidden sm:inline text-muted-foreground">— ${i.seed}</span>
      </div>
      <div class="flex items-center gap-2">
        <button type="button" id="zb-copy-game-seed" class="btn" data-variant="secondary" data-size="sm">复制文化转译题干</button>
        <a href="${n}" class="btn" data-variant="outline" data-size="sm">← 返回粤语游戏</a>
      </div>
    </div>
  `;let o=document.getElementById(`app`);o&&o.firstChild&&o.insertBefore(a,o.firstChild.nextSibling),document.getElementById(`zb-copy-game-seed`)?.addEventListener(`click`,()=>{navigator.clipboard?.writeText(i.seed).catch(()=>{}),showToast(`已预填并复制「${i.word}」跨文化转译题干，可直接新建项目！`),htmx.ajax(`get`,`/hx/projects`,{target:`#main-view`,swap:`innerHTML`})}),showToast(`已从《揾食广东》接入「${i.word} (${i.jyutping})」深度文化转译！`)})();