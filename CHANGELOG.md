# Changelog

This plugin is maintained continuously — see [docs/MAINTAINING.md](docs/MAINTAINING.md). Every
behaviour change or new command gets a line here so people who already have a copy can see what moved.

Versions match `.claude-plugin/plugin.json`.

## 2.2.33

### Fixes

- The bundled SDK assemblies are loaded with `Assembly.Load([IO.File]::ReadAllBytes(...))` instead of `LoadFrom`: on this machine a path containing a space (`...\orchid codes\...`) is mapped to the Internet zone, and .NET Framework refuses `LoadFrom` from there with `NotSupportedException 0x80131515` (`loadFromRemoteSources`). Byte loading carries no zone evidence, so no admin-level `powershell.exe.config` change is needed.

## 2.2.32

### UI testing

- `checks/control-state.js`: asserts the client state of form controls (lock | unlock | required | optional | hidden | visible) from env-supplied names, which is how a form script that quietly enables or requires a field gets caught.

## 2.2.31

### UI testing

- `checks/province-lookup-filters.js` now asserts the real selection order instead of a flat AND: the province branch is tried first and carries **no** product provider (a province row with another provider still assigns), the legacy branch is `province is null AND provider`, and with no province the view is legacy-only.

## 2.2.30

### UI testing

- Three checks in `uitest/checks`: `province-lookup-filters.js` (a form script builds lookup views from the customer's province: the province condition is present when a province exists, the province-null branch keeps the legacy rows, no condition is added when there is no province, and the user lookup is not narrowed), `script-version.js` (which build of a web resource the client is actually served, so a stale cache is not mistaken for a broken script), `frame-probe.js` (the UCI frame tree: which frames expose `Xrm.Page` and which form functions).
- [UI-TESTING.md](docs/UI-TESTING.md): choosing the form frame - UCI keeps several hidden frames that expose `Xrm.Page`; pick the frame by capability, not by index.

## 2.2.29

### Documentation

- [FIELD-NOTES §36](docs/FIELD-NOTES.md): new columns on a multi-server farm: a create can succeed while a connection's metadata cache keeps saying the column does not exist (treat 0x80047013 as exists, re-check with a fresh connection), a key on the new column in a later step, columns of a table that is in a solution with all subcomponents need no component row.

## 2.2.27

### Documentation

- [FIELD-NOTES §34](docs/FIELD-NOTES.md): opening a quick create from script with values: createFromEntity drops the other form parameters (pass the lookup as three keys), a date-only parameter takes YYYY-MM-DD, a currency parameter leaves money fields in the user's currency symbol (set it in OnLoad), and how a UI test saves a quick create.

## 2.2.26

### Documentation

- [FIELD-NOTES](docs/FIELD-NOTES.md): classic pages in Chrome 158 (XSLT removed).

## 2.2.25

### Documentation

- [FIELD-NOTES](docs/FIELD-NOTES.md): the org theme logo in the Unified Interface top bar.

## 2.2.24

### Documentation

- [FIELD-NOTES §20](docs/FIELD-NOTES.md) (views): a Quick Find view of an SDK-made table takes a layoutxml-only update (only fetchxml is refused, corrected from "every update"); setting a view isdefault leaves the old default set too, so clear it by hand; the generated Lookup grid is named <table>s.

## 2.2.23

### Documentation

- [FIELD-NOTES §27](docs/FIELD-NOTES.md): switching a UserLocal date column to DateOnly, converting the stored values with ConvertDateAndTimeBehavior (SpecificTimeZone), and publishing the table before the job (an unpublished change converts nothing).

## 2.2.22

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md): main.aspx rejects unknown query parameters (use `#`), and the classic web client deep link (`forceClassic=1`, no `appid`).

## 2.2.21

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md): reduced motion. Windows Animation effects off (Remote Desktop, virtual machines) means `prefers-reduced-motion: reduce` for that user but not in test browsers.

## 2.2.20

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md): walking stylesheets in current browsers. Every style rule has an empty nested `cssRules` list, so check `type === 1` first.

## 2.2.19

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md) "Grids, the site map pane, theme switch animation":
  - reaching the Wijmo grid behind lists and subgrids, and what it drew (viewRange);
  - redrawing without a fetch;
  - how a subgrid sizes its box;
  - the site map pane children;
  - the startViewTransition skip and cleanup race, and capturing the new view without CSS transitions.

