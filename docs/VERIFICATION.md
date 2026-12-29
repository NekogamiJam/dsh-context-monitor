# Verification and privacy notes

## v0.4.8: DSH 0.3.x and 0.4.x

- Core and cold-reopen suites ran on all 12 DSH builds published within the fence at release time: `0.3.0-alpha.1`, `0.3.0-rc.1`–`rc.5`, `0.4.0-alpha.1`–`alpha.3`, `0.4.0-rc.1`–`rc.2`, and `0.4.1-alpha.1`. These checks cover the shipped preset cohort, live ACP/stock switching, the chat tool allowlist where shipped, monitoring projections, T1–T3, ordinary fork, provider-confirmed overflow, and invalid-ledger refusal.
- Settings/shortcut RPC and pressure/calibration suites also passed on `0.3.0-alpha.1`, `0.3.0-rc.5`, `0.4.0-rc.2` and `0.4.1-alpha.1`. The last build keeps `ptc` as default, `standard` as legacy, `minimal` hidden, and the host's `cordis` alias and native CUA tool.
- Runs used isolated Web profiles on Node `24.22.3` and a loopback fake provider. The host's actual admission function accepted the in-range prereleases and rejected the tested 0.2.x and 0.5.x boundaries without exemptions. No Desktop rendering, real provider, or unpublished DSH version was tested.

## v0.4.6: full-window ACP nudge thresholds

- The generated adapter tests exercise the pinned kernel at the min, max and emergency boundaries for a 1,050,000-token window with 128,000 reserved for output. They also cover explicit and fallback limits, a route with half its window reserved, and the unchanged input-budget feedback, pressure benefit floor and truncation config.
- The vendor engine rebuilt byte-identically from two clean extractions of the pinned archive. The kernel snapshot, host compatibility range and event/log formats are unchanged.
- DSH `0.4.0-rc.1` and `0.3.0-rc.5` isolated Web fixtures passed the full regression on Node `24.22.3` with a loopback fake provider. Both status surfaces distinguish the 128,000-token nudge basis from the 125,952-token input budget. Also covered: settings and shortcuts, live stock/ACP switching, projections, T1–T3, ordinary fork and cold reopen, confirmed overflow recovery, invalid-ledger refusal, and usage calibration. No Desktop profile or real provider was used.

## v0.4.4: DSH 0.4.0-rc.1

- Installed the packaged candidate on isolated DSH `0.4.0-rc.1` and `0.3.0-rc.5` Web hosts (Node `24.22.3`, loopback fake provider). `--rpc-check --shortcuts-check`, `--tiers --wire-check`, `--reopen` and `--pressure-check` passed on both: five managed presets, live stock/ACP switching, settings and shortcut RPC, monitor/usage/pressure projections, T1–T3, ordinary fork and cold reopen, confirmed overflow recovery, invalid-ledger refusal, and calibration. This does not cover Desktop rendering or a real provider.
- The compatibility tests separate the `0.4.0` preset layout from semver admission: later RCs and stable `0.4.0` match the declared range; `0.4.1` does not. Only the named host builds were exercised, not future releases.

## v0.4.3: DSH 0.4.0-alpha.2 compatibility preparation

- Compared published alpha.1 and alpha.2 package sources: unchanged Web preset YAML, split command and input-trigger packages still wired by the standard Web app, and a new stock pressure policy behind the same compaction interface. Regression tests cover the exact engine and peer range, Schemastery used by both alphas, the preset gates, ACP shortcuts and overflow event handling. No alpha host was installed or started.
- On DSH `0.3.0-rc.5` Web (Node `24.22.3`), the packaged candidate passed the five-preset stock/ACP toggle, settings/shortcut RPC, T1–T3, ordinary fork, cold reopen, overflow retry, invalid-ledger refusal, and pressure calibration with an isolated home and loopback fake provider. `--wire-check` additionally reads the live monitor, usage and pressure wire projections and checks that the monitor is still excluded from Session summaries. This is not Desktop visual or live provider verification.

## v0.4.2: DSH 0.4.0-alpha.1 compatibility preparation

- **Runtime baseline:** installed only the candidate bundle into an isolated DSH `0.3.0-rc.5` Web fixture on Node `24.22.3`. The loopback fake-provider suites check all five presets and stock/ACP switching, real Settings RPC and shortcuts, T1/T2/T3 and retained originals, ordinary fork and cold-reopen outbound history, overflow recovery before retry, invalid-ledger refusal, and usage-based calibration. No real model route, Desktop profile or Desktop UI was used.
- **Alpha evidence:** compared the published `0.4.0-alpha.1` package sources and manifests against rc.5; did not install or launch the alpha Host. Regression tests exercise both request-event payloads against the built engine (success, cancel, ordinary error, no progress, budget and actual overflow), stock argument forwarding, and the version and package gates on synthetic manifests. These checks do not certify the alpha runtime or unreleased RCs.

