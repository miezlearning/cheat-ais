(()=>{"use strict";if(typeof window.__cheatAisCleanup=="function")try{window.__cheatAisCleanup()}catch(e){console.warn("[Cheat AIS] Gagal membersihkan instance lama:",e)}const i={PANEL_ID:"cheat-ais-panel",STYLE_ID:"cheat-ais-style",SUBMIT_URL:"/mahasiswa/khs/simpan_kuisioner",DETAIL_PREFIX:"/mahasiswa/khs/detail/",BATCH_DELAY_MS:350,SCAN_DELAY_MS:150,MAX_LOG_ITEMS:60},w={1:{label:"1",values:[1]},2:{label:"2",values:[2]},3:{label:"3",values:[3]},4:{label:"4",values:[4]},5:{label:"5",values:[5]},baik:{label:"Acak Baik (4-5)",values:[4,5]},buruk:{label:"Acak Buruk (1-3)",values:[1,2,3]},acak:{label:"Acak (1-5)",values:[1,2,3,4,5]}},d={mode:"baik",running:!1,minimized:!1,abortController:null,observer:null,dragCleanup:null,refreshTimer:null};function K(){const e=document.querySelector('meta[name="csrf-token"]');if(e&&e.content)return e.content.trim();const t=window.$?.ajaxSettings?.headers;if(t&&t["X-CSRF-TOKEN"])return String(t["X-CSRF-TOKEN"]).trim();const n=document.querySelector('input[name="_token"]');return n&&n.value?n.value.trim():""}function T(e,t){return new Promise((n,a)=>{if(t?.aborted){a(new DOMException("Dibatalkan","AbortError"));return}const r=setTimeout(()=>{t&&t.removeEventListener("abort",s),n()},e);function s(){clearTimeout(r),a(new DOMException("Dibatalkan","AbortError"))}t&&t.addEventListener("abort",s,{once:!0})})}async function Y(e,t,n=1){const a={Accept:"text/html, application/json, */*; q=0.01","X-Requested-With":"XMLHttpRequest"},r=K();r&&(a["X-CSRF-TOKEN"]=r);let s;for(let c=0;c<=n;c++){if(t?.aborted)throw new DOMException("Dibatalkan","AbortError");try{const l=await fetch(e,{method:"GET",credentials:"include",cache:"no-store",headers:a,signal:t});if(!l.ok)throw new Error(`HTTP ${l.status} ${l.statusText||""}`.trim());return await l.text()}catch(l){if(l.name==="AbortError")throw l;s=l,c<n&&await T(600,t)}}throw s}function R(e,t=[]){if(typeof e=="string"){const n=e.trim();return/<\s*(div|form|table|tbody|tr|input|h[1-6])\b/i.test(n)&&t.push(n),t}if(Array.isArray(e)){for(const n of e)R(n,t);return t}if(e&&typeof e=="object")for(const n of Object.values(e))R(n,t);return t}function V(e){const t=String(e||"").trim();let n=t;if(t.startsWith("{")||t.startsWith("["))try{const a=JSON.parse(t),r=R(a);r.length>0&&(n=r.join(`
`))}catch{}return new DOMParser().parseFromString(n,"text/html")}async function J(e,t){const n={Accept:"application/json, text/javascript, */*; q=0.01","X-Requested-With":"XMLHttpRequest"},a=K();a&&(n["X-CSRF-TOKEN"]=a);const r=new URL(i.SUBMIT_URL,window.location.origin).href,s=await fetch(r,{method:"POST",credentials:"include",headers:n,body:e,signal:t}),c=await s.text();let l;try{l=JSON.parse(c)}catch{throw new Error(`Respon server tidak valid (HTTP ${s.status}).`)}if(!s.ok||!l||l.status!==!0)throw new Error(l?.message||`Gagal menyimpan kuesioner (HTTP ${s.status}).`);return l}function Q(e){const n=(w[e]||w.baik).values;return String(n[Math.floor(Math.random()*n.length)])}function y(e,t){const n=e.querySelector(t);return n&&typeof n.value=="string"?n.value.trim():""}function Z(e){let t=Array.from(e.querySelectorAll('.form-check-input[type="radio"]'));t.length===0&&(t=Array.from(e.querySelectorAll('input[type="radio"][name^="respon"]')));const n=new Map;for(const a of t){const r=a.name||a.getAttribute("name");r&&(n.has(r)||n.set(r,[]),n.get(r).push(a))}return n}function le(e,t){const n=Z(e);if(n.size===0)return 0;let a=0;for(const r of n.values()){const s=Q(t);let c=r.find(l=>String(l.value).trim()===s&&!l.disabled);if(!c){const l=w[t]||w.baik,p=r.filter(m=>l.values.includes(parseInt(m.value,10))&&!m.disabled);p.length>0&&(c=p[Math.floor(Math.random()*p.length)])}c&&(c.checked=!0,c.dispatchEvent(new Event("input",{bubbles:!0})),c.dispatchEvent(new Event("change",{bubbles:!0})),a++)}return a}function ee(e,t,n=!1){const a=y(e,"#kelas"),r=y(e,"#reg_pd"),s=y(e,"#semester"),c=y(e,"#nip"),l=y(e,"#kuliah_id"),p=y(e,'input[name="_token"]');if(!a||!r||!s||!c||!l)throw new Error("Data hidden kuesioner tidak lengkap (kelas/reg_pd/semester/nip/kuliah_id).");const m=Z(e);if(m.size===0)throw new Error("Pertanyaan radio kuesioner tidak ditemukan.");const u=new FormData;let b=0;for(const[$,I]of m.entries()){const N=Q(t);let g=I.find(E=>String(E.value).trim()===N&&!E.disabled);if(!g){const E=w[t]||w.baik,S=I.filter(L=>E.values.includes(parseInt(L.value,10))&&!L.disabled);S.length>0&&(g=S[Math.floor(Math.random()*S.length)])}g&&(n&&(g.checked=!0,g.dispatchEvent(new Event("input",{bubbles:!0})),g.dispatchEvent(new Event("change",{bubbles:!0}))),u.append($,g.value),b++)}if(b<m.size)throw new Error(`Hanya ${b}/${m.size} pertanyaan yang bisa terisi.`);u.append("kelas_id",a),u.append("reg_pd_id",r),u.append("semester",s),u.append("nip",c),u.append("kuliah_id",l),p&&u.append("_token",p);const x=(e.querySelector(".card-header h4, h4")?.textContent?.trim()||"").replace(/^Kuisioner\s*-\s*/i,"").trim();return{formData:u,kuliahId:l,answered:b,totalQuestions:m.size,lecturerTitle:x}}function ce(e){if(!e)return"Matakuliah";const n=e.querySelectorAll("td, th")[2];if(!n)return"Matakuliah";const a=n.cloneNode(!0);return a.querySelectorAll(".badge").forEach(s=>s.remove()),(a.textContent||"").replace(/\s+/g," ").trim()||"Matakuliah"}function q(e,t="",n=""){if(!e)return[];const a=Array.from(e.querySelectorAll('a.kuisioner[href], a[href*="/mahasiswa/khs/kuisioner/"]')),r=new Set,s=[],c=new WeakMap;for(const l of a){const p=l.getAttribute("href");if(!p)continue;let m;try{m=new URL(p,window.location.origin).href}catch{continue}if(r.has(m))continue;r.add(m);const u=l.closest("tr"),b=u&&c.get(u)||0;u&&c.set(u,b+1);const x=(u?Array.from(u.querySelectorAll(".badge.badge-primary, .badge")):[])[b]?.textContent?.trim()||`Dosen ${b+1}`,$=ce(u);s.push({url:m,courseName:$,lecturerName:x,semesterLabel:t,semesterKuliahId:n})}return s}function D(){const e=[document.querySelector("#modal-xl.show"),document.querySelector(".bd-example-modal-xl.show"),document.querySelector(".modal.show"),document.querySelector("#modal-xl"),document.querySelector(".bd-example-modal-xl")];for(const t of e){if(!t)continue;if(t.querySelector('.form-kuisioner, input[name^="respon"]'))return t}return null}function de(e){try{if(window.$&&typeof window.$(".bd-example-modal-xl").modal=="function"){window.$(".bd-example-modal-xl").modal("hide");return}if(window.$&&typeof window.$("#modal-xl").modal=="function"){window.$("#modal-xl").modal("hide");return}}catch{}const t=e?.querySelector('[data-bs-dismiss="modal"], [data-dismiss="modal"], .btn-close');t&&t.click()}function z(e,t){if(typeof window.showToast=="function")try{window.showToast(e,t)}catch{}}function te(e){if(e){const n=document.getElementById(`kuliah-${e}`);if(n)return n.click(),!0}const t=document.querySelector("#paginated-list li.lihat.active, #paginated-list li.inbox-data.active");return t?(t.click(),!0):!1}function ue(){const e=Array.from(document.querySelectorAll("#paginated-list li.inbox-data.lihat, li.inbox-data.lihat, li.lihat")),t=[];for(let n=0;n<e.length;n++){const a=e[n];let r=(a.dataset?.key||"").trim();if(!r){const p=a.querySelector('a[href*="/mahasiswa/khs/cetak/"]')?.getAttribute("href")||"",m="/mahasiswa/khs/cetak/",u=p.indexOf(m);u!==-1&&(r=p.slice(u+m.length).split(/[?#]/)[0])}if(!r)continue;const s=a.querySelector("div.email-data > span")?.textContent?.trim()||`Semester ${n+1}`,c=(a.id||"").replace(/^kuliah-/,""),l=new URL(`${i.DETAIL_PREFIX}${r}`,window.location.origin).href;t.push({key:r,label:s,kuliahId:c,detailUrl:l,element:a})}return t}function me(){const e=D();if(!e){f("warn","Modal kuesioner belum terbuka. Klik tombol 'Isi Kuisioner' dulu atau pakai Auto Batch.");return}const t=le(e,d.mode);if(t===0){f("error","Tidak ada pilihan radio kuesioner ditemukan di dalam modal.");return}f("ok",`Form modal diisi (${t} pertanyaan) dengan mode: ${w[d.mode].label}.`)}function fe(){const e=D();if(!e){f("warn","Modal kuesioner tidak sedang terbuka.");return}const t=e.querySelectorAll('.form-check-input[type="radio"], input[type="radio"][name^="respon"]');let n=0;t.forEach(a=>{a.checked&&(a.checked=!1,a.dispatchEvent(new Event("change",{bubbles:!0})),n++)}),f("info",`Reset modal selesai (${n} jawaban dihapus).`)}async function pe(){if(d.running)return;const e=D();if(!e){f("warn","Modal kuesioner belum terbuka.");return}A(!0),v(0,1,"Mengirim modal...");const t=d.abortController.signal;try{const n=ee(e,d.mode,!0),r=(await J(n.formData,t)).kuliah_id||n.kuliahId;v(1,1,"Terkirim"),z("success","berhasil menginput kuisioner"),de(e),te(r),f("ok",`Submit berhasil (${n.lecturerTitle||"Dosen"}, ${n.answered} soal).`)}catch(n){n.name==="AbortError"?f("warn","Submit dibatalkan."):(z("danger",n.message),f("error",`Gagal submit modal: ${n.message}`))}finally{A(!1),C()}}async function ne(e,t){let n=0,a=0,r="";for(let s=0;s<e.length&&!t.aborted;s++){const c=e[s],l=c.semesterLabel?`[${c.semesterLabel}] `:"";v(s,e.length,`${s+1}/${e.length} ${c.lecturerName}`);try{const p=await Y(c.url,t,1),m=V(p),u=ee(m,d.mode,!1),b=await J(u.formData,t);n++,r=String(b.kuliah_id||u.kuliahId||c.semesterKuliahId||"");const k=u.lecturerTitle||c.lecturerName;f("ok",`${l}${c.courseName} \u2014 ${k} (${u.answered} soal)`)}catch(p){if(p.name==="AbortError"){f("warn",`Proses dihentikan pada item ${s+1}/${e.length}.`);break}a++,f("error",`${l}${c.courseName} \u2014 ${c.lecturerName}: ${p.message}`)}v(s+1,e.length,`${s+1}/${e.length} selesai`),s<e.length-1&&!t.aborted&&await T(i.BATCH_DELAY_MS,t).catch(()=>{})}n>0&&te(r),f(a===0?"ok":"warn",`Selesai: ${n} berhasil, ${a} gagal dari ${e.length} kuesioner.`),n>0&&z("success",`${n} kuisioner berhasil diisi otomatis`)}async function be(){if(d.running)return;const e=document.querySelector("#response-detail");if(!e){f("error","Container #response-detail tidak ditemukan. Pastikan kamu di halaman KHS.");return}const t=q(e);if(t.length===0){f("info","Tidak ada tombol 'Isi Kuisioner' tersisa di semester yang sedang dibuka.");return}A(!0);const n=d.abortController.signal;f("info",`Memulai auto-isi ${t.length} kuesioner (mode: ${w[d.mode].label})...`);try{await ne(t,n)}finally{A(!1),C()}}async function he(){if(d.running)return;const e=ue();if(e.length===0){f("error","Daftar semester tidak ditemukan di halaman ini.");return}A(!0);const t=d.abortController.signal,n=[];f("info",`Memindai ${e.length} semester untuk mencari kuesioner yang belum diisi...`);try{for(let a=0;a<e.length&&!t.aborted;a++){const r=e[a];v(a,e.length,`Scan ${r.label}`);try{const s=await Y(r.detailUrl,t,1),c=V(s),l=q(c,r.label,r.kuliahId);l.length>0&&(n.push(...l),f("info",`${r.label}: ditemukan ${l.length} kuesioner belum diisi.`))}catch(s){if(s.name==="AbortError")throw s;f("warn",`Gagal memindai ${r.label}: ${s.message}`)}a<e.length-1&&!t.aborted&&await T(i.SCAN_DELAY_MS,t).catch(()=>{})}if(t.aborted){f("warn","Pemindaian dihentikan.");return}if(n.length===0){v(1,1,"Semua terisi"),f("ok","Semua semester sudah bersih \u2014 tidak ada kuesioner tersisa!");return}f("info",`Total ${n.length} kuesioner ditemukan. Mulai mengisi...`),await ne(n,t)}catch(a){a.name==="AbortError"?f("warn","Proses dihentikan oleh pengguna."):f("error",`Error: ${a.message}`)}finally{A(!1),C()}}function ge(){!d.running||!d.abortController||(d.abortController.abort(),f("warn","Menghentikan proses..."))}function we(){const e=document.getElementById(i.STYLE_ID);e&&e.remove();const t=document.createElement("style");t.id=i.STYLE_ID,t.textContent=`
            #${i.PANEL_ID} {
                position: fixed;
                right: 16px;
                bottom: 16px;
                width: min(336px, calc(100vw - 24px));
                background: #0f172a;
                color: #e2e8f0;
                border: 1px solid #334155;
                border-radius: 12px;
                box-shadow: 0 18px 40px rgba(2, 6, 23, 0.55);
                font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
                font-size: 12.5px;
                line-height: 1.4;
                z-index: 99999;
                overflow: hidden;
                user-select: none;
            }
            #${i.PANEL_ID}.is-minimized {
                width: auto;
            }
            #${i.PANEL_ID} .ca-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 10px 12px;
                background: #1e293b;
                border-bottom: 1px solid #334155;
                cursor: grab;
            }
            #${i.PANEL_ID} .ca-header:active {
                cursor: grabbing;
            }
            #${i.PANEL_ID}.is-minimized .ca-header {
                border-bottom: none;
                cursor: pointer;
            }
            #${i.PANEL_ID} .ca-title-wrap {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
            }
            #${i.PANEL_ID} .ca-title {
                font-weight: 700;
                font-size: 13px;
                color: #f8fafc;
                white-space: nowrap;
            }
            #${i.PANEL_ID} .ca-badge {
                font-size: 11px;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 999px;
                background: #1e3a8a;
                color: #bfdbfe;
                white-space: nowrap;
            }
            #${i.PANEL_ID} .ca-badge.is-warn {
                background: #78350f;
                color: #fde68a;
            }
            #${i.PANEL_ID} .ca-badge.is-ok {
                background: #064e3b;
                color: #a7f3d0;
            }
            #${i.PANEL_ID} .ca-win-btns {
                display: flex;
                gap: 4px;
            }
            #${i.PANEL_ID} .ca-icon-btn {
                width: 24px;
                height: 24px;
                border: none;
                border-radius: 6px;
                background: #334155;
                color: #cbd5e1;
                cursor: pointer;
                display: grid;
                place-items: center;
                font-size: 12px;
                padding: 0;
            }
            #${i.PANEL_ID} .ca-icon-btn:hover {
                background: #475569;
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-body {
                padding: 12px;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            #${i.PANEL_ID}.is-minimized .ca-body {
                display: none;
            }
            #${i.PANEL_ID} .ca-section-label {
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.04em;
                color: #94a3b8;
                margin-bottom: 5px;
            }
            #${i.PANEL_ID} .ca-scale-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
                margin-bottom: 5px;
            }
            #${i.PANEL_ID} .ca-preset-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 5px;
            }
            #${i.PANEL_ID} .ca-btn {
                border: 1px solid #334155;
                background: #1e293b;
                color: #e2e8f0;
                border-radius: 7px;
                padding: 6px 8px;
                font-size: 12px;
                font-weight: 600;
                cursor: pointer;
                transition: background 0.15s, border-color 0.15s, color 0.15s;
            }
            #${i.PANEL_ID} .ca-btn:hover:not(:disabled) {
                background: #334155;
                border-color: #475569;
            }
            #${i.PANEL_ID} .ca-btn:disabled {
                opacity: 0.48;
                cursor: not-allowed;
            }
            #${i.PANEL_ID} .ca-btn.is-active {
                background: #2563eb;
                border-color: #60a5fa;
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-primary {
                background: #16a34a;
                border-color: #22c55e;
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-primary:hover:not(:disabled) {
                background: #15803d;
            }
            #${i.PANEL_ID} .ca-btn-secondary {
                background: #1d4ed8;
                border-color: #3b82f6;
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-secondary:hover:not(:disabled) {
                background: #1e40af;
            }
            #${i.PANEL_ID} .ca-btn-danger {
                background: #b91c1c;
                border-color: #ef4444;
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-danger:hover:not(:disabled) {
                background: #991b1b;
            }
            #${i.PANEL_ID} .ca-stack {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-row {
                display: grid;
                grid-template-columns: 1fr 1fr 0.8fr;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-progress-wrap {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            #${i.PANEL_ID} .ca-progress-track {
                flex: 1;
                height: 8px;
                background: #1e293b;
                border: 1px solid #334155;
                border-radius: 999px;
                overflow: hidden;
            }
            #${i.PANEL_ID} .ca-progress-fill {
                height: 100%;
                width: 0%;
                background: linear-gradient(90deg, #22c55e, #3b82f6);
                transition: width 0.2s ease;
            }
            #${i.PANEL_ID} .ca-progress-text {
                font-size: 11px;
                color: #94a3b8;
                min-width: 72px;
                text-align: right;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${i.PANEL_ID} .ca-log {
                max-height: 132px;
                overflow-y: auto;
                background: #020617;
                border: 1px solid #1e293b;
                border-radius: 8px;
                padding: 6px 8px;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
                user-select: text;
            }
            #${i.PANEL_ID} .ca-log-item {
                padding: 2px 0;
                border-bottom: 1px dashed rgba(51, 65, 85, 0.45);
                word-break: break-word;
            }
            #${i.PANEL_ID} .ca-log-item:last-child {
                border-bottom: none;
            }
            #${i.PANEL_ID} .ca-log-ok { color: #4ade80; }
            #${i.PANEL_ID} .ca-log-warn { color: #fbbf24; }
            #${i.PANEL_ID} .ca-log-error { color: #f87171; }
            #${i.PANEL_ID} .ca-log-info { color: #93c5fd; }
        `,document.head.appendChild(t)}const o={};function h(e,t,n,a={}){const r=document.createElement("button");r.type="button",r.className=t,r.textContent=e;for(const[s,c]of Object.entries(a))r.dataset[s]=c;return r.addEventListener("click",n),r}function ke(){const e=document.getElementById(i.PANEL_ID);e&&e.remove();const t=document.createElement("div");t.id=i.PANEL_ID;const n=document.createElement("div");n.className="ca-header";const a=document.createElement("div");a.className="ca-title-wrap";const r=document.createElement("span");r.className="ca-title",r.textContent="Cheat AIS v2";const s=document.createElement("span");s.className="ca-badge",s.textContent="Siap",o.badge=s,a.append(r,s);const c=document.createElement("div");c.className="ca-win-btns";const l=h("\u2014","ca-icon-btn",()=>P());l.title="Minimize / Buka",o.minBtn=l;const p=h("\u2715","ca-icon-btn",()=>H());p.title="Tutup panel",c.append(l,p),n.append(a,c);const m=document.createElement("div");m.className="ca-body";const u=document.createElement("div"),b=document.createElement("div");b.className="ca-section-label",b.textContent="Skala Penilaian";const k=document.createElement("div");k.className="ca-scale-grid",o.modeButtons=[];for(const _ of["1","2","3","4","5"]){const M=h(_,"ca-btn",()=>F(_),{mode:_});o.modeButtons.push(M),k.appendChild(M)}const x=document.createElement("div");x.className="ca-preset-grid";for(const[_,M]of[["baik","Baik (4-5)"],["buruk","Buruk (1-3)"],["acak","Acak (1-5)"]]){const se=h(M,"ca-btn",()=>F(_),{mode:_});o.modeButtons.push(se),x.appendChild(se)}u.append(b,k,x);const $=document.createElement("div"),I=document.createElement("div");I.className="ca-section-label",I.textContent="Auto Isi Background";const N=document.createElement("div");N.className="ca-stack";const g=h("Auto Isi Semester Ini","ca-btn ca-btn-primary",be),E=h("Scan & Isi Semua Semester","ca-btn ca-btn-secondary",he);o.currentBtn=g,o.allBtn=E,N.append(g,E),$.append(I,N);const S=document.createElement("div"),L=document.createElement("div");L.className="ca-section-label",L.textContent="Kontrol Modal Terbuka";const O=document.createElement("div");O.className="ca-row";const oe=h("Isi Form","ca-btn",me),re=h("Isi & Submit","ca-btn ca-btn-secondary",pe),ie=h("Reset","ca-btn",fe);o.fillBtn=oe,o.submitBtn=re,o.resetBtn=ie,O.append(oe,re,ie),S.append(L,O);const X=document.createElement("div");X.className="ca-progress-wrap";const j=document.createElement("div");j.className="ca-progress-track";const U=document.createElement("div");U.className="ca-progress-fill",j.appendChild(U),o.progressFill=U;const B=document.createElement("span");B.className="ca-progress-text",B.textContent="Idle",o.progressText=B;const G=h("Stop","ca-btn ca-btn-danger",ge);G.disabled=!0,o.stopBtn=G,X.append(j,B,G);const W=document.createElement("div");W.className="ca-log",o.logBox=W,m.append(u,$,S,X,W),t.append(n,m),document.body.appendChild(t),o.panel=t,o.header=n,F(d.mode),xe(t,n)}function xe(e,t){let n=!1,a=!1,r=0,s=0;function c(m){if(m.target.closest("button"))return;n=!0,a=!1;const u=e.getBoundingClientRect();r=m.clientX-u.left,s=m.clientY-u.top,e.style.right="auto",e.style.bottom="auto",e.style.left=`${u.left}px`,e.style.top=`${u.top}px`}function l(m){if(!n)return;a=!0;const u=Math.max(0,window.innerWidth-e.offsetWidth),b=Math.max(0,window.innerHeight-e.offsetHeight),k=Math.min(Math.max(0,m.clientX-r),u),x=Math.min(Math.max(0,m.clientY-s),b);e.style.left=`${k}px`,e.style.top=`${x}px`}function p(){n&&!a&&d.minimized&&P(!1),n=!1}t.addEventListener("pointerdown",c),window.addEventListener("pointermove",l),window.addEventListener("pointerup",p),d.dragCleanup=()=>{t.removeEventListener("pointerdown",c),window.removeEventListener("pointermove",l),window.removeEventListener("pointerup",p)}}function F(e){if(w[e]){d.mode=e;for(const t of o.modeButtons||[])t.classList.toggle("is-active",t.dataset.mode===e)}}function P(e){d.minimized=typeof e=="boolean"?e:!d.minimized,o.panel?.classList.toggle("is-minimized",d.minimized),o.minBtn&&(o.minBtn.textContent=d.minimized?"\u25A1":"\u2014")}function A(e){d.running=e,d.abortController=e?new AbortController:null;const t=e;o.currentBtn&&(o.currentBtn.disabled=t),o.allBtn&&(o.allBtn.disabled=t),o.fillBtn&&(o.fillBtn.disabled=t),o.submitBtn&&(o.submitBtn.disabled=t),o.resetBtn&&(o.resetBtn.disabled=t),o.stopBtn&&(o.stopBtn.disabled=!e)}function v(e,t,n){const a=t>0?Math.round(e/t*100):0;o.progressFill&&(o.progressFill.style.width=`${Math.min(100,Math.max(0,a))}%`),o.progressText&&(o.progressText.textContent=n||`${a}%`)}function f(e,t){if(!o.logBox)return;const n=document.createElement("div");n.className=`ca-log-item ca-log-${e}`;const a=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"});for(n.textContent=`[${a}] ${t}`,o.logBox.appendChild(n);o.logBox.children.length>i.MAX_LOG_ITEMS;)o.logBox.removeChild(o.logBox.firstChild);o.logBox.scrollTop=o.logBox.scrollHeight}function ae(){const e=document.querySelector("#response-detail"),t=e?q(e).length:0,n=!!D();o.currentBtn&&(o.currentBtn.textContent=t>0?`Auto Isi Semester Ini (${t})`:"Auto Isi Semester Ini (0)"),o.badge&&(o.badge.classList.remove("is-warn","is-ok"),d.running?(o.badge.textContent="Berjalan...",o.badge.classList.add("is-warn")):n?o.badge.textContent="Modal aktif":e?t>0?(o.badge.textContent=`${t} belum diisi`,o.badge.classList.add("is-warn")):(o.badge.textContent="Semua terisi",o.badge.classList.add("is-ok")):(o.badge.textContent="Bukan KHS",o.badge.classList.add("is-warn")))}function C(){clearTimeout(d.refreshTimer),d.refreshTimer=setTimeout(ae,120)}function Ee(){const e=new MutationObserver(()=>{C()});e.observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style"]}),d.observer=e}function H(){d.abortController&&(d.abortController.abort(),d.abortController=null),clearTimeout(d.refreshTimer),d.observer&&(d.observer.disconnect(),d.observer=null),d.dragCleanup&&(d.dragCleanup(),d.dragCleanup=null),document.getElementById(i.PANEL_ID)?.remove(),document.getElementById(i.STYLE_ID)?.remove(),delete window.__cheatAisCleanup,delete window.cheatAis}window.__cheatAisCleanup=H,window.cheatAis={open:()=>P(!1),minimize:()=>P(!0),destroy:H},we(),ke(),Ee(),ae(),f("info","Panel siap. Pilih skala lalu klik Auto Isi.")})();