## 2.2.18

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md) "Lookups": the classic lookup dialog (lookupinfo.aspx) from the Unified Interface — URL parameters, the double-encoded customFilter format, reading the selection back, Remove Value; PreSearch runs only on a search; polling Xrm.Page.ui.controls while a form loads breaks the form; lookup dropdown DOM; dialog promises; error dialog / quick create button ids.

## 2.2.17

### Documentation

- [FIELD-NOTES §32](docs/FIELD-NOTES.md): removing a task flow (out of the app, deactivate, delete; its type-9 form is deleted with it).

## 2.2.16

### Documentation

- [FIELD-NOTES §28](docs/FIELD-NOTES.md) "Phones and tablets": the 9.1 web client has no phone layout (form factor 1, desktop shell narrowed), lists become cards (`entity_control-ListItem_`), the site map opens over the page, the top bar removes the app name from the DOM by its own measure (room you add is not counted, so let it shrink), the `:not([data-id="topBar"])` trap, `viewport-fit=cover` and safe areas, testing with Playwright device emulation.

## 2.2.15

### Documentation

- [FIELD-NOTES §32](docs/FIELD-NOTES.md): task flows in the 9.1 Unified Interface — launcher and openTaskFlow, the workflow + type-9 form structure built through the SDK, the mobile-client flag, role (not app) scoping, hiding the sample flows.

## 2.2.14

### Changed

- **`import-solution` tells the truth about what is installed.** The banner now shows the file's version and
  type and `Installed now: <version> (managed|unmanaged)`. It used to say "no existing solution of that name"
  whenever the pre-import export failed, which is always the case for a **managed** solution (CRM cannot
  export one). For a managed solution it now states there is no backup and how to go back.

### Documentation

- **Unified Interface restyling** ([FIELD-NOTES §28](docs/FIELD-NOTES.md)): a bottom margin on `#mainContent`
  lets the client scroll the page up (record set navigator), form notification colours and their hooks, and a
  verified managed upgrade that keeps the org's own edit of a customizable web resource.

## 2.2.13

### Documentation

- **Unified Interface icons drawn as empty boxes** ([FIELD-NOTES §30](docs/FIELD-NOTES.md)): the `FabricMDL2Icons`
  fonts come from a hard-coded CDN host, how to see that it is unreachable, the 19 file names, and a verified
  CRM-side fix (a CSS web resource with the same families embedded as data URIs, linked after the client starts;
  the later `@font-face` wins and the dead host is never asked). Also: `main.aspx` refuses unknown query parameters.
## 2.2.12

### Documentation

- **Custom help pages in the Unified Interface help pane** ([FIELD-NOTES §29](docs/FIELD-NOTES.md)): the
  solution-aware `msdyn_helppage` table, which `msdyn_path` the «?» pane asks for on a list, form, dashboard or
  any other page (keyed by the app unique name, one row per UI language), the `text/pphml` markup the pane keeps,
  why list items need `<li><p>` and images an absolute `src` (a `data:` URI works), help:// links between pages, coachmark targets as CSS selectors, and right-to-left
  text in a pane that is always laid out left to right.

## 2.2.11

### Documentation

- **Managed application-ribbon solution, proven by a real import** ([FIELD-NOTES §28](docs/FIELD-NOTES.md)): a
  script-built managed zip (web resources + one top-bar button) imports cleanly, its ribbon is merged as its own
  layer next to the org's unmanaged buttons, the Unified Interface showed it without Publish All, and the button's
  `CustomRule` runs on every page load.

## 2.2.10

### Documentation

- **Loading your own code on every Unified Interface page through a solution** ([FIELD-NOTES §28](docs/FIELD-NOTES.md)):
  `Mscrm.GlobalTab.New.Controls._children` is the top bar, top-bar ribbon scripts run in the same-origin
  `#ClientApiFrame_crm_header_global` iframe (reach the page through `window.top`), the web-resource layout inside
  a solution zip, and why command-bar widths must never change (re-measure with a `resize` event).

## 2.2.9

### Documentation

