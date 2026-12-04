# Flow.Sol tests

Behavior tests on the **local Hardhat network only**. Nothing here deploys to a public network (MANDATE §7).

```
cd testing
npm ci
npm test
```

- `scripts/prepare-sources.js` copies the deployed source `contracts/flow_flattened.sol` verbatim into `sources/deployed/` (git-ignored). It first checks its SHA-256 and refuses to run if the deployed source was modified.
- The compiler is solc-js 0.8.29 from npm. It uses the original Remix settings (optimizer on, 200 runs, `cancun`), because `binaries.soliditylang.org` is not reachable from the agent environment.
- `test/deployed-0.1.68.test.js`: provenance (compiled bytecode vs. live bytecode), baseline behavior, and one test per contract finding (`docs/project/FINDINGS.md`). A passing finding test means the finding is confirmed.
- `sources/helpers/`: test-only helper contracts.
- `fixtures/`: the live runtime bytecode captured by the lab (see `fixtures/README.md`).
- Future template versions get their own source folder and test file. The deployed version is never edited (D14).
- CI: `.github/workflows/tests.yml` runs this suite, the sandbox tests in `app/test/` (including the checks that pin public claims to the bytecode) and the browser checks, on pushes that touch `testing/`, `app/`, `contracts/`, `templates/` or `site/`.
