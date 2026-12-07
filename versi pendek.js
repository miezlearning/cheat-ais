(()=>{"use strict";if(typeof window.__cheatAisCleanup=="function")try{window.__cheatAisCleanup()}catch(e){console.warn("[Cheat AIS] Gagal membersihkan instance lama:",e)}const i={PANEL_ID:"cheat-ais-panel",STYLE_ID:"cheat-ais-style",THEME_KEY:"cheatAisTheme",SUBMIT_URL:"/mahasiswa/khs/simpan_kuisioner",DETAIL_PREFIX:"/mahasiswa/khs/detail/",BATCH_DELAY_MS:350,SCAN_DELAY_MS:150,REQUEST_TIMEOUT_MS:2e4,MAX_LOG_ITEMS:80},D={1:{label:"1",values:[1]},2:{label:"2",values:[2]},3:{label:"3",values:[3]},4:{label:"4",values:[4]},5:{label:"5",values:[5]},baik:{label:"Baik (4-5)",values:[4,5]},buruk:{label:"Buruk (1-3)",values:[1,2,3]},acak:{label:"Acak (1-5)",values:[1,2,3,4,5]}};class ve extends Error{constructor(t="Sesi login AIS sudah habis. Silakan login ulang lalu refresh halaman."){super(t),this.name="SessionExpiredError"}}const r={mode:"baik",tab:"batch",theme:He(),dryRun:!1,running:!1,minimized:!1,logOpen:!1,selectedIds:new Set,semesterStatus:new Map,activeSemesterHint:null,lastDetailEncryptedId:"",lastRenderSig:"",abortController:null,observer:null,dragCleanup:null,docClickCleanup:null,modalChangeCleanup:null,keydownCleanup:null,refreshTimer:null},n={modeButtons:[],tabButtons:[],checkboxes:new Map,statusTags:new Map};function He(){try{const e=window.localStorage?.getItem(i.THEME_KEY);if(e==="dark"||e==="light")return e}catch{}return document.body?.classList?.contains("dark-only")?"dark":"light"}function Fe(e){try{window.localStorage?.setItem(i.THEME_KEY,e)}catch{}}function Ee(){const e=document.querySelector('meta[name="csrf-token"]');if(e&&e.content)return e.content.trim();const t=window.$?.ajaxSettings?.headers;if(t&&t["X-CSRF-TOKEN"])return String(t["X-CSRF-TOKEN"]).trim();const a=document.querySelector('input[name="_token"]');return a&&a.value?a.value.trim():""}function U(e,t){return new Promise((a,o)=>{if(t?.aborted){o(new DOMException("Dibatalkan","AbortError"));return}const s=setTimeout(()=>{t&&t.removeEventListener("abort",l),a()},e);function l(){clearTimeout(s),o(new DOMException("Dibatalkan","AbortError"))}t&&t.addEventListener("abort",l,{once:!0})})}function ye(e,t=i.REQUEST_TIMEOUT_MS){const a=new AbortController;let o=!1;const s=()=>a.abort();e&&(e.aborted?a.abort():e.addEventListener("abort",s,{once:!0}));const l=setTimeout(()=>{o=!0,a.abort()},t);return{signal:a.signal,didTimeout:()=>o,cleanup:()=>{clearTimeout(l),e&&e.removeEventListener("abort",s)}}}function Ie(e,t){try{if(e?.url){const o=new URL(e.url,window.location.origin).pathname;if(/\/login\/?$/i.test(o))return!0}}catch{}const a=String(t||"");return!!/<input[^>]+(?:name=["']password["']|type=["']password["'])/i.test(a)}async function Se(e,t,a){const o={Accept:t,"X-Requested-With":"XMLHttpRequest"},s=Ee();s&&(o["X-CSRF-TOKEN"]=s);const l=new Set([502,503,504]);let m;for(let d=0;d<=1;d++){if(a?.aborted)throw new DOMException("Dibatalkan","AbortError");const f=ye(a,i.REQUEST_TIMEOUT_MS);try{const c=await fetch(e,{method:"GET",credentials:"include",cache:"no-store",headers:o,signal:f.signal}),u=await c.text();if(Ie(c,u))throw new ve;if(!c.ok){const p=new Error(`HTTP ${c.status}${c.statusText?` ${c.statusText}`:""}`);throw p.status=c.status,p}return u}catch(c){if(c.name==="SessionExpiredError")throw c;if(f.didTimeout()){const p=new Error("Timeout (20 detik)");if(p.status=408,m=p,d===0&&!a?.aborted){await U(500,a);continue}throw p}if(c.name==="AbortError")throw c;if(m=c,d===0&&(c.status===void 0||l.has(c.status))){await U(500,a);continue}throw c}finally{f.cleanup()}}throw m}function J(e,t=[]){if(typeof e=="string"){const a=e.trim();return/<\s*(div|form|table|tbody|tr|input|h[1-6])\b/i.test(a)&&t.push(a),t}if(Array.isArray(e)){for(const a of e)J(a,t);return t}if(e&&typeof e=="object")for(const a of Object.values(e))J(a,t);return t}function Q(e){return new DOMParser().parseFromString(String(e||""),"text/html")}function $e(e){const t=String(e||"").trim();if(t.startsWith("{")||t.startsWith("["))try{const a=JSON.parse(t);if(a&&typeof a.html=="string")return Q(a.html);const o=J(a);if(o.length>0)return Q(o.join(`
`))}catch{}return Q(t)}async function Oe(e,t){const a=new URL(e.url,window.location.origin);e.encryptedKuliahId&&a.searchParams.set("id",e.encryptedKuliahId);const o=await Se(a.href,"application/json, text/javascript, */*; q=0.01",t);return $e(o)}async function Ae(e,t){const a={},o=window.$?.ajaxSettings?.headers;if(o&&typeof o=="object")for(const[d,f]of Object.entries(o))typeof f=="string"&&f.trim()&&(a[d]=f.trim());a.Accept="application/json, text/javascript, */*; q=0.01",a["X-Requested-With"]="XMLHttpRequest";const s=Ee();s&&(a["X-CSRF-TOKEN"]=s);const l=new URL(i.SUBMIT_URL,window.location.origin).href,m=ye(t,i.REQUEST_TIMEOUT_MS);try{const d=await fetch(l,{method:"POST",credentials:"include",headers:a,body:e,signal:m.signal}),f=await d.text();if(Ie(d,f))throw new ve;let c=null;try{c=JSON.parse(f)}catch{}if(!d.ok||!c||c.status!==!0){let u=c?.message;if(!u&&f){const k=f.match(/<title[^>]*>([^<]+)<\/title>/i),b=(k?k[1]:f.replace(/<[^>]+>/g," ")).replace(/\s+/g," ").trim();b&&(u=b.slice(0,120))}const p=new Error(u?`${u} (HTTP ${d.status})`:`Gagal menyimpan kuesioner (HTTP ${d.status}).`);throw p.status=d.status,p}return c}catch(d){if(m.didTimeout()){const f=new Error("Timeout (20 detik)");throw f.status=408,f}throw d}finally{m.cleanup()}}function je(e){const a=(D[e]||D.baik).values;return String(a[Math.floor(Math.random()*a.length)])}function N(e,t){const a=e.querySelector(t);return a&&typeof a.value=="string"?a.value.trim():""}function Z(e){let t=Array.from(e.querySelectorAll('.form-check-input[type="radio"]'));t.length===0&&(t=Array.from(e.querySelectorAll('input[type="radio"][name^="respon"]')));const a=new Map;for(const o of t){const s=o.name||o.getAttribute("name");s&&(a.has(s)||a.set(s,[]),a.get(s).push(o))}return a}function _e(e){if(!e)return{answered:0,total:0};const t=Z(e);let a=0;for(const o of t.values())o.some(s=>s.checked)&&a++;return{answered:a,total:t.size}}function Le(e,t){const a=je(t);let o=e.find(s=>String(s.value).trim()===a&&!s.disabled);if(!o){const s=D[t]||D.baik,l=e.filter(m=>s.values.includes(parseInt(m.value,10))&&!m.disabled);l.length>0&&(o=l[Math.floor(Math.random()*l.length)])}return o||null}function Ue(e,t,a=!1){const o=Z(e);if(o.size===0)return 0;let s=0;for(const l of o.values()){const m=l.find(f=>f.checked);if(a&&m)continue;const d=Le(l,t);d&&(d.checked=!0,d.dispatchEvent(new Event("input",{bubbles:!0})),d.dispatchEvent(new Event("change",{bubbles:!0})),s++)}return s}function Ge(e,t=""){const a=new FormData;for(const[o,s]of e)a.append(o,o==="kuliah_id"&&t?t:s);return a}function Ne(e,t,a={}){const{updateDomChecked:o=!1,preserveChecked:s=!1,kuliahIdOverride:l=""}=a,m=N(e,"#kelas"),d=N(e,"#reg_pd"),f=N(e,"#semester"),c=N(e,"#nip"),u=N(e,"#kuliah_id"),p=l||u,k=N(e,'input[name="_token"]');if(!m||!d||!f||!c||!p)throw new Error("Data hidden kuesioner tidak lengkap (kelas/reg_pd/semester/nip/kuliah_id).");const b=Z(e);if(b.size===0)throw new Error("Pertanyaan radio kuesioner tidak ditemukan.");const y=[];let E=0;for(const[w,h]of b.entries()){const S=s?h.find(I=>I.checked):null,x=S||Le(h,t);x&&(o&&!S&&(x.checked=!0,x.dispatchEvent(new Event("input",{bubbles:!0})),x.dispatchEvent(new Event("change",{bubbles:!0}))),y.push([w,x.value]),E++)}if(E<b.size)throw new Error(`Hanya ${E}/${b.size} pertanyaan yang bisa terisi.`);y.push(["kelas_id",m]),y.push(["reg_pd_id",d]),y.push(["semester",f]),y.push(["nip",c]),y.push(["kuliah_id",p]),k&&y.push(["_token",k]);const A=(e.querySelector(".card-header h4, h4")?.textContent?.trim()||"").replace(/^Kuisioner\s*-\s*/i,"").trim();return{formData:Ge(y),pairs:y,identityKey:`${m}:${c}:${f}`,kuliahId:p,numericKuliahId:u,answered:E,totalQuestions:b.size,lecturerTitle:A}}async function Xe(e,t,a,o){const{encryptedKuliahId:s="",updateDomChecked:l=!1,preserveChecked:m=!1}=a,d=Ne(e,t,{updateDomChecked:l,preserveChecked:m,kuliahIdOverride:s});return r.dryRun?{res:{status:!0,kuliah_id:d.numericKuliahId,simulated:!0},payload:d}:{res:await Ae(d.formData,o),payload:d}}function We(e){if(!e)return"Matakuliah";const a=e.querySelectorAll("td, th")[2];if(!a)return"Matakuliah";const o=a.cloneNode(!0);return o.querySelectorAll(".badge").forEach(l=>l.remove()),(o.textContent||"").replace(/\s+/g," ").trim()||"Matakuliah"}function G(e,t={}){if(!e)return[];const a=N(e,"#kuliah_id"),o=Array.from(e.querySelectorAll('a.kuisioner[href], a[href*="/mahasiswa/khs/kuisioner/"]')),s=new Set,l=[],m=new WeakMap,d=new WeakMap;for(const f of o){const c=f.closest("tr");c&&d.set(c,(d.get(c)||0)+1)}for(const f of o){const c=f.getAttribute("href");if(!c)continue;let u;try{u=new URL(c,window.location.origin).href}catch{continue}if(s.has(u))continue;s.add(u);const p=f.closest("tr"),k=p&&m.get(p)||0;p&&m.set(p,k+1);const b=p?Array.from(p.querySelectorAll(".badge.badge-primary, .badge")):[],y=p&&d.get(p)||0,E=p&&b.length===y&&b[k]?b[k].textContent.trim():`Dosen ${k+1}`,L=We(p);l.push({url:u,encryptedKuliahId:a,courseName:L,lecturerName:E,semesterLabel:t.semesterLabel||"",semesterKuliahId:t.semesterKuliahId||"",targetId:t.targetId||""})}return l}function Ce(){const e=Array.from(document.querySelectorAll("#paginated-list li.inbox-data.lihat, li.inbox-data.lihat, li.lihat")),t=[],a=new Set;for(let o=0;o<e.length;o++){const s=e[o];let l=(s.dataset?.key||"").trim();if(!l){const b=s.querySelector('a[href*="/mahasiswa/khs/cetak/"]')?.getAttribute("href")||"",y="/mahasiswa/khs/cetak/",E=b.indexOf(y);E!==-1&&(l=b.slice(E+y.length).split(/[?#]/)[0])}if(!l||a.has(l))continue;a.add(l);const m=s.querySelector("div.email-data > span")?.textContent?.trim()||`Semester ${o+1}`,d=(s.id||"").replace(/^kuliah-/,""),f=new URL(`${i.DETAIL_PREFIX}${l}`,window.location.origin).href,c=Array.from(s.querySelectorAll(".email-data .badge")).map(b=>b.textContent.trim()),u=c.find(b=>/^SKS\s*:/i.test(b))||"",p=c.find(b=>/^IPS\s*:/i.test(b))||"",k=[u,p].filter(Boolean).join(" / ");t.push({id:`sem:${d||o}`,key:l,label:m,metaText:k,kuliahId:d,detailUrl:f,element:s})}return t}function H(){const e=[document.querySelector("#modal-xl.show"),document.querySelector(".bd-example-modal-xl.show"),document.querySelector(".modal.show")];for(const t of e){if(!t)continue;if(typeof window.getComputedStyle=="function"){const o=window.getComputedStyle(t);if(o&&(o.display==="none"||o.visibility==="hidden"))continue}if(t.querySelector('.form-kuisioner, input[name^="respon"]'))return t}return null}function Ye(e){try{if(window.$&&typeof window.$(".bd-example-modal-xl").modal=="function"){window.$(".bd-example-modal-xl").modal("hide");return}if(window.$&&typeof window.$("#modal-xl").modal=="function"){window.$("#modal-xl").modal("hide");return}}catch{}const t=e?.querySelector('[data-bs-dismiss="modal"], [data-dismiss="modal"], .btn-close');t&&t.click()}function De(e){return typeof window.confirm=="function"?window.confirm(e):!0}function F(e,t){if(typeof window.showToast=="function")try{window.showToast(e,t)}catch{}}function Pe(e){if(e){const a=document.getElementById(`kuliah-${e}`);if(a)return a.click(),!0}const t=document.querySelector("#paginated-list li.lihat.active, #paginated-list li.inbox-data.active");return t?(t.click(),!0):!1}function Ve(){const e=H();if(!e){g("warn","Modal kuesioner belum terbuka. Klik tombol Isi Kuisioner di tabel dulu.");return}const t=Ue(e,r.mode,!1);if(t===0){g("error","Tidak ada pilihan radio kuesioner ditemukan di dalam modal.");return}z(),g("ok",`Form modal diisi (${t} soal) dengan skala: ${D[r.mode].label}.`)}function Je(){const e=H();if(!e){g("warn","Modal kuesioner tidak sedang terbuka.");return}const t=e.querySelectorAll('.form-check-input[type="radio"], input[type="radio"][name^="respon"]');let a=0;t.forEach(o=>{o.checked&&(o.checked=!1,o.dispatchEvent(new Event("change",{bubbles:!0})),a++)}),z(),g("info",`Reset modal selesai (${a} jawaban dihapus).`)}async function Qe(){if(r.running)return;const e=H();if(!e){g("warn","Modal kuesioner belum terbuka.");return}if(!r.dryRun){const a=e.querySelector(".card-header h4, h4")?.textContent?.trim().replace(/^Kuisioner\s*-\s*/i,"")||"dosen ini",{answered:o,total:s}=_e(e);if(!De(`Kirim kuesioner untuk ${a}?

${o} dari ${s} soal sudah kamu pilih dan tetap dipakai, sisanya diisi skala ${D[r.mode].label}.

Setelah terkirim, jawaban tidak bisa diubah lagi di AIS.`)){g("info","Kirim modal dibatalkan.");return}}X(!0),M(0,1,r.dryRun?"Simulasi modal...":"Mengirim modal...");const t=r.abortController.signal;try{const a=N(document.querySelector("#response-detail")||document,"#kuliah_id"),{res:o,payload:s}=await Xe(e,r.mode,{encryptedKuliahId:a,updateDomChecked:!r.dryRun,preserveChecked:!0},t),l=o.kuliah_id||s.numericKuliahId;o.simulated?(M(1,1,"Simulasi selesai"),g("info",`[SIMULASI] Modal siap kirim (${s.lecturerTitle||"Dosen"}, ${s.answered} soal). Tidak dikirim ke server.`)):(M(1,1,"Terkirim"),F("success","berhasil menginput kuisioner"),Ye(e),Pe(l),g("ok",`Submit modal berhasil (${s.lecturerTitle||"Dosen"}, ${s.answered} soal).`))}catch(a){a.name==="AbortError"?g("warn","Submit dibatalkan."):(F("danger",a.message),g("error",`Gagal submit modal: ${a.message}`))}finally{X(!1),re()}}function P(e,t,a="neutral"){r.semesterStatus.set(e,{text:t,tone:a});const o=n.statusTags.get(e);o&&(o.textContent=t,o.dataset.tone=a)}async function Ze(){if(r.running)return;if(r.selectedIds.size===0){g("warn","Pilih minimal satu semester terlebih dahulu.");return}X(!0),ne(!0);const e=r.abortController.signal,t=Ce(),a=new Map(t.map(u=>[u.id,u])),o=[],s=new Set,l=new Map,m=Array.from(r.selectedIds),d=r.selectedIds.has("__current__"),f=r.activeSemesterHint?.kuliahId?`sem:${r.activeSemesterHint.kuliahId}`:"",c=d?N(document.querySelector("#response-detail")||document,"#kuliah_id"):"";g("info",`Menyiapkan ${m.length} target semester (skala: ${D[r.mode].label})...`);try{for(let w=0;w<m.length&&!e.aborted;w++){const h=m[w];if(h==="__current__"){const x=document.querySelector("#response-detail"),I=r.activeSemesterHint?.label||"Semester Terbuka",T=x?G(x,{semesterLabel:I,semesterKuliahId:r.activeSemesterHint?.kuliahId||"",targetId:h}):[];let $=0;for(const v of T)s.has(v.url)||(s.add(v.url),o.push(v),$++);l.set(h,{total:$,ok:0,fail:0}),P(h,$>0?`${$} siap`:"0 tersisa",$>0?"warn":"ok");continue}if(d&&f&&h===f){P(h,"Diwakili aktif","info");continue}const S=a.get(h);if(S){M(w,m.length,`Scan ${S.label}`),P(h,"Memindai...","info");try{const x=await Se(S.detailUrl,"text/html, */*; q=0.01",e),I=$e(x),T=N(I,"#kuliah_id");if(d&&c&&T===c){P(h,"Diwakili aktif","info");continue}const $=G(I,{semesterLabel:S.label,semesterKuliahId:S.kuliahId,targetId:h});let v=0;for(const B of $)s.has(B.url)||(s.add(B.url),o.push(B),v++);l.set(h,{total:v,ok:0,fail:0}),P(h,v>0?`${v} siap`:"0 tersisa",v>0?"warn":"ok"),g("info",`${S.label}: ${v} kuesioner belum diisi.`)}catch(x){if(x.name==="SessionExpiredError"||x.name==="AbortError")throw x;P(h,x.status?`HTTP ${x.status}`:"Gagal","error"),g("error",`Gagal membuka ${S.label}: ${x.message}`)}w<m.length-1&&!e.aborted&&await U(i.SCAN_DELAY_MS,e).catch(()=>{})}}if(e.aborted){g("warn","Proses dihentikan oleh pengguna.");return}if(o.length===0){M(1,1,"Tidak ada antrian"),g("ok","Tidak ada kuesioner tersisa pada semester yang dipilih.");return}let u=0,p=0,k=0,b="",y="";const E=r.dryRun,L=new Set;if(!E&&!De(`Kirim hingga ${o.length} kuesioner dengan skala ${D[r.mode].label}?

Data yang sudah terkirim tidak bisa diubah lagi di AIS.`)){M(0,1,"Dibatalkan"),g("warn","Dibatalkan sebelum mengirim. Tidak ada data yang dikirim.");return}g("info",E?`[SIMULASI] Memvalidasi ${o.length} kuesioner tanpa mengirim ke server...`:`Mulai mengisi ${o.length} kuesioner secara otomatis...`);for(let w=0;w<o.length&&!e.aborted;w++){const h=o[w],S=h.semesterLabel?`[${h.semesterLabel}] `:"";M(w,o.length,`${w+1}/${o.length} ${h.lecturerName}`);try{const x=await Oe(h,e),I=Ne(x,r.mode,{updateDomChecked:!1,preserveChecked:!1,kuliahIdOverride:h.encryptedKuliahId});if(L.has(I.identityKey)){k++;const C=l.get(h.targetId);C&&(C.ok++,C.ok+C.fail>=C.total&&P(h.targetId,E?"Simulasi ok":"Selesai","ok")),g("info",`${S}${h.courseName} / ${I.lecturerTitle||h.lecturerName}: sudah ada di antrian, dilewati.`),M(w+1,o.length,`${w+1}/${o.length} selesai`);continue}L.add(I.identityKey);let T,$=I;E?T={status:!0,kuliah_id:$.numericKuliahId,simulated:!0}:T=await Ae($.formData,e),u++,b=String(T.kuliah_id||$.numericKuliahId||h.semesterKuliahId||""),h.targetId==="__current__"&&(y=b);const v=l.get(h.targetId);if(v)if(v.ok++,v.ok+v.fail>=v.total){const C=E?v.fail===0?"Simulasi ok":`${v.ok}/${v.total} sim`:v.fail===0?"Selesai":`${v.ok}/${v.total} ok`;P(h.targetId,C,v.fail===0?"ok":"warn")}else P(h.targetId,`${v.ok}/${v.total}`,"info");const B=$.lecturerTitle||h.lecturerName;g(E?"info":"ok",`${E?"[SIMULASI] ":""}${S}${h.courseName} / ${B} (${$.answered} soal)`)}catch(x){if(x.name==="SessionExpiredError"){g("error",x.message),F("danger",x.message);break}if(x.name==="AbortError"){g("warn",`Dihentikan pada item ${w+1}/${o.length}.`);break}p++;const I=l.get(h.targetId);I&&(I.fail++,I.ok+I.fail>=I.total&&P(h.targetId,`${I.ok}/${I.total} ok`,"error")),g("error",`${S}${h.courseName} / ${h.lecturerName}: ${x.message}`)}M(w+1,o.length,`${w+1}/${o.length} selesai`),w<o.length-1&&!e.aborted&&await U(i.BATCH_DELAY_MS,e).catch(()=>{})}u>0&&!E&&(Pe(y||b),F("success",`${u} kuisioner berhasil diisi otomatis`));const A=k>0?`, ${k} duplikat dilewati`:"";g(p===0?"ok":"warn",E?`Simulasi selesai: ${u} siap kirim, ${p} gagal${A}. Tidak ada data dikirim ke server.`:`Selesai: ${u} berhasil, ${p} gagal${A} dari ${o.length} kuesioner.`)}catch(u){u.name==="SessionExpiredError"?(g("error",u.message),F("danger",u.message)):u.name==="AbortError"?g("warn","Proses dihentikan oleh pengguna."):g("error",`Error: ${u.message}`)}finally{X(!1),re()}}function et(){!r.running||!r.abortController||(r.abortController.abort(),g("warn","Menghentikan proses..."))}function O(e,t=15){const a="http://www.w3.org/2000/svg",o=document.createElementNS(a,"svg");o.setAttribute("width",String(t)),o.setAttribute("height",String(t)),o.setAttribute("viewBox","0 0 24 24"),o.setAttribute("fill","none"),o.setAttribute("stroke","currentColor"),o.setAttribute("stroke-width","2"),o.setAttribute("stroke-linecap","round"),o.setAttribute("stroke-linejoin","round"),o.setAttribute("aria-hidden","true");const s=Array.isArray(e)?e:[e];for(const l of s){const m=document.createElementNS(a,"path");m.setAttribute("d",l),o.appendChild(m)}return o}function tt(){document.getElementById(i.STYLE_ID)?.remove();const e=document.createElement("style");e.id=i.STYLE_ID,e.textContent=`
            #${i.PANEL_ID} {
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
            #${i.PANEL_ID}[data-theme="dark"] {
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
            #${i.PANEL_ID} *,
            #${i.PANEL_ID} *::before,
            #${i.PANEL_ID} *::after {
                box-sizing: border-box;
            }
            #${i.PANEL_ID} [hidden] {
                display: none !important;
            }
            #${i.PANEL_ID} button,
            #${i.PANEL_ID} input[type="checkbox"],
            #${i.PANEL_ID} label {
                cursor: pointer;
            }
            #${i.PANEL_ID} button:disabled,
            #${i.PANEL_ID} input:disabled {
                cursor: not-allowed;
                opacity: 0.5;
            }
            #${i.PANEL_ID} button:focus-visible,
            #${i.PANEL_ID} input:focus-visible {
                outline: 2px solid var(--ca-accent);
                outline-offset: 2px;
            }
            #${i.PANEL_ID}.is-minimized {
                width: auto;
                max-height: none;
            }
            #${i.PANEL_ID} .ca-header {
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
            #${i.PANEL_ID} .ca-header:active {
                cursor: grabbing;
            }
            #${i.PANEL_ID}.is-minimized .ca-header {
                border-bottom: none;
                cursor: pointer;
            }
            #${i.PANEL_ID} .ca-brand {
                display: flex;
                align-items: center;
                gap: 9px;
                min-width: 0;
            }
            #${i.PANEL_ID} .ca-logo {
                width: 26px;
                height: 26px;
                border-radius: 6px;
                background: var(--ca-accent);
                color: #ffffff;
                display: grid;
                place-items: center;
                font-weight: 700;
                font-size: 11px;
                flex-shrink: 0;
                letter-spacing: 0.02em;
            }
            #${i.PANEL_ID} .ca-title-group {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${i.PANEL_ID} .ca-title-row {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-title {
                font-weight: 700;
                font-size: 13.5px;
                color: var(--ca-text);
                white-space: nowrap;
            }
            #${i.PANEL_ID} .ca-ver {
                font-size: 10.5px;
                font-weight: 600;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${i.PANEL_ID} .ca-subtitle {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 11.5px;
                color: var(--ca-text-muted);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${i.PANEL_ID} .ca-win-actions {
                display: flex;
                align-items: center;
                gap: 4px;
                flex-shrink: 0;
            }
            #${i.PANEL_ID} .ca-icon-btn {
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
            #${i.PANEL_ID} .ca-icon-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${i.PANEL_ID} .ca-tabs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 5px;
                padding: 8px 12px 0;
                background: var(--ca-bg);
            }
            #${i.PANEL_ID}.is-minimized .ca-tabs,
            #${i.PANEL_ID}.is-minimized .ca-body {
                display: none;
            }
            #${i.PANEL_ID} .ca-tab-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s, border-color 0.15s;
            }
            #${i.PANEL_ID} .ca-tab-btn:hover:not(:disabled) {
                color: var(--ca-text);
                background: var(--ca-surface-alt);
            }
            #${i.PANEL_ID} .ca-tab-btn.is-active {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
                border-color: var(--ca-accent);
            }
            #${i.PANEL_ID} .ca-body {
                padding: 12px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            #${i.PANEL_ID} .ca-panel-section {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-section-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            #${i.PANEL_ID} .ca-section-label {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
            }
            #${i.PANEL_ID} .ca-quick-links {
                display: flex;
                gap: 4px;
            }
            #${i.PANEL_ID} .ca-link-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 3px 8px;
                font-size: 11px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s;
            }
            #${i.PANEL_ID} .ca-link-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${i.PANEL_ID} .ca-sem-list {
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
            #${i.PANEL_ID} .ca-sem-item {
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
            #${i.PANEL_ID} .ca-sem-item:hover {
                background: var(--ca-bg);
                border-color: var(--ca-border-strong);
            }
            #${i.PANEL_ID} .ca-sem-item.is-checked {
                background: var(--ca-bg);
                border-color: var(--ca-accent);
            }
            #${i.PANEL_ID} .ca-sem-left {
                display: flex;
                align-items: flex-start;
                gap: 8px;
                min-width: 0;
                flex: 1;
            }
            #${i.PANEL_ID} .ca-sem-left input[type="checkbox"] {
                margin-top: 2px;
                width: 15px;
                height: 15px;
                accent-color: var(--ca-accent);
                flex-shrink: 0;
            }
            #${i.PANEL_ID} .ca-sem-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${i.PANEL_ID} .ca-sem-name {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${i.PANEL_ID} .ca-sem-meta {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 10.5px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${i.PANEL_ID} .ca-tag {
                font-size: 10.5px;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 5px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
                background: var(--ca-surface-alt);
                color: var(--ca-text-muted);
            }
            #${i.PANEL_ID} .ca-tag[data-tone="ok"] {
                background: var(--ca-ok-bg);
                color: var(--ca-ok-text);
            }
            #${i.PANEL_ID} .ca-tag[data-tone="warn"] {
                background: var(--ca-warn-bg);
                color: var(--ca-warn-text);
            }
            #${i.PANEL_ID} .ca-tag[data-tone="error"] {
                background: var(--ca-err-bg);
                color: var(--ca-err-text);
            }
            #${i.PANEL_ID} .ca-tag[data-tone="info"] {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
            }
            #${i.PANEL_ID} .ca-scale-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
            }
            #${i.PANEL_ID} .ca-preset-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 5px;
            }
            #${i.PANEL_ID} .ca-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, border-color 0.15s, color 0.15s;
            }
            #${i.PANEL_ID} .ca-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
            }
            #${i.PANEL_ID} .ca-btn.is-active {
                background: var(--ca-accent-soft);
                border-color: var(--ca-accent);
                color: var(--ca-accent-text);
            }
            #${i.PANEL_ID} .ca-btn-primary {
                background: var(--ca-accent);
                border-color: var(--ca-accent);
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-primary:hover:not(:disabled) {
                background: var(--ca-accent-hover);
                border-color: var(--ca-accent-hover);
            }
            #${i.PANEL_ID} .ca-btn-danger {
                background: var(--ca-danger);
                border-color: var(--ca-danger);
                color: #ffffff;
            }
            #${i.PANEL_ID} .ca-btn-danger:hover:not(:disabled) {
                background: var(--ca-danger-hover);
                border-color: var(--ca-danger-hover);
            }
            #${i.PANEL_ID} .ca-sim-toggle {
                display: flex;
                align-items: center;
                gap: 8px;
                padding: 7px 9px;
                border: 1px solid var(--ca-border-strong);
                border-radius: 6px;
                background: var(--ca-surface);
                font-size: 11.5px;
                font-weight: 500;
                color: var(--ca-text-muted);
                margin: 0;
            }
            #${i.PANEL_ID} .ca-sim-toggle input[type="checkbox"] {
                width: 15px;
                height: 15px;
                accent-color: var(--ca-accent);
                flex-shrink: 0;
            }
            #${i.PANEL_ID} .ca-action-bar {
                display: flex;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-action-bar .ca-btn-primary {
                flex: 1;
            }
            #${i.PANEL_ID} .ca-progress-box {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            #${i.PANEL_ID} .ca-progress-track {
                height: 6px;
                background: var(--ca-surface-alt);
                border-radius: 999px;
                overflow: hidden;
            }
            #${i.PANEL_ID} .ca-progress-fill {
                height: 100%;
                width: 0%;
                background: var(--ca-accent);
                transition: width 0.2s ease;
            }
            #${i.PANEL_ID} .ca-progress-meta {
                display: flex;
                justify-content: space-between;
                font-size: 11px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
                gap: 8px;
            }
            #${i.PANEL_ID} .ca-progress-label {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${i.PANEL_ID} .ca-log-wrap {
                border-top: 1px solid var(--ca-border);
                padding-top: 8px;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-log-box {
                max-height: 120px;
                overflow-y: auto;
                background: var(--ca-log-bg);
                border: 1px solid var(--ca-border-strong);
                border-radius: 6px;
                padding: 6px 8px;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
            }
            #${i.PANEL_ID} .ca-log-box[hidden] {
                display: none;
            }
            #${i.PANEL_ID} .ca-log-item {
                padding: 2px 0;
                border-bottom: 1px dashed var(--ca-border);
                word-break: break-word;
            }
            #${i.PANEL_ID} .ca-log-item:last-child {
                border-bottom: none;
            }
            #${i.PANEL_ID} .ca-log-ok { color: var(--ca-ok-text); }
            #${i.PANEL_ID} .ca-log-warn { color: var(--ca-warn-text); }
            #${i.PANEL_ID} .ca-log-error { color: var(--ca-err-text); }
            #${i.PANEL_ID} .ca-log-info { color: var(--ca-text-muted); }
            #${i.PANEL_ID} .ca-empty {
                padding: 10px;
                border: 1px dashed var(--ca-border-strong);
                border-radius: 6px;
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                font-size: 12px;
            }
            #${i.PANEL_ID} .ca-modal-meta {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                font-variant-numeric: tabular-nums;
            }
            #${i.PANEL_ID} .ca-modal-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
            }
            #${i.PANEL_ID} .ca-modal-grid .ca-btn-reset {
                grid-column: span 2;
            }
            @media (prefers-reduced-motion: reduce) {
                #${i.PANEL_ID} * {
                    transition: none !important;
                }
            }
        `,document.head.appendChild(e)}function _(e,t,a,o={}){const s=document.createElement("button");s.type="button",s.className=t,s.textContent=e;for(const[l,m]of Object.entries(o))s.dataset[l]=m;return s.addEventListener("click",a),s}function at(){const e=document.createElement("div");e.className="ca-panel-section";const t=document.createElement("div");t.className="ca-section-head";const a=document.createElement("span");a.className="ca-section-label",a.textContent="Skala Penilaian",t.appendChild(a);const o=document.createElement("div");o.className="ca-scale-grid";for(const l of["1","2","3","4","5"]){const m=_(l,"ca-btn",()=>te(l),{mode:l});n.modeButtons.push(m),o.appendChild(m)}const s=document.createElement("div");s.className="ca-preset-grid";for(const[l,m]of[["baik","Baik (4-5)"],["buruk","Buruk (1-3)"],["acak","Acak (1-5)"]]){const d=_(m,"ca-btn",()=>te(l),{mode:l});n.modeButtons.push(d),s.appendChild(d)}return e.append(t,o,s),e}function nt(){document.getElementById(i.PANEL_ID)?.remove(),n.modeButtons=[],n.tabButtons=[],n.checkboxes.clear(),n.statusTags.clear(),r.lastRenderSig="";const e=document.createElement("div");e.id=i.PANEL_ID,e.dataset.theme=r.theme;const t=document.createElement("div");t.className="ca-header";const a=document.createElement("div");a.className="ca-brand";const o=document.createElement("div");o.className="ca-logo",o.textContent="AIS";const s=document.createElement("div");s.className="ca-title-group";const l=document.createElement("div");l.className="ca-title-row";const m=document.createElement("span");m.className="ca-title",m.textContent="Cheat AIS";const d=document.createElement("span");d.className="ca-ver",d.textContent="v2.2",l.append(m,d);const f=document.createElement("span");f.className="ca-subtitle",f.textContent="Memeriksa halaman...",n.subtitle=f,s.append(l,f),a.append(o,s);const c=document.createElement("div");c.className="ca-win-actions";const u=document.createElement("button");u.type="button",u.className="ca-icon-btn",u.setAttribute("aria-label","Ganti tema terang atau gelap"),u.title="Ganti tema Light / Dark",u.addEventListener("click",ot),n.themeBtn=u;const p=document.createElement("button");p.type="button",p.className="ca-icon-btn",p.setAttribute("aria-label","Perkecil panel"),p.title="Minimize / Buka",p.appendChild(O("M5 12h14")),p.addEventListener("click",()=>j()),n.minBtn=p;const k=document.createElement("button");k.type="button",k.className="ca-icon-btn",k.setAttribute("aria-label","Tutup panel"),k.title="Tutup panel",k.appendChild(O(["M18 6L6 18","M6 6l12 12"])),k.addEventListener("click",ie),c.append(u,p,k),t.append(a,c);const b=document.createElement("div");b.className="ca-tabs";const y=_("Auto Batch","ca-tab-btn",()=>ee("batch"),{tab:"batch"}),E=_("Modal Manual","ca-tab-btn",()=>ee("modal"),{tab:"modal"});n.tabButtons.push(y,E),b.append(y,E);const L=document.createElement("div");L.className="ca-body";const A=document.createElement("div");A.className="ca-panel-section",A.style.gap="12px",n.batchView=A;const w=document.createElement("div");w.className="ca-panel-section";const h=document.createElement("div");h.className="ca-section-head";const S=document.createElement("span");S.className="ca-section-label",S.textContent="Pilih Semester";const x=document.createElement("div");x.className="ca-quick-links";const I=_("Aktif","ca-link-btn",it),T=_("Semua","ca-link-btn",st),$=_("Bersih","ca-link-btn",ct);n.quickBtns=[I,T,$],x.append(I,T,$),h.append(S,x);const v=document.createElement("div");v.className="ca-sem-list",n.semList=v,w.append(h,v);const B=at();n.batchScaleMount=B;const C=document.createElement("label");C.className="ca-sim-toggle";const q=document.createElement("input");q.type="checkbox",q.checked=r.dryRun,q.addEventListener("change",()=>{r.dryRun=q.checked,R()});const Be=document.createElement("span");Be.textContent="Mode simulasi (uji coba tanpa kirim ke server)",C.append(q,Be),n.simCheckbox=q;const se=document.createElement("div");se.className="ca-action-bar";const Re=_("Jalankan (0 semester)","ca-btn ca-btn-primary",Ze),ce=_("Stop","ca-btn ca-btn-danger",et);ce.hidden=!0,n.runBtn=Re,n.stopBtn=ce,se.append(Re,ce);const le=document.createElement("div");le.className="ca-progress-box";const de=document.createElement("div");de.className="ca-progress-track";const ue=document.createElement("div");ue.className="ca-progress-fill",de.appendChild(ue),n.progressFill=ue;const me=document.createElement("div");me.className="ca-progress-meta";const W=document.createElement("span");W.className="ca-progress-label",W.textContent="Siap dijalankan";const pe=document.createElement("span");pe.textContent="0%",n.progressLabel=W,n.progressPct=pe,me.append(W,pe),le.append(de,me);const fe=document.createElement("div");fe.className="ca-log-wrap";const he=document.createElement("div");he.className="ca-section-head";const be=_("Log Aktivitas (0)","ca-link-btn",()=>ne(!r.logOpen));be.setAttribute("aria-expanded","false");const mt=_("Hapus Log","ca-link-btn",rt);n.logToggle=be,he.append(be,mt);const Y=document.createElement("div");Y.className="ca-log-box",Y.hidden=!0,n.logBox=Y,fe.append(he,Y),A.append(w,B,C,se,le,fe);const K=document.createElement("div");K.className="ca-panel-section",K.style.gap="12px",K.hidden=!0,n.modalView=K;const V=document.createElement("div");V.className="ca-empty",V.textContent="Belum ada modal kuesioner terbuka. Klik tombol Isi Kuisioner di tabel jika ingin isi manual.",n.modalStatusBox=V;const ge=document.createElement("div");ge.className="ca-modal-meta";const ke=document.createElement("span");ke.textContent="Skala: Baik (4-5)";const xe=document.createElement("span");xe.textContent="Terisi: 0 / 0",n.modalScaleNote=ke,n.modalProgressNote=xe,ge.append(ke,xe);const we=document.createElement("div");we.className="ca-modal-grid";const ze=_("Isi 35 Soal","ca-btn",Ve),qe=_("Isi Sisa & Kirim","ca-btn ca-btn-primary",Qe),Ke=_("Reset Jawaban","ca-btn ca-btn-reset",Je);n.fillBtn=ze,n.submitModalBtn=qe,n.resetBtn=Ke,we.append(ze,qe,Ke),K.append(V,ge,we),L.append(A,K),e.append(t,b,L),document.body.appendChild(e),n.panel=e,n.header=t,Te(),te(r.mode),ee(r.tab),Me(!0),dt(e,t),ut()}function Te(){n.themeBtn&&n.themeBtn.replaceChildren(r.theme==="dark"?O(["M12 3v2","M12 19v2","M4.93 4.93l1.41 1.41","M17.66 17.66l1.41 1.41","M3 12h2","M19 12h2","M4.93 19.07l1.41-1.41","M17.66 6.34l1.41-1.41","M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"]):O("M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"))}function ot(){r.theme=r.theme==="dark"?"light":"dark",n.panel&&(n.panel.dataset.theme=r.theme),Fe(r.theme),Te()}function ee(e){r.tab=e==="modal"?"modal":"batch";for(const t of n.tabButtons)t.classList.toggle("is-active",t.dataset.tab===r.tab);n.batchView&&(n.batchView.hidden=r.tab!=="batch"),n.modalView&&(n.modalView.hidden=r.tab!=="modal")}function te(e){if(D[e]){r.mode=e;for(const t of n.modeButtons)t.classList.toggle("is-active",t.dataset.mode===e);n.modalScaleNote&&(n.modalScaleNote.textContent=`Skala: ${D[e].label}`)}}function ae(){const e=n.panel;if(!e||!e.style.left)return;const t=e.getBoundingClientRect(),a=Math.max(0,window.innerWidth-t.width),o=Math.max(0,window.innerHeight-t.height);e.style.left=`${Math.min(Math.max(0,t.left),a)}px`,e.style.top=`${Math.min(Math.max(0,t.top),o)}px`}function j(e){r.minimized=typeof e=="boolean"?e:!r.minimized,n.panel?.classList.toggle("is-minimized",r.minimized),ae(),n.minBtn&&(n.minBtn.setAttribute("aria-label",r.minimized?"Buka panel":"Perkecil panel"),n.minBtn.replaceChildren(O(r.minimized?"M4 12h16M12 4v16":"M5 12h14")))}function ne(e){r.logOpen=!!e,n.logBox&&(n.logBox.hidden=!r.logOpen),n.logToggle&&n.logToggle.setAttribute("aria-expanded",String(r.logOpen))}function g(e,t){if(!n.logBox)return;const a=document.createElement("div");a.className=`ca-log-item ca-log-${e}`;const o=new Date().toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit",second:"2-digit"});for(a.textContent=`[${o}] ${t}`,n.logBox.appendChild(a);n.logBox.children.length>i.MAX_LOG_ITEMS;)n.logBox.removeChild(n.logBox.firstChild);n.logBox.scrollTop=n.logBox.scrollHeight,n.logToggle&&(n.logToggle.textContent=`Log Aktivitas (${n.logBox.children.length})`),e==="error"&&ne(!0)}function rt(){n.logBox&&(n.logBox.textContent="",n.logToggle&&(n.logToggle.textContent="Log Aktivitas (0)"))}function X(e){r.running=e,r.abortController=e?new AbortController:null,n.runBtn&&(n.runBtn.disabled=e||r.selectedIds.size===0),n.stopBtn&&(n.stopBtn.hidden=!e,n.stopBtn.disabled=!e);for(const a of n.quickBtns||[])a.disabled=e;for(const a of n.checkboxes.values())a.disabled=e;n.simCheckbox&&(n.simCheckbox.disabled=e);const t=!H();n.fillBtn&&(n.fillBtn.disabled=e||t),n.submitModalBtn&&(n.submitModalBtn.disabled=e||t),n.resetBtn&&(n.resetBtn.disabled=e||t),z()}function M(e,t,a){const o=t>0?Math.round(e/t*100):0,s=Math.min(100,Math.max(0,o));n.progressFill&&(n.progressFill.style.width=`${s}%`),n.progressLabel&&(n.progressLabel.textContent=a||"Siap"),n.progressPct&&(n.progressPct.textContent=`${s}%`)}function Me(e=!1){if(!n.semList)return;const t=document.querySelector("#response-detail"),a=t?N(t,"#kuliah_id"):"";a&&a!==r.lastDetailEncryptedId&&(r.lastDetailEncryptedId&&r.semesterStatus.delete("__current__"),r.lastDetailEncryptedId=a);const o=t?G(t).length:0,s=Ce(),l=[t?"1":"0",a,o,r.activeSemesterHint?.label||"",s.map(c=>c.id).join(",")].join("|");if(!e&&l===r.lastRenderSig){R();return}r.lastRenderSig=l,e&&o>0&&r.selectedIds.add("__current__");const m=n.semList.scrollTop;n.semList.textContent="",n.checkboxes.clear(),n.statusTags.clear();const d=[];if(t){const c=r.activeSemesterHint?.label?`Sedang dibuka: ${r.activeSemesterHint.label}`:"Semester sedang dibuka";d.push({id:"__current__",title:c,meta:"Langsung dari tabel KHS aktif",defaultTag:o>0?`${o} siap`:"0 tersisa",defaultTone:o>0?"warn":"ok"})}for(const c of s)d.push({id:c.id,title:c.label,meta:c.metaText||"Daftar semester KHS",defaultTag:"Siap scan",defaultTone:"neutral"});const f=new Set(d.map(c=>c.id));for(const c of Array.from(r.selectedIds))f.has(c)||r.selectedIds.delete(c);if(d.length===0){const c=document.createElement("div");c.className="ca-empty",c.textContent="Daftar semester tidak ditemukan. Pastikan kamu berada di halaman /mahasiswa/khs.",n.semList.appendChild(c),R();return}for(const c of d){const u=document.createElement("label");u.className="ca-sem-item";const p=r.selectedIds.has(c.id);p&&u.classList.add("is-checked");const k=document.createElement("div");k.className="ca-sem-left";const b=document.createElement("input");b.type="checkbox",b.checked=p,b.disabled=r.running,b.addEventListener("change",()=>{b.checked?r.selectedIds.add(c.id):r.selectedIds.delete(c.id),u.classList.toggle("is-checked",b.checked),R()}),n.checkboxes.set(c.id,b);const y=document.createElement("div");y.className="ca-sem-text";const E=document.createElement("span");E.className="ca-sem-name",E.textContent=c.title;const L=document.createElement("span");L.className="ca-sem-meta",L.textContent=c.meta,y.append(E,L),k.append(b,y);const A=r.semesterStatus.get(c.id),w=document.createElement("span");w.className="ca-tag",w.textContent=A?A.text:c.defaultTag,w.dataset.tone=A?A.tone:c.defaultTone,n.statusTags.set(c.id,w),u.append(k,w),n.semList.appendChild(u)}n.semList.scrollTop=m,R()}function it(){if(!r.running){if(r.selectedIds.clear(),n.checkboxes.has("__current__"))r.selectedIds.add("__current__");else{const e=n.checkboxes.keys().next().value;e&&r.selectedIds.add(e)}oe()}}function st(){if(r.running)return;r.selectedIds.clear();let e=0;for(const t of n.checkboxes.keys())t.startsWith("sem:")&&(r.selectedIds.add(t),e++);e===0&&n.checkboxes.has("__current__")&&r.selectedIds.add("__current__"),oe()}function ct(){r.running||(r.selectedIds.clear(),oe())}function oe(){for(const[e,t]of n.checkboxes.entries()){const a=r.selectedIds.has(e);t.checked=a,t.closest(".ca-sem-item")?.classList.toggle("is-checked",a)}R()}function R(){if(!n.runBtn)return;const e=r.selectedIds.size,t=r.dryRun?"Simulasi":"Jalankan";n.runBtn.textContent=`${t} (${e} semester)`,n.runBtn.disabled=r.running||e===0}function z(){const e=document.querySelector("#response-detail"),t=e?G(e).length:0,a=H(),o=r.running||!a,s=_e(a);if(n.fillBtn&&(n.fillBtn.disabled=o),n.submitModalBtn&&(n.submitModalBtn.disabled=o,n.submitModalBtn.textContent=a&&s.total>0&&s.answered>=s.total?"Kirim Jawaban":"Isi Sisa & Kirim"),n.resetBtn&&(n.resetBtn.disabled=o),n.modalProgressNote&&(n.modalProgressNote.textContent=a?`Terisi: ${s.answered} / ${s.total}`:"Terisi: 0 / 0"),n.subtitle)if(r.running)n.subtitle.textContent=r.dryRun?"Simulasi berjalan...":"Sedang memproses kuesioner...";else if(a){const l=a.querySelector(".card-header h4, h4")?.textContent?.trim()||"Modal aktif";n.subtitle.textContent=l}else e?t>0?n.subtitle.textContent=`${t} kuesioner belum diisi`:n.subtitle.textContent="Semester aktif sudah terisi":n.subtitle.textContent="Buka halaman KHS terlebih dahulu";if(n.modalStatusBox)if(a){const l=a.querySelector(".card-header h4, h4")?.textContent?.trim()||"Modal kuesioner terbuka";n.modalStatusBox.textContent=`Terdeteksi: ${l}. Jawaban manual yang sudah dipilih tetap dipertahankan saat klik Isi Sisa & Kirim.`}else n.modalStatusBox.textContent="Belum ada modal terbuka. Klik tombol Isi Kuisioner di tabel jika ingin mengisi manual."}function lt(){r.running||Me(!1),z()}function re(){clearTimeout(r.refreshTimer),r.refreshTimer=setTimeout(lt,140)}function dt(e,t){let a=!1,o=!1,s=0,l=0;function m(c){if(c.target.closest("button"))return;a=!0,o=!1;const u=e.getBoundingClientRect();s=c.clientX-u.left,l=c.clientY-u.top,e.style.right="auto",e.style.bottom="auto",e.style.left=`${u.left}px`,e.style.top=`${u.top}px`}function d(c){if(!a)return;o=!0;const u=Math.max(0,window.innerWidth-e.offsetWidth),p=Math.max(0,window.innerHeight-e.offsetHeight),k=Math.min(Math.max(0,c.clientX-s),u),b=Math.min(Math.max(0,c.clientY-l),p);e.style.left=`${k}px`,e.style.top=`${b}px`}function f(){a&&!o&&r.minimized&&j(!1),a=!1}t.addEventListener("pointerdown",m),window.addEventListener("pointermove",d),window.addEventListener("pointerup",f),r.dragCleanup=()=>{t.removeEventListener("pointerdown",m),window.removeEventListener("pointermove",d),window.removeEventListener("pointerup",f)}}function ut(){const e=new MutationObserver(s=>{n.panel&&s.every(l=>n.panel.contains(l.target))||re()});e.observe(document.body,{childList:!0,subtree:!0,attributes:!0,attributeFilter:["class","style"]}),r.observer=e;function t(s){if(n.panel&&n.panel.contains(s.target))return;const l=s.target.closest?.("#paginated-list li.lihat, li.inbox-data.lihat");if(!l)return;const m=l.querySelector("div.email-data > span")?.textContent?.trim()||"",d=(l.id||"").replace(/^kuliah-/,"");r.activeSemesterHint={label:m,kuliahId:d},r.semesterStatus.delete("__current__")}document.addEventListener("click",t,!0),r.docClickCleanup=()=>document.removeEventListener("click",t,!0);function a(s){n.panel&&n.panel.contains(s.target)||s.target.matches?.('.form-check-input[type="radio"], input[type="radio"][name^="respon"]')&&z()}document.addEventListener("change",a,!0),r.modalChangeCleanup=()=>document.removeEventListener("change",a,!0);function o(s){s.key==="Escape"&&n.panel?.contains(document.activeElement)&&(r.minimized||j(!0))}document.addEventListener("keydown",o),r.keydownCleanup=()=>document.removeEventListener("keydown",o),window.addEventListener("resize",ae),r.resizeCleanup=()=>window.removeEventListener("resize",ae)}function ie(){r.abortController&&(r.abortController.abort(),r.abortController=null),clearTimeout(r.refreshTimer),r.observer?.disconnect(),r.dragCleanup?.(),r.docClickCleanup?.(),r.modalChangeCleanup?.(),r.keydownCleanup?.(),r.resizeCleanup?.(),document.getElementById(i.PANEL_ID)?.remove(),document.getElementById(i.STYLE_ID)?.remove(),delete window.__cheatAisCleanup,delete window.cheatAis}window.__cheatAisCleanup=ie,window.cheatAis={open:()=>j(!1),minimize:()=>j(!0),destroy:ie},tt(),nt(),z(),g("info","Panel v2.2 siap. Centang semester lalu klik Jalankan.")})();
