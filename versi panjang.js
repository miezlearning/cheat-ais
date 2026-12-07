(() => {
    "use strict";

    if (typeof window.__cheatAisCleanup === "function") {
        try {
            window.__cheatAisCleanup();
        } catch (err) {
            console.warn("[Cheat AIS] Gagal membersihkan instance lama:", err);
        }
    }

    const CONFIG = {
        PANEL_ID: "cheat-ais-panel",
        STYLE_ID: "cheat-ais-style",
        SUBMIT_URL: "/mahasiswa/khs/simpan_kuisioner",
        DETAIL_PREFIX: "/mahasiswa/khs/detail/",
        BATCH_DELAY_MS: 350,
        SCAN_DELAY_MS: 150,
        MAX_LOG_ITEMS: 60,
    };

    const RATING_PRESETS = {
        "1": { label: "1", values: [1] },
        "2": { label: "2", values: [2] },
        "3": { label: "3", values: [3] },
        "4": { label: "4", values: [4] },
        "5": { label: "5", values: [5] },
        baik: { label: "Acak Baik (4-5)", values: [4, 5] },
        buruk: { label: "Acak Buruk (1-3)", values: [1, 2, 3] },
        acak: { label: "Acak (1-5)", values: [1, 2, 3, 4, 5] },
    };

    const state = {
        mode: "baik",
        running: false,
        minimized: false,
        abortController: null,
        observer: null,
        dragCleanup: null,
        refreshTimer: null,
    };

    // ==================== Network & Parsing Helpers ====================

    function getCsrfToken() {
        const meta = document.querySelector('meta[name="csrf-token"]');
        if (meta && meta.content) return meta.content.trim();

        const jqueryHeaders = window.$?.ajaxSettings?.headers;
        if (jqueryHeaders && jqueryHeaders["X-CSRF-TOKEN"]) {
            return String(jqueryHeaders["X-CSRF-TOKEN"]).trim();
        }

        const tokenInput = document.querySelector('input[name="_token"]');
        return tokenInput && tokenInput.value ? tokenInput.value.trim() : "";
    }

    function sleep(ms, signal) {
        return new Promise((resolve, reject) => {
            if (signal?.aborted) {
                reject(new DOMException("Dibatalkan", "AbortError"));
                return;
            }
            const timerId = setTimeout(() => {
                if (signal) signal.removeEventListener("abort", onAbort);
                resolve();
            }, ms);

            function onAbort() {
                clearTimeout(timerId);
                reject(new DOMException("Dibatalkan", "AbortError"));
            }

            if (signal) signal.addEventListener("abort", onAbort, { once: true });
        });
    }

    async function fetchHtml(url, signal, retries = 1) {
        const headers = {
            Accept: "text/html, application/json, */*; q=0.01",
            "X-Requested-With": "XMLHttpRequest",
        };
        const csrf = getCsrfToken();
        if (csrf) headers["X-CSRF-TOKEN"] = csrf;

        let lastError;
        for (let attempt = 0; attempt <= retries; attempt++) {
            if (signal?.aborted) {
                throw new DOMException("Dibatalkan", "AbortError");
            }
            try {
                const res = await fetch(url, {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers,
                    signal,
                });
                if (!res.ok) {
                    throw new Error(`HTTP ${res.status} ${res.statusText || ""}`.trim());
                }
                return await res.text();
            } catch (err) {
                if (err.name === "AbortError") throw err;
                lastError = err;
                if (attempt < retries) {
                    await sleep(600, signal);
                }
            }
        }
        throw lastError;
    }

    function collectHtmlStrings(value, result = []) {
        if (typeof value === "string") {
            const trimmed = value.trim();
            if (/<\s*(div|form|table|tbody|tr|input|h[1-6])\b/i.test(trimmed)) {
                result.push(trimmed);
            }
            return result;
        }
        if (Array.isArray(value)) {
            for (const item of value) collectHtmlStrings(item, result);
            return result;
        }
        if (value && typeof value === "object") {
            for (const item of Object.values(value)) collectHtmlStrings(item, result);
        }
        return result;
    }

    function parseHtmlResponse(text) {
        const trimmed = String(text || "").trim();
        let html = trimmed;

        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
            try {
                const json = JSON.parse(trimmed);
                const fragments = collectHtmlStrings(json);
                if (fragments.length > 0) {
                    html = fragments.join("\n");
                }
            } catch {
                // Fallback to raw HTML parsing
            }
        }

        return new DOMParser().parseFromString(html, "text/html");
    }

    async function postKuisioner(formData, signal) {
        const headers = {
            Accept: "application/json, text/javascript, */*; q=0.01",
            "X-Requested-With": "XMLHttpRequest",
        };
        const csrf = getCsrfToken();
        if (csrf) headers["X-CSRF-TOKEN"] = csrf;

        const submitUrl = new URL(CONFIG.SUBMIT_URL, window.location.origin).href;
        const res = await fetch(submitUrl, {
            method: "POST",
            credentials: "include",
            headers,
            body: formData,
            signal,
        });

        const rawText = await res.text();
        let data;
        try {
            data = JSON.parse(rawText);
        } catch {
            throw new Error(`Respon server tidak valid (HTTP ${res.status}).`);
        }

        if (!res.ok || !data || data.status !== true) {
            throw new Error(data?.message || `Gagal menyimpan kuesioner (HTTP ${res.status}).`);
        }

        return data;
    }

    // ==================== DOM Extraction & Form Logic ====================

    function pickRatingValue(modeKey) {
        const preset = RATING_PRESETS[modeKey] || RATING_PRESETS.baik;
        const values = preset.values;
        return String(values[Math.floor(Math.random() * values.length)]);
    }

    function getScopedValue(root, selector) {
        const el = root.querySelector(selector);
        return el && typeof el.value === "string" ? el.value.trim() : "";
    }

    function getQuestionGroups(root) {
        let radios = Array.from(root.querySelectorAll('.form-check-input[type="radio"]'));
        if (radios.length === 0) {
            radios = Array.from(root.querySelectorAll('input[type="radio"][name^="respon"]'));
        }

        const groups = new Map();
        for (const radio of radios) {
            const name = radio.name || radio.getAttribute("name");
            if (!name) continue;
            if (!groups.has(name)) groups.set(name, []);
            groups.get(name).push(radio);
        }
        return groups;
    }

    function fillRootRadios(root, modeKey) {
        const groups = getQuestionGroups(root);
        if (groups.size === 0) return 0;

        let filledCount = 0;
        for (const buttons of groups.values()) {
            const targetVal = pickRatingValue(modeKey);
            let chosen = buttons.find((btn) => String(btn.value).trim() === targetVal && !btn.disabled);
            if (!chosen) {
                const preset = RATING_PRESETS[modeKey] || RATING_PRESETS.baik;
                const allowed = buttons.filter(
                    (btn) => preset.values.includes(parseInt(btn.value, 10)) && !btn.disabled,
                );
                if (allowed.length > 0) {
                    chosen = allowed[Math.floor(Math.random() * allowed.length)];
                }
            }
            if (chosen) {
                chosen.checked = true;
                chosen.dispatchEvent(new Event("input", { bubbles: true }));
                chosen.dispatchEvent(new Event("change", { bubbles: true }));
                filledCount++;
            }
        }
        return filledCount;
    }

    function buildPayloadFromRoot(root, modeKey, updateDomChecked = false) {
        const kelasId = getScopedValue(root, "#kelas");
        const regPdId = getScopedValue(root, "#reg_pd");
        const semester = getScopedValue(root, "#semester");
        const nip = getScopedValue(root, "#nip");
        const kuliahId = getScopedValue(root, "#kuliah_id");
        const token = getScopedValue(root, 'input[name="_token"]');

        if (!kelasId || !regPdId || !semester || !nip || !kuliahId) {
            throw new Error("Data hidden kuesioner tidak lengkap (kelas/reg_pd/semester/nip/kuliah_id).");
        }

        const groups = getQuestionGroups(root);
        if (groups.size === 0) {
            throw new Error("Pertanyaan radio kuesioner tidak ditemukan.");
        }

        const formData = new FormData();
        let answered = 0;

        for (const [name, buttons] of groups.entries()) {
            const targetVal = pickRatingValue(modeKey);
            let chosen = buttons.find((btn) => String(btn.value).trim() === targetVal && !btn.disabled);
            if (!chosen) {
                const preset = RATING_PRESETS[modeKey] || RATING_PRESETS.baik;
                const allowed = buttons.filter(
                    (btn) => preset.values.includes(parseInt(btn.value, 10)) && !btn.disabled,
                );
                if (allowed.length > 0) {
                    chosen = allowed[Math.floor(Math.random() * allowed.length)];
                }
            }
            if (!chosen) continue;

            if (updateDomChecked) {
                chosen.checked = true;
                chosen.dispatchEvent(new Event("input", { bubbles: true }));
                chosen.dispatchEvent(new Event("change", { bubbles: true }));
            }
            formData.append(name, chosen.value);
            answered++;
        }

        if (answered < groups.size) {
            throw new Error(`Hanya ${answered}/${groups.size} pertanyaan yang bisa terisi.`);
        }

        formData.append("kelas_id", kelasId);
        formData.append("reg_pd_id", regPdId);
        formData.append("semester", semester);
        formData.append("nip", nip);
        formData.append("kuliah_id", kuliahId);
        if (token) formData.append("_token", token);

        const headerTitle = root.querySelector(".card-header h4, h4")?.textContent?.trim() || "";
        const lecturerTitle = headerTitle.replace(/^Kuisioner\s*-\s*/i, "").trim();

        return {
            formData,
            kuliahId,
            answered,
            totalQuestions: groups.size,
            lecturerTitle,
        };
    }

    function extractCourseName(row) {
        if (!row) return "Matakuliah";
        const cells = row.querySelectorAll("td, th");
        const courseCell = cells[2];
        if (!courseCell) return "Matakuliah";

        const clone = courseCell.cloneNode(true);
        clone.querySelectorAll(".badge").forEach((b) => b.remove());
        const raw = (clone.textContent || "").replace(/\s+/g, " ").trim();
        return raw || "Matakuliah";
    }

    function collectPendingFromRoot(root, semesterLabel = "", semesterKuliahId = "") {
        if (!root) return [];

        const links = Array.from(
            root.querySelectorAll('a.kuisioner[href], a[href*="/mahasiswa/khs/kuisioner/"]'),
        );
        const seen = new Set();
        const items = [];
        const rowButtonCounter = new WeakMap();

        for (const link of links) {
            const rawHref = link.getAttribute("href");
            if (!rawHref) continue;

            let absUrl;
            try {
                absUrl = new URL(rawHref, window.location.origin).href;
            } catch {
                continue;
            }
            if (seen.has(absUrl)) continue;
            seen.add(absUrl);

            const row = link.closest("tr");
            const idxInRow = row ? rowButtonCounter.get(row) || 0 : 0;
            if (row) rowButtonCounter.set(row, idxInRow + 1);

            const badges = row ? Array.from(row.querySelectorAll(".badge.badge-primary, .badge")) : [];
            const lecturerName = badges[idxInRow]?.textContent?.trim() || `Dosen ${idxInRow + 1}`;
            const courseName = extractCourseName(row);

            items.push({
                url: absUrl,
                courseName,
                lecturerName,
                semesterLabel,
                semesterKuliahId,
            });
        }

        return items;
    }

    function findActiveModal() {
        const candidates = [
            document.querySelector("#modal-xl.show"),
            document.querySelector(".bd-example-modal-xl.show"),
            document.querySelector(".modal.show"),
            document.querySelector("#modal-xl"),
            document.querySelector(".bd-example-modal-xl"),
        ];

        for (const modal of candidates) {
            if (!modal) continue;
            const hasForm = modal.querySelector('.form-kuisioner, input[name^="respon"]');
            if (hasForm) return modal;
        }
        return null;
    }

    function closeActiveModal(modal) {
        try {
            if (window.$ && typeof window.$(".bd-example-modal-xl").modal === "function") {
                window.$(".bd-example-modal-xl").modal("hide");
                return;
            }
            if (window.$ && typeof window.$("#modal-xl").modal === "function") {
                window.$("#modal-xl").modal("hide");
                return;
            }
        } catch {
            // Fallback below
        }
        const closeBtn = modal?.querySelector('[data-bs-dismiss="modal"], [data-dismiss="modal"], .btn-close');
        if (closeBtn) closeBtn.click();
    }

    function notifyPageToast(type, message) {
        if (typeof window.showToast === "function") {
            try {
                window.showToast(type, message);
            } catch {
                // Ignore host toast failure
            }
        }
    }

    function refreshSemesterByKuliahId(kuliahId) {
        if (kuliahId) {
            const target = document.getElementById(`kuliah-${kuliahId}`);
            if (target) {
                target.click();
                return true;
            }
        }
        const activeLi = document.querySelector("#paginated-list li.lihat.active, #paginated-list li.inbox-data.active");
        if (activeLi) {
            activeLi.click();
            return true;
        }
        return false;
    }

    function getAllSemesterEntries() {
        const listItems = Array.from(
            document.querySelectorAll("#paginated-list li.inbox-data.lihat, li.inbox-data.lihat, li.lihat"),
        );

        const entries = [];
        for (let i = 0; i < listItems.length; i++) {
            const el = listItems[i];
            let key = (el.dataset?.key || "").trim();
            if (!key) {
                const cetakHref = el.querySelector('a[href*="/mahasiswa/khs/cetak/"]')?.getAttribute("href") || "";
                const marker = "/mahasiswa/khs/cetak/";
                const idx = cetakHref.indexOf(marker);
                if (idx !== -1) {
                    key = cetakHref.slice(idx + marker.length).split(/[?#]/)[0];
                }
            }
            if (!key) continue;

            const label =
                el.querySelector("div.email-data > span")?.textContent?.trim() ||
                `Semester ${i + 1}`;
            const kuliahId = (el.id || "").replace(/^kuliah-/, "");
            const detailUrl = new URL(`${CONFIG.DETAIL_PREFIX}${key}`, window.location.origin).href;

            entries.push({ key, label, kuliahId, detailUrl, element: el });
        }
        return entries;
    }

    // ==================== Actions (Modal & Batch) ====================

    function handleFillModal() {
        const modal = findActiveModal();
        if (!modal) {
            addLog("warn", "Modal kuesioner belum terbuka. Klik tombol 'Isi Kuisioner' dulu atau pakai Auto Batch.");
            return;
        }
        const count = fillRootRadios(modal, state.mode);
        if (count === 0) {
            addLog("error", "Tidak ada pilihan radio kuesioner ditemukan di dalam modal.");
            return;
        }
        addLog("ok", `Form modal diisi (${count} pertanyaan) dengan mode: ${RATING_PRESETS[state.mode].label}.`);
    }

    function handleResetModal() {
        const modal = findActiveModal();
        if (!modal) {
            addLog("warn", "Modal kuesioner tidak sedang terbuka.");
            return;
        }
        const radios = modal.querySelectorAll('.form-check-input[type="radio"], input[type="radio"][name^="respon"]');
        let resetCount = 0;
        radios.forEach((btn) => {
            if (btn.checked) {
                btn.checked = false;
                btn.dispatchEvent(new Event("change", { bubbles: true }));
                resetCount++;
            }
        });
        addLog("info", `Reset modal selesai (${resetCount} jawaban dihapus).`);
    }

    async function handleFillAndSubmitModal() {
        if (state.running) return;
        const modal = findActiveModal();
        if (!modal) {
            addLog("warn", "Modal kuesioner belum terbuka.");
            return;
        }

        setRunningState(true);
        setProgress(0, 1, "Mengirim modal...");
        const signal = state.abortController.signal;

        try {
            const payload = buildPayloadFromRoot(modal, state.mode, true);
            const data = await postKuisioner(payload.formData, signal);
            const targetId = data.kuliah_id || payload.kuliahId;

            setProgress(1, 1, "Terkirim");
            notifyPageToast("success", "berhasil menginput kuisioner");
            closeActiveModal(modal);
            refreshSemesterByKuliahId(targetId);
            addLog("ok", `Submit berhasil (${payload.lecturerTitle || "Dosen"}, ${payload.answered} soal).`);
        } catch (err) {
            if (err.name === "AbortError") {
                addLog("warn", "Submit dibatalkan.");
            } else {
                notifyPageToast("danger", err.message);
                addLog("error", `Gagal submit modal: ${err.message}`);
            }
        } finally {
            setRunningState(false);
            scheduleStatusRefresh();
        }
    }

    async function executeBatchItems(items, signal) {
        let successCount = 0;
        let failCount = 0;
        let lastKuliahId = "";

        for (let i = 0; i < items.length; i++) {
            if (signal.aborted) break;

            const item = items[i];
            const semPrefix = item.semesterLabel ? `[${item.semesterLabel}] ` : "";
            setProgress(i, items.length, `${i + 1}/${items.length} ${item.lecturerName}`);

            try {
                const html = await fetchHtml(item.url, signal, 1);
                const doc = parseHtmlResponse(html);
                const payload = buildPayloadFromRoot(doc, state.mode, false);
                const res = await postKuisioner(payload.formData, signal);

                successCount++;
                lastKuliahId = String(res.kuliah_id || payload.kuliahId || item.semesterKuliahId || "");
                const who = payload.lecturerTitle || item.lecturerName;
                addLog("ok", `${semPrefix}${item.courseName} — ${who} (${payload.answered} soal)`);
            } catch (err) {
                if (err.name === "AbortError") {
                    addLog("warn", `Proses dihentikan pada item ${i + 1}/${items.length}.`);
                    break;
                }
                failCount++;
                addLog("error", `${semPrefix}${item.courseName} — ${item.lecturerName}: ${err.message}`);
            }

            setProgress(i + 1, items.length, `${i + 1}/${items.length} selesai`);
            if (i < items.length - 1 && !signal.aborted) {
                await sleep(CONFIG.BATCH_DELAY_MS, signal).catch(() => {});
            }
        }

        if (successCount > 0) {
            refreshSemesterByKuliahId(lastKuliahId);
        }

        addLog(
            failCount === 0 ? "ok" : "warn",
            `Selesai: ${successCount} berhasil, ${failCount} gagal dari ${items.length} kuesioner.`,
        );
        if (successCount > 0) {
            notifyPageToast("success", `${successCount} kuisioner berhasil diisi otomatis`);
        }
    }

    async function handleRunCurrentSemester() {
        if (state.running) return;
        const container = document.querySelector("#response-detail");
        if (!container) {
            addLog("error", "Container #response-detail tidak ditemukan. Pastikan kamu di halaman KHS.");
            return;
        }

        const pending = collectPendingFromRoot(container);
        if (pending.length === 0) {
            addLog("info", "Tidak ada tombol 'Isi Kuisioner' tersisa di semester yang sedang dibuka.");
            return;
        }

        setRunningState(true);
        const signal = state.abortController.signal;
        addLog("info", `Memulai auto-isi ${pending.length} kuesioner (mode: ${RATING_PRESETS[state.mode].label})...`);

        try {
            await executeBatchItems(pending, signal);
        } finally {
            setRunningState(false);
            scheduleStatusRefresh();
        }
    }

    async function handleRunAllSemesters() {
        if (state.running) return;
        const semesters = getAllSemesterEntries();
        if (semesters.length === 0) {
            addLog("error", "Daftar semester tidak ditemukan di halaman ini.");
            return;
        }

        setRunningState(true);
        const signal = state.abortController.signal;
        const allPending = [];

        addLog("info", `Memindai ${semesters.length} semester untuk mencari kuesioner yang belum diisi...`);

        try {
            for (let i = 0; i < semesters.length; i++) {
                if (signal.aborted) break;

                const sem = semesters[i];
                setProgress(i, semesters.length, `Scan ${sem.label}`);

                try {
                    const html = await fetchHtml(sem.detailUrl, signal, 1);
                    const doc = parseHtmlResponse(html);
                    const found = collectPendingFromRoot(doc, sem.label, sem.kuliahId);
                    if (found.length > 0) {
                        allPending.push(...found);
                        addLog("info", `${sem.label}: ditemukan ${found.length} kuesioner belum diisi.`);
                    }
                } catch (err) {
                    if (err.name === "AbortError") throw err;
                    addLog("warn", `Gagal memindai ${sem.label}: ${err.message}`);
                }

                if (i < semesters.length - 1 && !signal.aborted) {
                    await sleep(CONFIG.SCAN_DELAY_MS, signal).catch(() => {});
                }
            }

            if (signal.aborted) {
                addLog("warn", "Pemindaian dihentikan.");
                return;
            }

            if (allPending.length === 0) {
                setProgress(1, 1, "Semua terisi");
                addLog("ok", "Semua semester sudah bersih — tidak ada kuesioner tersisa!");
                return;
            }

            addLog("info", `Total ${allPending.length} kuesioner ditemukan. Mulai mengisi...`);
            await executeBatchItems(allPending, signal);
        } catch (err) {
            if (err.name === "AbortError") {
                addLog("warn", "Proses dihentikan oleh pengguna.");
            } else {
                addLog("error", `Error: ${err.message}`);
            }
        } finally {
            setRunningState(false);
            scheduleStatusRefresh();
        }
    }

    function handleStop() {
        if (!state.running || !state.abortController) return;
        state.abortController.abort();
        addLog("warn", "Menghentikan proses...");
    }

    // ==================== Floating UI Construction ====================

    function injectStyles() {
        const oldStyle = document.getElementById(CONFIG.STYLE_ID);
        if (oldStyle) oldStyle.remove();

        const style = document.createElement("style");
        style.id = CONFIG.STYLE_ID;
        style.textContent = `
            #${CONFIG.PANEL_ID} {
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
            #${CONFIG.PANEL_ID}.is-minimized {
                width: auto;
            }
            #${CONFIG.PANEL_ID} .ca-header {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
                padding: 10px 12px;
                background: #1e293b;
                border-bottom: 1px solid #334155;
                cursor: grab;
            }
            #${CONFIG.PANEL_ID} .ca-header:active {
                cursor: grabbing;
            }
            #${CONFIG.PANEL_ID}.is-minimized .ca-header {
                border-bottom: none;
                cursor: pointer;
            }
            #${CONFIG.PANEL_ID} .ca-title-wrap {
                display: flex;
                align-items: center;
                gap: 8px;
                min-width: 0;
            }
            #${CONFIG.PANEL_ID} .ca-title {
                font-weight: 700;
                font-size: 13px;
                color: #f8fafc;
                white-space: nowrap;
            }
            #${CONFIG.PANEL_ID} .ca-badge {
                font-size: 11px;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 999px;
                background: #1e3a8a;
                color: #bfdbfe;
                white-space: nowrap;
            }
            #${CONFIG.PANEL_ID} .ca-badge.is-warn {
                background: #78350f;
                color: #fde68a;
            }
            #${CONFIG.PANEL_ID} .ca-badge.is-ok {
                background: #064e3b;
                color: #a7f3d0;
            }
            #${CONFIG.PANEL_ID} .ca-win-btns {
                display: flex;
                gap: 4px;
            }
            #${CONFIG.PANEL_ID} .ca-icon-btn {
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
            #${CONFIG.PANEL_ID} .ca-icon-btn:hover {
                background: #475569;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-body {
                padding: 12px;
                display: flex;
                flex-direction: column;
                gap: 10px;
            }
            #${CONFIG.PANEL_ID}.is-minimized .ca-body {
                display: none;
            }
            #${CONFIG.PANEL_ID} .ca-section-label {
                font-size: 11px;
                font-weight: 600;
                text-transform: uppercase;
                letter-spacing: 0.04em;
                color: #94a3b8;
                margin-bottom: 5px;
            }
            #${CONFIG.PANEL_ID} .ca-scale-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
                margin-bottom: 5px;
            }
            #${CONFIG.PANEL_ID} .ca-preset-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 5px;
            }
            #${CONFIG.PANEL_ID} .ca-btn {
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
            #${CONFIG.PANEL_ID} .ca-btn:hover:not(:disabled) {
                background: #334155;
                border-color: #475569;
            }
            #${CONFIG.PANEL_ID} .ca-btn:disabled {
                opacity: 0.48;
                cursor: not-allowed;
            }
            #${CONFIG.PANEL_ID} .ca-btn.is-active {
                background: #2563eb;
                border-color: #60a5fa;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary {
                background: #16a34a;
                border-color: #22c55e;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary:hover:not(:disabled) {
                background: #15803d;
            }
            #${CONFIG.PANEL_ID} .ca-btn-secondary {
                background: #1d4ed8;
                border-color: #3b82f6;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-secondary:hover:not(:disabled) {
                background: #1e40af;
            }
            #${CONFIG.PANEL_ID} .ca-btn-danger {
                background: #b91c1c;
                border-color: #ef4444;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-danger:hover:not(:disabled) {
                background: #991b1b;
            }
            #${CONFIG.PANEL_ID} .ca-stack {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-row {
                display: grid;
                grid-template-columns: 1fr 1fr 0.8fr;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-progress-wrap {
                display: flex;
                align-items: center;
                gap: 8px;
            }
            #${CONFIG.PANEL_ID} .ca-progress-track {
                flex: 1;
                height: 8px;
                background: #1e293b;
                border: 1px solid #334155;
                border-radius: 999px;
                overflow: hidden;
            }
            #${CONFIG.PANEL_ID} .ca-progress-fill {
                height: 100%;
                width: 0%;
                background: linear-gradient(90deg, #22c55e, #3b82f6);
                transition: width 0.2s ease;
            }
            #${CONFIG.PANEL_ID} .ca-progress-text {
                font-size: 11px;
                color: #94a3b8;
                min-width: 72px;
                text-align: right;
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${CONFIG.PANEL_ID} .ca-log {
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
            #${CONFIG.PANEL_ID} .ca-log-item {
                padding: 2px 0;
                border-bottom: 1px dashed rgba(51, 65, 85, 0.45);
                word-break: break-word;
            }
            #${CONFIG.PANEL_ID} .ca-log-item:last-child {
                border-bottom: none;
            }
            #${CONFIG.PANEL_ID} .ca-log-ok { color: #4ade80; }
            #${CONFIG.PANEL_ID} .ca-log-warn { color: #fbbf24; }
            #${CONFIG.PANEL_ID} .ca-log-error { color: #f87171; }
            #${CONFIG.PANEL_ID} .ca-log-info { color: #93c5fd; }
        `;
        document.head.appendChild(style);
    }

    const ui = {};

    function createButton(text, className, onClick, dataset = {}) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = className;
        btn.textContent = text;
        for (const [k, v] of Object.entries(dataset)) {
            btn.dataset[k] = v;
        }
        btn.addEventListener("click", onClick);
        return btn;
    }

    function buildPanel() {
        const oldPanel = document.getElementById(CONFIG.PANEL_ID);
        if (oldPanel) oldPanel.remove();

        const panel = document.createElement("div");
        panel.id = CONFIG.PANEL_ID;

        const header = document.createElement("div");
        header.className = "ca-header";

        const titleWrap = document.createElement("div");
        titleWrap.className = "ca-title-wrap";

        const title = document.createElement("span");
        title.className = "ca-title";
        title.textContent = "Cheat AIS v2";

        const badge = document.createElement("span");
        badge.className = "ca-badge";
        badge.textContent = "Siap";
        ui.badge = badge;

        titleWrap.append(title, badge);

        const winBtns = document.createElement("div");
        winBtns.className = "ca-win-btns";

        const minBtn = createButton("—", "ca-icon-btn", () => toggleMinimize());
        minBtn.title = "Minimize / Buka";
        ui.minBtn = minBtn;

        const closeBtn = createButton("✕", "ca-icon-btn", () => destroy());
        closeBtn.title = "Tutup panel";

        winBtns.append(minBtn, closeBtn);
        header.append(titleWrap, winBtns);

        const body = document.createElement("div");
        body.className = "ca-body";

        // Mode section
        const modeWrap = document.createElement("div");
        const modeLabel = document.createElement("div");
        modeLabel.className = "ca-section-label";
        modeLabel.textContent = "Skala Penilaian";

        const scaleGrid = document.createElement("div");
        scaleGrid.className = "ca-scale-grid";
        ui.modeButtons = [];

        for (const key of ["1", "2", "3", "4", "5"]) {
            const btn = createButton(key, "ca-btn", () => setMode(key), { mode: key });
            ui.modeButtons.push(btn);
            scaleGrid.appendChild(btn);
        }

        const presetGrid = document.createElement("div");
        presetGrid.className = "ca-preset-grid";
        for (const [key, label] of [
            ["baik", "Baik (4-5)"],
            ["buruk", "Buruk (1-3)"],
            ["acak", "Acak (1-5)"],
        ]) {
            const btn = createButton(label, "ca-btn", () => setMode(key), { mode: key });
            ui.modeButtons.push(btn);
            presetGrid.appendChild(btn);
        }

        modeWrap.append(modeLabel, scaleGrid, presetGrid);

        // Batch section
        const batchWrap = document.createElement("div");
        const batchLabel = document.createElement("div");
        batchLabel.className = "ca-section-label";
        batchLabel.textContent = "Auto Isi Background";

        const batchStack = document.createElement("div");
        batchStack.className = "ca-stack";

        const currentBtn = createButton("Auto Isi Semester Ini", "ca-btn ca-btn-primary", handleRunCurrentSemester);
        const allBtn = createButton("Scan & Isi Semua Semester", "ca-btn ca-btn-secondary", handleRunAllSemesters);
        ui.currentBtn = currentBtn;
        ui.allBtn = allBtn;
        batchStack.append(currentBtn, allBtn);
        batchWrap.append(batchLabel, batchStack);

        // Modal section
        const modalWrap = document.createElement("div");
        const modalLabel = document.createElement("div");
        modalLabel.className = "ca-section-label";
        modalLabel.textContent = "Kontrol Modal Terbuka";

        const modalRow = document.createElement("div");
        modalRow.className = "ca-row";
        const fillBtn = createButton("Isi Form", "ca-btn", handleFillModal);
        const submitBtn = createButton("Isi & Submit", "ca-btn ca-btn-secondary", handleFillAndSubmitModal);
        const resetBtn = createButton("Reset", "ca-btn", handleResetModal);
        ui.fillBtn = fillBtn;
        ui.submitBtn = submitBtn;
        ui.resetBtn = resetBtn;
        modalRow.append(fillBtn, submitBtn, resetBtn);
        modalWrap.append(modalLabel, modalRow);

        // Progress + Stop
        const progressWrap = document.createElement("div");
        progressWrap.className = "ca-progress-wrap";

        const track = document.createElement("div");
        track.className = "ca-progress-track";
        const fill = document.createElement("div");
        fill.className = "ca-progress-fill";
        track.appendChild(fill);
        ui.progressFill = fill;

        const progressText = document.createElement("span");
        progressText.className = "ca-progress-text";
        progressText.textContent = "Idle";
        ui.progressText = progressText;

        const stopBtn = createButton("Stop", "ca-btn ca-btn-danger", handleStop);
        stopBtn.disabled = true;
        ui.stopBtn = stopBtn;

        progressWrap.append(track, progressText, stopBtn);

        // Log
        const logBox = document.createElement("div");
        logBox.className = "ca-log";
        ui.logBox = logBox;

        body.append(modeWrap, batchWrap, modalWrap, progressWrap, logBox);
        panel.append(header, body);
        document.body.appendChild(panel);

        ui.panel = panel;
        ui.header = header;
        setMode(state.mode);
        setupDrag(panel, header);
    }

    function setupDrag(panel, handle) {
        let dragging = false;
        let moved = false;
        let offsetX = 0;
        let offsetY = 0;

        function onPointerDown(e) {
            if (e.target.closest("button")) return;
            dragging = true;
            moved = false;
            const rect = panel.getBoundingClientRect();
            offsetX = e.clientX - rect.left;
            offsetY = e.clientY - rect.top;
            panel.style.right = "auto";
            panel.style.bottom = "auto";
            panel.style.left = `${rect.left}px`;
            panel.style.top = `${rect.top}px`;
        }

        function onPointerMove(e) {
            if (!dragging) return;
            moved = true;
            const maxLeft = Math.max(0, window.innerWidth - panel.offsetWidth);
            const maxTop = Math.max(0, window.innerHeight - panel.offsetHeight);
            const left = Math.min(Math.max(0, e.clientX - offsetX), maxLeft);
            const top = Math.min(Math.max(0, e.clientY - offsetY), maxTop);
            panel.style.left = `${left}px`;
            panel.style.top = `${top}px`;
        }

        function onPointerUp() {
            if (dragging && !moved && state.minimized) {
                toggleMinimize(false);
            }
            dragging = false;
        }

        handle.addEventListener("pointerdown", onPointerDown);
        window.addEventListener("pointermove", onPointerMove);
        window.addEventListener("pointerup", onPointerUp);

        state.dragCleanup = () => {
            handle.removeEventListener("pointerdown", onPointerDown);
            window.removeEventListener("pointermove", onPointerMove);
            window.removeEventListener("pointerup", onPointerUp);
        };
    }

    function setMode(modeKey) {
        if (!RATING_PRESETS[modeKey]) return;
        state.mode = modeKey;
        for (const btn of ui.modeButtons || []) {
            btn.classList.toggle("is-active", btn.dataset.mode === modeKey);
        }
    }

    function toggleMinimize(force) {
        state.minimized = typeof force === "boolean" ? force : !state.minimized;
        ui.panel?.classList.toggle("is-minimized", state.minimized);
        if (ui.minBtn) {
            ui.minBtn.textContent = state.minimized ? "□" : "—";
        }
    }

    function setRunningState(running) {
        state.running = running;
        state.abortController = running ? new AbortController() : null;

        const disabled = running;
        if (ui.currentBtn) ui.currentBtn.disabled = disabled;
        if (ui.allBtn) ui.allBtn.disabled = disabled;
        if (ui.fillBtn) ui.fillBtn.disabled = disabled;
        if (ui.submitBtn) ui.submitBtn.disabled = disabled;
        if (ui.resetBtn) ui.resetBtn.disabled = disabled;
        if (ui.stopBtn) ui.stopBtn.disabled = !running;
    }

    function setProgress(current, total, label) {
        const pct = total > 0 ? Math.round((current / total) * 100) : 0;
        if (ui.progressFill) ui.progressFill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
        if (ui.progressText) ui.progressText.textContent = label || `${pct}%`;
    }

    function addLog(level, message) {
        if (!ui.logBox) return;
        const item = document.createElement("div");
        item.className = `ca-log-item ca-log-${level}`;
        const time = new Date().toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
        });
        item.textContent = `[${time}] ${message}`;
        ui.logBox.appendChild(item);

        while (ui.logBox.children.length > CONFIG.MAX_LOG_ITEMS) {
            ui.logBox.removeChild(ui.logBox.firstChild);
        }
        ui.logBox.scrollTop = ui.logBox.scrollHeight;
    }

    function refreshStatus() {
        const detail = document.querySelector("#response-detail");
        const pendingCount = detail ? collectPendingFromRoot(detail).length : 0;
        const hasModal = Boolean(findActiveModal());

        if (ui.currentBtn) {
            ui.currentBtn.textContent =
                pendingCount > 0
                    ? `Auto Isi Semester Ini (${pendingCount})`
                    : "Auto Isi Semester Ini (0)";
        }

        if (!ui.badge) return;
        ui.badge.classList.remove("is-warn", "is-ok");

        if (state.running) {
            ui.badge.textContent = "Berjalan...";
            ui.badge.classList.add("is-warn");
        } else if (hasModal) {
            ui.badge.textContent = "Modal aktif";
        } else if (!detail) {
            ui.badge.textContent = "Bukan KHS";
            ui.badge.classList.add("is-warn");
        } else if (pendingCount > 0) {
            ui.badge.textContent = `${pendingCount} belum diisi`;
            ui.badge.classList.add("is-warn");
        } else {
            ui.badge.textContent = "Semua terisi";
            ui.badge.classList.add("is-ok");
        }
    }

    function scheduleStatusRefresh() {
        clearTimeout(state.refreshTimer);
        state.refreshTimer = setTimeout(refreshStatus, 120);
    }

    function startObserver() {
        const observer = new MutationObserver(() => {
            scheduleStatusRefresh();
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class", "style"],
        });
        state.observer = observer;
    }

    function destroy() {
        if (state.abortController) {
            state.abortController.abort();
            state.abortController = null;
        }
        clearTimeout(state.refreshTimer);
        if (state.observer) {
            state.observer.disconnect();
            state.observer = null;
        }
        if (state.dragCleanup) {
            state.dragCleanup();
            state.dragCleanup = null;
        }
        document.getElementById(CONFIG.PANEL_ID)?.remove();
        document.getElementById(CONFIG.STYLE_ID)?.remove();
        delete window.__cheatAisCleanup;
        delete window.cheatAis;
    }

    window.__cheatAisCleanup = destroy;
    window.cheatAis = {
        open: () => toggleMinimize(false),
        minimize: () => toggleMinimize(true),
        destroy,
    };

    injectStyles();
    buildPanel();
    startObserver();
    refreshStatus();
    addLog("info", "Panel siap. Pilih skala lalu klik Auto Isi.");
})();
