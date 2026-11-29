/*
 * Where does a form script's function actually live in the UCI frame tree?
 *
 *   UITEST_FUNCS   comma-separated global function names to look for
 *                  (default opPoCompanyFetch,setChosenCustomView)
 *
 *   d365-uitest.ps1 -Check checks\frame-probe.js -App <appid> -Goto "main.aspx?..."
 *
 * Reports, per frame, whether Xrm.Page exists and which of the functions are
 * reachable there. Useful when a check "cannot see" a function that the served
 * script clearly defines.
 */
'use strict';

async function run({ page, shot }) {
    const checks = [];
    const add = (name, pass, detail) => checks.push({ name, pass, detail: detail || '' });
    const funcs = (process.env.UITEST_FUNCS || '')
        .split(',').map((s) => s.trim()).filter(Boolean);

    const frames = await page.evaluate((funcs) => {
        const out = [];
        function visit(w, path) {
            const row = { path: path.join('.'), hasXrm: false, hasXrmPage: false, funcs: {}, scriptTags: 0 };
            try { row.hasXrm = !!w.Xrm; } catch (e) { }
            try { row.hasXrmPage = !!(w.Xrm && w.Xrm.Page); } catch (e) { }
            for (const f of funcs) {
                try { row.funcs[f] = typeof w[f]; } catch (e) { row.funcs[f] = 'error'; }
            }
            try { row.scriptTags = w.document.querySelectorAll('script[src]').length; } catch (e) { }
            out.push(row);
            if (path.length > 3) { return; }
            let n = 0;
            try { n = w.frames.length; } catch (e) { }
            for (let i = 0; i < n; i++) {
                let c = null;
                try { c = w.frames[i]; } catch (e) { continue; }
                visit(c, path.concat(i));
            }
        }
        visit(window, []);
        return out;
    }, funcs).catch((e) => [{ path: 'top', error: String(e) }]);

    add('frames enumerated', frames.length > 0, frames.length + ' frames');
    const withScript = frames.filter((f) => f.funcs && Object.keys(f.funcs).some((k) => f.funcs[k] === 'function'));
    add('some frame exposes the form functions', withScript.length > 0,
        withScript.map((f) => f.path).join(', ') || 'none');
    const withXrm = frames.filter((f) => f.hasXrmPage);
    add('some frame exposes Xrm.Page', withXrm.length > 0, withXrm.map((f) => f.path).join(', ') || 'none');

    return { checks, screenshots: [await shot('frame-probe')], extra: frames };
}

module.exports = { run };