## v0.4.0: pressure calibration and linked trend charts

- `acp-isolated-web-smoke.mjs --pressure-check` exercises the packaged adapter on isolated Web hosts (DSH 0.2.2-rc.5 and 0.3.0-rc.1). A loopback-only provider bills synthetic input at a deliberately different density from the local heuristic. The test checks calibrated guidance, occupancy on status drilldowns and the compress/decompress receipts, a smaller post-fold reading that tracks the next provider input, and delivery of the receipt after the compress pair is cleaned up. An ordinary fork starts without the parent's calibration; missing usage falls back instead of extending the prior calibration.
- The settings/shortcuts, tiering, ordinary-fork first-request, overflow-retry, invalid-ledger and cold-reopen suites were repeated on both baselines. A clean build from the pinned upstream archive produced the same engine bytes; the kernel pin and durable shadow-price vocabulary are unchanged.
- The chart tests use synthetic histories beyond 600 samples to check replay, wire validation, panning to earlier samples and zooming out. The model-switch tests run the generated adapter with synthetic stream settlements: both model and provider switches invalidate calibration before the next request, an idle A → B → A cannot revive it, and late settlement cannot seed the wrong route. These automated tests are not evidence of accuracy across all real tokenizers. The v0.4.0 trial was also installed on DSH 0.3.0-rc.4 Desktop for chart feedback; this was not a full provider or physical touchscreen validation.

## v0.3.4: the 0.3.0-line fence, the `chat` preset, and edition-aware mount completeness

Static review (0.2.3-alpha.4 → 0.3.0-rc.1, per-package source diff of the npm
tarballs): `dsh-compaction`, `dsh-compaction-basic`, `dsh-commands`,
`dsh-command-compact`, `dsh-token-meter`, `dsh-api-remotes`, `dsh-base`,
`dsh-client-ui-input-trigger`, `dsh-client-ui-commands` and
`dsh-client-ui-slots` have zero src diffs. `dsh-session` only adds the `rewind`
origin classification. `dsh-session-projection` refactors its internals while
`ProjectionDefinition` (the registration contract this plugin implements) stays
field-identical. `dsh-agent-preset-registry` adds the `chat` preset copy, an
`agentPresetSelectable` projection and the `agent-preset/selected` event; the
monitor's fold ignores unknown events and the vendored engine treats unaudited
kinds as barriers. `dsh-web-app` presets keep their compaction groups; only
preset `order` values shift (a new fifth `chat` preset) and additive root rows
appear.

Adaptations shipped in v0.3.4, each verified against the rc.1 preset files:

- A same-id `preset-chat` override row, mirroring the native chat preset with
  the compaction group swapped to the plugin participant; the row is disabled
  unless the host version starts with `0.3.0-`, so the rc.5 composition still
  ships exactly four presets.
- The four alpha-line version gates (`tool-cordis`, PTC `customSkillDirs`, PTC
  plugin-manager tools, cordis `tool-skill` exclusions) now treat `0.2.3-*` and
  `0.3.0-*` alike; rc.1 preset files are shape-identical to 0.2.3-alpha.4.
- Preset `order` is no longer re-declared: it inherits the host's native value.
  A `!!js` expression on `order` reached schema validation as an object
  (`$.order expected number but got [object Object]`) and broke composition on
  rc.1, so that spelling is banned and guarded by a source test.
- The coordinator derives mount completeness from the presets the host reports
  (`inspectCompositions`) instead of the static managed list. A preset the
  edition does not ship never blocks; a reported but unmounted managed preset
  still blocks. A startup re-sample loop re-checks once the asynchronous preset
  compositions mature, because nothing emits an event for that. This replaced
  an earlier draft that cached the cohort before maturity and blocked both
  editions; a second draft that sampled a stable-but-immature view was also
  rejected. The shipped form was verified by full smokes on both baselines.

