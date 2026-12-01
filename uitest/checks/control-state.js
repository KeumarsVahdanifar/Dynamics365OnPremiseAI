/*
 * Assert the client-side state of form controls: locked? required? visible?
 *
 * This is the check that catches a form script quietly enabling, requiring or
 * hiding a field the form definition owns.
 *
 *   UITEST_CONTROLS  comma-separated expectations, each `<control>:<state>`
 *                    where state is lock | unlock | required | optional | hidden | visible
 *                    example: "abc_field:lock,custom_lookup:optional"
 *   UITEST_EXPECT_ENTITY  entity that must be open (e.g. new_productorder)
 *
 *   d365-uitest.ps1 -Check checks\control-state.js -App <appid> `
 *       -Goto "main.aspx?appid=<appid>&pagetype=entityrecord&etn=<entity>&id=<guid>"
 */
'use strict';

async function run({ page, shot }) {
    const checks = [];
    const add = (name, pass, detail) => checks.push({ name, pass, detail: detail || '' });

    const expectedEntity = process.env.UITEST_EXPECT_ENTITY || '';
    const wants = (process.env.UITEST_CONTROLS || '')
        .split(',').map((s) => s.trim()).filter(Boolean)
        .map((spec) => {
            const i = spec.lastIndexOf(':');
            return { control: spec.slice(0, i).trim(), state: spec.slice(i + 1).trim().toLowerCase() };
        });

    if (!wants.length) {
        add('UITEST_CONTROLS is set', false, 'e.g. "abc_field:lock"');
        return { checks, screenshots: [await shot('control-state')] };
    }

    const info = await page.evaluate(({ controls, expectedEntity }) => {
        function pick() {
            const rows = [];
            (function walk(w, path) {
                let hasPage = false, hasBuilder = false, entity = null;
                try { hasPage = !!(w.Xrm && w.Xrm.Page && w.Xrm.Page.data); } catch (e) { }
                try { entity = w.Xrm.Page.data.entity.getEntityName(); } catch (e) { }
                try { hasBuilder = typeof w.opPoCompanyFetch === 'function'; } catch (e) { }
                if (hasPage) { rows.push({ w: w, path: path, entity: entity, hasBuilder: hasBuilder }); }
                for (let i = 0; i < w.frames.length; i++) {
                    let c = null;
                    try { c = w.frames[i]; } catch (e) { continue; }
                    walk(c, path.concat(i));
                }
            })(window, []);
            const scored = rows.map((r) => ({
                r: r,
                score: (r.hasBuilder ? 10 : 0) + (expectedEntity && r.entity === expectedEntity ? 5 : 0)
            })).sort((a, b) => b.score - a.score);
            return scored.length ? scored[0].r.w : null;
        }
        const w = pick();
        if (!w) { return { ok: false, reason: 'no form frame with Xrm.Page' }; }
        const out = { ok: true, entity: null, controls: [] };
        try { out.entity = w.Xrm.Page.data.entity.getEntityName(); } catch (e) { }
        for (const c of controls) {
            const row = { name: c, found: false, disabled: null, required: null, visible: null, error: null };
            try {
                const ctl = w.Xrm.Page.getControl(c);
                if (!ctl) { row.error = 'control not on this form'; }
                else {
                    row.found = true;
                    try { row.disabled = ctl.getDisabled(); } catch (e) { }
                    try { row.visible = ctl.getVisible(); } catch (e) { }
                    try { const a = ctl.getAttribute(); row.required = a ? a.getRequiredLevel() : null; } catch (e) { }
                }
            } catch (e) { row.error = String(e); }
            out.controls.push(row);
        }
        return out;
    }, { controls: wants.map((x) => x.control), expectedEntity });

    add('form frame found', !!info.ok, info.ok ? (info.entity || '') : info.reason);
    if (!info.ok) { return { checks, screenshots: [await shot('control-state')] }; }

    if (expectedEntity) {
        add('open record is the expected entity', info.entity === expectedEntity, info.entity || 'unknown');
    }

    for (const want of wants) {
        const got = (info.controls || []).find((c) => c.name === want.control) || { found: false };
        if (!got.found) { add(want.control + ' is on the form', false, got.error || 'missing'); continue; }
        const label = want.control + ':' + want.state;
        switch (want.state) {
            case 'lock':      add(label, got.disabled === true, 'disabled=' + got.disabled); break;
            case 'unlock':    add(label, got.disabled === false, 'disabled=' + got.disabled); break;
            case 'required':  add(label, got.required === 'required', 'requiredLevel=' + got.required); break;
            case 'optional':  add(label, got.required !== 'required', 'requiredLevel=' + got.required); break;
            case 'hidden':    add(label, got.visible === false, 'visible=' + got.visible); break;
            case 'visible':   add(label, got.visible === true, 'visible=' + got.visible); break;
            default:          add(label, false, 'unknown state (use lock|unlock|required|optional|hidden|visible)');
        }
    }

    return { checks, screenshots: [await shot('control-state')], extra: info };
}

module.exports = { run };
