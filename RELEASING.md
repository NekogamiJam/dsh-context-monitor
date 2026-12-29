# Releasing dsh-context-monitor

`main` is the source for both distribution channels. A stable tag (`vX.Y.Z`) on a commit in `main` runs the [release workflow](.github/workflows/publish.yml): lockfile install, tests, syntax checks, a package-content check, and publication of the same archive to npm and GitHub. A PR, main push or manual workflow run only validates and packs; it does not publish. The plugin has no separate build step.

## Once: connect npm Trusted Publishing

In the [npm package settings](https://www.npmjs.com/package/dsh-context-monitor/access), add a GitHub Actions trusted publisher:

- Owner: `NekogamiJam`
- Repository: `dsh-context-monitor`
- Workflow filename: `publish.yml`
- Environment: blank
- Allow **direct `npm publish`**, not only staged publishing.

Save the binding using npm's authentication flow. After that, releases use GitHub OIDC on a hosted runner; no `NPM_TOKEN` secret or per-release 2FA is needed. Keep account 2FA enabled. The [npm documentation](https://docs.npmjs.com/trusted-publishers/) describes the trust and provenance model.

## Each release

1. Update the version in the manifest and lockfile together (for example, `npm version patch --no-git-tag-version`), then merge the release commit to `main`. Review the validation run before tagging.
2. Tag that commit `vX.Y.Z` using the exact manifest version and push the tag. Wait for the release to finish before pushing another release tag.
3. Check the Actions run, the public npm package and the GitHub Release. Each release carries `dsh-context-monitor.tgz`; GitHub's `releases/latest/download/dsh-context-monitor.tgz` stays stable. Fixed historical Release links remain valid.

If npm succeeds but GitHub Release fails, rerun the failed jobs on the same tag. The workflow accepts an existing npm version only if its registry integrity matches the CI archive. It does not replace a conflicting package or Release asset. If an integrity check fails, inspect before taking action; never move a published tag to retry it. If the CI artifact has expired, a full rebuild must match the already published npm integrity before the workflow can continue.

The market reads npm metadata on its own refresh cycle; there is no per-release catalog edit. The stable fallback URL follows the GitHub latest Release, so it does not supply fixed-tag `releaseManifest` metadata.

## Current host fence (v0.4.8+)

DSH checks `engines.dsh` with `includePrerelease: true`, so the single interval `>=0.3.0-0 <0.5.0-0` covers the advertised host range. Ordinary npm peer matching needs a comparator on each published prerelease tuple; keep that check separate from host admission. Compare the shipped Web presets for each new tuple and test any changed shapes before describing a new host as verified. The notes below describe historical releases.

## Note for v0.3.1

`0.3.0` is already npm `latest`, so this release takes `0.3.1` for the same reason as above (the workflow accepts an existing npm version only when the archive bytes match, and never moves `latest` backwards). Besides the lineage drill-back fix, v0.3.1 **changes the declared host range**, which is why the docs needed a full re-check rather than a version bump:

- `engines.dsh` and every `@deepseek-ai/dsh-*` peer go from `0.2.2-rc.5 || >=0.2.3-0 <0.2.3` to `>=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.2.4-0`.
- The range **must stay split per patch tuple**. A single `>=0.2.2-0 <0.2.4-0` does NOT match `0.2.3-alpha.1`, because semver only admits a prerelease when a comparator carries the same `major.minor.patch`. `test/compatibility.test.mjs` pins this and will fail if the range is "simplified" back.
- `@deepseek-ai/schemastery` covers three lines (`3.18.6-*`, `3.19.0`, `3.20.0-*`) because the published 0.2.2 and 0.2.3 hosts really depend on those three.
- **rc.5 is still the only runtime-verified host.** Do not let the wider range be described anywhere as full runtime support; `docs/COMPATIBILITY.md` and `docs/BUILT-IN-ACP.md` state the install-and-try vs. verified split explicitly.

## Note for v0.3.0

`0.2.3` was published on 2026-12-06 and npm `latest` already resolves to it, so this release had to take a new version rather than reuse it: the workflow accepts an existing npm version only when the archive bytes match, and it never moves `latest` backwards. The version is `0.3.0` because the release changes the compaction view, the projection payload (`stateVersion` 1 → 2, new `summaryText`) and the unload path.

## Note for v0.3.4

v0.3.4 extends the declared host range with a third segment, `>=0.3.0-0 <0.3.1-0` (semver admits a prerelease only through a comparator that carries the same major.minor.patch tuple, so each published line needs its own segment). The 0.3.0-line Web patch adds a fifth built-in `chat` preset: this release ships a same-id `preset-chat` override row, disabled everywhere except `0.3.0-*` hosts, so the rc.5 composition still ships exactly four presets. The coordinator now derives mount completeness from the presets the host actually reports instead of the static managed list. Four alpha-line version gates in `cordis.patch.yml` treat `0.2.3-*` and `0.3.0-*` alike, and preset `order` is inherited from the native row rather than re-declared — a `!!js` expression on `order` was found to reach schema validation as an object, so that spelling is banned. `0.3.0-rc.1` passed the full isolated fake-provider smoke; `0.3.0-alpha.1` is static-review only. rc.5 remains the only desktop-verified host, and the compatibility docs must keep saying so.