- **Unified Interface, continued** ([FIELD-NOTES §28](docs/FIELD-NOTES.md)): Persian (1065) is not in the client's
  right-to-left list, how to test a mirrored shell anyway, the BPF's theme colour, header-field separators, the
  apps page iframe, finding component ids in the bundle, UI that can be shown without writing data, font metric
  overrides and width, grid selection classes, and surviving dropped connections in Playwright.

## 2.2.8

### Documentation

- **Restyling the Unified Interface** ([FIELD-NOTES §28](docs/FIELD-NOTES.md)): how `uclient\main.htm` is served
  (one added `<script>` line runs on every UCI page; `__preload.org` limits it to one org), the service worker's
  cache scope, the styling systems and why only `data-id`/role hooks are stable, a table of verified hooks
  (top bar, site map, command bars, record header, tabs, sections, fields, lists, timeline, dashboards,
  flyouts, dialogs), Wijmo grid and input traps, re-theming by rewriting stylesheet declarations, and
  previewing a shell change from the console or Playwright without deploying.

## 2.2.7

### Fixed

- **Date Only values in `fetch` / `query` / `retrieve` output were a day early when read as UTC.** The SDK
  returns them with `Kind = Unspecified` and PowerShell's JSON writer took that as the PC's local time, so on
  a PC east of UTC a value shown as 26/09/2026 came out as `/Date(...)/` = 2026-09-25T20:30Z. They (and
  Time-Zone Independent values) are now written as the stored value in UTC: 2026-09-26T00:00Z. UserLocal
  values were already right and are unchanged. A script that added the PC's offset back must stop doing so.

### Documentation

- **Dates** ([FIELD-NOTES §27](docs/FIELD-NOTES.md)): behaviour vs format (a "date only" column can be
  UserLocal), what `Kind` each behaviour comes back with, and comparing a UserLocal date with a Date Only one.

## 2.2.6

### Added

- **`uitest/checks/uci-ribbon-probe.js`** ([UI-TESTING.md](docs/UI-TESTING.md)): asks `GetClientMetadata`
  for one form's command bar N times and counts the answers that contain a given button. Verified on a
  live org: 6 of 6 for a deployed button, 0 of 3 for an id that does not exist.

### Documentation

- **Entity ribbons and the Unified Interface** ([FIELD-NOTES §17](docs/FIELD-NOTES.md)): an entity ribbon
  imported through a temporary solution that is deleted right away reaches `entity-ribbon` and the
  classic client but never the Unified Interface; keep the solution about a minute. Also chaining
  libraries before a command's function with `isNaN` actions.
- **Custom actions without the designer, and changing a custom step's outputs**
  ([FIELD-NOTES §8](docs/FIELD-NOTES.md)): message name = prefix + unique name, output arguments and
  their assignment from a step, the bound Web API call, a missing target failing before any step, and
  recreating a step type (its parameters are stored once; `description` max 256 characters).
- **C# / plugin** ([FIELD-NOTES §15](docs/FIELD-NOTES.md)): JSON with `DataContractJsonSerializer`,
  `WebException.ToString()`, loading your DLL from bytes when testing it from PowerShell, and proving the
  deployed assembly is your source.
- **Views** ([FIELD-NOTES §20](docs/FIELD-NOTES.md)): a new table's Quick Find view refuses every update
  (rename it with `SetLocLabels`); the Lookup view's own grid names.
- **UI tests** ([FIELD-NOTES §22](docs/FIELD-NOTES.md)): answer an action's Web API call with
  `page.route` to test a button's dialogs without running the action.

## 2.2.5

### Documentation

- **Finding a column on the forms, and who gets which form** ([FIELD-NOTES §9](docs/FIELD-NOTES.md)).
  Where a control sits in `formxml`, and how a column on a form can still be hidden on a tab that
  script shows. Form order and security roles are the `<DisplayConditions>` element inside `formxml`,
  because `systemform` has no `displayconditions` column. Verified on a live org.

## 2.2.4

### Fixed

- **`fetch` and `query` always return `Rows` as an array.** With exactly one row, `Rows` came out as a
  bare object, and with no rows as `{}`. A consumer that loops over `Rows` (Node, `jq`, a
  `JSON.parse` script) then broke on single-row results such as most aggregate queries. `Count` was
  already right. Verified on a live org with one, zero and two rows, an aggregate, and `query`.

