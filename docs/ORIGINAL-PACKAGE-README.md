# Historical package documentation

Retained unchanged text below; its earlier publication status is historical, not current approval state.

# P003 — autocorrect-tool

Dictionary autocorrection using one-edit Levenshtein candidates and illustrative pedagogical counts, not measured language frequencies. Preserves known tokens, proper case and protected identifiers; tied candidates and unknown tokens can remain unchanged. Not neural or general spelling correction.

## Run locally

Use an existing Node.js 22+ runtime (tested runtime recorded in local verification). No installs, network, models, accounts or keys are required. Run from this folder:

```text
node cli.cjs correct --text "the bok is red"
node --test test_text.cjs test_portable.cjs
```

API: require("./text.js").correct(text). CLI emits JSON; invalid input exits 2 without stdout. Text is 1–20,000 characters; summary count is integer 1–20 and clamps to available sentences. The original shared CLI retains both modes intentionally.

## Provenance and acceptance

The byte-identical text.js and cli.cjs originate together in Agent Learning Lab/text-foundations and are intentionally shared by P003 and P020 (also source-bound elsewhere). These are distinct modes/criteria, not separate original engines. The retained original regression suite covers both modes. No browser/UI files are packaged or newly verified. fixtures/garden.txt is the reviewed 297-byte fictional school-garden passage required by the unchanged original file-CLI assertion.

Original acceptance: text-js. Original methods and assertions are unchanged. Additional test_portable cases characterize existing behavior, not new features or evidence of training. SOURCE-PROVENANCE.json is the exact artifact/source allowlist. Fresh local test receipts are kept outside the portable package. No new general-purpose AI model or custom UI is claimed.

## Rights and publication hold

Existing text-foundations/LICENSE is preserved byte-for-byte, including its contributor notice. Its applicability and ownership still need review; no new licence is assigned to packaging additions.

Local preparation is not GitHub publication approval. Account/authentication, visibility, reuse intent and per-file rights remain unresolved. No remote operation is part of these packages.