Isolated fake-provider smoke (`scripts/acp-isolated-web-smoke.mjs`,
`DCM_SMOKE_FIXTURE` selects the host tree): **0.2.2-rc.5 — 4 managed presets,
all phases pass; 0.3.0-rc.1 — 5 managed presets (incl. `chat`), all phases
pass**. Phases cover preset hot toggle with stock-command disable/restore,
two-peer settings persistence and per-session backend divergence, strict
Settings RPC with revision-conflict refusal, the model compress tool committing
a block and hiding its pair, an ordinary fork whose first provider request is
already compacted, model-generated T2/T3 lineage, provider-confirmed overflow
reduction before retry, invalid-ledger rejection before dispatch, and JSONL
cold restart with post-restart read tools. 130/130 unit tests and `npm run
check` pass. **Desktop visual verification remains rc.5-only; no 0.3.0-* host
was run on the desktop, and the rc.1 CLI's `engines.node ^24.22.3` is metadata
it does not enforce (verified by launching it on Node 24.19 and
Electron-as-Node 24.21.0).**

One production-profile incident during development, no damage: an isolated
`plugin add` was run once without `DSH_HOME` pointed at the fixture, so it
attempted the production `web` profile and failed mid-transaction (network
error fetching the profile's existing Kiva dependency). Verified afterwards:
the profile manifest, lockfile, patch and node_modules were unchanged and the
existing `billion-context-dsh@0.2.272` install intact.

## v0.3.3: bounded waits in the ACP coordinator (the real unload hang)

The plugin could freeze the Host on unload and on settings Apply. Measured in a
real Cordis Context (`scripts/acp-unload-smoke.mjs`, Electron-as-Node): while ANY
non-idle Agent exists, `whenIdle()` does not settle, and three coordinator waits
were unbounded.

- `#drained()` awaited the Agent turn with no bound. Mount could therefore never
  reach `on`, so `c.idle()` never resolved and the Host looked frozen.
- `#apply()` spun `while (this.#ops.size)` forever; one in-flight operation
  awaiting the swap locked it permanently.
- `dispose()` awaited the same operations with no bound, so removing the plugin
  hung.

All three are now bounded (2 s drain, 2 s for in-flight operations). The waits
are politeness only: the generation token already invalidates the outgoing
backend, and `#replace()` unmounts before mounting, so a swap can proceed
without them. Measured: mount with a stuck turn settles in about 2 s instead of
never, and unload settles immediately.

Regression: new coordinator tests assert that a hung drain and a stuck operation
cannot stall a swap; both were confirmed to fail against the unbounded code.
126/126 tests pass.

Note on the earlier attempt: v0.3.2 claimed to fix this by skipping the drain
during detach. That path was real but insufficient — it never covered the
mount-time and in-flight-operation waits, so the hang persisted.
## v0.3.2: single scroll surface in the summary dialog

The v0.3.1 summary dialog nested two vertical scrollers: the card scrolled as a whole while the summary body carried max-block-size:50vh plus its own overflow:auto. Readers scrolled the inner one, reached its cap, and could not reach the tail of the summary. Now the card is a fixed flex column with overflow:hidden, and only the body scrolls with no height cap. Covered by 	est/summary-scroll.test.mjs; 123/123 tests pass. Candidate only, not installed locally.

## v0.3.1: lineage back fix, widened host range

- `client.js` drill-back now restores the ancestor anchor it pops. The v0.3.0 form read the post-pop stack top, which is `null` at depth 1 and closed the dialog. Regression suite `test/lineage-back.test.mjs` exercises single-level, multi-level, empty-stack and drill-in paths.
- Host fence widened from `0.2.2-rc.5 || >=0.2.3-0 <0.2.3` to `>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0`, covering every released 0.2.2-* and 0.2.3-* prerelease. `@deepseek-ai/schemastery` widened to the three dependency lines actually shipped by those hosts. **rc.5 remains the only runtime-verified host**; no 0.2.2 alpha/earlier-rc or 0.2.3 host was launched.
- Tests: 120/120 pass (semver, `node --check`, unit and source-extraction suites).

## v0.3.0: unload deadlock fix, block cards, lineage drill-down, summary reader

- **Deadlock fix.** `AcpCoordinator` used to await `drain()` — the Host's `agent.whenIdle()` for every busy Agent — inside the apply/dispose chain. Unloading, removing or overwriting the bundle while a turn was running therefore waited for that very turn, which was itself waiting for the unload: the Host froze. `dispose()` now aborts the drain wait (`interruptDrain`) instead of waiting for it, and `#apply` re-checks the closed flag before swapping backends. Covered by `test/acp-coordinator.test.mjs` "dispose interrupts a drain stuck on an Agent turn instead of deadlocking unload", which fails against the old code by timing out.
- **Block list rewritten.** The compaction table became one card per block with an adaptive 1–3 column grid (`@container`), so no state column can be pushed off-screen on a phone. Every block stays listed: retained first, then replaced, each group newest block first. Source chips moved into the dialog, which keeps card heights equal.
- **Lineage dialog.** It is narrower (28rem) and every row uses a fixed two-line shape: reference, tier, savings and timestamp; then the drill-down button on the left and the state badge pinned to the right edge (`flex-wrap: nowrap` on that line, `margin-inline-start: auto` on the badge). A replaced T2 keeps its own drill-down, and a stack of anchors backs a "返回" button that returns to the previous anchor. Opening from the card list starts an empty stack.
- **Summary reader.** Clicking a card's topic/facts area or any dialog row opens the summary body. This needed new projection data: `model.js` folds the `compaction/summary` text blocks into `summaryText`, capped at `MAX_SUMMARY_CHARS = 4000`; `index.js` widens the strict block schema and raises `stateVersion` from 1 to 2 so existing cached checkpoints are discarded and replayed once. Three `test/model.test.mjs` cases cover joining text parts, dropping non-text parts, the 4000-character cap and empty bodies collapsing to `null`.
- **Privacy statement updated.** The page previously claimed no summary bodies were ever shown. That is no longer true: bodies are held in the projection and rendered on demand in this page only — they are never sent to a provider, never written into a request, and never leave the session log. Topics and summaries can both quote conversation content, so screenshot guidance now says to scrub first. `client.js` `sizeNote` (zh/en), the README privacy paragraph and the "数据与上限" section were corrected together.
- **Verification limits.** `npm test` 114/114, `npm run check`, and `git diff --check` pass. Desktop and mobile appearance was confirmed by the user on a real session with an actual T3 block (`b52 nested=[b36, b51]`); because this session has no browser control, the screenshots, not an automated check, are the visual evidence. No DSH alpha Host was installed or launched for this release either.

## v0.2.3 command shortcuts

- Unit tests exercise the Client adapter with native candidate results for leading and inline triggers, matching and nonmatching queries, missing parent commands, aborted requests, and stale picks. The three shortcuts default to hidden and share a single profile preference.
- The isolated rc.5 Web host exercised the real Settings RPC with independent peers, confirmed the default and both saved values, rejected a stale revision and a non-boolean value, and verified that the command descriptor and backend state stayed intact. The four preset scopes, loopback provider, ordinary fork, T1–T3, overflow handling, and cold reopen also passed.
- Desktop browser acceptance for this candidate is pending. The [browser checklist](../scripts/ACP-BROWSER-CHECK.md) covers both menu entry points and draft editing. The latest DSH alpha was reviewed from published package contents.

## v0.2.2: context-tab scroll and resize fixes

- Fix: switching from the chat tab to the context tab opened the page at the chat tab's leftover scroll offset, because the host conversation scrollport (`[data-conversation-scroll]`, `dsh-client-ui-conversation` `ConversationContent.tsx`) is shared across view tabs while the active view itself remounts (`{ only: viewId }`). The context view now resets the marked scrollport (with a nearest-scrollable-ancestor fallback) once per mount in `client.js` `Monitor`; re-renders and the user's own scrolling are untouched.
- Fix: the chat tab's width-drag handles (`ConversationWidthControls` `[data-width-handle]`, siblings of the shared scrollport) stay mounted on every view tab and could be grabbed while reading the context page. While this view is mounted, its injected stylesheet disables both handles inside `[data-conversation-content]` via `:has(.dcm)`; leaving the view removes the rule and restores the chat tab's handles.
- Coverage: `test/acp-ui.test.mjs` asserts the mount-time scroll reset against the shared scrollport and the handle-disable rule; the full suite passes (`npm test`, `npm run check`, `git diff --check`). Browser acceptance in the user's own Desktop is the remaining gate.
- Status at packaging: installed in the user's local Desktop profile at the user's explicit request for acceptance. **The user accepted both fixes in their own Desktop after restarting DSH; publication proceeds on that acceptance.** The v0.2.1 compatibility conclusions carry over; no alpha Host was launched.

## Historical v0.2.1 release: rc.5 verification and alpha source review

- The only runtime-supported and guaranteed host remains DSH `0.2.2-rc.5`. The package accepts `0.2.3-*` prereleases as an untested preview; **no alpha Host is installed, launched or tested**. DSH 0.2.3-alpha.1/alpha.2 source and manifests were reviewed against the code paths used here. The review found the `CompactionEngine` method family, native `surfaceOp.replace(startSeq,endSeq)`, SettingsForms `mutate`, agent-preset inspection and `conversation.view` contracts still present. `@deepseek-ai/dsh-typert-protocol/remote-info` remains exported; Schemastery `.volatile()` / transform behavior used by this plugin remains present in alpha.2's source.
- Alpha.1/alpha.2 changes that affect packaging and presets are recorded in [COMPATIBILITY.md](COMPATIBILITY.md). In particular alpha.2 uses `@deepseek-ai/schemastery 3.20.0-alpha.1`, adds the `tool-cordis` standard-preset row and changes PTC/cordis skill settings. `cordis.patch.yml` makes only those reviewed `0.2.3-*` preset differences conditional on the Host package version; on rc.5 they resolve to the previous composition.
- DSH alpha.2 itself requires Node `24.22.3+` in 24.x or `26.13.1+`. The plugin retains `engines.node: >=24.9` for the rc.5 baseline. This package range and static review do not establish alpha runtime compatibility, including for future prereleases.
- No production Desktop installation was used to validate this package; the local v0.2.1 test archive was installed only in the disposable profile. The exact release archive is produced by the stable tag workflow and published identically to npm and GitHub Releases.

- The rc.5 candidate was installed only in the disposable `artifacts/rc5-fake-provider-host` profile via the local DSH CLI, with no force flag or version exemption; the CLI accepted `dsh-context-monitor@0.2.1`. The isolated profile reported peer warnings, but resolved the runtime interfaces from its rc.5 Host.
- On that isolated rc.5 Host, `scripts/acp-isolated-web-smoke.mjs --rpc-check` passed across `standard`, `ptc`, `minimal`, and `cordis`, including settings hot-toggle, actual backend reporting, `/compact` removal/restoration, and concurrent settings revision checks. The rc.5 preset expressions retained their original behavior.
- The loopback fake-provider run with `--tiers` passed model-driven T1 compression, the ordinary fork's first provider request (summary included, shadowed marker omitted), T2/T3 lineage, overflow retry, and fail-closed handling of an invalid ledger. `--reopen` passed cold JSONL restart recovery, the first post-restart provider request, `decompress`, `search_context`, and `acp_status`.
- `npm test`: **97/97 passed**; `npm run check` and `git diff --check` passed. The local package archive contains 30 runtime/documentation files. No alpha Host was launched; its compatibility remains untested and unguaranteed. The v0.2.1 validation did not install this version into the production Desktop; publication follows the stable tag workflow.

## Historical v0.2.0 verification

The monitoring projection is still read-only. A separate built-in engine provides ACP, with a profile-wide settings switch. Compatibility is restricted to rc.5. Prior v0.1.x Desktop tests below validate only the old monitoring integration, not the new engine or its settings UI. Automated integration fixtures use isolated profiles and synthetic data, not production sessions or real provider credentials.

- The detached wiring fixture loads the installed Cordis and Typert modules and checks strict status registration. A separate npm-installed rc.5 Web process, home and profile exercised all four concurrent preset scopes, the strict status Gateway, and real revisioned settings writes. `/compact` is absent from the Host command catalog while ACP is on and reaches stock when off; `/acp-prune status` works when active. A switch issued during a live turn remained pending until it settled, without restarting the Host.
- The isolated Web fixture captured requests at a loopback HTTP fake provider. Model-driven `compress` committed a T1 checkpoint and hid its bookkeeping tool pair. The real ordinary fork's first request and the first request after reopening the fork in a new JSONL-backed process included the summary and excluded its unique original marker. Model `decompress`, `search_context` and `acp_status` worked after reopening.
- Additional loopback checks exercised T2 and T3 distillation and recovery through the parent links, one durable reduction and retry after provider-confirmed overflow, and a recognized invalid ACP ledger that was refused before provider dispatch.
- The isolated CLI accepted, installed and loaded the package without a version exemption or force flag. Its separate profile package manager reported missing peer warnings in profile `node_modules`; at runtime DSH resolves those peers from the matching installation.
- In Edge on the isolated Web host, the settings section rendered four cards in a 2×2 grid. Selecting `aggressive` set the three expected values, Apply showed success, and the Advanced section showed its caution when expanded. The command menu showed all four ACP entries together with their descriptions, and picking `compress` filled the draft without submitting it. This is a basic desktop browser check, not exhaustive mobile, multi-tab, cancellation or multi-tool coverage. Legacy proxy migration is not supported.

## Historical v0.1.x verification

- Declared DSH range: **`>=0.2.2-rc.1 <0.2.3-0`**. Plugin 0.1.6 was exercised locally on **0.2.2-rc.3 and 0.2.2-rc.5**; the read-only monitor path operated normally on rc.5. rc.1 / rc.2 were source-reviewed, not runtime-tested; rc.4 and stable 0.2.2 were not runtime-tested. See [COMPATIBILITY.md](COMPATIBILITY.md) for scope and exclusions.
- **Capability attribution:** the live T1 compaction observed on rc.5 was performed by the separately installed `billion-context-dsh v0.2.272` under a temporary version exemption. `dsh-context-monitor` is read-only: it observes host projections and optional backend metadata; it does not compress, decompress or search context. The backend smoke test does not validate fork-first-request compaction, restart recovery, or general Kiva compatibility.
- Plugin **0.1.7** retains the read-only behavior of 0.1.6. The publication change renames the package and client module together while retaining the bundle row ID and projection key. The model, contract, layout, inventory, semver, cache-row and README schematic tests accompany JavaScript syntax checks. The semver tests use ordinary prerelease matching, not `includePrerelease`; earlier branches and 0.2.3 prereleases are explicitly rejected.
- The README image is a hand-authored fictional SVG schematic, not a session screenshot; its data is illustrative and includes no user/session identifiers, paths or provider routes.
- Optional ACP metadata adapter: **billion-context-dsh v0.2.272**, ledger marker version 1.
- Generic context and usage telemetry remains available without that ACP plugin. Inventory failures show an explicit unknown reason rather than claiming that a plugin is active.

## Checks performed

- Pure model and contract tests cover usage buckets, missing cache fields, immutable/replayable JSON state, bounded history, compaction transactions, tier relationships, non-monotonic seq values, malformed metadata and safe fallback.
- A detached in-memory integration test imports the installed DSH Cordis, Session and projection registry. It verifies wire snapshots, synthetic usage and compaction checkpoints, and registration disposal. It never starts a provider or persistence service.
- Read-only replay of a local native compression transaction was checked during development. Only this result is retained here: the monitor recognized a committed T1 block and closed transaction. No private log, session identifier, exact machine path, or conversation content is included in the repository.
- User-provided screenshots confirmed that the tab and compaction structure render. The mobile axis clipping defect was corrected using HTML tick labels outside the SVG viewBox.
- Cache reads use a 22%-opacity blue fill with no outline; total input retains its original blue stroke. Missing usage and route changes split filled segments.
- The default range is the latest **600** recorded usage samples; 60 and 180 remain selectable.
- Source-level UI/UX reviews were performed. Automated tests are not equivalent to visual verification in every browser, theme and viewport.

## Measurement limits

The normalized DSH usage buckets are disjoint: prompt input is uncached input plus cache reads plus cache writes. The cache graph shows a token share, not a request hit rate, monetary savings or KV-cache residency.

Current context pressure is host-projected. It is not an HTTP capture. Historical samples include inherited session events. A visible block or a passing replay test does not establish that a fork's first provider request is compacted, and does not verify restart recovery or migration from a proxy backend.

The monitor records at most 600 usage samples and 400 summary records. Nested folds overlap and their source-size estimates must not be summed as cumulative savings. Summary size is a character-based approximation.

## Privacy and publication boundary

- The monitoring view does not transmit telemetry to third parties, call a model, change a prompt, or publish conversation data. The optional engine can add ACP guidance and retry a provider-confirmed overflow through DSH when enabled. Neither component imports or migrates legacy proxy state.
- The host projection sends selected metadata to the authenticated DSH client: usage, route identifiers, block references, and bounded topics. Topics can contain sensitive information; use care when sharing screenshots.
- Git publication contains only this plugin's source, synthetic tests, metadata and public documentation. Dependencies, personal workspace archives, diagnostic logs, attachments, local deployment records and Git credentials are excluded.
- Local live-session diagnostics are excluded from Git and release assets. No installation or normal plugin operation runs diagnostic scripts.
- No raw private screenshots are bundled as a marketplace preview.

## Running checks

```powershell
npm ci --ignore-scripts --no-audit --no-fund
npm test
npm run check
```

For the optional installed-host smoke check, run `scripts/host-smoke.mjs` using the installation's ASAR-aware Electron-as-Node environment and `DSH_INSTALL_DIR`. There are no hard-coded host paths; a normal Node installation cannot read modules inside an Electron ASAR archive.
