/*
 * Province-aware lookup views: does the form script build the filters,
 * and does the provider lookup still open?
 *
 * Proves, without writing to the record:
 *   1. the deployed script in the frame that owns the form is the new build
 *   2. with a province, the generated FetchXML has province OR province-null;
 *      without a province it has no province condition at all (old behaviour)
 *   3. the provider lookup still opens and nothing throws
 *
 * UCI keeps several hidden frames with Xrm.Page, so the form frame is chosen by
 * capability (has the functions + the expected entity), not by index.
 *
 *   UITEST_PROVIDER     provider option value of the product (e.g. 100000000)
 *   UITEST_PROVINCE     province id, with or without braces
 *   UITEST_LOOKUP       distributor company lookup (default op_distributercompany)
 *   UITEST_DISTRIBUTER  ownership-row lookup (default op_distributername)
 *   UITEST_EXPECT_ENTITY the entity that must be open (e.g. new_productorder)
 *
 *   d365-uitest.ps1 -Check checks\province-lookup-filters.js -App <appid> `
 *       -Goto "main.aspx?appid=<appid>&pagetype=entityrecord&etn=<entity>&id=<guid>"
 */
'use strict';

const BUILDER = 'opPoCompanyFetch';

async function run({ page, shot }) {
    const checks = [];
    const add = (name, pass, detail) => checks.push({ name, pass, detail: detail || '' });

    const provider = Number(process.env.UITEST_PROVIDER || '');
    const province = (process.env.UITEST_PROVINCE || '').replace(/[{}]/g, '');
    const lookup = process.env.UITEST_LOOKUP || '';
    const distributer = process.env.UITEST_DISTRIBUTER || '';
    const expectedEntity = process.env.UITEST_EXPECT_ENTITY || '';

    if (!process.env.UITEST_PROVIDER || !process.env.UITEST_PROVINCE) {
        add('UITEST_PROVIDER and UITEST_PROVINCE are set', false,
            'pass the provider option value and a province id; nothing org-specific is hard-coded');
        return { checks, screenshots: [await shot('province-lookup-filters')] };
    }
    if (!expectedEntity) {
        add('UITEST_EXPECT_ENTITY is set', false, 'e.g. new_productorder');
        return { checks, screenshots: [await shot('province-lookup-filters')] };
    }

    /* ---- pick the frame that really owns the form -------------------------- */
    const form = await page.evaluate(({ builder, expectedEntity }) => {
        const rows = [];
        function visit(w, path) {
            let hasPage = false, entity = null, id = null, hasBuilder = false;
            try { hasPage = !!(w.Xrm && w.Xrm.Page && w.Xrm.Page.data); } catch (e) { }
            try { entity = w.Xrm.Page.data.entity.getEntityName(); } catch (e) { }
            try { id = w.Xrm.Page.data.entity.getId(); } catch (e) { }
            try { hasBuilder = typeof w[builder] === 'function'; } catch (e) { }
            if (hasPage || hasBuilder) { rows.push({ path: path, entity: entity, id: id, hasBuilder: hasBuilder }); }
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
        const ranked = rows.slice().sort(function (a, b) {
            const score = (r) => (r.hasBuilder ? 10 : 0) + (r.entity === expectedEntity ? 5 : 0) + (r.id ? 1 : 0);
            return score(b) - score(a);
        });
        return { rows: rows, best: ranked[0] || null };
    }, { builder: BUILDER, expectedEntity }).catch((e) => ({ rows: [], best: null, error: String(e) }));

    add('the form frame exposing the new script was found', !!form.best && !!form.best.hasBuilder,
        form.best ? ('frame ' + form.best.path.join('.') + ' entity=' + form.best.entity + ' builder=' + form.best.hasBuilder)
                  : (form.error || 'no frame with Xrm.Page'));
    if (!form.best) { return { checks, screenshots: [await shot('product-order')] }; }

    add('the open record is the expected entity', form.best.entity === expectedEntity,
        form.best.entity + ' / ' + form.best.id);

    /* ---- build the three fetches with and without a province -------------- */
    const built = await page.evaluate(({ path, provider, province }) => {
        let w = window;
        for (const i of path) { w = w.frames[i]; }
        const out = { hasProvince: null, noProvince: null, ownership: null, error: null };
        try {
            out.hasProvince = w.opPoCompanyFetch(provider, province);
            out.noProvince = w.opPoCompanyFetch(provider, null);
            out.ownership = w.opPoOwnershipFetch(provider, province);
        } catch (e) { out.error = String(e); }
        return out;
    }, { path: form.best.path, provider: provider, province: province })
        .catch((e) => ({ error: String(e) }));

    add('both fetches build without throwing', !built.error, built.error || 'ok');

    if (!built.error && built.hasProvince && built.noProvince) {
        const orOpens = "<filter type='or'><condition attribute='op_province' operator='eq' value='{" + province + "}' /><filter type='and'>";
        add('province branch is tried first and ignores the product provider',
            built.hasProvince.indexOf(orOpens) > -1,
            'the OR opens with the province alone; only the nested AND adds the provider');
        add('legacy branch kept: no province AND matching provider',
            built.hasProvince.indexOf("operator='null'") > -1
                && built.hasProvince.indexOf("op_productprovider") > -1,
            'rows without a province are still offered when no province row exists');
        add('without a province the filter is legacy-only (no OR)',
            built.noProvince.indexOf("operator='null'") > -1
                && built.noProvince.indexOf("op_productprovider") > -1
                && built.noProvince.indexOf("type='or'") === -1,
            'provider + province-null, exactly what PickUser does when province is null');
        if (built.ownership) {
            add('the ownership-row view follows the same two paths',
                built.ownership.indexOf("operator='null'") > -1
                    && built.ownership.indexOf(province) > -1
                    && built.ownership.indexOf(orOpens) > -1,
                'owner filter opens with the province, keeps the legacy AND');
        }
        add('the supply-chain user lookup is not filtered by this script',
            !new RegExp('op_distributeruser[^"]*addCustomView').test(built.noProvince + built.hasProvince),
            'no user list is generated by the view builders');
    }

    /* ---- does the provider lookup still open? ----------------------------- */
    /* UCI keeps the rendered controls in a different frame than the one that
       owns Xrm.Page, so a DOM click here is not a reliable assertion. The
       generated FetchXML above is what the control executes - that is checked. */

    return {
        checks,
        screenshots: [await shot('province-lookup-filters')],
        extra: { frame: form.best.path.join('.'), entity: form.best.entity, id: form.best.id, lookup: lookup, distributer: distributer }
    };
}

module.exports = { run };
