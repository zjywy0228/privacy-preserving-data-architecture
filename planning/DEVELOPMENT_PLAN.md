# Report harness design

[Six-month roadmap](ROADMAP.md) · [Next tasks](TASKS.md)

## Design the report first

Build on the existing [TypeScript, React, Vite, Tailwind and Recharts dashboard](../dashboard/README.md). Open on a completed example. Put **Print report** and **Compare runs** next to the title. Keep the model selector secondary. One **Run case** action starts a fixed sequence. Exclude autonomous planning, tool calls, conversation memory and recursive retries.

| View | Layout and purpose |
|---|---|
| Report | White page on warm gray, navy headings, teal accents and amber flags. Lead with the finding, then counts with denominators, a compact table and a source footer. |
| Inspect | Align synthetic input with the outgoing payload. Underline changed spans and label them. Expand a row to see the rule, expected outcome and actual result. |
| Compare | Pin the baseline beside a second run of the same scenario version. Show changed decisions first and separate totals by mode. |
| Library | Reuse the mapping explorer and benchmark chart. Link each result to its source and keep historical measurements in their own section. |

Use tabular numerals and text labels alongside color. Stack comparisons on phones. Print CSS removes navigation, expands clipped tables, repeats headers and preserves the mode on every page. Page one stands alone. Details continue in an appendix. Export only sanitized rows to CSV and escape spreadsheet formulas.

## Fixed execution path

1. **Select.** Load a versioned synthetic scenario with expected outcomes and planted markers. Keep the original fixture local. No arbitrary uploads.
2. **Filter.** Apply deterministic rules for identifiers, credentials and disallowed fields. Replace permitted matches with typed placeholders. Reject unknown fields and block remaining forbidden markers before dispatch.
3. **Preview.** Show the exact sanitized request. Mock and replay run locally. Live mode requires explicit selection and confirmation of this payload.
4. **Run once.** A provider adapter returns a typed result or an explicit error. Mock uses canned fixtures. Replay uses a saved sanitized response and identifies its source. For live runs, add a local TypeScript service for the [OpenAI Responses API](https://developers.openai.com/api/docs/quickstart) with [structured output](https://developers.openai.com/api/docs/guides/structured-outputs/), a server-side key, a model allowlist, a timeout and a per-run limit. DeepSeek can use the same interface later. Never silently substitute mock data on failure.
5. **Check.** Validate response shape and scan for planted markers before rendering, logging or exporting. Replace blocked text with a reason and rule ID. Evaluate expectations in code. An expected block is a passing test. Show policy decisions and test outcomes in separate columns.
6. **Save.** Build one sanitized run record for screen, print and CSV. Default to memory only. For optional local storage use authenticated encryption via Web Crypto AES-GCM with a fresh random nonce per bundle and a separately held key. Use HTTPS to the provider. A live provider sees the filtered text in plaintext. Existing homomorphic encryption benchmarks are a separate experiment.

## Reporting rules

Record run ID, timestamp, scenario and rule versions, source commit, mode, provider/model where applicable, sanitized input and output references, expected and observed decisions, matched rules, outcome, elapsed time and errors. Exclude credentials, raw provider responses and original identifiers from logs. Print and CSV are readable exports outside the encrypted bundle.

Show passed / evaluated with failures, skips and errors separately. Show “No evaluated cases” for an empty denominator. Count blocked requests separately from failed tests. For seeded checks report detected markers / planted markers and false alarms / safe cases. Compare only matching fixtures. Keep mock timings out of model latency charts. Mark illustrative layouts as such everywhere.

## Delivery

GitHub Pages currently serves `docs/`. Keep the static landing page. Build React under a repository-relative subpath in a staging directory and link it after checking asset paths. Use the dashboard data sync script for reviewed JSON only. Public builds contain static examples with no credentials or live endpoint. Keep the optional service local. Verify offline replay sends no requests.