## 2.2.3

### Documentation

- **Creating a workflow with no designer draft** ([FIELD-NOTES §8](docs/FIELD-NOTES.md)). Uses
  `create workflow -Data '@wf.json' -Solution <uniquename>` with the columns a real-time workflow needs
  and a preset `workflowid`, then `setstate` to activate. `iscrmuiworkflow` cannot be set, and CRM
  gives it `true`. Verified by creating two workflows into a patch solution and firing them.
- The name-step note now says dates follow the run-as user's date format. The same step gave
  `14/10/2026` as the calling user and `10/18/2026` as the owner. It also says a lookup's name goes in
  with its trailing spaces.

## 2.2.2

### Documentation

- **Writing a "build the name" Update step by hand** ([FIELD-NOTES §8](docs/FIELD-NOTES.md)). Covers the
  designer's pieces for static text, field values and the join. Non-ASCII static text goes in as
  `&amp;#N;` and the runtime decodes it. It also shows how lookups, whole numbers and dates render inside
  the text, a `NotNull` guard with an *otherwise* branch for optional fields, and what a fresh designer
  draft is missing. Verified by writing such a workflow, activating it, and exercising both branches.
- **Audit history** ([FIELD-NOTES §25](docs/FIELD-NOTES.md)). `audit.changedata` cannot be read through
  FetchXML. `attributemask` lists column numbers, not names. `RetrieveRecordChangeHistoryRequest` gives
  old and new values, and grouping a day's audit rows by mask exposes a bulk edit. When a child table is
  not audited, matching `modifiedon` to the second stands in.
- **Product bundle line states** ([FIELD-NOTES §26](docs/FIELD-NOTES.md)). Covers the state/status map
  from `statusmap` and a query that pairs line state with bundle state. It also covers the observed
  case where moving an Active bundle back to Draft leaves its lines Inactive, a state/status pair
  `statusmap` does not allow, and the stock views having no state filter.

## 2.2.1

### Documentation

- **Registering a plug-in through the SDK** ([FIELD-NOTES §24](docs/FIELD-NOTES.md)), next to the Web
  API recipe already there: creating the assembly does not create its plug-in types, the step's
  `eventhandler` is an `EntityReference` to the type, and `CreateRequest.Parameters['SolutionUniqueName']`
  puts the assembly and the step straight into a solution.

## 2.2.0

### Added

- **`run-workflow <workflow name|id> <entity> <id>[,<id>...] -Yes`** queues an activated workflow for
  chosen records through `ExecuteWorkflowRequest`; `-Data '@ids.json'` takes a long list (a JSON array,
  or one id per line). The banner names the workflow, how it runs and which records. Each record is
  backed up in full just before its job is queued, and the command then follows the jobs for up to two
  minutes and lists anything that failed or is still waiting. This replaces the hand-written script
  for "re-run the workflow on these records" after fixing what the workflow does. It queues workflows
  that are not marked on-demand, and resolves a name to the definition rather than an activation copy
  ([FIELD-NOTES §8](docs/FIELD-NOTES.md)). Also on the MCP surface as a write command
  (`d365_plan_write` / `d365_apply_write`).

### Fixed

- **`login` ended with `Unknown command 'login'`** although it had worked. After caching the
  credential it went on to connect, which is useful because it proves the password, and then fell
  through the command switch, which had no `login` case. It now ends with
  `Verified: signed in to <org>`, and a sign-in that fails says the credential was cached but did not
  work, instead of a bare `Connect failed`.
- The tool's hints and the docs pointed at a `/dataverse` command; the plugin's skill is `/d365`.

### Documentation

- `docs/CLAUDE-SETUP.md` installed the plugin under its old name (`dataverse@dvxrm`); it is
  `Dynamics365OnPremiseAI@Dynamics365OnPremiseAI`.

## 2.1.1

### Documentation

