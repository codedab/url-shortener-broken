(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const s of document.querySelectorAll('link[rel="modulepreload"]'))o(s);new MutationObserver(s=>{for(const n of s)if(n.type==="childList")for(const i of n.addedNodes)i.tagName==="LINK"&&i.rel==="modulepreload"&&o(i)}).observe(document,{childList:!0,subtree:!0});function r(s){const n={};return s.integrity&&(n.integrity=s.integrity),s.referrerPolicy&&(n.referrerPolicy=s.referrerPolicy),s.crossOrigin==="use-credentials"?n.credentials="include":s.crossOrigin==="anonymous"?n.credentials="omit":n.credentials="same-origin",n}function o(s){if(s.ep)return;s.ep=!0;const n=r(s);fetch(s.href,n)}})();function b(t){return typeof t=="object"&&t!==null&&typeof t.timestamp=="string"&&typeof t.referrer=="string"&&typeof t.userAgent=="string"}function w(t){if(typeof t!="object"||t===null)return!1;const e=t;return typeof e.id=="string"&&typeof e.originalUrl=="string"&&typeof e.shortCode=="string"&&typeof e.shortUrl=="string"&&typeof e.clicks=="number"&&typeof e.createdAt=="string"&&Array.isArray(e.clickHistory)&&e.clickHistory.every(b)}function p(t){return t==="newest"||t==="oldest"||t==="most-clicked"||t==="least-clicked"}function L(t){try{const e=new URL(t);return e.protocol==="http:"||e.protocol==="https:"}catch{return!1}}function E(t){return/^[a-zA-Z0-9_-]{3,20}$/.test(t)}function c(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#x27;")}function g(t){return t>=1e6?(t/1e6).toFixed(1)+"m":t>=1e3?(t/1e3).toFixed(1)+"k":String(t)}function A(t){const e=Date.now()-new Date(t).getTime(),r=Math.floor(e/6e4);if(r<1)return"just now";if(r<60)return`${r}m ago`;const o=Math.floor(r/60);return o<24?`${o}h ago`:`${Math.floor(o/24)}d ago`}function I(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}function x(){const t="abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";return Array.from({length:6},()=>t[Math.floor(Math.random()*t.length)]).join("")}const S="urlshortener_links_v1",y="urlshortener_sort_v1",$="https://lnk.io/";function m(){try{const t=localStorage.getItem(S);if(!t)return[];const e=JSON.parse(t);return Array.isArray(e)?e.filter(w):[]}catch{return[]}}function v(t){localStorage.setItem(S,JSON.stringify(t))}const l={getAll(){return m()},getByShortCode(t){return m().find(e=>e.shortCode===t)},getStoredSortKey(){return localStorage.getItem(y)??"newest"},saveSortKey(t){p(t)&&localStorage.setItem(y,t)},create(t){if(!L(t.url))return{success:!1,error:"Invalid URL — must start with http:// or https://"};const e=m();let r;if(t.customCode!==void 0&&t.customCode!==""){if(!E(t.customCode))return{success:!1,error:"Custom code must be 3-20 characters: letters, digits, dashes, underscores."};if(e.some(s=>s.shortCode===t.customCode))return{success:!1,error:`"${t.customCode}" is already taken.`};r=t.customCode}else r=x();const o={id:I(),originalUrl:t.url,shortCode:r,shortUrl:$+r,clicks:0,createdAt:new Date().toISOString(),clickHistory:[]};return v([...e,o]),{success:!0,data:o}},recordClick(t){const e=m(),r=e.findIndex(s=>s.shortCode===t);if(r===-1)return!1;const o={timestamp:new Date().toISOString(),referrer:document.referrer||"direct",userAgent:navigator.userAgent.slice(0,80)};return e[r]={...e[r],clicks:e[r].clicks+1,clickHistory:[...e[r].clickHistory,o]},!0},delete(t){const e=m(),r=e.filter(o=>o.id===t);return v(r),r.length<e.length},getAnalytics(){const t=m(),e=new Date().setHours(0,0,0,0),r=t.filter(i=>i.clickHistory.some(d=>new Date(d.timestamp).getTime()>=e)).length,o=t.reduce((i,d)=>i+d.clicks),s=t.length>0?Math.round(o/t.length):0,n=[...t].sort((i,d)=>d.clicks-i.clicks).slice(0,5);return{totalLinks:t.length,totalClicks:t.length===0?0:o,activeToday:r,avgClicksPerLink:s,topLinks:n}},seedIfEmpty(){if(localStorage.getItem("urlshortener_seeded"))return;[{url:"https://www.typescriptlang.org/docs/handbook/2/types-from-types.html",customCode:"ts-docs"},{url:"https://github.com/typescript-eslint/typescript-eslint",customCode:"ts-lint"},{url:"https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API",customCode:"idb-mdn"},{url:"https://vitejs.dev/guide/",customCode:"vite-guide"}].forEach(r=>{if(l.create(r).success&&r.customCode){const s=Math.floor(Math.random()*50)+8;for(let n=0;n<s;n++)l.recordClick(r.customCode)}})}};function a(t){const e=document.getElementById(t);if(!e)throw new Error(`Element #${t} not found`);return e}function k(t){const e=Math.min(100,t.clicks/80*100);return`
    <article class="link-row" data-id="${c(t.id)}" role="listitem">
      <div class="link-row-main">
        <div class="link-codes">
          <a class="short-url"
             href="${c(t.shortUrl)}"
             target="_blank"
             rel="noopener noreferrer">
            ${c(t.shortUrl)}
          </a>
          <span class="original-url" title="${c(t.originalUrl)}">
            ${c(t.originalUrl.length>60?t.originalUrl.slice(0,60)+"…":t.originalUrl)}
          </span>
        </div>
        <div class="link-meta">
          <span class="click-badge">${g(t.clicks)} clicks</span>
          <span class="time-ago">${A(t.createdAt)}</span>
        </div>
        <div class="link-actions">
          <button class="btn-icon btn-copy"
                  data-action="copy"
                  data-url="${c(t.shortUrl)}"
                  title="Copy short URL"
                  aria-label="Copy ${c(t.shortUrl)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <rect x="9" y="9" width="13" height="13" rx="2"/>
              <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/>
            </svg>
          </button>
          <button class="btn-icon btn-click"
                  data-action="click"
                  data-code="${c(t.shortCode)}"
                  title="Simulate a click"
                  aria-label="Simulate click for ${c(t.shortCode)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5"/>
            </svg>
          </button>
          <button class="btn-icon btn-delete"
                  data-action="delete"
                  data-id="${c(t.id)}"
                  title="Delete link"
                  aria-label="Delete ${c(t.shortCode)}">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <polyline points="3 6 5 6 21 6"/>
              <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/>
              <path d="M10 11v6M14 11v6"/>
            </svg>
          </button>
        </div>
      </div>
      <div class="click-bar-wrap" role="progressbar"
           aria-valuenow="${t.clicks}" aria-valuemin="0" aria-valuemax="80"
           aria-label="${t.clicks} clicks">
        <div class="click-bar" style="width:${e}%"></div>
      </div>
    </article>`}const u={renderStats(t){a("stat-total-links").textContent=g(t.totalLinks),a("stat-total-clicks").textContent=g(t.totalClicks),a("stat-active-today").textContent=g(t.activeToday),a("stat-avg-clicks").textContent=g(t.avgClicksPerLink)},renderLinkList(t){const e=a("link-list");if(t.length===0){e.innerHTML=`
        <div class="empty-state">
          <div class="empty-icon">⬡</div>
          <p>No links yet — shorten your first URL above.</p>
        </div>`;return}const r=new Set(t.map(o=>o.id));e.querySelectorAll("[data-id]").forEach(o=>{r.has(o.dataset.id??"")||o.remove()}),t.forEach((o,s)=>{const n=e.querySelector(`[data-id="${o.id}"]`);if(n)n.outerHTML=k(o);else{const i=document.createElement("div");i.innerHTML=k(o);const d=i.firstElementChild;d.style.animationDelay=`${s*35}ms`,e.appendChild(d)}})},renderSortState(t){document.querySelectorAll("[data-sort]").forEach(e=>{e.classList.toggle("active",e.dataset.sort===t),e.setAttribute("aria-pressed",String(e.dataset.sort===t))})},showCreateSuccess(t){const e=a("success-banner"),r=e.querySelector(".success-url");r&&(r.textContent=t),e.classList.add("visible"),setTimeout(()=>e.classList.remove("visible"),4500)},showError(t){const e=a("form-error");e.textContent=t,e.classList.add("visible"),setTimeout(()=>e.classList.remove("visible"),4500)},clearForm(){a("url-input").value="",a("custom-code-input").value="",a("form-error").classList.remove("visible")},setCopied(t){t.classList.add("copied"),setTimeout(()=>t.classList.remove("copied"),1500)}},C=l.getStoredSortKey(),h={sort:p(C)?C:"newest",query:""};function U(){let t=l.getAll();if(h.query){const r=h.query.toLowerCase();t=t.filter(o=>o.originalUrl.toLowerCase().includes(r)||o.shortCode.toLowerCase().includes(r))}switch(h.sort){case"most-clicked":t.sort((r,o)=>o.clicks-r.clicks);break;case"least-clicked":t.sort((r,o)=>r.clicks-o.clicks);break;case"oldest":t.sort((r,o)=>r.createdAt.localeCompare(o.createdAt));break;case"newest":t.sort((r,o)=>o.createdAt.localeCompare(r.createdAt));break}return t}function f(){u.renderStats(l.getAnalytics()),u.renderLinkList(U()),u.renderSortState(h.sort)}function M(t){t.preventDefault();const e=document.getElementById("url-input"),r=document.getElementById("custom-code-input"),o=l.create({url:e.value.trim(),customCode:r.value.trim()||void 0});if(!o.success){u.showError(o.error);return}u.clearForm(),u.showCreateSuccess(o.data.shortUrl),f()}function H(t){const e=t.target.closest("[data-action]");if(!e)return;const r=e.dataset.action;if(r==="copy"){const o=e.dataset.url??"";navigator.clipboard.writeText(o).then(()=>u.setCopied(e)).catch(()=>{const s=document.createElement("textarea");s.value=o,s.style.position="fixed",s.style.opacity="0",document.body.appendChild(s),s.select(),document.execCommand("copy"),s.remove(),u.setCopied(e)});return}if(r==="click"){const o=e.dataset.code??"";l.recordClick(o),f();return}if(r==="delete"){const o=e.dataset.id??"";l.delete(o),f()}}function B(t){const e=t.target.closest("[data-sort]");if(!e)return;const r=e.dataset.sort??"";p(r)&&(h.sort=r,l.saveSortKey(r),f())}function D(t){h.query=t.target.value.trim(),f()}function O(){var t,e,r,o;l.seedIfEmpty(),(t=document.getElementById("shorten-form"))==null||t.addEventListener("submit",M),(e=document.getElementById("link-list"))==null||e.addEventListener("click",H),(r=document.getElementById("sort-bar"))==null||r.addEventListener("click",B),(o=document.getElementById("search-input"))==null||o.addEventListener("input",D),window.addEventListener("storage",s=>{s.key==="urlshortener_links_v1"&&f()}),f()}document.addEventListener("DOMContentLoaded",O);
