/*
 * Which build of a form script is the client actually served?
 *
 *   UITEST_SCRIPT   web resource name as it appears in the script src
 *                   (default op_productOrderMainScripts)
 *   UITEST_MARKER   a string that only the build under test contains
 *                   (default opPoCompanyFetch)
 *
 *   d365-uitest.ps1 -Check checks\script-version.js -App <appid> -Goto "main.aspx?..."
 *
 * Reports every script tag that matches, the served length and whether the
 * marker is in it, so a stale server-side cache is distinguishable from a
 * broken script.
 */
'use strict';

async function run({ page, shot }) {
    const checks = [];
    const add = (name, pass, detail) => checks.push({ name, pass, detail: detail || '' });
    const needle = process.env.UITEST_SCRIPT || '';
    const marker = process.env.UITEST_MARKER || '';

    const info = await page.evaluate(async ({ needle, marker }) => {
        const out = { tags: [], fetched: [], inlineHasMarker: null, errors: [] };
        const scripts = Array.from(document.querySelectorAll('script[src]'));
        for (const s of scripts) {
            if (s.src.indexOf(needle) === -1) { continue; }
            out.tags.push(s.src);
        }
        // Also look inside frames - that is where form scripts usually live.
        const scan = (w, depth) => {
            if (depth > 3) { return; }
            try {
                for (const s of Array.from(w.document.querySelectorAll('script[src]'))) {
                    if (s.src.indexOf(needle) > -1 && out.tags.indexOf(s.src) === -1) { out.tags.push(s.src); }
                }
            } catch (e) { }
            for (let i = 0; i < w.frames.length; i++) {
                try { scan(w.frames[i], depth + 1); } catch (e) { }
            }
        };
        scan(window, 0);

        for (const src of out.tags) {
            try {
                const res = await fetch(src, { cache: 'no-store' });
                const text = await res.text();
                out.fetched.push({
                    src: src, status: res.status, length: text.length,
                    hasMarker: text.indexOf(marker) > -1,
                    head: text.slice(0, 90)
                });
            } catch (e) { out.errors.push(src + ': ' + e); }
        }
        return out;
    }, { needle, marker }).catch((e) => ({ tags: [], fetched: [], errors: [String(e)] }));

    add('the form script tag is on the page', info.tags.length > 0, (info.tags[0] || 'not found'));
    for (const f of (info.fetched || [])) {
        add('served ' + f.length + ' bytes with marker "' + marker + '"', !!f.hasMarker,
            'status ' + f.status + ' - ' + (f.hasMarker ? 'current build' : 'STALE build served'));
    }
    if ((info.errors || []).length) { add('no fetch errors', false, info.errors.join('; ')); }

    return { checks, screenshots: [await shot('script-version')], extra: info };
}

module.exports = { run };
