(() => {
    'use strict';

    const THEME_KEY = 'rt-taka-in-words-theme';
    const CAL_KEY = 'rt-taka-in-words-calibration';
    let activeSystem = 'south_asian';

    /* Complete 0-99 Bengali word dictionary (100 unique entries) */
    const BN_0_99 = [
        'শূন্য', 'এক', 'দুই', 'তিন', 'চার', 'পাঁচ', 'ছয়', 'সাত', 'আট', 'নয়',
        'দশ', 'এগারো', 'বারো', 'তেরো', 'চৌদ্দ', 'পনেরো', 'ষোলো', 'সতেরো', 'আঠারো', 'উনিশ',
        'বিশ', 'একুশ', 'বাইশ', 'তেইশ', 'চব্বিশ', 'পঁচিশ', 'ছাব্বিশ', 'সাতাশ', 'আটাশ', 'উনত্রিশ',
        'ত্রিশ', 'একত্রিশ', 'বত্রিশ', 'তেত্রিশ', 'চৌত্রিশ', 'পঁয়ত্রিশ', 'ছত্রিশ', 'সাঁইত্রিশ', 'আটত্রিশ', 'উনচল্লিশ',
        'চল্লিশ', 'একচল্লিশ', 'বিয়াল্লিশ', 'তেতাল্লিশ', 'চুয়াল্লিশ', 'পঁয়তাল্লিশ', 'ছেচল্লিশ', 'সাতচল্লিশ', 'আটচল্লিশ', 'উনপঞ্চাশ',
        'পঞ্চাশ', 'একান্ন', 'বায়ান্ন', 'তিপ্পান্ন', 'চুয়ান্ন', 'পঞ্চান্ন', 'ছাপ্পান্ন', 'সাতান্ন', 'আটান্ন', 'উনষাট',
        'ষাট', 'একষট্টি', 'বাষট্টি', 'তেষট্টি', 'চৌষট্টি', 'পঁয়ষট্টি', 'ছেষট্টি', 'সাতষট্টি', 'আটষট্টি', 'উনসত্তর',
        'সত্তর', 'একাত্তর', 'বাহাত্তর', 'তিয়াত্তর', 'চুয়াত্তর', 'পঁচাত্তর', 'ছিয়াত্তর', 'সাতাত্তর', 'আটাত্তর', 'উনআশি',
        'আশি', 'একাশি', 'বিরাশি', 'তিরাশি', 'চুরাশি', 'পঁচাশি', 'ছিয়াশি', 'সাতাশি', 'আটাশি', 'উননব্বই',
        'নব্বই', 'একানব্বই', 'বিরানব্বই', 'তিরানব্বই', 'চুরানব্বই', 'পঁচানব্বই', 'ছিয়ানব্বই', 'সাতানব্বই', 'আটানব্বই', 'নিরানব্বই',
    ];

    const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    const EN_ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
        'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const EN_TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const $ = (id) => document.getElementById(id);

    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function toBnDigits(str) {
        return String(str).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
    }

    function toEnDigits(str) {
        return String(str).replace(/[০-৯]/g, (ch) => String(BN_DIGITS.indexOf(ch)));
    }

    function parseAmount(raw) {
        let s = toEnDigits(String(raw || '')).replace(/[,\s৳]/g, '').trim();
        let negative = false;
        if (s.startsWith('-')) {
            negative = true;
            s = s.slice(1);
        }
        s = s.replace(/[^\d.]/g, '');
        if (!s || s === '.') return { valid: false, negative, intStr: '0', paisa: 0 };
        const parts = s.split('.');
        let intPart = parts[0].replace(/^0+/, '') || '0';
        let decRaw = (parts[1] || '').replace(/\D/g, '');
        let paisa = 0;
        if (decRaw.length > 0) {
            const padded = (decRaw + '000').slice(0, 3);
            paisa = Math.floor(Number(padded.slice(0, 2)));
            if (Number(padded[2]) >= 5) paisa += 1;
            if (paisa >= 100) {
                paisa = 0;
                intPart = (BigInt(intPart) + 1n).toString();
            }
        }
        // Limit to 18 digits for safe readability
        if (intPart.length > 18) intPart = intPart.slice(0, 18);
        return { valid: true, negative, intStr: intPart, paisa };
    }

    function formatGrouped(intStr, system) {
        if (system === 'international') {
            return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        }
        // South Asian grouping: last 3, then groups of 2
        if (intStr.length <= 3) return intStr;
        const last3 = intStr.slice(-3);
        const rest = intStr.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
        return `${rest},${last3}`;
    }

    function enUnder1000(n) {
        const out = [];
        const h = Math.floor(n / 100);
        const rem = n % 100;
        if (h > 0) out.push(`${EN_ONES[h]} Hundred`);
        if (rem > 0) {
            if (rem < 20) out.push(EN_ONES[rem]);
            else {
                const t = Math.floor(rem / 10);
                const o = rem % 10;
                out.push(o > 0 ? `${EN_TENS[t]} ${EN_ONES[o]}` : EN_TENS[t]);
            }
        }
        return out.join(' ');
    }

    function bnUnder1000(n) {
        const out = [];
        const h = Math.floor(n / 100);
        const rem = n % 100;
        if (h > 0) out.push(`${BN_0_99[h]}শত`);
        if (rem > 0) out.push(BN_0_99[rem]);
        return out.join(' ');
    }

    function integerToWordsEn(nBig, system) {
        if (nBig === 0n) return 'Zero';
        if (system === 'international') {
            const scales = ['', 'Thousand', 'Million', 'Billion', 'Trillion', 'Quadrillion'];
            const parts = [];
            let n = nBig;
            let i = 0;
            while (n > 0n) {
                const chunk = Number(n % 1000n);
                if (chunk > 0) {
                    const label = scales[i] ? ` ${scales[i]}` : '';
                    parts.unshift(`${enUnder1000(chunk)}${label}`);
                }
                n /= 1000n;
                i++;
            }
            return parts.join(' ').trim();
        }
        // South Asian (recursive for >= 100 Crore)
        const crore = nBig / 10000000n;
        let rem = Number(nBig % 10000000n);
        const parts = [];
        if (crore > 0n) parts.push(`${integerToWordsEn(crore, 'south_asian')} Crore`);
        const lakh = Math.floor(rem / 100000);
        rem %= 100000;
        const thousand = Math.floor(rem / 1000);
        rem %= 1000;
        if (lakh > 0) parts.push(`${enUnder1000(lakh)} Lakh`);
        if (thousand > 0) parts.push(`${enUnder1000(thousand)} Thousand`);
        if (rem > 0) parts.push(enUnder1000(rem));
        return parts.join(' ').trim();
    }

    function integerToWordsBn(nBig, system) {
        if (nBig === 0n) return BN_0_99[0];
        if (system === 'international') {
            const scales = ['', 'হাজার', 'মিলিয়ন', 'বিলিয়ন', 'ট্রিলিয়ন', 'কোয়াড্রিলিয়ন'];
            const parts = [];
            let n = nBig;
            let i = 0;
            while (n > 0n) {
                const chunk = Number(n % 1000n);
                if (chunk > 0) {
                    const label = scales[i] ? ` ${scales[i]}` : '';
                    parts.unshift(`${bnUnder1000(chunk)}${label}`);
                }
                n /= 1000n;
                i++;
            }
            return parts.join(' ').trim();
        }
        const crore = nBig / 10000000n;
        let rem = Number(nBig % 10000000n);
        const parts = [];
        if (crore > 0n) parts.push(`${integerToWordsBn(crore, 'south_asian')} কোটি`);
        const lakh = Math.floor(rem / 100000);
        rem %= 100000;
        const thousand = Math.floor(rem / 1000);
        rem %= 1000;
        if (lakh > 0) parts.push(`${BN_0_99[lakh]} লক্ষ`);
        if (thousand > 0) parts.push(`${BN_0_99[thousand]} হাজার`);
        if (rem > 0) parts.push(bnUnder1000(rem));
        return parts.join(' ').trim();
    }

    function applyCase(str, mode) {
        if (mode === 'upper') return str.toUpperCase();
        if (mode === 'sentence') return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
        return str;
    }

    function convertAmount(raw, opts) {
        const parsed = parseAmount(raw);
        if (!parsed.valid) {
            return {
                valid: false,
                negative: parsed.negative,
                formattedEn: '৳ 0',
                formattedBn: '৳ ০',
                wordsEn: '—',
                wordsBn: '—',
            };
        }
        const nBig = BigInt(parsed.intStr);
        const grouped = formatGrouped(parsed.intStr, opts.system);
        const decStr = parsed.paisa > 0 ? `.${String(parsed.paisa).padStart(2, '0')}` : '';
        const formattedEn = `৳ ${grouped}${decStr}`;
        const formattedBn = `৳ ${toBnDigits(grouped + decStr)}`;

        let en = integerToWordsEn(nBig, opts.system);
        if (opts.currency) en = `${en} Taka`;
        if (parsed.paisa > 0) {
            en = `${en} and ${enUnder1000(parsed.paisa)} Paisa`;
        }
        if (opts.only) en = `${en} Only`;
        en = applyCase(en, opts.caseMode || 'title');

        let bn = integerToWordsBn(nBig, opts.system);
        if (opts.currency) bn = `${bn} টাকা`;
        if (parsed.paisa > 0) {
            bn = `${bn} ${BN_0_99[parsed.paisa]} পয়সা`;
        }
        if (opts.only) bn = `${bn} মাত্র`;

        return { valid: true, negative: parsed.negative, formattedEn, formattedBn, wordsEn: en, wordsBn: bn };
    }

    function showToast(msg) {
        const el = $('toast');
        el.textContent = msg;
        el.classList.add('show');
        clearTimeout(showToast._t);
        showToast._t = setTimeout(() => el.classList.remove('show'), 2200);
    }

    async function copyText(text, btn, doneLabel) {
        try {
            await navigator.clipboard.writeText(text);
        } catch (_) {
            const ta = document.createElement('textarea');
            ta.value = text;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            ta.remove();
        }
        const orig = btn.textContent;
        btn.textContent = doneLabel;
        showToast('Copied to clipboard!');
        setTimeout(() => { btn.textContent = orig; }, 1400);
    }

    function renderConverter() {
        const res = convertAmount($('amountInput').value, {
            system: activeSystem,
            currency: $('optCurrency').checked,
            only: $('optOnly').checked,
            caseMode: $('optCase').value,
        });
        $('negativeWarn').classList.toggle('hidden', !res.negative);
        $('fmtEn').textContent = res.formattedEn;
        $('fmtBn').textContent = res.formattedBn;
        $('outEn').textContent = res.wordsEn;
        $('outBn').textContent = res.wordsBn;
    }

    /* Calibration Persistence */
    const CAL_IDS = [
        'leafW', 'leafH',
        'offGlobalX', 'offGlobalY',
        'offDateX', 'offDateY',
        'offPayeeX', 'offPayeeY',
        'offWordsX', 'offWordsY',
        'offAmtX', 'offAmtY',
        'offStampX', 'offStampY',
    ];

    function numVal(id, fallback = 0) {
        const v = parseFloat($(id).value);
        return Number.isFinite(v) ? v : fallback;
    }

    function saveCalibration() {
        const data = {};
        CAL_IDS.forEach((id) => { data[id] = $(id).value; });
        try { localStorage.setItem(CAL_KEY, JSON.stringify(data)); } catch (_) {}
    }

    function loadCalibration() {
        try {
            const saved = JSON.parse(localStorage.getItem(CAL_KEY) || 'null');
            if (!saved) return;
            CAL_IDS.forEach((id) => {
                if (saved[id] !== undefined && $(id)) $(id).value = saved[id];
            });
        } catch (_) {}
    }

    function renderCheque() {
        const w = Math.max(120, Math.min(250, numVal('leafW', 175)));
        const h = Math.max(60, Math.min(120, numVal('leafH', 80)));
        document.documentElement.style.setProperty('--leaf-w', `${w}mm`);
        document.documentElement.style.setProperty('--leaf-h', `${h}mm`);
        $('leafSizeLabel').textContent = `${w}mm × ${h}mm`;

        const gx = numVal('offGlobalX');
        const gy = numVal('offGlobalY');

        $('chequeCanvas').classList.toggle('blank-mode', $('chqBlankPrint').checked);

        const stamp = $('chqStampEl');
        stamp.style.display = $('chqAcPayee').checked ? 'block' : 'none';
        stamp.style.left = `${5 + gx + numVal('offStampX')}mm`;
        stamp.style.top = `${5 + gy + numVal('offStampY')}mm`;

        const dateVal = $('chqDate').value || '';
        const [yyyy = '', mm = '', dd = ''] = dateVal.split('-');
        let digits8 = (dd + mm + yyyy).padEnd(8, ' ');
        if ($('chqDigits').value === 'bn') digits8 = toBnDigits(digits8);
        const dateEl = $('chqDateEl');
        dateEl.innerHTML = digits8.slice(0, 8).split('').map((ch) => `<span>${escapeHtml(ch)}</span>`).join('');
        dateEl.style.left = `${128 + gx + numVal('offDateX')}mm`;
        dateEl.style.top = `${9 + gy + numVal('offDateY')}mm`;

        const payeeEl = $('chqPayeeEl');
        payeeEl.textContent = $('chqPayee').value || '';
        payeeEl.style.left = `${20 + gx + numVal('offPayeeX')}mm`;
        payeeEl.style.top = `${22 + gy + numVal('offPayeeY')}mm`;

        const res = convertAmount($('chqAmount').value, {
            system: activeSystem,
            currency: false,
            only: true,
            caseMode: $('optCase').value,
        });
        const wordsEl = $('chqWordsEl');
        const isBnWords = $('chqLang').value === 'bn';
        wordsEl.textContent = isBnWords ? res.wordsBn : res.wordsEn;
        wordsEl.classList.toggle('bn', isBnWords);
        wordsEl.style.left = `${31 + gx + numVal('offWordsX')}mm`;
        wordsEl.style.top = `${31.8 + gy + numVal('offWordsY')}mm`;

        const amtEl = $('chqAmountEl');
        const parsed = parseAmount($('chqAmount').value);
        const grouped = parsed.valid ? formatGrouped(parsed.intStr, activeSystem) : '0';
        const dec = parsed.paisa > 0 ? `.${String(parsed.paisa).padStart(2, '0')}` : '/-';
        const amtText = parsed.valid ? `${grouped}${dec}` : '';
        amtEl.textContent = $('chqDigits').value === 'bn' ? toBnDigits(amtText) : amtText;
        amtEl.style.left = `${129 + gx + numVal('offAmtX')}mm`;
        amtEl.style.top = `${35.8 + gy + numVal('offAmtY')}mm`;
    }

    function switchTab(name) {
        document.querySelectorAll('.tab-btn').forEach((b) => {
            const active = b.dataset.tab === name;
            b.classList.toggle('active', active);
            b.setAttribute('aria-selected', String(active));
        });
        document.querySelectorAll('.tab-panel').forEach((p) => {
            p.classList.toggle('active', p.id === `tab-${name}`);
        });
    }

    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        const theme = saved === 'dark' || saved === 'light'
            ? saved
            : (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        applyTheme(theme);
        $('themeToggle').addEventListener('click', () => {
            const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            localStorage.setItem(THEME_KEY, next);
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        $('themeIcon').textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    function renderDictionary() {
        $('bnDictTable').innerHTML = BN_0_99.map((word, idx) =>
            `<div class="dict-item bn"><strong>${toBnDigits(idx)}</strong> — ${escapeHtml(word)}</div>`
        ).join('');
    }

    function init() {
        initTheme();
        loadCalibration();

        const today = new Date();
        $('chqDate').value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        document.querySelectorAll('.tab-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                switchTab(btn.dataset.tab);
                if (btn.dataset.tab === 'cheque') renderCheque();
            });
        });

        document.querySelectorAll('.seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                activeSystem = btn.dataset.system;
                document.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
                renderConverter();
                renderCheque();
            });
        });

        document.querySelectorAll('.chip[data-preset]').forEach((chip) => {
            chip.addEventListener('click', () => {
                $('amountInput').value = chip.dataset.preset;
                renderConverter();
            });
        });

        $('resetAmountBtn').addEventListener('click', () => {
            $('amountInput').value = '';
            renderConverter();
            $('amountInput').focus();
        });

        ['amountInput', 'optCurrency', 'optOnly', 'optCase'].forEach((id) => {
            $(id).addEventListener('input', () => { renderConverter(); renderCheque(); });
            $(id).addEventListener('change', () => { renderConverter(); renderCheque(); });
        });

        $('copyEnBtn').addEventListener('click', () => copyText($('outEn').textContent, $('copyEnBtn'), 'Copied! ✓'));
        $('copyBnBtn').addEventListener('click', () => copyText($('outBn').textContent, $('copyBnBtn'), 'কপি হয়েছে! ✓'));

        $('sendToChequeBtn').addEventListener('click', () => {
            $('chqAmount').value = $('amountInput').value;
            switchTab('cheque');
            renderCheque();
        });

        $('syncFromConvBtn').addEventListener('click', () => {
            $('chqAmount').value = $('amountInput').value;
            renderCheque();
            showToast('Amount synced from converter.');
        });

        ['chqPayee', 'chqDate', 'chqAmount', 'chqLang', 'chqDigits', 'chqAcPayee', 'chqBlankPrint'].forEach((id) => {
            $(id).addEventListener('input', renderCheque);
            $(id).addEventListener('change', renderCheque);
        });

        CAL_IDS.forEach((id) => {
            $(id).addEventListener('input', () => {
                renderCheque();
                saveCalibration();
            });
        });

        $('resetCalBtn').addEventListener('click', () => {
            $('leafW').value = '175';
            $('leafH').value = '80';
            CAL_IDS.slice(2).forEach((id) => { $(id).value = '0'; });
            saveCalibration();
            renderCheque();
            showToast('Offsets reset to defaults.');
        });

        $('printChequeBtn').addEventListener('click', () => {
            renderCheque();
            window.print();
        });

        renderDictionary();
        renderConverter();
        renderCheque();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