- **`d365.ps1` cannot log in but the browser can** ([FIELD-NOTES §24](docs/FIELD-NOTES.md)). After an
  organisation's sign-in moved to another identity provider, every CLI and MCP command failed with
  `Unable to Login` while the UI runner still signed in with the same cached credential. The note shows
  how to tell the two apart in one command (`-Goto api/data/v9.1/WhoAmI`), why retrying does not help,
  and how to keep working through the Web API from a check module - down to registering a plug-in
  assembly, type, secure configuration and step straight into a solution with `MSCRM.SolutionUniqueName`.

## 2.1.0

### Added

Field notes only — no tool behaviour changed. Everything below was hit while using the MCP tools
against a live org and cost time to work out.

- **`groupby` aggregates are truncated by `-Top` like any other result set**
  ([FIELD-NOTES §2](docs/FIELD-NOTES.md)). A `count` + `groupby` reads like a summary, so a 50-row
  answer looks complete. Grouping a column with hundreds of distinct values returned exactly 50 groups.
  Exactly 50 means truncated — do not draw conclusions about maxima or outliers from it.
- **A grouped value's JSON shape depends on the attribute type** (§3b). State/Status arrive wrapped as
  `{ "Value": 1 }`, Booleans arrive bare as `true`, Lookups as an entity reference. A parser that
  assumes one shape breaks on the others; `<alias>@display` is there when only the label is needed.
- **FetchXML cannot compare one attribute to another** (§3c). Conditions compare an attribute to a
  literal, full stop. "End date before start date" needs SQL against the base table or a client-side
  pass — there is no operator, so stop looking for one.
- **How to prove a column is dead rather than just labelled that way** (§3d). A `- Deleted` suffix in a
  display name is a convention, not proof. Check rows populated, then rows populated among recent
  records, *plus a control for how many recent records exist at all* — the control is the step people
  skip, and without it a zero is meaningless.
- **New §23 on the MCP tools themselves**: repointing the org with
  `d365_read { command: "config", args: ["-Url", …] }` requires a fresh `d365_init`, because the arm
  marker is tied to the org and login current when it was set; `filter` applies to `query` only and is
  silently ignored by `attrs`; large reads are persisted to `tool-results/*.json` where the file itself
  is truncated around 60 KB mid-token, so `json.load` fails and the text needs regex or a narrower
  query; and non-ASCII display names need `PYTHONIOENCODING=utf-8` when piping through a script.

## 2.0.1

### Fixed

- Row counts in delete confirmations printed `Microsoft.Xrm.Sdk.AliasedValue` instead of the number.
  An aggregate column comes back from `RetrieveMultiple` as an `AliasedValue` wrapper, so the banner
  for `delete-table` / `delete-column` - the one place the count matters most - was unreadable.

## 2.0.0 — Dynamics365OnPremiseAI

Renamed, and made safe enough to hand to a developer who has never seen it. The toolkit now explains
every change before it makes it, keeps a local copy of whatever it is about to overwrite, can put it
back, and can verify in a real browser that a user sees the result. Also exposed over MCP.

### Renamed

