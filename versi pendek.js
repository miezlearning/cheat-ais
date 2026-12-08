(()=>{"use strict";if(typeof window.__cheatAisCleanup=="function")try{window.__cheatAisCleanup()}catch(e){console.warn("[Cheat AIS] Gagal membersihkan instance lama:",e)}const r={PANEL_ID:"cheat-ais-panel",STYLE_ID:"cheat-ais-style",THEME_KEY:"cheatAisTheme",LOGO_URL:"https://ais.unmul.ac.id/img/ais_icon.png",SUBMIT_URL:"/mahasiswa/khs/simpan_kuisioner",DETAIL_PREFIX:"/mahasiswa/khs/detail/",BATCH_DELAY_MS:350,SCAN_DELAY_MS:150,REQUEST_TIMEOUT_MS:2e4,MAX_LOG_ITEMS:80},C={1:{label:"1",values:[1]},2:{label:"2",values:[2]},3:{label:"3",values:[3]},4:{label:"4",values:[4]},5:{label:"5",values:[5]},baik:{label:"Baik (4-5)",values:[4,5]},buruk:{label:"Buruk (1-3)",values:[1,2,3]},acak:{label:"Acak (1-5)",values:[1,2,3,4,5]}};class _e extends Error{constructor(t="Sesi login AIS sudah habis. Silakan login ulang lalu refresh halaman."){super(t),this.name="SessionExpiredError"}}const i={mode:"baik",tab:"batch",theme:Xe(),dryRun:!1,running:!1,minimized:!1,logOpen:!1,selectedIds:new Set,semesterStatus:new Map,activeSemesterHint:null,lastDetailEncryptedId:"",lastRenderSig:"",abortController:null,observer:null,dragCleanup:null,docClickCleanup:null,modalChangeCleanup:null,keydownCleanup:null,refreshTimer:null},a={modeButtons:[],tabButtons:[],checkboxes:new Map,statusTags:new Map};function Xe(){try{const e=window.localStorage?.getItem(r.THEME_KEY);if(e==="dark"||e==="light")return e}catch{}return document.body?.classList?.contains("dark-only")?"dark":"light"}function We(e){try{window.localStorage?.setItem(r.THEME_KEY,e)}catch{}}function Le(){const e=document.querySelector('meta[name="csrf-token"]');if(e&&e.content)return e.content.trim();const t=window.$?.ajaxSettings?.headers;if(t&&t["X-CSRF-TOKEN"])return String(t["X-CSRF-TOKEN"]).trim();const n=document.querySelector('input[name="_token"]');return n&&n.value?n.value.trim():""}function U(e,t){return new Promise((n,o)=>{if(t?.aborted){o(new DOMException("Dibatalkan","AbortError"));return}const s=setTimeout(()=>{t&&t.removeEventListener("abort",l),n()},e);function l(){clearTimeout(s),o(new DOMException("Dibatalkan","AbortError"))}t&&t.addEventListener("abort",l,{once:!0})})}function Se(e,t=r.REQUEST_TIMEOUT_MS){const n=new AbortController;let o=!1;const s=()=>n.abort();e&&(e.aborted?n.abort():e.addEventListener("abort",s,{once:!0}));const l=setTimeout(()=>{o=!0,n.abort()},t);return{signal:n.signal,didTimeout:()=>o,cleanup:()=>{clearTimeout(l),e&&e.removeEventListener("abort",s)}}}function Ne(e,t){try{if(e?.url){const o=new URL(e.url,window.location.origin).pathname;if(/\/login\/?$/i.test(o))return!0}}catch{}const n=String(t||"");return!!/<input[^>]+(?:name=["']password["']|type=["']password["'])/i.test(n)}async function Ce(e,t,n){const o={Accept:t,"X-Requested-With":"XMLHttpRequest"},s=Le();s&&(o["X-CSRF-TOKEN"]=s);const l=new Set([502,503,504]);let u;for(let d=0;d<=1;d++){if(n?.aborted)throw new DOMException("Dibatalkan","AbortError");const b=Se(n,r.REQUEST_TIMEOUT_MS);try{const c=await fetch(e,{method:"GET",credentials:"include",cache:"no-store",headers:o,signal:b.signal}),m=await c.text();if(Ne(c,m))throw new _e;if(!c.ok){const p=new Error(`HTTP ${c.status}${c.statusText?` ${c.statusText}`:""}`);throw p.status=c.status,p}return m}catch(c){if(c.name==="SessionExpiredError")throw c;if(b.didTimeout()){const p=new Error("Timeout (20 detik)");if(p.status=408,u=p,d===0&&!n?.aborted){await U(500,n);continue}throw p}if(c.name==="AbortError")throw c;if(u=c,d===0&&(c.status===void 0||l.has(c.status))){await U(500,n);continue}throw c}finally{b.cleanup()}}throw u}function ee(e,t=[]){if(typeof e=="string"){const n=e.trim();return/<\s*(div|form|table|tbody|tr|input|h[1-6])\b/i.test(n)&&t.push(n),t}if(Array.isArray(e)){for(const n of e)ee(n,t);return t}if(e&&typeof e=="object")for(const n of Object.values(e))ee(n,t);return t}function te(e){return new DOMParser().parseFromString(String(e||""),"text/html")}function De(e){const t=String(e||"").trim();if(t.startsWith("{")||t.startsWith("["))try{const n=JSON.parse(t);if(n&&typeof n.html=="string")return te(n.html);const o=ee(n);if(o.length>0)return te(o.join(`
`))}catch{}return te(t)}async function Ye(e,t){const n=new URL(e.url,window.location.origin);e.encryptedKuliahId&&n.searchParams.set("id",e.encryptedKuliahId);const o=await Ce(n.href,"application/json, text/javascript, */*; q=0.01",t);return De(o)}async function Pe(e,t){const n={},o=window.$?.ajaxSettings?.headers;if(o&&typeof o=="object")for(const[d,b]of Object.entries(o))typeof b=="string"&&b.trim()&&(n[d]=b.trim());n.Accept="application/json, text/javascript, */*; q=0.01",n["X-Requested-With"]="XMLHttpRequest";const s=Le();s&&(n["X-CSRF-TOKEN"]=s);const l=new URL(r.SUBMIT_URL,window.location.origin).href,u=Se(t,r.REQUEST_TIMEOUT_MS);try{const d=await fetch(l,{method:"POST",credentials:"include",headers:n,body:e,signal:u.signal}),b=await d.text();if(Ne(d,b))throw new _e;let c=null;try{c=JSON.parse(b)}catch{}if(!d.ok||!c||c.status!==!0){let m=c?.message;if(!m&&b){const h=b.match(/<title[^>]*>([^<]+)<\/title>/i),f=(h?h[1]:b.replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();f&&(m=f.slice(0,120))}const p=new Error(m?`${m} (HTTP ${d.status})`:`Gagal menyimpan kuesioner (HTTP ${d.status}).`);throw p.status=d.status,p}return c}catch(d){if(u.didTimeout()){const b=new Error("Timeout (20 detik)");throw b.status=408,b}throw d}finally{u.cleanup()}}function Ve(e){const n=(C[e]||C.baik).values;return String(n[Math.floor(Math.random()*n.length)])}function N(e,t){const n=e.querySelector(t);return n&&typeof n.value=="string"?n.value.trim():""}function ae(e){let t=Array.from(e.querySelectorAll('.form-check-input[type="radio"]'));t.length===0&&(t=Array.from(e.querySelectorAll('input[type="radio"][name^="respon"]')));const n=new Map;for(const o of t){const s=o.name||o.getAttribute("name");s&&(n.has(s)||n.set(s,[]),n.get(s).push(o))}return n}function Te(e){if(!e)return{answered:0,total:0};const t=ae(e);let n=0;for(const o of t.values())o.some(s=>s.checked)&&n++;return{answered:n,total:t.size}}function Me(e,t){const n=Ve(t);let o=e.find(s=>String(s.value).trim()===n&&!s.disabled);if(!o){const s=C[t]||C.baik,l=e.filter(u=>s.values.includes(parseInt(u.value,10))&&!u.disabled);l.length>0&&(o=l[Math.floor(Math.random()*l.length)])}return o||null}function Je(e,t,n=!1){const o=ae(e);if(o.size===0)return 0;let s=0;for(const l of o.values()){const u=l.find(b=>b.checked);if(n&&u)continue;const d=Me(l,t);d&&(d.checked=!0,d.dispatchEvent(new Event("input",{bubbles:!0})),d.dispatchEvent(new Event("change",{bubbles:!0})),s++)}return s}function Qe(e,t=""){const n=new FormData;for(const[o,s]of e)n.append(o,o==="kuliah_id"&&t?t:s);return n}function Be(e,t,n={}){const{updateDomChecked:o=!1,preserveChecked:s=!1,kuliahIdOverride:l=""}=n,u=N(e,"#kelas"),d=N(e,"#reg_pd"),b=N(e,"#semester"),c=N(e,"#nip"),m=N(e,"#kuliah_id"),p=l||m,h=N(e,'input[name="_token"]');if(!u||!d||!b||!c||!p)throw new Error("Data hidden kuesioner tidak lengkap (kelas/reg_pd/semester/nip/kuliah_id).");const f=ae(e);if(f.size===0)throw new Error("Pertanyaan radio kuesioner tidak ditemukan.");const y=[];let E=0;for(const[k,g]of f.entries()){const A=s?g.find(I=>I.checked):null,w=A||Me(g,t);w&&(o&&!A&&(w.checked=!0,w.dispatchEvent(new Event("input",{bubbles:!0})),w.dispatchEvent(new Event("change",{bubbles:!0}))),y.push([k,w.value]),E++)}if(E<f.size)throw new Error(`Hanya ${E}/${f.size} pertanyaan yang bisa terisi.`);y.push(["kelas_id",u]),y.push(["reg_pd_id",d]),y.push(["semester",b]),y.push(["nip",c]),y.push(["kuliah_id",p]),h&&y.push(["_token",h]);const L=(e.querySelector(".card-header h4, h4")?.textContent?.trim()||"").replace(/^Kuisioner\s*-\s*/i,"").trim();return{formData:Qe(y),pairs:y,identityKey:`${u}:${c}:${b}`,kuliahId:p,numericKuliahId:m,answered:E,totalQuestions:f.size,lecturerTitle:L}}async function Ze(e,t,n,o){const{encryptedKuliahId:s="",updateDomChecked:l=!1,preserveChecked:u=!1}=n,d=Be(e,t,{updateDomChecked:l,preserveChecked:u,kuliahIdOverride:s});return i.dryRun?{res:{status:!0,kuliah_id:d.numericKuliahId,simulated:!0},payload:d}:{res:await Pe(d.formData,o),payload:d}}function et(e){if(!e)return"Matakuliah";const n=e.querySelectorAll("td, th")[2];if(!n)return"Matakuliah";const o=n.cloneNode(!0);return o.querySelectorAll(".badge").forEach(l=>l.remove()),(o.textContent||"").replace(/\s+/g," ").trim()||"Matakuliah"}function G(e,t={}){if(!e)return[];const n=N(e,"#kuliah_id"),o=Array.from(e.querySelectorAll('a.kuisioner[href], a[href*="/mahasiswa/khs/kuisioner/"]')),s=new Set,l=[],u=new WeakMap,d=new WeakMap;for(const b of o){const c=b.closest("tr");c&&d.set(c,(d.get(c)||0)+1)}for(const b of o){const c=b.getAttribute("href");if(!c)continue;let m;try{m=new URL(c,window.location.origin).href}catch{continue}if(s.has(m))continue;s.add(m);const p=b.closest("tr"),h=p&&u.get(p)||0;p&&u.set(p,h+1);const f=p?Array.from(p.querySelectorAll(".badge.badge-primary, .badge")):[],y=p&&d.get(p)||0,E=p&&f.length===y&&f[h]?f[h].textContent.trim():`Dosen ${h+1}`,S=et(p);l.push({url:m,encryptedKuliahId:n,courseName:S,lecturerName:E,semesterLabel:t.semesterLabel||"",semesterKuliahId:t.semesterKuliahId||"",targetId:t.targetId||""})}return l}function Re(){const e=Array.from(document.querySelectorAll("#paginated-list li.inbox-data.lihat, li.inbox-data.lihat, li.lihat")),t=[],n=new Set;for(let o=0;o<e.length;o++){const s=e[o];let l=(s.dataset?.key||"").trim();if(!l){const f=s.querySelector('a[href*="/mahasiswa/khs/cetak/"]')?.getAttribute("href")||"",y="/mahasiswa/khs/cetak/",E=f.indexOf(y);E!==-1&&(l=f.slice(E+y.length).split(/[?#]/)[0])}if(!l||n.has(l))continue;n.add(l);const u=s.querySelector("div.email-data > span")?.textContent?.trim()||`Semester ${o+1}`,d=(s.id||"").replace(/^kuliah-/,""),b=new URL(`${r.DETAIL_PREFIX}${l}`,window.location.origin).href,c=Array.from(s.querySelectorAll(".email-data .badge")).map(f=>f.textContent.trim()),m=c.find(f=>/^SKS\s*:/i.test(f))||"",p=c.find(f=>/^IPS\s*:/i.test(f))||"",h=[m,p].filter(Boolean).join(" / ");t.push({id:`sem:${d||o}`,key:l,label:u,metaText:h,kuliahId:d,detailUrl:b,element:s})}return t}function H(){const e=[document.querySelector("#modal-xl.show"),document.querySelector(".bd-example-modal-xl.show"),document.querySelector(".modal.show")];for(const t of e){if(!t)continue;if(typeof window.getComputedStyle=="function"){const o=window.getComputedStyle(t);if(o&&(o.display==="none"||o.visibility==="hidden"))continue}if(t.querySelector('.form-kuisioner, input[name^="respon"]'))return t}return null}function tt(e){try{if(window.$&&typeof window.$(".bd-example-modal-xl").modal=="function"){window.$(".bd-example-modal-xl").modal("hide");return}if(window.$&&typeof window.$("#modal-xl").modal=="function"){window.$("#modal-xl").modal("hide");return}}catch{}const t=e?.querySelector('[data-bs-dismiss="modal"], [data-dismiss="modal"], .btn-close');t&&t.click()}function ze(e){return typeof window.confirm=="function"?window.confirm(e):!0}function F(e,t){if(typeof window.showToast=="function")try{window.showToast(e,t)}catch{}}function Ke(e){if(e){const n=document.getElementById(`kuliah-${e}`);if(n)return n.click(),!0}const t=document.querySelector("#paginated-list li.lihat.active, #paginated-list li.inbox-data.active");return t?(t.click(),!0):!1}function at(){const e=H();if(!e){x("warn","Modal kuesioner belum terbuka. Klik tombol Isi Kuisioner di tabel dulu.");return}const t=Je(e,i.mode,!1);if(t===0){x("error","Tidak ada pilihan radio kuesioner ditemukan di dalam modal.");return}R(),x("ok",`Form modal diisi (${t} soal) dengan skala: ${C[i.mode].label}.`)}function nt(){const e=H();if(!e){x("warn","Modal kuesioner tidak sedang terbuka.");return}const t=e.querySelectorAll('.form-check-input[type="radio"], input[type="radio"][name^="respon"]');let n=0;t.forEach(o=>{o.checked&&(o.checked=!1,o.dispatchEvent(new Event("change",{bubbles:!0})),n++)}),R(),x("info",`Reset modal selesai (${n} jawaban dihapus).`)}async function ot(){if(i.running)return;const e=H();if(!e){x("warn","Modal kuesioner belum terbuka.");return}if(!i.dryRun){const n=e.querySelector(".card-header h4, h4")?.textContent?.trim().replace(/^Kuisioner\s*-\s*/i,"")||"dosen ini",{answered:o,total:s}=Te(e);if(!ze(`Kirim kuesioner untuk ${n}?

${o} dari ${s} soal sudah kamu pilih dan tetap dipakai, sisanya diisi skala ${C[i.mode].label}.

Setelah terkirim, jawaban tidak bisa diubah lagi di AIS.`)){x("info","Kirim modal dibatalkan.");return}}X(!0),M(0,1,i.dryRun?"Simulasi modal...":"Mengirim modal...");const t=i.abortController.signal;try{const n=N(document.querySelector("#response-detail")||document,"#kuliah_id"),{res:o,payload:s}=await Ze(e,i.mode,{encryptedKuliahId:n,updateDomChecked:!i.dryRun,preserveChecked:!0},t),l=o.kuliah_id||s.numericKuliahId;o.simulated?(M(1,1,"Simulasi selesai"),x("info",`[SIMULASI] Modal siap kirim (${s.lecturerTitle||"Dosen"}, ${s.answered} soal). Tidak dikirim ke server.`)):(M(1,1,"Terkirim"),F("success","berhasil menginput kuisioner"),tt(e),Ke(l),x("ok",`Submit modal berhasil (${s.lecturerTitle||"Dosen"}, ${s.answered} soal).`))}catch(n){n.name==="AbortError"?x("warn","Submit dibatalkan."):(F("danger",n.message),x("error",`Gagal submit modal: ${n.message}`))}finally{X(!1),ce()}}function D(e,t,n="neutral"){i.semesterStatus.set(e,{text:t,tone:n});const o=a.statusTags.get(e);o&&(o.textContent=t,o.dataset.tone=n)}async function rt(){if(i.running)return;if(i.selectedIds.size===0){x("warn","Pilih minimal satu semester terlebih dahulu.");return}X(!0),ie(!0);const e=i.abortController.signal,t=Re(),n=new Map(t.map(m=>[m.id,m])),o=[],s=new Set,l=new Map,u=Array.from(i.selectedIds),d=i.selectedIds.has("__current__"),b=i.activeSemesterHint?.kuliahId?`sem:${i.activeSemesterHint.kuliahId}`:"",c=d?N(document.querySelector("#response-detail")||document,"#kuliah_id"):"";x("info",`Menyiapkan ${u.length} target semester (skala: ${C[i.mode].label})...`);try{for(let k=0;k<u.length&&!e.aborted;k++){const g=u[k];if(g==="__current__"){const w=document.querySelector("#response-detail"),I=i.activeSemesterHint?.label||"Semester Terbuka",P=w?G(w,{semesterLabel:I,semesterKuliahId:i.activeSemesterHint?.kuliahId||"",targetId:g}):[];let $=0;for(const v of P)s.has(v.url)||(s.add(v.url),o.push(v),$++);l.set(g,{total:$,ok:0,fail:0}),D(g,$>0?`${$} siap`:"0 tersisa",$>0?"warn":"ok");continue}if(d&&b&&g===b){D(g,"Diwakili aktif","info");continue}const A=n.get(g);if(A){M(k,u.length,`Scan ${A.label}`),D(g,"Memindai...","info");try{const w=await Ce(A.detailUrl,"text/html, */*; q=0.01",e),I=De(w),P=N(I,"#kuliah_id");if(d&&c&&P===c){D(g,"Diwakili aktif","info");continue}const $=G(I,{semesterLabel:A.label,semesterKuliahId:A.kuliahId,targetId:g});let v=0;for(const B of $)s.has(B.url)||(s.add(B.url),o.push(B),v++);l.set(g,{total:v,ok:0,fail:0}),D(g,v>0?`${v} siap`:"0 tersisa",v>0?"warn":"ok"),x("info",`${A.label}: ${v} kuesioner belum diisi.`)}catch(w){if(w.name==="SessionExpiredError"||w.name==="AbortError")throw w;D(g,w.status?`HTTP ${w.status}`:"Gagal","error"),x("error",`Gagal membuka ${A.label}: ${w.message}`)}k<u.length-1&&!e.aborted&&await U(r.SCAN_DELAY_MS,e).catch(()=>{})}}if(e.aborted){x("warn","Proses dihentikan oleh pengguna.");return}if(o.length===0){M(1,1,"Tidak ada antrian"),x("ok","Tidak ada kuesioner tersisa pada semester yang dipilih.");return}let m=0,p=0,h=0,f="",y="";const E=i.dryRun,S=new Set;if(!E&&!ze(`Kirim hingga ${o.length} kuesioner dengan skala ${C[i.mode].label}?

Data yang sudah terkirim tidak bisa diubah lagi di AIS.`)){M(0,1,"Dibatalkan"),x("warn","Dibatalkan sebelum mengirim. Tidak ada data yang dikirim.");return}x("info",E?`[SIMULASI] Memvalidasi ${o.length} kuesioner tanpa mengirim ke server...`:`Mulai mengisi ${o.length} kuesioner secara otomatis...`);for(let k=0;k<o.length&&!e.aborted;k++){const g=o[k],A=g.semesterLabel?`[${g.semesterLabel}] `:"";M(k,o.length,`${k+1}/${o.length} ${g.lecturerName}`);try{const w=await Ye(g,e),I=Be(w,i.mode,{updateDomChecked:!1,preserveChecked:!1,kuliahIdOverride:g.encryptedKuliahId});if(S.has(I.identityKey)){h++;const T=l.get(g.targetId);T&&(T.ok++,T.ok+T.fail>=T.total&&D(g.targetId,E?"Simulasi ok":"Selesai","ok")),x("info",`${A}${g.courseName} / ${I.lecturerTitle||g.lecturerName}: sudah ada di antrian, dilewati.`),M(k+1,o.length,`${k+1}/${o.length} selesai`);continue}S.add(I.identityKey);let P,$=I;E?P={status:!0,kuliah_id:$.numericKuliahId,simulated:!0}:P=await Pe($.formData,e),m++,f=String(P.kuliah_id||$.numericKuliahId||g.semesterKuliahId||""),g.targetId==="__current__"&&(y=f);const v=l.get(g.targetId);if(v)if(v.ok++,v.ok+v.fail>=v.total){const T=E?v.fail===0?"Simulasi ok":`${v.ok}/${v.total} sim`:v.fail===0?"Selesai":`${v.ok}/${v.total} ok`;D(g.targetId,T,v.fail===0?"ok":"warn")}else D(g.targetId,`${v.ok}/${v.total}`,"info");const B=$.lecturerTitle||g.lecturerName;x(E?"info":"ok",`${E?"[SIMULASI] ":""}${A}${g.courseName} / ${B} (${$.answered} soal)`)}catch(w){if(w.name==="SessionExpiredError"){x("error",w.message),F("danger",w.message);break}if(w.name==="AbortError"){x("warn",`Dihentikan pada item ${k+1}/${o.length}.`);break}p++;const I=l.get(g.targetId);I&&(I.fail++,I.ok+I.fail>=I.total&&D(g.targetId,`${I.ok}/${I.total} ok`,"error")),x("error",`${A}${g.courseName} / ${g.lecturerName}: ${w.message}`)}M(k+1,o.length,`${k+1}/${o.length} selesai`),k<o.length-1&&!e.aborted&&await U(r.BATCH_DELAY_MS,e).catch(()=>{})}m>0&&!E&&(Ke(y||f),F("success",`${m} kuisioner berhasil diisi otomatis`));const L=h>0?`, ${h} duplikat dilewati`:"";x(p===0?"ok":"warn",E?`Simulasi selesai: ${m} siap kirim, ${p} gagal${L}. Tidak ada data dikirim ke server.`:`Selesai: ${m} berhasil, ${p} gagal${L} dari ${o.length} kuesioner.`)}catch(m){m.name==="SessionExpiredError"?(x("error",m.message),F("danger",m.message)):m.name==="AbortError"?x("warn","Proses dihentikan oleh pengguna."):x("error",`Error: ${m.message}`)}finally{X(!1),ce()}}function it(){!i.running||!i.abortController||(i.abortController.abort(),x("warn","Menghentikan proses..."))}function O(e,t=15){const n="http://www.w3.org/2000/svg",o=document.createElementNS(n,"svg");o.setAttribute("width",String(t)),o.setAttribute("height",String(t)),o.setAttribute("viewBox","0 0 24 24"),o.setAttribute("fill","none"),o.setAttribute("stroke","currentColor"),o.setAttribute("stroke-width","2"),o.setAttribute("stroke-linecap","round"),o.setAttribute("stroke-linejoin","round"),o.setAttribute("aria-hidden","true");const s=Array.isArray(e)?e:[e];for(const l of s){const u=document.createElementNS(n,"path");u.setAttribute("d",l),o.appendChild(u)}return o}function st(){document.getElementById(r.STYLE_ID)?.remove();const e=document.createElement("style");e.id=r.STYLE_ID,e.textContent=`
            #${r.PANEL_ID} {
                --ca-bg: #ffffff;
                --ca-surface: #F5F6F9;
                --ca-surface-alt: #EEF1F6;
                --ca-border: #ECF3FA;
                --ca-border-strong: #d5dde8;
                --ca-text: #2F2F3B;
                --ca-text-muted: #52526C;
                --ca-accent: #174ea6;
                --ca-accent-hover: #123e85;
                --ca-accent-soft: #e1edff;
                --ca-accent-text: #13418c;
                --ca-ok-bg: #e6f7ee;
                --ca-ok-text: #006832;
                --ca-warn-bg: #fff4de;
                --ca-warn-text: #7c4a00;
                --ca-err-bg: #fdecec;
                --ca-err-text: #8f1c14;
                --ca-danger: #ab2319;
                --ca-danger-hover: #8f1c14;
                --ca-log-bg: #F5F6F9;
                --ca-shadow: 0 12px 32px rgba(47, 47, 59, 0.16);

                position: fixed;
                right: 16px;
                bottom: 16px;
                width: min(376px, calc(100vw - 20px));
                max-height: calc(100vh - 32px);
                display: flex;
                flex-direction: column;
                background: var(--ca-bg);
                color: var(--ca-text);
                border: 1px solid var(--ca-border-strong);
                border-radius: 10px;
                box-shadow: var(--ca-shadow);
                font-family: "Rubik", "Roboto", system-ui, -apple-system, sans-serif;
                font-size: 13px;
                line-height: 1.45;
                z-index: 99999;
                overflow: hidden;
                box-sizing: border-box;
            }
            #${r.PANEL_ID}[data-theme="dark"] {
                --ca-bg: #262932;
                --ca-surface: #1d1e26;
                --ca-surface-alt: #2e3543;
                --ca-border: #374558;
                --ca-border-strong: #475569;
                --ca-text: #eef1f6;
                --ca-text-muted: #a7b1c2;
                --ca-accent: #1a73e8;
                --ca-accent-hover: #155db8;
                --ca-accent-soft: #2e3543;
                --ca-accent-text: #93c5fd;
                --ca-ok-bg: rgba(0, 155, 76, 0.22);
                --ca-ok-text: #6ee7b7;
                --ca-warn-bg: rgba(250, 156, 5, 0.18);
                --ca-warn-text: #fcd34d;
                --ca-err-bg: rgba(220, 38, 38, 0.2);
                --ca-err-text: #fca5a5;
                --ca-danger: #dc2626;
                --ca-danger-hover: #b91c1c;
                --ca-log-bg: #1d1e26;
                --ca-shadow: 0 16px 38px rgba(0, 0, 0, 0.45);
            }
            #${r.PANEL_ID} *,
            #${r.PANEL_ID} *::before,
            #${r.PANEL_ID} *::after {
                box-sizing: border-box;
            }
            #${r.PANEL_ID} [hidden] {
                display: none !important;
            }
            #${r.PANEL_ID} button,
            #${r.PANEL_ID} input[type="checkbox"],
            #${r.PANEL_ID} label {
                cursor: pointer;
            }
            #${r.PANEL_ID} button:disabled,
            #${r.PANEL_ID} input:disabled {
                cursor: not-allowed;
                opacity: 0.5;
            }
            #${r.PANEL_ID} button:focus-visible,
            #${r.PANEL_ID} input:focus-visible {
                outline: 2px solid var(--ca-accent);
                outline-offset: 2px;
            }
            #${r.PANEL_ID}.is-minimized {
                width: auto;
                max-height: none;
            }
            #${r.PANEL_ID} .ca-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 10px 12px;
                background: var(--ca-surface);
                border-bottom: 1px solid var(--ca-border-strong);
                cursor: grab;
                user-select: none;
            }
            #${r.PANEL_ID} .ca-header:active {
                cursor: grabbing;
            }
            #${r.PANEL_ID}.is-minimized .ca-header {
                border-bottom: none;
                cursor: pointer;
            }
            #${r.PANEL_ID} .ca-brand {
                display: flex;
                align-items: center;
                gap: 9px;
                min-width: 0;
            }
            #${r.PANEL_ID} .ca-logo {
                width: 28px;
                height: 28px;
                border-radius: 6px;
                background: var(--ca-bg);
                border: 1px solid var(--ca-border-strong);
                display: grid;
                place-items: center;
                padding: 2px;
                flex-shrink: 0;
            }
            #${r.PANEL_ID} .ca-logo img {
                width: 16px;
                height: 22px;
                object-fit: contain;
                display: block;
            }
            #${r.PANEL_ID} .ca-logo.is-fallback {
                background: var(--ca-accent);
                border-color: var(--ca-accent);
                color: #ffffff;
                font-weight: 700;
                font-size: 10.5px;
                letter-spacing: 0.02em;
            }
            #${r.PANEL_ID} .ca-title-group {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${r.PANEL_ID} .ca-title-row {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            #${r.PANEL_ID} .ca-title {
                font-weight: 700;
                font-size: 13.5px;
                color: var(--ca-text);
                white-space: nowrap;
            }
            #${r.PANEL_ID} .ca-ver {
                font-size: 10.5px;
                font-weight: 600;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${r.PANEL_ID} .ca-subtitle {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 11.5px;
                color: var(--ca-text-muted);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${r.PANEL_ID} .ca-win-actions {
                display: flex;
                align-items: center;
                gap: 4px;
                flex-shrink: 0;
            }
            #${r.PANEL_ID} .ca-icon-btn {
                width: 28px;
                height: 28px;
                border: 1px solid var(--ca-border-strong);
                border-radius: 6px;
                background: var(--ca-bg);
                color: var(--ca-text-muted);
                display: grid;
                place-items: center;
                padding: 0;
                transition: background-color 0.15s, color 0.15s, border-color 0.15s;
            }
            #${r.PANEL_ID} .ca-icon-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${r.PANEL_ID} .ca-tabs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 5px;
                padding: 8px 12px 0;
                background: var(--ca-bg);
            }
            #${r.PANEL_ID}.is-minimized .ca-tabs,
            #${r.PANEL_ID}.is-minimized .ca-body {
                display: none;
            }
            #${r.PANEL_ID} .ca-tab-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s, border-color 0.15s;
            }
            #${r.PANEL_ID} .ca-tab-btn:hover:not(:disabled) {
                color: var(--ca-text);
                background: var(--ca-surface-alt);
            }
            #${r.PANEL_ID} .ca-tab-btn.is-active {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
                border-color: var(--ca-accent);
            }
            #${r.PANEL_ID} .ca-body {
                padding: 12px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            #${r.PANEL_ID} .ca-panel-section {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${r.PANEL_ID} .ca-section-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            #${r.PANEL_ID} .ca-section-label {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
            }
            #${r.PANEL_ID} .ca-quick-links {
                display: flex;
                gap: 4px;
            }
            #${r.PANEL_ID} .ca-link-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 3px 8px;
                font-size: 11px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s;
            }
            #${r.PANEL_ID} .ca-link-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${r.PANEL_ID} .ca-sem-list {
                max-height: 164px;
                overflow-y: auto;
                border: 1px solid var(--ca-border-strong);
                border-radius: 8px;
                background: var(--ca-surface);
                padding: 4px;
                display: flex;
                flex-direction: column;
                gap: 3px;
            }
            #${r.PANEL_ID} .ca-sem-item {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 6px 8px;
                border-radius: 6px;
                border: 1px solid transparent;
                margin: 0;
                transition: background-color 0.12s, border-color 0.12s;
            }
            #${r.PANEL_ID} .ca-sem-item:hover {
                background: var(--ca-bg);
                border-color: var(--ca-border-strong);
            }
            #${r.PANEL_ID} .ca-sem-item.is-checked {
                background: var(--ca-bg);
                border-color: var(--ca-accent);
            }
            #${r.PANEL_ID} .ca-sem-left {
                display: flex;
                align-items: flex-start;
                gap: 8px;
                min-width: 0;
                flex: 1;
            }
            #${r.PANEL_ID} .ca-sem-left input[type="checkbox"] {
                margin-top: 2px;
                width: 15px;
                height: 15px;
                accent-color: var(--ca-accent);
                flex-shrink: 0;
            }
            #${r.PANEL_ID} .ca-sem-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${r.PANEL_ID} .ca-sem-name {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${r.PANEL_ID} .ca-sem-meta {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 10.5px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${r.PANEL_ID} .ca-tag {
                font-size: 10.5px;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 5px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
                background: var(--ca-surface-alt);
                color: var(--ca-text-muted);
            }
            #${r.PANEL_ID} .ca-tag[data-tone="ok"] {
                background: var(--ca-ok-bg);
                color: var(--ca-ok-text);
            }
            #${r.PANEL_ID} .ca-tag[data-tone="warn"] {
                background: var(--ca-warn-bg);
                color: var(--ca-warn-text);
            }
            #${r.PANEL_ID} .ca-tag[data-tone="error"] {
                background: var(--ca-err-bg);
                color: var(--ca-err-text);
            }
            #${r.PANEL_ID} .ca-tag[data-tone="info"] {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
            }
            #${r.PANEL_ID} .ca-scale-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
            }
            #${r.PANEL_ID} .ca-preset-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 5px;
            }
            #${r.PANEL_ID} .ca-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, border-color 0.15s, color 0.15s;
            }
            #${r.PANEL_ID} .ca-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
            }
            #${r.PANEL_ID} .ca-btn.is-active {
                background: var(--ca-accent-soft);
                border-color: var(--ca-accent);
                color: var(--ca-accent-text);
            }
            #${r.PANEL_ID} .ca-btn-primary {
                background: var(--ca-accent);
                border-color: var(--ca-accent);
                color: #ffffff;
            }
            #${r.PANEL_ID} .ca-btn-primary:hover:not(:disabled) {
                background: var(--ca-accent-hover);
                border-color: var(--ca-accent-hover);
            }
            #${r.PANEL_ID} .ca-btn-primary.is-sim {
                background: #a15600;
                border-color: #a15600;
                color: #ffffff;
            }
            #${r.PANEL_ID} .ca-btn-primary.is-sim:hover:not(:disabled) {
                background: #874700;
                border-color: #874700;
            }
            #${r.PANEL_ID}[data-theme="dark"] .ca-btn-primary.is-sim {
                background: #f59e0b;
                border-color: #f59e0b;
                color: #1d1e26;
            }
            #${r.PANEL_ID}[data-theme="dark"] .ca-btn-primary.is-sim:hover:not(:disabled) {
                background: #d97706;
                border-color: #d97706;
            }
            #${r.PANEL_ID} .ca-btn-danger {
                background: var(--ca-danger);
                border-color: var(--ca-danger);
                color: #ffffff;
            }
            #${r.PANEL_ID} .ca-btn-danger:hover:not(:disabled) {
                background: var(--ca-danger-hover);
                border-color: var(--ca-danger-hover);
            }
            #${r.PANEL_ID} .ca-sim-card {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 10px;
                padding: 8px 10px;
                border: 1px solid var(--ca-border-strong);
                border-radius: 8px;
                background: var(--ca-surface);
                margin: 0;
                transition: background-color 0.15s, border-color 0.15s;
            }
            #${r.PANEL_ID} .ca-sim-card.is-active {
                background: var(--ca-warn-bg);
                border-color: #d97706;
            }
            #${r.PANEL_ID} .ca-sim-info {
                display: flex;
                flex-direction: column;
                gap: 2px;
                min-width: 0;
                flex: 1;
            }
            #${r.PANEL_ID} .ca-sim-head {
                display: flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }
            #${r.PANEL_ID} .ca-sim-title {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
            }
            #${r.PANEL_ID} .ca-sim-pill {
                font-size: 10px;
                font-weight: 700;
                padding: 1px 6px;
                border-radius: 4px;
                background: var(--ca-surface-alt);
                color: var(--ca-text-muted);
            }
            #${r.PANEL_ID} .ca-sim-card.is-active .ca-sim-pill {
                background: rgba(161, 86, 0, 0.14);
                color: var(--ca-warn-text);
            }
            #${r.PANEL_ID} .ca-sim-desc {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 11px;
                color: var(--ca-text-muted);
                line-height: 1.35;
            }
            #${r.PANEL_ID} .ca-sim-card.is-active .ca-sim-desc {
                color: var(--ca-warn-text);
            }
            #${r.PANEL_ID} .ca-sim-card input[type="checkbox"] {
                width: 16px;
                height: 16px;
                accent-color: #d97706;
                flex-shrink: 0;
            }
            #${r.PANEL_ID} .ca-action-bar {
                display: flex;
                gap: 6px;
            }
            #${r.PANEL_ID} .ca-action-bar .ca-btn-primary {
                flex: 1;
            }
            #${r.PANEL_ID} .ca-progress-box {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            #${r.PANEL_ID} .ca-progress-track {
                height: 6px;
                background: var(--ca-surface-alt);
                border-radius: 999px;
                overflow: hidden;
            }
            #${r.PANEL_ID} .ca-progress-fill {
                height: 100%;
                width: 0%;
                background: var(--ca-accent);
                transition: width 0.2s ease;
            }
            #${r.PANEL_ID} .ca-progress-meta {
                display: flex;
                justify-content: space-between;
                font-size: 11px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
                gap: 8px;
            }
            #${r.PANEL_ID} .ca-progress-label {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${r.PANEL_ID} .ca-log-wrap {
                border-top: 1px solid var(--ca-border);
                padding-top: 8px;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${r.PANEL_ID} .ca-log-box {
                max-height: 120px;
                overflow-y: auto;
                background: var(--ca-log-bg);
                border: 1px solid var(--ca-border-strong);
                border-radius: 6px;
                padding: 6px 8px;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
            }
            #${r.PANEL_ID} .ca-log-box[hidden] {
                display: none;
            }
            #${r.PANEL_ID} .ca-log-item {
                padding: 2px 0;
                border-bottom: 1px dashed var(--ca-border);
                word-break: break-word;
            }
            #${r.PANEL_ID} .ca-log-item:last-child {
                border-bottom: none;
            }
            #${r.PANEL_ID} .ca-log-ok { color: var(--ca-ok-text); }
            #${r.PANEL_ID} .ca-log-warn { color: var(--ca-warn-text); }
            #${r.PANEL_ID} .ca-log-error { color: var(--ca-err-text); }
            #${r.PANEL_ID} .ca-log-info { color: var(--ca-text-muted); }
            #${r.PANEL_ID} .ca-empty {
                padding: 10px;
                border: 1px dashed var(--ca-border-strong);
                border-radius: 6px;
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                font-size: 12px;
            }
            #${r.PANEL_ID} .ca-modal-meta {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                font-variant-numeric: tabular-nums;
            }
            #${r.PANEL_ID} .ca-modal-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
            }
            #${r.PANEL_ID} .ca-modal-grid .ca-btn-reset {
                grid-column: span 2;
            }
            @media (prefers-reduced-motion: reduce) {
                #${r.PANEL_ID} * {
                    transition: none !important;
                }
            }
        `,document.head.appendChild(e)}function _(e,t,n,o={}){const s=document.createElement("button");s.type="button",s.className=t,s.textContent=e;for(const[l,u]of Object.entries(o))s.dataset[l]=u;return s.addEventListener("click",n),s}function ct(){const e=document.createElement("div");e.className="ca-panel-section";const t=document.createElement("div");t.className="ca-section-head";const n=document.createElement("span");n.className="ca-section-label",n.textContent="Skala Penilaian",t.appendChild(n);const o=document.createElement("div");o.className="ca-scale-grid";for(const l of["1","2","3","4","5"]){const u=_(l,"ca-btn",()=>oe(l),{mode:l});a.modeButtons.push(u),o.appendChild(u)}const s=document.createElement("div");s.className="ca-preset-grid";for(const[l,u]of[["baik","Baik (4-5)"],["buruk","Buruk (1-3)"],["acak","Acak (1-5)"]]){const d=_(u,"ca-btn",()=>oe(l),{mode:l});a.modeButtons.push(d),s.appendChild(d)}return e.append(t,o,s),e}function lt(){document.getElementById(r.PANEL_ID)?.remove(),a.modeButtons=[],a.tabButtons=[],a.checkboxes.clear(),a.statusTags.clear(),i.lastRenderSig="";const e=document.createElement("div");e.id=r.PANEL_ID,e.dataset.theme=i.theme;const t=document.createElement("div");t.className="ca-header";const n=document.createElement("div");n.className="ca-brand";const o=document.createElement("div");o.className="ca-logo";const s=document.createElement("img");s.src=r.LOGO_URL,s.alt="Logo AIS Unmul",s.width=16,s.height=22,s.addEventListener("error",()=>{o.classList.add("is-fallback"),o.textContent="AIS"}),o.appendChild(s);const l=document.createElement("div");l.className="ca-title-group";const u=document.createElement("div");u.className="ca-title-row";const d=document.createElement("span");d.className="ca-title",d.textContent="Cheat AIS";const b=document.createElement("span");b.className="ca-ver",b.textContent="v2.2",u.append(d,b);const c=document.createElement("span");c.className="ca-subtitle",c.textContent="Memeriksa halaman...",a.subtitle=c,l.append(u,c),n.append(o,l);const m=document.createElement("div");m.className="ca-win-actions";const p=document.createElement("button");p.type="button",p.className="ca-icon-btn",p.setAttribute("aria-label","Ganti tema terang atau gelap"),p.title="Ganti tema Light / Dark",p.addEventListener("click",dt),a.themeBtn=p;const h=document.createElement("button");h.type="button",h.className="ca-icon-btn",h.setAttribute("aria-label","Perkecil panel"),h.title="Minimize / Buka",h.appendChild(O("M5 12h14")),h.addEventListener("click",()=>j()),a.minBtn=h;const f=document.createElement("button");f.type="button",f.className="ca-icon-btn",f.setAttribute("aria-label","Tutup panel"),f.title="Tutup panel",f.appendChild(O(["M18 6L6 18","M6 6l12 12"])),f.addEventListener("click",le),m.append(p,h,f),t.append(n,m);const y=document.createElement("div");y.className="ca-tabs";const E=_("Auto Batch","ca-tab-btn",()=>ne("batch"),{tab:"batch"}),S=_("Modal Manual","ca-tab-btn",()=>ne("modal"),{tab:"modal"});a.tabButtons.push(E,S),y.append(E,S);const L=document.createElement("div");L.className="ca-body";const k=document.createElement("div");k.className="ca-panel-section",k.style.gap="12px",a.batchView=k;const g=document.createElement("div");g.className="ca-panel-section";const A=document.createElement("div");A.className="ca-section-head";const w=document.createElement("span");w.className="ca-section-label",w.textContent="Pilih Semester";const I=document.createElement("div");I.className="ca-quick-links";const P=_("Aktif","ca-link-btn",mt),$=_("Semua","ca-link-btn",pt),v=_("Bersih","ca-link-btn",ft);a.quickBtns=[P,$,v],I.append(P,$,v),A.append(w,I);const B=document.createElement("div");B.className="ca-sem-list",a.semList=B,g.append(A,B);const T=ct();a.batchScaleMount=T;const de=document.createElement("div");de.className="ca-action-bar";const Oe=_("Jalankan (0 semester)","ca-btn ca-btn-primary",rt),ue=_("Stop","ca-btn ca-btn-danger",it);ue.hidden=!0,a.runBtn=Oe,a.stopBtn=ue,de.append(Oe,ue);const me=document.createElement("div");me.className="ca-progress-box";const pe=document.createElement("div");pe.className="ca-progress-track";const fe=document.createElement("div");fe.className="ca-progress-fill",pe.appendChild(fe),a.progressFill=fe;const be=document.createElement("div");be.className="ca-progress-meta";const W=document.createElement("span");W.className="ca-progress-label",W.textContent="Siap dijalankan";const ge=document.createElement("span");ge.textContent="0%",a.progressLabel=W,a.progressPct=ge,be.append(W,ge),me.append(pe,be);const Y=document.createElement("label");Y.className="ca-sim-card";const he=document.createElement("div");he.className="ca-sim-info";const ke=document.createElement("div");ke.className="ca-sim-head";const xe=document.createElement("span");xe.className="ca-sim-title",xe.textContent="Mode Simulasi";const V=document.createElement("span");V.className="ca-sim-pill",V.textContent="Mati",ke.append(xe,V);const J=document.createElement("span");J.className="ca-sim-desc",J.textContent="Biarkan mati untuk isi beneran. Nyalakan kalau cuma mau tes.",he.append(ke,J);const K=document.createElement("input");K.type="checkbox",K.checked=i.dryRun,K.addEventListener("change",()=>{i.dryRun=K.checked,Fe(),z(),R()}),Y.append(he,K),a.simCard=Y,a.simPill=V,a.simDesc=J,a.simCheckbox=K;const we=document.createElement("div");we.className="ca-log-wrap";const ve=document.createElement("div");ve.className="ca-section-head";const Ee=_("Log Aktivitas (0)","ca-link-btn",()=>ie(!i.logOpen));Ee.setAttribute("aria-expanded","false");const kt=_("Hapus Log","ca-link-btn",ut);a.logToggle=Ee,ve.append(Ee,kt);const Q=document.createElement("div");Q.className="ca-log-box",Q.hidden=!0,a.logBox=Q,we.append(ve,Q),k.append(g,T,de,me,Y,we);const q=document.createElement("div");q.className="ca-panel-section",q.style.gap="12px",q.hidden=!0,a.modalView=q;const Z=document.createElement("div");Z.className="ca-empty",Z.textContent="Belum ada modal kuesioner terbuka. Klik tombol Isi Kuisioner di tabel jika ingin isi manual.",a.modalStatusBox=Z;const ye=document.createElement("div");ye.className="ca-modal-meta";const Ie=document.createElement("span");Ie.textContent="Skala: Baik (4-5)";const Ae=document.createElement("span");Ae.textContent="Terisi: 0 / 0",a.modalScaleNote=Ie,a.modalProgressNote=Ae,ye.append(Ie,Ae);const $e=document.createElement("div");$e.className="ca-modal-grid";const je=_("Isi 35 Soal","ca-btn",at),Ue=_("Isi Sisa & Kirim","ca-btn ca-btn-primary",ot),Ge=_("Reset Jawaban","ca-btn ca-btn-reset",nt);a.fillBtn=je,a.submitModalBtn=Ue,a.resetBtn=Ge,$e.append(je,Ue,Ge),q.append(Z,ye,$e),L.append(k,q),e.append(t,y,L),document.body.appendChild(e),a.panel=e,a.header=t,qe(),Fe(),oe(i.mode),ne(i.tab),He(!0),gt(e,t),ht()}function qe(){a.themeBtn&&a.themeBtn.replaceChildren(i.theme==="dark"?O(["M12 3v2","M12 19v2","M4.93 4.93l1.41 1.41","M17.66 17.66l1.41 1.41","M3 12h2","M19 12h2","M4.93 19.07l1.41-1.41","M17.66 6.34l1.41-1.41","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]):O("M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"))}function dt(){i.theme=i.theme==="dark"?"light":"dark",a.panel&&(a.panel.dataset.theme=i.theme),We(i.theme),qe()}function ne(e){i.tab=e==="modal"?"modal":"batch";for(const t of a.tabButtons)t.classList.toggle("is-active",t.dataset.tab===i.tab);a.batchView&&(a.batchView.hidden=i.tab!=="batch"),a.modalView&&(a.modalView.hidden=i.tab!=="modal")}function oe(e){if(C[e]){i.mode=e;for(const t of a.modeButtons)t.classList.toggle("is-active",t.dataset.mode===e);a.modalScaleNote&&(a.modalScaleNote.textContent=`Skala: ${C[e].label}`)}}function re(){const e=a.panel;if(!e||!e.style.left)return;const t=e.getBoundingClientRect(),n=Math.max(0,window.innerWidth-t.width),o=Math.max(0,window.innerHeight-t.height);e.style.left=`${Math.min(Math.max(0,t.left),n)}px`,e.style.top=`${Math.min(Math.max(0,t.top),o)}px`}function j(e){i.minimized=typeof e=="boolean"?e:!i.minimized,a.panel?.classList.toggle("is-minimized",i.minimized),re(),a.minBtn&&(a.minBtn.setAttribute("aria-label",i.minimized?"Buka panel":"Perkecil panel"),a.minBtn.replaceChildren(O(i.minimized?"M4 12h16M12 4v16":"M5 12h14")))}function ie(e){i.logOpen=!!e,a.logBox&&(a.logBox.hidden=!i.logOpen),a.logToggle&&a.logToggle.setAttribute("aria-expanded",String(i.logOpen))}function x(e,t){if(!a.logBox)return;const n=document.createElement("div");n.className=`ca-log-item ca-log-${e}`;const o=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"});for(n.textContent=`[${o}] ${t}`,a.logBox.appendChild(n);a.logBox.children.length>r.MAX_LOG_ITEMS;)a.logBox.removeChild(a.logBox.firstChild);a.logBox.scrollTop=a.logBox.scrollHeight,a.logToggle&&(a.logToggle.textContent=`Log Aktivitas (${a.logBox.children.length})`),e==="error"&&ie(!0)}function ut(){a.logBox&&(a.logBox.textContent="",a.logToggle&&(a.logToggle.textContent="Log Aktivitas (0)"))}function X(e){i.running=e,i.abortController=e?new AbortController:null,a.runBtn&&(a.runBtn.disabled=e||i.selectedIds.size===0),a.stopBtn&&(a.stopBtn.hidden=!e,a.stopBtn.disabled=!e);for(const n of a.quickBtns||[])n.disabled=e;for(const n of a.checkboxes.values())n.disabled=e;a.simCheckbox&&(a.simCheckbox.disabled=e);const t=!H();a.fillBtn&&(a.fillBtn.disabled=e||t),a.submitModalBtn&&(a.submitModalBtn.disabled=e||t),a.resetBtn&&(a.resetBtn.disabled=e||t),R()}function M(e,t,n){const o=t>0?Math.round(e/t*100):0,s=Math.min(100,Math.max(0,o));a.progressFill&&(a.progressFill.style.width=`${s}%`),a.progressLabel&&(a.progressLabel.textContent=n||"Siap"),a.progressPct&&(a.progressPct.textContent=`${s}%`)}function He(e=!1){if(!a.semList)return;const t=document.querySelector("#response-detail"),n=t?N(t,"#kuliah_id"):"";n&&n!==i.lastDetailEncryptedId&&(i.lastDetailEncryptedId&&i.semesterStatus.delete("__current__"),i.lastDetailEncryptedId=n);const o=t?G(t).length:0,s=Re(),l=[t?"1":"0",n,o,i.activeSemesterHint?.label||"",s.map(c=>c.id).join(",")].join("|");if(!e&&l===i.lastRenderSig){z();return}i.lastRenderSig=l,e&&o>0&&i.selectedIds.add("__current__");const u=a.semList.scrollTop;a.semList.textContent="",a.checkboxes.clear(),a.statusTags.clear();const d=[];if(t){const c=i.activeSemesterHint?.label?`Sedang dibuka: ${i.activeSemesterHint.label}`:"Semester sedang dibuka";d.push({id:"__current__",title:c,meta:"Langsung dari tabel KHS aktif",defaultTag:o>0?`${o} siap`:"0 tersisa",defaultTone:o>0?"warn":"ok"})}for(const c of s)d.push({id:c.id,title:c.label,meta:c.metaText||"Daftar semester KHS",defaultTag:"Siap scan",defaultTone:"neutral"});const b=new Set(d.map(c=>c.id));for(const c of Array.from(i.selectedIds))b.has(c)||i.selectedIds.delete(c);if(d.length===0){const c=document.createElement("div");c.className="ca-empty",c.textContent="Daftar semester tidak ditemukan. Pastikan kamu berada di halaman /mahasiswa/khs.",a.semList.appendChild(c),z();return}for(const c of d){const m=document.createElement("label");m.className="ca-sem-item";const p=i.selectedIds.has(c.id);p&&m.classList.add("is-checked");const h=document.createElement("div");h.className="ca-sem-left";const f=document.createElement("input");f.type="checkbox",f.checked=p,f.disabled=i.running,f.addEventListener("change",()=>{f.checked?i.selectedIds.add(c.id):i.selectedIds.delete(c.id),m.classList.toggle("is-checked",f.checked),z()}),a.checkboxes.set(c.id,f);const y=document.createElement("div");y.className="ca-sem-text";const E=document.createElement("span");E.className="ca-sem-name",E.textContent=c.title;const S=document.createElement("span");S.className="ca-sem-meta",S.textContent=c.meta,y.append(E,S),h.append(f,y);const L=i.semesterStatus.get(c.id),k=document.createElement("span");k.className="ca-tag",k.textContent=L?L.text:c.defaultTag,k.dataset.tone=L?L.tone:c.defaultTone,a.statusTags.set(c.id,k),m.append(h,k),a.semList.appendChild(m)}a.semList.scrollTop=u,z()}function mt(){if(!i.running){if(i.selectedIds.clear(),a.checkboxes.has("__current__"))i.selectedIds.add("__current__");else{const e=a.checkboxes.keys().next().value;e&&i.selectedIds.add(e)}se()}}function pt(){if(i.running)return;i.selectedIds.clear();let e=0;for(const t of a.checkboxes.keys())t.startsWith("sem:")&&(i.selectedIds.add(t),e++);e===0&&a.checkboxes.has("__current__")&&i.selectedIds.add("__current__"),se()}function ft(){i.running||(i.selectedIds.clear(),se())}function se(){for(const[e,t]of a.checkboxes.entries()){const n=i.selectedIds.has(e);t.checked=n,t.closest(".ca-sem-item")?.classList.toggle("is-checked",n)}z()}function Fe(){const e=i.dryRun;a.simCard&&a.simCard.classList.toggle("is-active",e),a.simPill&&(a.simPill.textContent=e?"Aktif - Tes Saja":"Mati"),a.simDesc&&(a.simDesc.textContent=e?"Aktif: hanya uji coba, data TIDAK dikirim ke server AIS.":"Biarkan mati untuk isi beneran. Nyalakan kalau cuma mau tes."),a.runBtn&&a.runBtn.classList.toggle("is-sim",e)}function z(){if(!a.runBtn)return;const e=i.selectedIds.size,t=i.dryRun?"Tes Simulasi":"Jalankan";a.runBtn.textContent=`${t} (${e} semester)`,a.runBtn.disabled=i.running||e===0,a.runBtn.classList.toggle("is-sim",i.dryRun)}function R(){const e=document.querySelector("#response-detail"),t=e?G(e).length:0,n=H(),o=i.running||!n,s=Te(n);if(a.fillBtn&&(a.fillBtn.disabled=o),a.submitModalBtn&&(a.submitModalBtn.disabled=o,a.submitModalBtn.classList.toggle("is-sim",i.dryRun),i.dryRun?a.submitModalBtn.textContent="Tes Simulasi Modal":a.submitModalBtn.textContent=n&&s.total>0&&s.answered>=s.total?"Kirim Jawaban":"Isi Sisa & Kirim"),a.resetBtn&&(a.resetBtn.disabled=o),a.modalProgressNote&&(a.modalProgressNote.textContent=n?`Terisi: ${s.answered} / ${s.total}`:"Terisi: 0 / 0"),a.subtitle)if(i.running)a.subtitle.textContent=i.dryRun?"Simulasi berjalan...":"Sedang memproses kuesioner...";else if(n){const l=n.querySelector(".card-header h4, h4")?.textContent?.trim()||"Modal aktif";a.subtitle.textContent=l}else e?t>0?a.subtitle.textContent=`${t} kuesioner belum diisi`:a.subtitle.textContent="Semester aktif sudah terisi":a.subtitle.textContent="Buka halaman KHS terlebih dahulu";if(a.modalStatusBox)if(n){const l=n.querySelector(".card-header h4, h4")?.textContent?.trim()||"Modal kuesioner terbuka",u=i.dryRun?" Mode Simulasi sedang aktif (tidak mengirim ke server).":" Jawaban manual yang sudah dipilih tetap dipertahankan saat klik Isi Sisa & Kirim.";a.modalStatusBox.textContent=`Terdeteksi: ${l}.${u}`}else a.modalStatusBox.textContent="Belum ada modal terbuka. Klik tombol Isi Kuisioner di tabel jika ingin mengisi manual."}function bt(){i.running||He(!1),R()}function ce(){clearTimeout(i.refreshTimer),i.refreshTimer=setTimeout(bt,140)}function gt(e,t){let n=!1,o=!1,s=0,l=0;function u(c){if(c.target.closest("button"))return;n=!0,o=!1;const m=e.getBoundingClientRect();s=c.clientX-m.left,l=c.clientY-m.top,e.style.right="auto",e.style.bottom="auto",e.style.left=`${m.left}px`,e.style.top=`${m.top}px`}function d(c){if(!n)return;o=!0;const m=Math.max(0,window.innerWidth-e.offsetWidth),p=Math.max(0,window.innerHeight-e.offsetHeight),h=Math.min(Math.max(0,c.clientX-s),m),f=Math.min(Math.max(0,c.clientY-l),p);e.style.left=`${h}px`,e.style.top=`${f}px`}function b(){n&&!o&&i.minimized&&j(!1),n=!1}t.addEventListener("pointerdown",u),window.addEventListener("pointermove",d),window.addEventListener("pointerup",b),i.dragCleanup=()=>{t.removeEventListener("pointerdown",u),window.removeEventListener("pointermove",d),window.removeEventListener("pointerup",b)}}function ht(){const e=new MutationObserver(s=>{a.panel&&s.every(l=>a.panel.contains(l.target))||ce()});e.observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style"]}),i.observer=e;function t(s){if(a.panel&&a.panel.contains(s.target))return;const l=s.target.closest?.("#paginated-list li.lihat, li.inbox-data.lihat");if(!l)return;const u=l.querySelector("div.email-data > span")?.textContent?.trim()||"",d=(l.id||"").replace(/^kuliah-/,"");i.activeSemesterHint={label:u,kuliahId:d},i.semesterStatus.delete("__current__")}document.addEventListener("click",t,!0),i.docClickCleanup=()=>document.removeEventListener("click",t,!0);function n(s){a.panel&&a.panel.contains(s.target)||s.target.matches?.('.form-check-input[type="radio"], input[type="radio"][name^="respon"]')&&R()}document.addEventListener("change",n,!0),i.modalChangeCleanup=()=>document.removeEventListener("change",n,!0);function o(s){s.key==="Escape"&&a.panel?.contains(document.activeElement)&&(i.minimized||j(!0))}document.addEventListener("keydown",o),i.keydownCleanup=()=>document.removeEventListener("keydown",o),window.addEventListener("resize",re),i.resizeCleanup=()=>window.removeEventListener("resize",re)}function le(){i.abortController&&(i.abortController.abort(),i.abortController=null),clearTimeout(i.refreshTimer),i.observer?.disconnect(),i.dragCleanup?.(),i.docClickCleanup?.(),i.modalChangeCleanup?.(),i.keydownCleanup?.(),i.resizeCleanup?.(),document.getElementById(r.PANEL_ID)?.remove(),document.getElementById(r.STYLE_ID)?.remove(),delete window.__cheatAisCleanup,delete window.cheatAis}window.__cheatAisCleanup=le,window.cheatAis={open:()=>j(!1),minimize:()=>j(!0),destroy:le},st(),lt(),R(),x("info","Panel v2.2 siap. Centang semester lalu klik Jalankan.")})();
