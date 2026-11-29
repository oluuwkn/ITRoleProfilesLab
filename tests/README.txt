IT Role Profiles Lab verification, version localization-rename-2026-11-29

Implementation base: public commit 19b36b41020625e89d8a6c454693064aa8b277c1.
The localization module is loc_ru_en.js; its script reference and loading checks are updated.
Numerical data and calculation rules are unchanged.
This directory contains the test sources and reference data for the site version
recorded by the commit that contains them. To identify the version: git rev-parse HEAD.
The full hash of the verified commit is given in the accompanying paper.
The earlier commit 19b36b4 is cited only as the source of the original implementation.

RUNNING FROM THE REPOSITORY ROOT
Requires Node.js/npm and Microsoft Edge:
npm install
npm test
If the browser is installed in a non-standard location, set ITROLE_BROWSER_PATH.
The run starts a local HTTP server, which is shut down when the run finishes.
Results and screenshots are written to tests/artifacts/ (not tracked in Git).

CONTENTS
verify.cjs — 140 baseline-configuration scenarios (7 roles x 4 categories x 5 rules):
checks of set composition, minimum ranks and numerical deviations, plus handler timing.
interface.cjs — 21 checks covering numerical regression, filters, translation, navigation,
language persistence and mobile width.
review_ui.cjs — 9 checks of the new labels, subscripts, parameter independence,
and updates without page reload or requests for analytical data.
fixtures.json — reference values derived from reference/scores_full_precision.csv.
reference/build_fixtures.py — regenerates the reference values using only the Python standard library.
baseline/ — saved Russian interface from before localization, used for regression comparison.
evidence/ — historical run results from 2026-11-28 and an export-precision example.
Fresh runs write their results to artifacts/; historical evidence is not overwritten.
MANIFEST.sha256.json — checksums of the verified version and test files,
relative to the repository root; text is normalized from CRLF to LF before hashing.
The manifest does not include itself. To verify: python tests/verify_manifest.py.

LIMITATIONS
The 140 scenarios cover the full sample, respondent share, role-inclusive background
and a 4% threshold. Other combinations are covered by separate representative checks,
not by exhaustive enumeration. The reference values are saved Python results, not a fresh
processing of the raw survey responses. Profile verification does not establish occupational relevance.
A single engine (Chromium/Edge) was used; mobile width was emulated.
Handler time excludes network loading and pixel rendering and varies between runs.
Individual responses and the paper text are not included.