- **`dvxrm.ps1` is now `d365.ps1`**; the plugin is **`Dynamics365OnPremiseAI`** (author: Keumars
  Vahdanifar, MIT, published at <https://github.com/KeumarsVahdanifar/Dynamics365OnPremiseAI>).
  `dvxrm.ps1` stays as a forwarding shim, so existing scripts and hooks keep working — it prints a
  note and forwards. The UI runner is `uitest/d365-uitest.ps1`, and the skill lives in `skills/d365/`.

### Added — safety

- **Descriptive write confirmations.** Every write now prints the organisation *and its friendly name
  and version*, the acting user, the record's primary name (not just a guid), **`old -> new` per
  column**, whether the change is reversible, and where the backup went. Deletes additionally print
  the row count they would destroy and what cascades with them.
- **A production warning.** If the organisation name and URL contain none of test / dev / uat /
  sandbox / stage / qa / demo / train / preprod, the banner says to treat it as production. A
  heuristic, and loud in the safe direction only.
- **Automatic local backups.** Before every update, delete, state change, web resource overwrite,
  metadata change and solution import, the current state is written to
  `%USERPROFILE%\.dataverse\backups\<date>\` and appended to `backups.jsonl`. Web resource backups also
  drop the decoded original next to the JSON so it can be diffed in an editor; a solution import first
  exports the target's own copy of that solution.
- **`backups`** lists what was captured (time, kind, target, causing command, file), filterable.
- **`restore <file>`** puts it back: a record's column values, or a web resource's previous content
  (republished), or a solution export (re-imported). Dry run by default, and it backs up the *current*
  state first, so an undo is itself undoable. It writes back only attributes CRM marks writable, and
  reports the ones it could not (party lists, rollups, formulas, images) instead of failing the whole
  update.
- **[docs/SAFETY.md](docs/SAFETY.md)** — the guarantees, how to read the banner, the working order that
  keeps you out of trouble, and an honest list of **where the safety net has holes** (schema deletes,
  cascades, `publish-all`, aggregate limits, running as an administrator).

### Added — verification

- **UI test runner** (`uitest/`) is now a first-class part of the toolkit, with check modules:
  `smoke.js` (does the org still render, any console errors, any platform error page),
  `probe-header.js` (dump the shell's header DOM before writing selectors for it),
  `record-form.js` (open a form and report controls, tabs, required fields, dirty-on-load),
  `view-grid.js` (open a list and report headers and row counts),
  `ribbon-badge.js` (a full worked example).
- Runner improvements: console errors now carry the **URL** from the message location, every 4xx/5xx
  response is reported with its URL, first-run dialogs are dismissed **across all frames** (the
  "Explore Dynamics 365" tour is an iframe with a full-page backdrop that silently eats every click),
  and click failures are reported rather than swallowed.

### Added — MCP

- **`mcp/server.js`** exposes the toolkit over the Model Context Protocol: `d365_init`, `d365_read`,
  `d365_plan_write`, `d365_apply_write`, `d365_backups`, `d365_restore`, `d365_uitest`,
  `d365_safety_rules`. Reads are allow-listed and separated from writes, and a write **must** go
  through `d365_plan_write` (dry run, returns the banner) before `d365_apply_write`, which refuses
  without `acknowledge:true`. The server never handles a password — it shells out to `d365.ps1`, which
  uses the DPAPI-cached credential. `.mcp.json` is included for project-scoped registration.

### Fixed

- `restore` used to parse the entity name out of the backup file name, which broke for any prefixed
  entity (`abc_thing_<guid>` → entity `abc`). Identity is now stored as data in the backup.

### Documentation

- New [docs/RELEASING.md](docs/RELEASING.md): the loop from "something surprised me" to a pushed
  version, with the pre-ship checks and the hygiene pass that keeps the repository org-agnostic.
- README rewritten around the safety model; `CLAUDE.md` and the skill updated with the new commands,
  the plan-then-apply habit, and when to reach for a browser.

## 1.4.0

Built a real feature with this toolkit (an in-app notification system on a custom activity table) and
folded back everything the tool could not do, plus a way to verify what the browser actually renders.

### Added

- **`-Solution <uniquename>`** on `create`, `create-table`, `create-column`, `create-lookup`,
  `create-relationship`, `create-global-optionset`, `create-key` and `create-webresource`: the new
  component is created **inside** that solution instead of the Default solution. No
  `add-solution-component` afterwards, and nothing left behind in Default.
- **Activity tables**: `create-table <name> -Data '{"isActivity":true}'`. Sets `IsActivity`, and the
  three things CRM silently requires with it (`IsAvailableOffline`, `HasNotes`, user-owned, primary
  attribute `Subject`). See FIELD-NOTES 16.
- **Web resources**: `webresources [<nameprefix>]`, `create-webresource <name> <file>`,
  `update-webresource <name> <file>`, `publish-webresource <name|id>[,...]`. Type inferred from the
  file extension; content is read as bytes and base64-encoded, so text and binary behave the same and
  no codepage ever touches the payload.
- **Ribbon reads**: `app-ribbon [-Out file.xml]` and `entity-ribbon <entity> [-Out file.xml]`
  (`RetrieveApplicationRibbon` / `RetrieveEntityRibbon`, unzipped for you). This is how you find the
  Location ids and `TemplateAlias` values that actually exist in *your* version instead of guessing -
  a `CustomAction` pointing at a location that does not exist is dropped in silence.
- **`import-solution -Overwrite`** (`OverwriteUnmanagedCustomizations`) - without it, re-importing your
  own unmanaged solution silently skips anything the target already has unmanaged, which is the classic
  "I imported it and nothing changed" for ribbon and sitemap edits. The command now also reports the
  import job's progress and the first few `errortext` values instead of only success/failure.
- **UI test runner** (`uitest/`, docs in [docs/UI-TESTING.md](docs/UI-TESTING.md)): drives an already
  installed Chrome or Edge against the org via Playwright, signs in with the cached DPAPI credential,
  dismisses first-run dialogs across all frames, and reports console errors (with URLs), failed
  requests, screenshots and your own assertions as JSON. Ships with `checks/probe-header.js` (dump the
  shell's header DOM before writing selectors for it) and `checks/ribbon-badge.js` (a worked example).

### Fixed

- `create-webresource` hit the PSObject serialization trap when assigning an `OptionSetValue` through
  the `Entity` indexer; it now unwraps with `.psobject.BaseObject` like `Coerce` does. FIELD-NOTES 19.

### Documentation

- FIELD-NOTES 16-22: activity-table rules; how the application ribbon has to be written (root
  component type 50 with `schemaName=":RibbonDiffXml"`, placement, `-Overwrite`) and which ribbon
  locations each shell actually renders; the version-stamped web resource path and the
  `ClientGlobalContext.js.aspx` 404 (use Web API `WhoAmI`); the PSObject trap; `savedquery`/
  `systemform` needing a publish before a read-back; Persian/non-ASCII labels round-tripping and why
  your terminal lies about them; and what only a browser can tell you.
- New [docs/UI-TESTING.md](docs/UI-TESTING.md).

## 1.3.0

Made the plugin org-agnostic and shippable, fixed two encoding bugs, and started capturing field
knowledge.

### Fixed

- **`-Data '@file.json'` silently corrupted non-ASCII text.** `Get-Content -Raw` without `-Encoding`
  falls back to the system ANSI codepage unless the file has a BOM, so BOM-less UTF-8 payloads were
  double-encoded and written into CRM as mojibake — with no error. Now read with `-Encoding UTF8`,
  which handles BOM and BOM-less alike. Verified by round-tripping a BOM-less non-ASCII label through
  `update-column` and reading it back intact.
- **Console output mangled non-ASCII labels.** The script now sets
  `[Console]::OutputEncoding = UTF8` at startup, so callers no longer have to set it themselves to read
  labels correctly.
- **FetchXML files** are also read as UTF-8 now.

### Changed

- **No hardcoded org.** The default org URL is gone; the tool asks you to configure one. Existing users
  must run `config -Url ...` once.
- **Publisher prefix is configurable** (`config -Prefix abc_`) instead of hardcoded. The prefix warning
  is explicitly advisory — CRM accepts any prefix an existing publisher owns.
- Docs use standard entities (`account`, `contact`) and a neutral `abc_` prefix throughout.

### Added

- **`config [-Url <org>] [-Prefix abc_]`** — show or set the org URL and publisher prefix with no
  credential prompt and no org contact. Also the fix-up path for the removed default.
- **`solution-components <uniquename>`** — list what is in a solution.
- **`add-solution-component <sol> <type> <id|entity.attribute> -Yes`** — accepts friendly type names
  (`entity attribute view workflow form optionset relationship webresource`) or the raw int, and
  resolves `entity.attribute` to its metadata id for you.
- **[docs/FIELD-NOTES.md](docs/FIELD-NOTES.md)** — verified traps and recipes: encoding, paging limits
  (`-Top` defaults to 50, server page caps at 5000), `retrieve` omitting null attributes, FetchXML
  `objecttypecode` being an int, un-renameable logical names, publish rules, editing forms / views /
  workflows (activation copies, the compile cache), solution component codes, SDK gotchas.
- **[docs/MAINTAINING.md](docs/MAINTAINING.md)** — the self-improvement protocol and pre-ship checklist.
- **This changelog.**

### Docs

- Corrected the script path in `skills/dataverse/SKILL.md`: `d365.ps1` lives at the **plugin root**
  beside `lib/`, not under `skills/`. The old path caused a failed first call.
- FIELD-NOTES: documented that `count` **fails outright** (`AggregateQueryRecordLimit exceeded`) above
  ~50,000 rows rather than returning an approximation, with a verified filtered-aggregate workaround.
