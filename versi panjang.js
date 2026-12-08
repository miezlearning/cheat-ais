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
        THEME_KEY: "cheatAisTheme",
        LOGO_URL: "https://ais.unmul.ac.id/img/ais_icon.png",
        SUBMIT_URL: "/mahasiswa/khs/simpan_kuisioner",
        DETAIL_PREFIX: "/mahasiswa/khs/detail/",
        BATCH_DELAY_MS: 350,
        SCAN_DELAY_MS: 150,
        REQUEST_TIMEOUT_MS: 20000,
        MAX_LOG_ITEMS: 80,
    };

    const RATING_PRESETS = {
        "1": { label: "1", values: [1] },
        "2": { label: "2", values: [2] },
        "3": { label: "3", values: [3] },
        "4": { label: "4", values: [4] },
        "5": { label: "5", values: [5] },
        baik: { label: "Baik (4-5)", values: [4, 5] },
        buruk: { label: "Buruk (1-3)", values: [1, 2, 3] },
        acak: { label: "Acak (1-5)", values: [1, 2, 3, 4, 5] },
    };

    class SessionExpiredError extends Error {
        constructor(message = "Sesi login AIS sudah habis. Silakan login ulang lalu refresh halaman.") {
            super(message);
            this.name = "SessionExpiredError";
        }
    }

    const state = {
        mode: "baik",
        tab: "batch",
        theme: loadSavedTheme(),
        dryRun: false,
        running: false,
        minimized: false,
        logOpen: false,
        selectedIds: new Set(),
        semesterStatus: new Map(),
        activeSemesterHint: null,
        lastDetailEncryptedId: "",
        lastRenderSig: "",
        abortController: null,
        observer: null,
        dragCleanup: null,
        docClickCleanup: null,
        modalChangeCleanup: null,
        keydownCleanup: null,
        refreshTimer: null,
    };

    const ui = {
        modeButtons: [],
        tabButtons: [],
        checkboxes: new Map(),
        statusTags: new Map(),
    };

    function loadSavedTheme() {
        try {
            const saved = window.localStorage?.getItem(CONFIG.THEME_KEY);
            if (saved === "dark" || saved === "light") return saved;
        } catch {
            // Ignore storage restriction
        }
        return document.body?.classList?.contains("dark-only") ? "dark" : "light";
    }

    function saveTheme(theme) {
        try {
            window.localStorage?.setItem(CONFIG.THEME_KEY, theme);
        } catch {
            // Ignore storage restriction
        }
    }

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

    function createTimeoutSignal(parentSignal, timeoutMs = CONFIG.REQUEST_TIMEOUT_MS) {
        const controller = new AbortController();
        let timedOut = false;

        const onParentAbort = () => controller.abort();
        if (parentSignal) {
            if (parentSignal.aborted) {
                controller.abort();
            } else {
                parentSignal.addEventListener("abort", onParentAbort, { once: true });
            }
        }

        const timerId = setTimeout(() => {
            timedOut = true;
            controller.abort();
        }, timeoutMs);

        return {
            signal: controller.signal,
            didTimeout: () => timedOut,
            cleanup: () => {
                clearTimeout(timerId);
                if (parentSignal) parentSignal.removeEventListener("abort", onParentAbort);
            },
        };
    }

    function looksLikeLoginResponse(res, rawText) {
        try {
            if (res?.url) {
                const pathname = new URL(res.url, window.location.origin).pathname;
                if (/\/login\/?$/i.test(pathname)) return true;
            }
        } catch {
            // Ignore URL parse issues
        }
        const text = String(rawText || "");
        if (/<input[^>]+(?:name=["']password["']|type=["']password["'])/i.test(text)) {
            return true;
        }
        return false;
    }

    async function fetchWithRetry(url, acceptHeader, signal) {
        const headers = {
            Accept: acceptHeader,
            "X-Requested-With": "XMLHttpRequest",
        };
        const csrf = getCsrfToken();
        if (csrf) headers["X-CSRF-TOKEN"] = csrf;

        const retryStatuses = new Set([502, 503, 504]);
        let lastError;

        for (let attempt = 0; attempt <= 1; attempt++) {
            if (signal?.aborted) {
                throw new DOMException("Dibatalkan", "AbortError");
            }
            const reqTimeout = createTimeoutSignal(signal, CONFIG.REQUEST_TIMEOUT_MS);
            try {
                const res = await fetch(url, {
                    method: "GET",
                    credentials: "include",
                    cache: "no-store",
                    headers,
                    signal: reqTimeout.signal,
                });

                const rawText = await res.text();

                if (looksLikeLoginResponse(res, rawText)) {
                    throw new SessionExpiredError();
                }

                if (!res.ok) {
                    const err = new Error(`HTTP ${res.status}${res.statusText ? ` ${res.statusText}` : ""}`);
                    err.status = res.status;
                    throw err;
                }

                return rawText;
            } catch (err) {
                if (err.name === "SessionExpiredError") throw err;
                if (reqTimeout.didTimeout()) {
                    const timeoutErr = new Error("Timeout (20 detik)");
                    timeoutErr.status = 408;
                    lastError = timeoutErr;
                    if (attempt === 0 && !signal?.aborted) {
                        await sleep(500, signal);
                        continue;
                    }
                    throw timeoutErr;
                }
                if (err.name === "AbortError") throw err;
                lastError = err;
                const shouldRetry =
                    attempt === 0 && (err.status === undefined || retryStatuses.has(err.status));
                if (shouldRetry) {
                    await sleep(500, signal);
                    continue;
                }
                throw err;
            } finally {
                reqTimeout.cleanup();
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

    function parseHtml(html) {
        return new DOMParser().parseFromString(String(html || ""), "text/html");
    }

    function parseHtmlResponse(rawText) {
        const trimmed = String(rawText || "").trim();
        if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
            try {
                const parsed = JSON.parse(trimmed);
                if (parsed && typeof parsed.html === "string") {
                    return parseHtml(parsed.html);
                }
                const fragments = collectHtmlStrings(parsed);
                if (fragments.length > 0) {
                    return parseHtml(fragments.join("\n"));
                }
            } catch {
                // Fallback to raw HTML parsing
            }
        }
        return parseHtml(trimmed);
    }

    async function fetchKuisionerDoc(item, signal) {
        const reqUrl = new URL(item.url, window.location.origin);
        if (item.encryptedKuliahId) {
            reqUrl.searchParams.set("id", item.encryptedKuliahId);
        }

        const rawText = await fetchWithRetry(
            reqUrl.href,
            "application/json, text/javascript, */*; q=0.01",
            signal,
        );
        return parseHtmlResponse(rawText);
    }

    async function postKuisioner(formData, signal) {
        const headers = {};
        const jqHeaders = window.$?.ajaxSettings?.headers;
        if (jqHeaders && typeof jqHeaders === "object") {
            for (const [k, v] of Object.entries(jqHeaders)) {
                if (typeof v === "string" && v.trim()) {
                    headers[k] = v.trim();
                }
            }
        }
        headers.Accept = "application/json, text/javascript, */*; q=0.01";
        headers["X-Requested-With"] = "XMLHttpRequest";
        const csrf = getCsrfToken();
        if (csrf) headers["X-CSRF-TOKEN"] = csrf;

        const submitUrl = new URL(CONFIG.SUBMIT_URL, window.location.origin).href;
        const reqTimeout = createTimeoutSignal(signal, CONFIG.REQUEST_TIMEOUT_MS);

        try {
            const res = await fetch(submitUrl, {
                method: "POST",
                credentials: "include",
                headers,
                body: formData,
                signal: reqTimeout.signal,
            });

            const rawText = await res.text();
            if (looksLikeLoginResponse(res, rawText)) {
                throw new SessionExpiredError();
            }

            let data = null;
            try {
                data = JSON.parse(rawText);
            } catch {
                // Non-JSON response handled below
            }

            if (!res.ok || !data || data.status !== true) {
                let detailMsg = data?.message;
                if (!detailMsg && rawText) {
                    const titleMatch = rawText.match(/<title[^>]*>([^<]+)<\/title>/i);
                    const stripped = (titleMatch ? titleMatch[1] : rawText.replace(/<[^>]+>/g, " "))
                        .replace(/\s+/g, " ")
                        .trim();
                    if (stripped) detailMsg = stripped.slice(0, 120);
                }
                const err = new Error(
                    detailMsg
                        ? `${detailMsg} (HTTP ${res.status})`
                        : `Gagal menyimpan kuesioner (HTTP ${res.status}).`,
                );
                err.status = res.status;
                throw err;
            }

            return data;
        } catch (err) {
            if (reqTimeout.didTimeout()) {
                const timeoutErr = new Error("Timeout (20 detik)");
                timeoutErr.status = 408;
                throw timeoutErr;
            }
            throw err;
        } finally {
            reqTimeout.cleanup();
        }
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

    function countModalAnswered(root) {
        if (!root) return { answered: 0, total: 0 };
        const groups = getQuestionGroups(root);
        let answered = 0;
        for (const buttons of groups.values()) {
            if (buttons.some((btn) => btn.checked)) answered++;
        }
        return { answered, total: groups.size };
    }

    function selectRadioForGroup(buttons, modeKey) {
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
        return chosen || null;
    }

    function fillRootRadios(root, modeKey, onlyUnanswered = false) {
        const groups = getQuestionGroups(root);
        if (groups.size === 0) return 0;

        let filledCount = 0;
        for (const buttons of groups.values()) {
            const existing = buttons.find((btn) => btn.checked);
            if (onlyUnanswered && existing) continue;

            const chosen = selectRadioForGroup(buttons, modeKey);
            if (chosen) {
                chosen.checked = true;
                chosen.dispatchEvent(new Event("input", { bubbles: true }));
                chosen.dispatchEvent(new Event("change", { bubbles: true }));
                filledCount++;
            }
        }
        return filledCount;
    }

    function buildFormDataFromPairs(pairs, kuliahIdOverride = "") {
        const fd = new FormData();
        for (const [key, val] of pairs) {
            fd.append(key, key === "kuliah_id" && kuliahIdOverride ? kuliahIdOverride : val);
        }
        return fd;
    }

    function buildPayloadFromRoot(root, modeKey, options = {}) {
        const {
            updateDomChecked = false,
            preserveChecked = false,
            kuliahIdOverride = "",
        } = options;

        const kelasId = getScopedValue(root, "#kelas");
        const regPdId = getScopedValue(root, "#reg_pd");
        const semester = getScopedValue(root, "#semester");
        const nip = getScopedValue(root, "#nip");
        const numericKuliahId = getScopedValue(root, "#kuliah_id");
        const submitKuliahId = kuliahIdOverride || numericKuliahId;
        const token = getScopedValue(root, 'input[name="_token"]');

        if (!kelasId || !regPdId || !semester || !nip || !submitKuliahId) {
            throw new Error("Data hidden kuesioner tidak lengkap (kelas/reg_pd/semester/nip/kuliah_id).");
        }

        const groups = getQuestionGroups(root);
        if (groups.size === 0) {
            throw new Error("Pertanyaan radio kuesioner tidak ditemukan.");
        }

        const pairs = [];
        let answered = 0;

        for (const [name, buttons] of groups.entries()) {
            const existing = preserveChecked ? buttons.find((btn) => btn.checked) : null;
            const chosen = existing || selectRadioForGroup(buttons, modeKey);
            if (!chosen) continue;

            if (updateDomChecked && !existing) {
                chosen.checked = true;
                chosen.dispatchEvent(new Event("input", { bubbles: true }));
                chosen.dispatchEvent(new Event("change", { bubbles: true }));
            }
            pairs.push([name, chosen.value]);
            answered++;
        }

        if (answered < groups.size) {
            throw new Error(`Hanya ${answered}/${groups.size} pertanyaan yang bisa terisi.`);
        }

        pairs.push(["kelas_id", kelasId]);
        pairs.push(["reg_pd_id", regPdId]);
        pairs.push(["semester", semester]);
        pairs.push(["nip", nip]);
        pairs.push(["kuliah_id", submitKuliahId]);
        if (token) pairs.push(["_token", token]);

        const headerTitle = root.querySelector(".card-header h4, h4")?.textContent?.trim() || "";
        const lecturerTitle = headerTitle.replace(/^Kuisioner\s*-\s*/i, "").trim();

        return {
            formData: buildFormDataFromPairs(pairs),
            pairs,
            identityKey: `${kelasId}:${nip}:${semester}`,
            kuliahId: submitKuliahId,
            numericKuliahId,
            answered,
            totalQuestions: groups.size,
            lecturerTitle,
        };
    }

    async function submitFromRoot(root, modeKey, options, signal) {
        const { encryptedKuliahId = "", updateDomChecked = false, preserveChecked = false } = options;
        const payload = buildPayloadFromRoot(root, modeKey, {
            updateDomChecked,
            preserveChecked,
            kuliahIdOverride: encryptedKuliahId,
        });

        if (state.dryRun) {
            return {
                res: { status: true, kuliah_id: payload.numericKuliahId, simulated: true },
                payload,
            };
        }

        // Single POST only: AIS saves irreversibly, so never resend on error.
        const res = await postKuisioner(payload.formData, signal);
        return { res, payload };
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

    function collectPendingFromRoot(root, meta = {}) {
        if (!root) return [];

        const encryptedKuliahId = getScopedValue(root, "#kuliah_id");
        const links = Array.from(
            root.querySelectorAll('a.kuisioner[href], a[href*="/mahasiswa/khs/kuisioner/"]'),
        );
        const seen = new Set();
        const items = [];
        const rowButtonCounter = new WeakMap();
        const rowLinksTotal = new WeakMap();

        for (const link of links) {
            const row = link.closest("tr");
            if (row) rowLinksTotal.set(row, (rowLinksTotal.get(row) || 0) + 1);
        }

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
            const rowTotal = row ? rowLinksTotal.get(row) || 0 : 0;
            const lecturerName =
                row && badges.length === rowTotal && badges[idxInRow]
                    ? badges[idxInRow].textContent.trim()
                    : `Dosen ${idxInRow + 1}`;
            const courseName = extractCourseName(row);

            items.push({
                url: absUrl,
                encryptedKuliahId,
                courseName,
                lecturerName,
                semesterLabel: meta.semesterLabel || "",
                semesterKuliahId: meta.semesterKuliahId || "",
                targetId: meta.targetId || "",
            });
        }

        return items;
    }

    function getAllSemesterEntries() {
        const listItems = Array.from(
            document.querySelectorAll("#paginated-list li.inbox-data.lihat, li.inbox-data.lihat, li.lihat"),
        );

        const entries = [];
        const seenKeys = new Set();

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
            if (!key || seenKeys.has(key)) continue;
            seenKeys.add(key);

            const label =
                el.querySelector("div.email-data > span")?.textContent?.trim() ||
                `Semester ${i + 1}`;
            const kuliahId = (el.id || "").replace(/^kuliah-/, "");
            const detailUrl = new URL(`${CONFIG.DETAIL_PREFIX}${key}`, window.location.origin).href;

            const badgeTexts = Array.from(el.querySelectorAll(".email-data .badge")).map((b) =>
                b.textContent.trim(),
            );
            const sksText = badgeTexts.find((t) => /^SKS\s*:/i.test(t)) || "";
            const ipsText = badgeTexts.find((t) => /^IPS\s*:/i.test(t)) || "";
            const metaText = [sksText, ipsText].filter(Boolean).join(" / ");

            entries.push({
                id: `sem:${kuliahId || i}`,
                key,
                label,
                metaText,
                kuliahId,
                detailUrl,
                element: el,
            });
        }
        return entries;
    }

    function findActiveModal() {
        const candidates = [
            document.querySelector("#modal-xl.show"),
            document.querySelector(".bd-example-modal-xl.show"),
            document.querySelector(".modal.show"),
        ];

        for (const modal of candidates) {
            if (!modal) continue;
            if (typeof window.getComputedStyle === "function") {
                const style = window.getComputedStyle(modal);
                if (style && (style.display === "none" || style.visibility === "hidden")) {
                    continue;
                }
            }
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

    function confirmAction(message) {
        return typeof window.confirm === "function" ? window.confirm(message) : true;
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

    // ==================== Actions (Modal & Batch) ====================

    function handleFillModal() {
        const modal = findActiveModal();
        if (!modal) {
            addLog("warn", "Modal kuesioner belum terbuka. Klik tombol Isi Kuisioner di tabel dulu.");
            return;
        }
        const count = fillRootRadios(modal, state.mode, false);
        if (count === 0) {
            addLog("error", "Tidak ada pilihan radio kuesioner ditemukan di dalam modal.");
            return;
        }
        updateHeaderSubtitle();
        addLog("ok", `Form modal diisi (${count} soal) dengan skala: ${RATING_PRESETS[state.mode].label}.`);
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
        updateHeaderSubtitle();
        addLog("info", `Reset modal selesai (${resetCount} jawaban dihapus).`);
    }

    async function handleFillAndSubmitModal() {
        if (state.running) return;
        const modal = findActiveModal();
        if (!modal) {
            addLog("warn", "Modal kuesioner belum terbuka.");
            return;
        }

        if (!state.dryRun) {
            const who =
                modal.querySelector(".card-header h4, h4")?.textContent?.trim().replace(/^Kuisioner\s*-\s*/i, "") ||
                "dosen ini";
            const { answered, total } = countModalAnswered(modal);
            const ok = confirmAction(
                `Kirim kuesioner untuk ${who}?\n\n${answered} dari ${total} soal sudah kamu pilih dan tetap dipakai, sisanya diisi skala ${RATING_PRESETS[state.mode].label}.\n\nSetelah terkirim, jawaban tidak bisa diubah lagi di AIS.`,
            );
            if (!ok) {
                addLog("info", "Kirim modal dibatalkan.");
                return;
            }
        }

        setRunningState(true);
        setProgress(0, 1, state.dryRun ? "Simulasi modal..." : "Mengirim modal...");
        const signal = state.abortController.signal;

        try {
            const encryptedKuliahId = getScopedValue(
                document.querySelector("#response-detail") || document,
                "#kuliah_id",
            );
            const { res: data, payload } = await submitFromRoot(
                modal,
                state.mode,
                {
                    encryptedKuliahId,
                    updateDomChecked: !state.dryRun,
                    preserveChecked: true,
                },
                signal,
            );
            const targetId = data.kuliah_id || payload.numericKuliahId;

            if (data.simulated) {
                setProgress(1, 1, "Simulasi selesai");
                addLog(
                    "info",
                    `[SIMULASI] Modal siap kirim (${payload.lecturerTitle || "Dosen"}, ${payload.answered} soal). Tidak dikirim ke server.`,
                );
            } else {
                setProgress(1, 1, "Terkirim");
                notifyPageToast("success", "berhasil menginput kuisioner");
                closeActiveModal(modal);
                refreshSemesterByKuliahId(targetId);
                addLog("ok", `Submit modal berhasil (${payload.lecturerTitle || "Dosen"}, ${payload.answered} soal).`);
            }
        } catch (err) {
            if (err.name === "AbortError") {
                addLog("warn", "Submit dibatalkan.");
            } else {
                notifyPageToast("danger", err.message);
                addLog("error", `Gagal submit modal: ${err.message}`);
            }
        } finally {
            setRunningState(false);
            scheduleRefresh();
        }
    }

    function setSemesterTag(targetId, text, tone = "neutral") {
        state.semesterStatus.set(targetId, { text, tone });
        const el = ui.statusTags.get(targetId);
        if (!el) return;
        el.textContent = text;
        el.dataset.tone = tone;
    }

    async function handleRunSelected() {
        if (state.running) return;
        if (state.selectedIds.size === 0) {
            addLog("warn", "Pilih minimal satu semester terlebih dahulu.");
            return;
        }

        setRunningState(true);
        setLogExpanded(true);
        const signal = state.abortController.signal;

        const allEntries = getAllSemesterEntries();
        const entryById = new Map(allEntries.map((e) => [e.id, e]));
        const queue = [];
        const seenUrls = new Set();
        const perTargetStats = new Map();

        const selectedList = Array.from(state.selectedIds);
        const hasCurrent = state.selectedIds.has("__current__");
        const activeHintId = state.activeSemesterHint?.kuliahId
            ? `sem:${state.activeSemesterHint.kuliahId}`
            : "";
        const currentEncryptedId = hasCurrent
            ? getScopedValue(document.querySelector("#response-detail") || document, "#kuliah_id")
            : "";

        addLog("info", `Menyiapkan ${selectedList.length} target semester (skala: ${RATING_PRESETS[state.mode].label})...`);

        try {
            // 1. Collect links from selected targets
            for (let i = 0; i < selectedList.length; i++) {
                if (signal.aborted) break;
                const targetId = selectedList[i];

                if (targetId === "__current__") {
                    const detail = document.querySelector("#response-detail");
                    const label = state.activeSemesterHint?.label || "Semester Terbuka";
                    const items = detail
                        ? collectPendingFromRoot(detail, {
                              semesterLabel: label,
                              semesterKuliahId: state.activeSemesterHint?.kuliahId || "",
                              targetId,
                          })
                        : [];
                    let added = 0;
                    for (const item of items) {
                        if (!seenUrls.has(item.url)) {
                            seenUrls.add(item.url);
                            queue.push(item);
                            added++;
                        }
                    }
                    perTargetStats.set(targetId, { total: added, ok: 0, fail: 0 });
                    setSemesterTag(targetId, added > 0 ? `${added} siap` : "0 tersisa", added > 0 ? "warn" : "ok");
                    continue;
                }

                // Skip redundant fetch if __current__ already represents this exact semester
                if (hasCurrent && activeHintId && targetId === activeHintId) {
                    setSemesterTag(targetId, "Diwakili aktif", "info");
                    continue;
                }

                const entry = entryById.get(targetId);
                if (!entry) continue;

                setProgress(i, selectedList.length, `Scan ${entry.label}`);
                setSemesterTag(targetId, "Memindai...", "info");

                try {
                    const rawHtml = await fetchWithRetry(
                        entry.detailUrl,
                        "text/html, */*; q=0.01",
                        signal,
                    );
                    const doc = parseHtmlResponse(rawHtml);
                    const fetchedEncryptedId = getScopedValue(doc, "#kuliah_id");
                    if (hasCurrent && currentEncryptedId && fetchedEncryptedId === currentEncryptedId) {
                        setSemesterTag(targetId, "Diwakili aktif", "info");
                        continue;
                    }

                    const items = collectPendingFromRoot(doc, {
                        semesterLabel: entry.label,
                        semesterKuliahId: entry.kuliahId,
                        targetId,
                    });

                    let added = 0;
                    for (const item of items) {
                        if (!seenUrls.has(item.url)) {
                            seenUrls.add(item.url);
                            queue.push(item);
                            added++;
                        }
                    }
                    perTargetStats.set(targetId, { total: added, ok: 0, fail: 0 });
                    setSemesterTag(targetId, added > 0 ? `${added} siap` : "0 tersisa", added > 0 ? "warn" : "ok");
                    addLog("info", `${entry.label}: ${added} kuesioner belum diisi.`);
                } catch (err) {
                    if (err.name === "SessionExpiredError") throw err;
                    if (err.name === "AbortError") throw err;
                    setSemesterTag(targetId, err.status ? `HTTP ${err.status}` : "Gagal", "error");
                    addLog("error", `Gagal membuka ${entry.label}: ${err.message}`);
                }

                if (i < selectedList.length - 1 && !signal.aborted) {
                    await sleep(CONFIG.SCAN_DELAY_MS, signal).catch(() => {});
                }
            }

            if (signal.aborted) {
                addLog("warn", "Proses dihentikan oleh pengguna.");
                return;
            }

            if (queue.length === 0) {
                setProgress(1, 1, "Tidak ada antrian");
                addLog("ok", "Tidak ada kuesioner tersisa pada semester yang dipilih.");
                return;
            }

            // 2. Submit each item sequentially with identity deduplication
            let successCount = 0;
            let failCount = 0;
            let skippedCount = 0;
            let lastKuliahId = "";
            let currentRefreshId = "";
            const isSim = state.dryRun;
            const processedIdentities = new Set();

            if (
                !isSim &&
                !confirmAction(
                    `Kirim hingga ${queue.length} kuesioner dengan skala ${RATING_PRESETS[state.mode].label}?\n\nData yang sudah terkirim tidak bisa diubah lagi di AIS.`,
                )
            ) {
                setProgress(0, 1, "Dibatalkan");
                addLog("warn", "Dibatalkan sebelum mengirim. Tidak ada data yang dikirim.");
                return;
            }

            addLog(
                "info",
                isSim
                    ? `[SIMULASI] Memvalidasi ${queue.length} kuesioner tanpa mengirim ke server...`
                    : `Mulai mengisi ${queue.length} kuesioner secara otomatis...`,
            );

            for (let i = 0; i < queue.length; i++) {
                if (signal.aborted) break;

                const item = queue[i];
                const prefix = item.semesterLabel ? `[${item.semesterLabel}] ` : "";
                setProgress(i, queue.length, `${i + 1}/${queue.length} ${item.lecturerName}`);

                try {
                    const doc = await fetchKuisionerDoc(item, signal);
                    const previewPayload = buildPayloadFromRoot(doc, state.mode, {
                        updateDomChecked: false,
                        preserveChecked: false,
                        kuliahIdOverride: item.encryptedKuliahId,
                    });

                    if (processedIdentities.has(previewPayload.identityKey)) {
                        skippedCount++;
                        const stat = perTargetStats.get(item.targetId);
                        if (stat) {
                            stat.ok++;
                            if (stat.ok + stat.fail >= stat.total) {
                                setSemesterTag(item.targetId, isSim ? "Simulasi ok" : "Selesai", "ok");
                            }
                        }
                        addLog(
                            "info",
                            `${prefix}${item.courseName} / ${previewPayload.lecturerTitle || item.lecturerName}: sudah ada di antrian, dilewati.`,
                        );
                        setProgress(i + 1, queue.length, `${i + 1}/${queue.length} selesai`);
                        continue;
                    }

                    processedIdentities.add(previewPayload.identityKey);

                    let res;
                    let payload = previewPayload;
                    if (isSim) {
                        res = { status: true, kuliah_id: payload.numericKuliahId, simulated: true };
                    } else {
                        res = await postKuisioner(payload.formData, signal);
                    }

                    successCount++;
                    lastKuliahId = String(
                        res.kuliah_id || payload.numericKuliahId || item.semesterKuliahId || "",
                    );
                    if (item.targetId === "__current__") currentRefreshId = lastKuliahId;
                    const stat = perTargetStats.get(item.targetId);
                    if (stat) {
                        stat.ok++;
                        if (stat.ok + stat.fail >= stat.total) {
                            const doneLabel = isSim
                                ? (stat.fail === 0 ? "Simulasi ok" : `${stat.ok}/${stat.total} sim`)
                                : (stat.fail === 0 ? "Selesai" : `${stat.ok}/${stat.total} ok`);
                            setSemesterTag(
                                item.targetId,
                                doneLabel,
                                stat.fail === 0 ? "ok" : "warn",
                            );
                        } else {
                            setSemesterTag(item.targetId, `${stat.ok}/${stat.total}`, "info");
                        }
                    }

                    const who = payload.lecturerTitle || item.lecturerName;
                    addLog(
                        isSim ? "info" : "ok",
                        `${isSim ? "[SIMULASI] " : ""}${prefix}${item.courseName} / ${who} (${payload.answered} soal)`,
                    );
                } catch (err) {
                    if (err.name === "SessionExpiredError") {
                        addLog("error", err.message);
                        notifyPageToast("danger", err.message);
                        break;
                    }
                    if (err.name === "AbortError") {
                        addLog("warn", `Dihentikan pada item ${i + 1}/${queue.length}.`);
                        break;
                    }
                    failCount++;
                    const stat = perTargetStats.get(item.targetId);
                    if (stat) {
                        stat.fail++;
                        if (stat.ok + stat.fail >= stat.total) {
                            setSemesterTag(item.targetId, `${stat.ok}/${stat.total} ok`, "error");
                        }
                    }
                    addLog("error", `${prefix}${item.courseName} / ${item.lecturerName}: ${err.message}`);
                }

                setProgress(i + 1, queue.length, `${i + 1}/${queue.length} selesai`);
                if (i < queue.length - 1 && !signal.aborted) {
                    await sleep(CONFIG.BATCH_DELAY_MS, signal).catch(() => {});
                }
            }

            if (successCount > 0 && !isSim) {
                refreshSemesterByKuliahId(currentRefreshId || lastKuliahId);
                notifyPageToast("success", `${successCount} kuisioner berhasil diisi otomatis`);
            }

            const skipNote = skippedCount > 0 ? `, ${skippedCount} duplikat dilewati` : "";
            addLog(
                failCount === 0 ? "ok" : "warn",
                isSim
                    ? `Simulasi selesai: ${successCount} siap kirim, ${failCount} gagal${skipNote}. Tidak ada data dikirim ke server.`
                    : `Selesai: ${successCount} berhasil, ${failCount} gagal${skipNote} dari ${queue.length} kuesioner.`,
            );
        } catch (err) {
            if (err.name === "SessionExpiredError") {
                addLog("error", err.message);
                notifyPageToast("danger", err.message);
            } else if (err.name === "AbortError") {
                addLog("warn", "Proses dihentikan oleh pengguna.");
            } else {
                addLog("error", `Error: ${err.message}`);
            }
        } finally {
            setRunningState(false);
            scheduleRefresh();
        }
    }

    function handleStop() {
        if (!state.running || !state.abortController) return;
        state.abortController.abort();
        addLog("warn", "Menghentikan proses...");
    }

    // ==================== Floating UI Construction (AIS Cuba Design) ====================

    function createSvgIcon(pathD, size = 15) {
        const ns = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(ns, "svg");
        svg.setAttribute("width", String(size));
        svg.setAttribute("height", String(size));
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("fill", "none");
        svg.setAttribute("stroke", "currentColor");
        svg.setAttribute("stroke-width", "2");
        svg.setAttribute("stroke-linecap", "round");
        svg.setAttribute("stroke-linejoin", "round");
        svg.setAttribute("aria-hidden", "true");

        const paths = Array.isArray(pathD) ? pathD : [pathD];
        for (const d of paths) {
            const p = document.createElementNS(ns, "path");
            p.setAttribute("d", d);
            svg.appendChild(p);
        }
        return svg;
    }

    function injectStyles() {
        document.getElementById(CONFIG.STYLE_ID)?.remove();

        const style = document.createElement("style");
        style.id = CONFIG.STYLE_ID;
        style.textContent = `
            #${CONFIG.PANEL_ID} {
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
            #${CONFIG.PANEL_ID}[data-theme="dark"] {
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
            #${CONFIG.PANEL_ID} *,
            #${CONFIG.PANEL_ID} *::before,
            #${CONFIG.PANEL_ID} *::after {
                box-sizing: border-box;
            }
            #${CONFIG.PANEL_ID} [hidden] {
                display: none !important;
            }
            #${CONFIG.PANEL_ID} button,
            #${CONFIG.PANEL_ID} input[type="checkbox"],
            #${CONFIG.PANEL_ID} label {
                cursor: pointer;
            }
            #${CONFIG.PANEL_ID} button:disabled,
            #${CONFIG.PANEL_ID} input:disabled {
                cursor: not-allowed;
                opacity: 0.5;
            }
            #${CONFIG.PANEL_ID} button:focus-visible,
            #${CONFIG.PANEL_ID} input:focus-visible {
                outline: 2px solid var(--ca-accent);
                outline-offset: 2px;
            }
            #${CONFIG.PANEL_ID}.is-minimized {
                width: auto;
                max-height: none;
            }
            #${CONFIG.PANEL_ID} .ca-header {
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
            #${CONFIG.PANEL_ID} .ca-header:active {
                cursor: grabbing;
            }
            #${CONFIG.PANEL_ID}.is-minimized .ca-header {
                border-bottom: none;
                cursor: pointer;
            }
            #${CONFIG.PANEL_ID} .ca-brand {
                display: flex;
                align-items: center;
                gap: 9px;
                min-width: 0;
            }
            #${CONFIG.PANEL_ID} .ca-logo {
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
            #${CONFIG.PANEL_ID} .ca-logo img {
                width: 16px;
                height: 22px;
                object-fit: contain;
                display: block;
            }
            #${CONFIG.PANEL_ID} .ca-logo.is-fallback {
                background: var(--ca-accent);
                border-color: var(--ca-accent);
                color: #ffffff;
                font-weight: 700;
                font-size: 10.5px;
                letter-spacing: 0.02em;
            }
            #${CONFIG.PANEL_ID} .ca-title-group {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${CONFIG.PANEL_ID} .ca-title-row {
                display: flex;
                align-items: center;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-title {
                font-weight: 700;
                font-size: 13.5px;
                color: var(--ca-text);
                white-space: nowrap;
            }
            #${CONFIG.PANEL_ID} .ca-ver {
                font-size: 10.5px;
                font-weight: 600;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${CONFIG.PANEL_ID} .ca-subtitle {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 11.5px;
                color: var(--ca-text-muted);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${CONFIG.PANEL_ID} .ca-win-actions {
                display: flex;
                align-items: center;
                gap: 4px;
                flex-shrink: 0;
            }
            #${CONFIG.PANEL_ID} .ca-icon-btn {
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
            #${CONFIG.PANEL_ID} .ca-icon-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${CONFIG.PANEL_ID} .ca-tabs {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 5px;
                padding: 8px 12px 0;
                background: var(--ca-bg);
            }
            #${CONFIG.PANEL_ID}.is-minimized .ca-tabs,
            #${CONFIG.PANEL_ID}.is-minimized .ca-body {
                display: none;
            }
            #${CONFIG.PANEL_ID} .ca-tab-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s, border-color 0.15s;
            }
            #${CONFIG.PANEL_ID} .ca-tab-btn:hover:not(:disabled) {
                color: var(--ca-text);
                background: var(--ca-surface-alt);
            }
            #${CONFIG.PANEL_ID} .ca-tab-btn.is-active {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
                border-color: var(--ca-accent);
            }
            #${CONFIG.PANEL_ID} .ca-body {
                padding: 12px;
                overflow-y: auto;
                display: flex;
                flex-direction: column;
                gap: 12px;
            }
            #${CONFIG.PANEL_ID} .ca-panel-section {
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-section-head {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 8px;
            }
            #${CONFIG.PANEL_ID} .ca-section-label {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
            }
            #${CONFIG.PANEL_ID} .ca-quick-links {
                display: flex;
                gap: 4px;
            }
            #${CONFIG.PANEL_ID} .ca-link-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                border-radius: 6px;
                padding: 3px 8px;
                font-size: 11px;
                font-weight: 600;
                transition: background-color 0.15s, color 0.15s;
            }
            #${CONFIG.PANEL_ID} .ca-link-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
                color: var(--ca-text);
            }
            #${CONFIG.PANEL_ID} .ca-sem-list {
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
            #${CONFIG.PANEL_ID} .ca-sem-item {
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
            #${CONFIG.PANEL_ID} .ca-sem-item:hover {
                background: var(--ca-bg);
                border-color: var(--ca-border-strong);
            }
            #${CONFIG.PANEL_ID} .ca-sem-item.is-checked {
                background: var(--ca-bg);
                border-color: var(--ca-accent);
            }
            #${CONFIG.PANEL_ID} .ca-sem-left {
                display: flex;
                align-items: flex-start;
                gap: 8px;
                min-width: 0;
                flex: 1;
            }
            #${CONFIG.PANEL_ID} .ca-sem-left input[type="checkbox"] {
                margin-top: 2px;
                width: 15px;
                height: 15px;
                accent-color: var(--ca-accent);
                flex-shrink: 0;
            }
            #${CONFIG.PANEL_ID} .ca-sem-text {
                display: flex;
                flex-direction: column;
                min-width: 0;
            }
            #${CONFIG.PANEL_ID} .ca-sem-name {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${CONFIG.PANEL_ID} .ca-sem-meta {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 10.5px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
            }
            #${CONFIG.PANEL_ID} .ca-tag {
                font-size: 10.5px;
                font-weight: 600;
                padding: 2px 7px;
                border-radius: 5px;
                white-space: nowrap;
                font-variant-numeric: tabular-nums;
                background: var(--ca-surface-alt);
                color: var(--ca-text-muted);
            }
            #${CONFIG.PANEL_ID} .ca-tag[data-tone="ok"] {
                background: var(--ca-ok-bg);
                color: var(--ca-ok-text);
            }
            #${CONFIG.PANEL_ID} .ca-tag[data-tone="warn"] {
                background: var(--ca-warn-bg);
                color: var(--ca-warn-text);
            }
            #${CONFIG.PANEL_ID} .ca-tag[data-tone="error"] {
                background: var(--ca-err-bg);
                color: var(--ca-err-text);
            }
            #${CONFIG.PANEL_ID} .ca-tag[data-tone="info"] {
                background: var(--ca-accent-soft);
                color: var(--ca-accent-text);
            }
            #${CONFIG.PANEL_ID} .ca-scale-grid {
                display: grid;
                grid-template-columns: repeat(5, 1fr);
                gap: 5px;
            }
            #${CONFIG.PANEL_ID} .ca-preset-grid {
                display: grid;
                grid-template-columns: repeat(3, 1fr);
                gap: 5px;
            }
            #${CONFIG.PANEL_ID} .ca-btn {
                border: 1px solid var(--ca-border-strong);
                background: var(--ca-surface);
                color: var(--ca-text);
                border-radius: 6px;
                padding: 7px 10px;
                font-size: 12px;
                font-weight: 600;
                transition: background-color 0.15s, border-color 0.15s, color 0.15s;
            }
            #${CONFIG.PANEL_ID} .ca-btn:hover:not(:disabled) {
                background: var(--ca-surface-alt);
            }
            #${CONFIG.PANEL_ID} .ca-btn.is-active {
                background: var(--ca-accent-soft);
                border-color: var(--ca-accent);
                color: var(--ca-accent-text);
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary {
                background: var(--ca-accent);
                border-color: var(--ca-accent);
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary:hover:not(:disabled) {
                background: var(--ca-accent-hover);
                border-color: var(--ca-accent-hover);
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary.is-sim {
                background: #a15600;
                border-color: #a15600;
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-primary.is-sim:hover:not(:disabled) {
                background: #874700;
                border-color: #874700;
            }
            #${CONFIG.PANEL_ID}[data-theme="dark"] .ca-btn-primary.is-sim {
                background: #f59e0b;
                border-color: #f59e0b;
                color: #1d1e26;
            }
            #${CONFIG.PANEL_ID}[data-theme="dark"] .ca-btn-primary.is-sim:hover:not(:disabled) {
                background: #d97706;
                border-color: #d97706;
            }
            #${CONFIG.PANEL_ID} .ca-btn-danger {
                background: var(--ca-danger);
                border-color: var(--ca-danger);
                color: #ffffff;
            }
            #${CONFIG.PANEL_ID} .ca-btn-danger:hover:not(:disabled) {
                background: var(--ca-danger-hover);
                border-color: var(--ca-danger-hover);
            }
            #${CONFIG.PANEL_ID} .ca-sim-card {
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
            #${CONFIG.PANEL_ID} .ca-sim-card.is-active {
                background: var(--ca-warn-bg);
                border-color: #d97706;
            }
            #${CONFIG.PANEL_ID} .ca-sim-info {
                display: flex;
                flex-direction: column;
                gap: 2px;
                min-width: 0;
                flex: 1;
            }
            #${CONFIG.PANEL_ID} .ca-sim-head {
                display: flex;
                align-items: center;
                gap: 6px;
                flex-wrap: wrap;
            }
            #${CONFIG.PANEL_ID} .ca-sim-title {
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
            }
            #${CONFIG.PANEL_ID} .ca-sim-pill {
                font-size: 10px;
                font-weight: 700;
                padding: 1px 6px;
                border-radius: 4px;
                background: var(--ca-surface-alt);
                color: var(--ca-text-muted);
            }
            #${CONFIG.PANEL_ID} .ca-sim-card.is-active .ca-sim-pill {
                background: rgba(161, 86, 0, 0.14);
                color: var(--ca-warn-text);
            }
            #${CONFIG.PANEL_ID} .ca-sim-desc {
                font-family: "Roboto", "Rubik", system-ui, sans-serif;
                font-size: 11px;
                color: var(--ca-text-muted);
                line-height: 1.35;
            }
            #${CONFIG.PANEL_ID} .ca-sim-card.is-active .ca-sim-desc {
                color: var(--ca-warn-text);
            }
            #${CONFIG.PANEL_ID} .ca-sim-card input[type="checkbox"] {
                width: 16px;
                height: 16px;
                accent-color: #d97706;
                flex-shrink: 0;
            }
            #${CONFIG.PANEL_ID} .ca-action-bar {
                display: flex;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-action-bar .ca-btn-primary {
                flex: 1;
            }
            #${CONFIG.PANEL_ID} .ca-progress-box {
                display: flex;
                flex-direction: column;
                gap: 4px;
            }
            #${CONFIG.PANEL_ID} .ca-progress-track {
                height: 6px;
                background: var(--ca-surface-alt);
                border-radius: 999px;
                overflow: hidden;
            }
            #${CONFIG.PANEL_ID} .ca-progress-fill {
                height: 100%;
                width: 0%;
                background: var(--ca-accent);
                transition: width 0.2s ease;
            }
            #${CONFIG.PANEL_ID} .ca-progress-meta {
                display: flex;
                justify-content: space-between;
                font-size: 11px;
                color: var(--ca-text-muted);
                font-variant-numeric: tabular-nums;
                gap: 8px;
            }
            #${CONFIG.PANEL_ID} .ca-progress-label {
                white-space: nowrap;
                overflow: hidden;
                text-overflow: ellipsis;
            }
            #${CONFIG.PANEL_ID} .ca-log-wrap {
                border-top: 1px solid var(--ca-border);
                padding-top: 8px;
                display: flex;
                flex-direction: column;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-log-box {
                max-height: 120px;
                overflow-y: auto;
                background: var(--ca-log-bg);
                border: 1px solid var(--ca-border-strong);
                border-radius: 6px;
                padding: 6px 8px;
                font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
                font-size: 11px;
            }
            #${CONFIG.PANEL_ID} .ca-log-box[hidden] {
                display: none;
            }
            #${CONFIG.PANEL_ID} .ca-log-item {
                padding: 2px 0;
                border-bottom: 1px dashed var(--ca-border);
                word-break: break-word;
            }
            #${CONFIG.PANEL_ID} .ca-log-item:last-child {
                border-bottom: none;
            }
            #${CONFIG.PANEL_ID} .ca-log-ok { color: var(--ca-ok-text); }
            #${CONFIG.PANEL_ID} .ca-log-warn { color: var(--ca-warn-text); }
            #${CONFIG.PANEL_ID} .ca-log-error { color: var(--ca-err-text); }
            #${CONFIG.PANEL_ID} .ca-log-info { color: var(--ca-text-muted); }
            #${CONFIG.PANEL_ID} .ca-empty {
                padding: 10px;
                border: 1px dashed var(--ca-border-strong);
                border-radius: 6px;
                background: var(--ca-surface);
                color: var(--ca-text-muted);
                font-size: 12px;
            }
            #${CONFIG.PANEL_ID} .ca-modal-meta {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 8px;
                font-size: 12px;
                font-weight: 600;
                color: var(--ca-text);
                font-variant-numeric: tabular-nums;
            }
            #${CONFIG.PANEL_ID} .ca-modal-grid {
                display: grid;
                grid-template-columns: 1fr 1fr;
                gap: 6px;
            }
            #${CONFIG.PANEL_ID} .ca-modal-grid .ca-btn-reset {
                grid-column: span 2;
            }
            @media (prefers-reduced-motion: reduce) {
                #${CONFIG.PANEL_ID} * {
                    transition: none !important;
                }
            }
        `;
        document.head.appendChild(style);
    }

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

    function buildScaleSection() {
        const wrap = document.createElement("div");
        wrap.className = "ca-panel-section";

        const head = document.createElement("div");
        head.className = "ca-section-head";
        const label = document.createElement("span");
        label.className = "ca-section-label";
        label.textContent = "Skala Penilaian";
        head.appendChild(label);

        const scaleGrid = document.createElement("div");
        scaleGrid.className = "ca-scale-grid";
        for (const key of ["1", "2", "3", "4", "5"]) {
            const btn = createButton(key, "ca-btn", () => setMode(key), { mode: key });
            ui.modeButtons.push(btn);
            scaleGrid.appendChild(btn);
        }

        const presetGrid = document.createElement("div");
        presetGrid.className = "ca-preset-grid";
        for (const [key, text] of [
            ["baik", "Baik (4-5)"],
            ["buruk", "Buruk (1-3)"],
            ["acak", "Acak (1-5)"],
        ]) {
            const btn = createButton(text, "ca-btn", () => setMode(key), { mode: key });
            ui.modeButtons.push(btn);
            presetGrid.appendChild(btn);
        }

        wrap.append(head, scaleGrid, presetGrid);
        return wrap;
    }

    function buildPanel() {
        document.getElementById(CONFIG.PANEL_ID)?.remove();
        ui.modeButtons = [];
        ui.tabButtons = [];
        ui.checkboxes.clear();
        ui.statusTags.clear();
        state.lastRenderSig = "";

        const panel = document.createElement("div");
        panel.id = CONFIG.PANEL_ID;
        panel.dataset.theme = state.theme;

        // Header
        const header = document.createElement("div");
        header.className = "ca-header";

        const brand = document.createElement("div");
        brand.className = "ca-brand";

        const logo = document.createElement("div");
        logo.className = "ca-logo";
        const logoImg = document.createElement("img");
        logoImg.src = CONFIG.LOGO_URL;
        logoImg.alt = "Logo AIS Unmul";
        logoImg.width = 16;
        logoImg.height = 22;
        logoImg.addEventListener("error", () => {
            logo.classList.add("is-fallback");
            logo.textContent = "AIS";
        });
        logo.appendChild(logoImg);

        const titleGroup = document.createElement("div");
        titleGroup.className = "ca-title-group";

        const titleRow = document.createElement("div");
        titleRow.className = "ca-title-row";

        const title = document.createElement("span");
        title.className = "ca-title";
        title.textContent = "Cheat AIS";

        const ver = document.createElement("span");
        ver.className = "ca-ver";
        ver.textContent = "v2.2";
        titleRow.append(title, ver);

        const subtitle = document.createElement("span");
        subtitle.className = "ca-subtitle";
        subtitle.textContent = "Memeriksa halaman...";
        ui.subtitle = subtitle;

        titleGroup.append(titleRow, subtitle);
        brand.append(logo, titleGroup);

        const winActions = document.createElement("div");
        winActions.className = "ca-win-actions";

        const themeBtn = document.createElement("button");
        themeBtn.type = "button";
        themeBtn.className = "ca-icon-btn";
        themeBtn.setAttribute("aria-label", "Ganti tema terang atau gelap");
        themeBtn.title = "Ganti tema Light / Dark";
        themeBtn.addEventListener("click", toggleTheme);
        ui.themeBtn = themeBtn;

        const minBtn = document.createElement("button");
        minBtn.type = "button";
        minBtn.className = "ca-icon-btn";
        minBtn.setAttribute("aria-label", "Perkecil panel");
        minBtn.title = "Minimize / Buka";
        minBtn.appendChild(createSvgIcon("M5 12h14"));
        minBtn.addEventListener("click", () => toggleMinimize());
        ui.minBtn = minBtn;

        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "ca-icon-btn";
        closeBtn.setAttribute("aria-label", "Tutup panel");
        closeBtn.title = "Tutup panel";
        closeBtn.appendChild(createSvgIcon(["M18 6L6 18", "M6 6l12 12"]));
        closeBtn.addEventListener("click", destroy);

        winActions.append(themeBtn, minBtn, closeBtn);
        header.append(brand, winActions);

        // Tabs
        const tabs = document.createElement("div");
        tabs.className = "ca-tabs";
        const tabBatch = createButton("Auto Batch", "ca-tab-btn", () => setTab("batch"), { tab: "batch" });
        const tabModal = createButton("Modal Manual", "ca-tab-btn", () => setTab("modal"), { tab: "modal" });
        ui.tabButtons.push(tabBatch, tabModal);
        tabs.append(tabBatch, tabModal);

        // Body
        const body = document.createElement("div");
        body.className = "ca-body";

        // ---- Tab 1: Auto Batch ----
        const batchView = document.createElement("div");
        batchView.className = "ca-panel-section";
        batchView.style.gap = "12px";
        ui.batchView = batchView;

        const semSection = document.createElement("div");
        semSection.className = "ca-panel-section";

        const semHead = document.createElement("div");
        semHead.className = "ca-section-head";
        const semLabel = document.createElement("span");
        semLabel.className = "ca-section-label";
        semLabel.textContent = "Pilih Semester";

        const quickLinks = document.createElement("div");
        quickLinks.className = "ca-quick-links";
        const btnActiveOnly = createButton("Aktif", "ca-link-btn", selectActiveOnly);
        const btnSelectAll = createButton("Semua", "ca-link-btn", selectAllSemesters);
        const btnClearAll = createButton("Bersih", "ca-link-btn", clearAllSemesters);
        ui.quickBtns = [btnActiveOnly, btnSelectAll, btnClearAll];
        quickLinks.append(btnActiveOnly, btnSelectAll, btnClearAll);
        semHead.append(semLabel, quickLinks);

        const semList = document.createElement("div");
        semList.className = "ca-sem-list";
        ui.semList = semList;
        semSection.append(semHead, semList);

        const scaleSectionBatch = buildScaleSection();
        ui.batchScaleMount = scaleSectionBatch;

        const actionBar = document.createElement("div");
        actionBar.className = "ca-action-bar";
        const runBtn = createButton("Jalankan (0 semester)", "ca-btn ca-btn-primary", handleRunSelected);
        const stopBtn = createButton("Stop", "ca-btn ca-btn-danger", handleStop);
        stopBtn.hidden = true;
        ui.runBtn = runBtn;
        ui.stopBtn = stopBtn;
        actionBar.append(runBtn, stopBtn);

        const progressBox = document.createElement("div");
        progressBox.className = "ca-progress-box";
        const track = document.createElement("div");
        track.className = "ca-progress-track";
        const fill = document.createElement("div");
        fill.className = "ca-progress-fill";
        track.appendChild(fill);
        ui.progressFill = fill;

        const progressMeta = document.createElement("div");
        progressMeta.className = "ca-progress-meta";
        const progressLabel = document.createElement("span");
        progressLabel.className = "ca-progress-label";
        progressLabel.textContent = "Siap dijalankan";
        const progressPct = document.createElement("span");
        progressPct.textContent = "0%";
        ui.progressLabel = progressLabel;
        ui.progressPct = progressPct;
        progressMeta.append(progressLabel, progressPct);
        progressBox.append(track, progressMeta);

        const simCard = document.createElement("label");
        simCard.className = "ca-sim-card";
        const simInfo = document.createElement("div");
        simInfo.className = "ca-sim-info";
        const simHead = document.createElement("div");
        simHead.className = "ca-sim-head";
        const simTitle = document.createElement("span");
        simTitle.className = "ca-sim-title";
        simTitle.textContent = "Mode Simulasi";
        const simPill = document.createElement("span");
        simPill.className = "ca-sim-pill";
        simPill.textContent = "Mati";
        simHead.append(simTitle, simPill);

        const simDesc = document.createElement("span");
        simDesc.className = "ca-sim-desc";
        simDesc.textContent = "Biarkan mati untuk isi beneran. Nyalakan kalau cuma mau tes.";
        simInfo.append(simHead, simDesc);

        const simCheckbox = document.createElement("input");
        simCheckbox.type = "checkbox";
        simCheckbox.checked = state.dryRun;
        simCheckbox.addEventListener("change", () => {
            state.dryRun = simCheckbox.checked;
            syncDryRunUI();
            updateRunButtonCount();
            updateHeaderSubtitle();
        });
        simCard.append(simInfo, simCheckbox);
        ui.simCard = simCard;
        ui.simPill = simPill;
        ui.simDesc = simDesc;
        ui.simCheckbox = simCheckbox;

        // Log
        const logWrap = document.createElement("div");
        logWrap.className = "ca-log-wrap";

        const logHead = document.createElement("div");
        logHead.className = "ca-section-head";
        const logToggle = createButton("Log Aktivitas (0)", "ca-link-btn", () => setLogExpanded(!state.logOpen));
        logToggle.setAttribute("aria-expanded", "false");
        const logClear = createButton("Hapus Log", "ca-link-btn", clearLog);
        ui.logToggle = logToggle;
        logHead.append(logToggle, logClear);

        const logBox = document.createElement("div");
        logBox.className = "ca-log-box";
        logBox.hidden = true;
        ui.logBox = logBox;
        logWrap.append(logHead, logBox);

        batchView.append(semSection, scaleSectionBatch, actionBar, progressBox, simCard, logWrap);

        // ---- Tab 2: Modal Manual ----
        const modalView = document.createElement("div");
        modalView.className = "ca-panel-section";
        modalView.style.gap = "12px";
        modalView.hidden = true;
        ui.modalView = modalView;

        const modalStatusBox = document.createElement("div");
        modalStatusBox.className = "ca-empty";
        modalStatusBox.textContent = "Belum ada modal kuesioner terbuka. Klik tombol Isi Kuisioner di tabel jika ingin isi manual.";
        ui.modalStatusBox = modalStatusBox;

        const modalMetaRow = document.createElement("div");
        modalMetaRow.className = "ca-modal-meta";
        const modalScaleNote = document.createElement("span");
        modalScaleNote.textContent = "Skala: Baik (4-5)";
        const modalProgressNote = document.createElement("span");
        modalProgressNote.textContent = "Terisi: 0 / 0";
        ui.modalScaleNote = modalScaleNote;
        ui.modalProgressNote = modalProgressNote;
        modalMetaRow.append(modalScaleNote, modalProgressNote);

        const modalGrid = document.createElement("div");
        modalGrid.className = "ca-modal-grid";
        const fillBtn = createButton("Isi 35 Soal", "ca-btn", handleFillModal);
        const submitModalBtn = createButton("Isi Sisa & Kirim", "ca-btn ca-btn-primary", handleFillAndSubmitModal);
        const resetBtn = createButton("Reset Jawaban", "ca-btn ca-btn-reset", handleResetModal);
        ui.fillBtn = fillBtn;
        ui.submitModalBtn = submitModalBtn;
        ui.resetBtn = resetBtn;
        modalGrid.append(fillBtn, submitModalBtn, resetBtn);

        modalView.append(modalStatusBox, modalMetaRow, modalGrid);

        body.append(batchView, modalView);
        panel.append(header, tabs, body);
        document.body.appendChild(panel);

        ui.panel = panel;
        ui.header = header;

        renderThemeIcon();
        syncDryRunUI();
        setMode(state.mode);
        setTab(state.tab);
        renderSemesterPicker(true);
        setupDrag(panel, header);
        setupListeners();
    }

    function renderThemeIcon() {
        if (!ui.themeBtn) return;
        ui.themeBtn.replaceChildren(
            state.theme === "dark"
                ? createSvgIcon([
                      "M12 3v2",
                      "M12 19v2",
                      "M4.93 4.93l1.41 1.41",
                      "M17.66 17.66l1.41 1.41",
                      "M3 12h2",
                      "M19 12h2",
                      "M4.93 19.07l1.41-1.41",
                      "M17.66 6.34l1.41-1.41",
                      "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z",
                  ])
                : createSvgIcon("M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"),
        );
    }

    function toggleTheme() {
        state.theme = state.theme === "dark" ? "light" : "dark";
        if (ui.panel) ui.panel.dataset.theme = state.theme;
        saveTheme(state.theme);
        renderThemeIcon();
    }

    function setTab(tabKey) {
        state.tab = tabKey === "modal" ? "modal" : "batch";
        for (const btn of ui.tabButtons) {
            btn.classList.toggle("is-active", btn.dataset.tab === state.tab);
        }
        if (ui.batchView) ui.batchView.hidden = state.tab !== "batch";
        if (ui.modalView) ui.modalView.hidden = state.tab !== "modal";
    }

    function setMode(modeKey) {
        if (!RATING_PRESETS[modeKey]) return;
        state.mode = modeKey;
        for (const btn of ui.modeButtons) {
            btn.classList.toggle("is-active", btn.dataset.mode === modeKey);
        }
        if (ui.modalScaleNote) {
            ui.modalScaleNote.textContent = `Skala: ${RATING_PRESETS[modeKey].label}`;
        }
    }

    function clampPanelIntoView() {
        const panel = ui.panel;
        if (!panel || !panel.style.left) return;
        const rect = panel.getBoundingClientRect();
        const maxLeft = Math.max(0, window.innerWidth - rect.width);
        const maxTop = Math.max(0, window.innerHeight - rect.height);
        panel.style.left = `${Math.min(Math.max(0, rect.left), maxLeft)}px`;
        panel.style.top = `${Math.min(Math.max(0, rect.top), maxTop)}px`;
    }

    function toggleMinimize(force) {
        state.minimized = typeof force === "boolean" ? force : !state.minimized;
        ui.panel?.classList.toggle("is-minimized", state.minimized);
        clampPanelIntoView();
        if (ui.minBtn) {
            ui.minBtn.setAttribute("aria-label", state.minimized ? "Buka panel" : "Perkecil panel");
            ui.minBtn.replaceChildren(
                createSvgIcon(state.minimized ? "M4 12h16M12 4v16" : "M5 12h14"),
            );
        }
    }

    function setLogExpanded(open) {
        state.logOpen = Boolean(open);
        if (ui.logBox) ui.logBox.hidden = !state.logOpen;
        if (ui.logToggle) ui.logToggle.setAttribute("aria-expanded", String(state.logOpen));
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
        if (ui.logToggle) {
            ui.logToggle.textContent = `Log Aktivitas (${ui.logBox.children.length})`;
        }
        if (level === "error") setLogExpanded(true);
    }

    function clearLog() {
        if (!ui.logBox) return;
        ui.logBox.textContent = "";
        if (ui.logToggle) ui.logToggle.textContent = "Log Aktivitas (0)";
    }

    function setRunningState(running) {
        state.running = running;
        state.abortController = running ? new AbortController() : null;

        if (ui.runBtn) ui.runBtn.disabled = running || state.selectedIds.size === 0;
        if (ui.stopBtn) {
            ui.stopBtn.hidden = !running;
            ui.stopBtn.disabled = !running;
        }
        for (const btn of ui.quickBtns || []) btn.disabled = running;
        for (const cb of ui.checkboxes.values()) cb.disabled = running;
        if (ui.simCheckbox) ui.simCheckbox.disabled = running;
        const modalClosed = !findActiveModal();
        if (ui.fillBtn) ui.fillBtn.disabled = running || modalClosed;
        if (ui.submitModalBtn) ui.submitModalBtn.disabled = running || modalClosed;
        if (ui.resetBtn) ui.resetBtn.disabled = running || modalClosed;
        updateHeaderSubtitle();
    }

    function setProgress(current, total, label) {
        const pct = total > 0 ? Math.round((current / total) * 100) : 0;
        const clamped = Math.min(100, Math.max(0, pct));
        if (ui.progressFill) ui.progressFill.style.width = `${clamped}%`;
        if (ui.progressLabel) ui.progressLabel.textContent = label || "Siap";
        if (ui.progressPct) ui.progressPct.textContent = `${clamped}%`;
    }

    function renderSemesterPicker(isInitial = false) {
        if (!ui.semList) return;

        const detail = document.querySelector("#response-detail");
        const detailEncryptedId = detail ? getScopedValue(detail, "#kuliah_id") : "";
        if (detailEncryptedId && detailEncryptedId !== state.lastDetailEncryptedId) {
            if (state.lastDetailEncryptedId) {
                state.semesterStatus.delete("__current__");
            }
            state.lastDetailEncryptedId = detailEncryptedId;
        }

        const currentPending = detail ? collectPendingFromRoot(detail).length : 0;
        const entries = getAllSemesterEntries();

        const sig = [
            detail ? "1" : "0",
            detailEncryptedId,
            currentPending,
            state.activeSemesterHint?.label || "",
            entries.map((e) => e.id).join(","),
        ].join("|");

        if (!isInitial && sig === state.lastRenderSig) {
            updateRunButtonCount();
            return;
        }
        state.lastRenderSig = sig;

        if (isInitial && currentPending > 0) {
            state.selectedIds.add("__current__");
        }

        const prevScrollTop = ui.semList.scrollTop;
        ui.semList.textContent = "";
        ui.checkboxes.clear();
        ui.statusTags.clear();

        const rows = [];
        if (detail) {
            const activeLabel = state.activeSemesterHint?.label
                ? `Sedang dibuka: ${state.activeSemesterHint.label}`
                : "Semester sedang dibuka";
            rows.push({
                id: "__current__",
                title: activeLabel,
                meta: "Langsung dari tabel KHS aktif",
                defaultTag: currentPending > 0 ? `${currentPending} siap` : "0 tersisa",
                defaultTone: currentPending > 0 ? "warn" : "ok",
            });
        }

        for (const entry of entries) {
            rows.push({
                id: entry.id,
                title: entry.label,
                meta: entry.metaText || "Daftar semester KHS",
                defaultTag: "Siap scan",
                defaultTone: "neutral",
            });
        }

        const validIds = new Set(rows.map((r) => r.id));
        for (const id of Array.from(state.selectedIds)) {
            if (!validIds.has(id)) state.selectedIds.delete(id);
        }

        if (rows.length === 0) {
            const empty = document.createElement("div");
            empty.className = "ca-empty";
            empty.textContent = "Daftar semester tidak ditemukan. Pastikan kamu berada di halaman /mahasiswa/khs.";
            ui.semList.appendChild(empty);
            updateRunButtonCount();
            return;
        }

        for (const row of rows) {
            const labelEl = document.createElement("label");
            labelEl.className = "ca-sem-item";
            const checked = state.selectedIds.has(row.id);
            if (checked) labelEl.classList.add("is-checked");

            const left = document.createElement("div");
            left.className = "ca-sem-left";

            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = checked;
            cb.disabled = state.running;
            cb.addEventListener("change", () => {
                if (cb.checked) state.selectedIds.add(row.id);
                else state.selectedIds.delete(row.id);
                labelEl.classList.toggle("is-checked", cb.checked);
                updateRunButtonCount();
            });
            ui.checkboxes.set(row.id, cb);

            const textWrap = document.createElement("div");
            textWrap.className = "ca-sem-text";
            const nameEl = document.createElement("span");
            nameEl.className = "ca-sem-name";
            nameEl.textContent = row.title;
            const metaEl = document.createElement("span");
            metaEl.className = "ca-sem-meta";
            metaEl.textContent = row.meta;
            textWrap.append(nameEl, metaEl);
            left.append(cb, textWrap);

            const savedStatus = state.semesterStatus.get(row.id);
            const tag = document.createElement("span");
            tag.className = "ca-tag";
            tag.textContent = savedStatus ? savedStatus.text : row.defaultTag;
            tag.dataset.tone = savedStatus ? savedStatus.tone : row.defaultTone;
            ui.statusTags.set(row.id, tag);

            labelEl.append(left, tag);
            ui.semList.appendChild(labelEl);
        }

        ui.semList.scrollTop = prevScrollTop;
        updateRunButtonCount();
    }

    function selectActiveOnly() {
        if (state.running) return;
        state.selectedIds.clear();
        if (ui.checkboxes.has("__current__")) {
            state.selectedIds.add("__current__");
        } else {
            const firstId = ui.checkboxes.keys().next().value;
            if (firstId) state.selectedIds.add(firstId);
        }
        syncCheckboxesFromState();
    }

    function selectAllSemesters() {
        if (state.running) return;
        state.selectedIds.clear();
        let realCount = 0;
        for (const id of ui.checkboxes.keys()) {
            if (id.startsWith("sem:")) {
                state.selectedIds.add(id);
                realCount++;
            }
        }
        if (realCount === 0 && ui.checkboxes.has("__current__")) {
            state.selectedIds.add("__current__");
        }
        syncCheckboxesFromState();
    }

    function clearAllSemesters() {
        if (state.running) return;
        state.selectedIds.clear();
        syncCheckboxesFromState();
    }

    function syncCheckboxesFromState() {
        for (const [id, cb] of ui.checkboxes.entries()) {
            const isSelected = state.selectedIds.has(id);
            cb.checked = isSelected;
            cb.closest(".ca-sem-item")?.classList.toggle("is-checked", isSelected);
        }
        updateRunButtonCount();
    }

    function syncDryRunUI() {
        const active = state.dryRun;
        if (ui.simCard) ui.simCard.classList.toggle("is-active", active);
        if (ui.simPill) ui.simPill.textContent = active ? "Aktif - Tes Saja" : "Mati";
        if (ui.simDesc) {
            ui.simDesc.textContent = active
                ? "Aktif: hanya uji coba, data TIDAK dikirim ke server AIS."
                : "Biarkan mati untuk isi beneran. Nyalakan kalau cuma mau tes.";
        }
        if (ui.runBtn) ui.runBtn.classList.toggle("is-sim", active);
    }

    function updateRunButtonCount() {
        if (!ui.runBtn) return;
        const count = state.selectedIds.size;
        const actionWord = state.dryRun ? "Tes Simulasi" : "Jalankan";
        ui.runBtn.textContent = `${actionWord} (${count} semester)`;
        ui.runBtn.disabled = state.running || count === 0;
        ui.runBtn.classList.toggle("is-sim", state.dryRun);
    }

    function updateHeaderSubtitle() {
        const detail = document.querySelector("#response-detail");
        const pendingCount = detail ? collectPendingFromRoot(detail).length : 0;
        const modal = findActiveModal();
        const modalDisabled = state.running || !modal;
        const modalCounts = countModalAnswered(modal);

        if (ui.fillBtn) ui.fillBtn.disabled = modalDisabled;
        if (ui.submitModalBtn) {
            ui.submitModalBtn.disabled = modalDisabled;
            ui.submitModalBtn.classList.toggle("is-sim", state.dryRun);
            if (state.dryRun) {
                ui.submitModalBtn.textContent = "Tes Simulasi Modal";
            } else {
                ui.submitModalBtn.textContent =
                    modal && modalCounts.total > 0 && modalCounts.answered >= modalCounts.total
                        ? "Kirim Jawaban"
                        : "Isi Sisa & Kirim";
            }
        }
        if (ui.resetBtn) ui.resetBtn.disabled = modalDisabled;

        if (ui.modalProgressNote) {
            ui.modalProgressNote.textContent = modal
                ? `Terisi: ${modalCounts.answered} / ${modalCounts.total}`
                : "Terisi: 0 / 0";
        }

        if (ui.subtitle) {
            if (state.running) {
                ui.subtitle.textContent = state.dryRun ? "Simulasi berjalan..." : "Sedang memproses kuesioner...";
            } else if (modal) {
                const who = modal.querySelector(".card-header h4, h4")?.textContent?.trim() || "Modal aktif";
                ui.subtitle.textContent = who;
            } else if (!detail) {
                ui.subtitle.textContent = "Buka halaman KHS terlebih dahulu";
            } else if (pendingCount > 0) {
                ui.subtitle.textContent = `${pendingCount} kuesioner belum diisi`;
            } else {
                ui.subtitle.textContent = "Semester aktif sudah terisi";
            }
        }

        if (ui.modalStatusBox) {
            if (modal) {
                const who = modal.querySelector(".card-header h4, h4")?.textContent?.trim() || "Modal kuesioner terbuka";
                const simNote = state.dryRun
                    ? " Mode Simulasi sedang aktif (tidak mengirim ke server)."
                    : " Jawaban manual yang sudah dipilih tetap dipertahankan saat klik Isi Sisa & Kirim.";
                ui.modalStatusBox.textContent = `Terdeteksi: ${who}.${simNote}`;
            } else {
                ui.modalStatusBox.textContent =
                    "Belum ada modal terbuka. Klik tombol Isi Kuisioner di tabel jika ingin mengisi manual.";
            }
        }
    }

    function refreshAllStatus() {
        if (!state.running) {
            renderSemesterPicker(false);
        }
        updateHeaderSubtitle();
    }

    function scheduleRefresh() {
        clearTimeout(state.refreshTimer);
        state.refreshTimer = setTimeout(refreshAllStatus, 140);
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

    function setupListeners() {
        const observer = new MutationObserver((mutations) => {
            if (ui.panel && mutations.every((m) => ui.panel.contains(m.target))) {
                return;
            }
            scheduleRefresh();
        });
        observer.observe(document.body, {
            childList: true,
            subtree: true,
            attributes: true,
            attributeFilter: ["class", "style"],
        });
        state.observer = observer;

        function onDocClick(e) {
            if (ui.panel && ui.panel.contains(e.target)) return;
            const li = e.target.closest?.("#paginated-list li.lihat, li.inbox-data.lihat");
            if (!li) return;
            const label = li.querySelector("div.email-data > span")?.textContent?.trim() || "";
            const kuliahId = (li.id || "").replace(/^kuliah-/, "");
            state.activeSemesterHint = { label, kuliahId };
            state.semesterStatus.delete("__current__");
        }
        document.addEventListener("click", onDocClick, true);
        state.docClickCleanup = () => document.removeEventListener("click", onDocClick, true);

        function onModalChange(e) {
            if (ui.panel && ui.panel.contains(e.target)) return;
            if (e.target.matches?.('.form-check-input[type="radio"], input[type="radio"][name^="respon"]')) {
                updateHeaderSubtitle();
            }
        }
        document.addEventListener("change", onModalChange, true);
        state.modalChangeCleanup = () => document.removeEventListener("change", onModalChange, true);

        function onKeyDown(e) {
            if (e.key === "Escape" && ui.panel?.contains(document.activeElement)) {
                if (!state.minimized) toggleMinimize(true);
            }
        }
        document.addEventListener("keydown", onKeyDown);
        state.keydownCleanup = () => document.removeEventListener("keydown", onKeyDown);

        window.addEventListener("resize", clampPanelIntoView);
        state.resizeCleanup = () => window.removeEventListener("resize", clampPanelIntoView);
    }

    function destroy() {
        if (state.abortController) {
            state.abortController.abort();
            state.abortController = null;
        }
        clearTimeout(state.refreshTimer);
        state.observer?.disconnect();
        state.dragCleanup?.();
        state.docClickCleanup?.();
        state.modalChangeCleanup?.();
        state.keydownCleanup?.();
        state.resizeCleanup?.();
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
    updateHeaderSubtitle();
    addLog("info", "Panel v2.2 siap. Centang semester lalu klik Jalankan.");
})();
