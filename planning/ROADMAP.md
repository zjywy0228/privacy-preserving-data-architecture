# Privacy report harness · January–June 2027

A reader should be able to open a synthetic case, see what was filtered, compare the result with the expected decision and print a legible report in under two minutes. The public demo should work without a login, API key or model service.

This plan replaces the previous release schedule as of December 19, 2026. Earlier plans remain in Git history at `2bee86a`. All milestones below are proposed. There is no production rollout or version deadline.

## The first demonstration

Start with a synthetic referral containing a fictional name, an example email address and a requested specialty. Show the original and filtered text together. Keep the specialty and remove identifiers. Replay a canned response that repeats a planted marker. Show the output filter catching it and print the decision with its rule ID. A safe response should pass unchanged.

| Month | What readers can see | Acceptance check |
|---|---|---|
| January | React report with a plain-language finding, before/after comparison and results table | Print on US Letter and A4 with mode, source and limitations visible. |
| February | Scenario picker, highlighted changes and a step-by-step timeline | Replay allowed, redacted and blocked cases offline with repeatable verdicts. |
| March | Input and output filters, request preview and encrypted local report bundle | Blocked requests make zero provider calls. No planted identifiers appear in exports. Modified bundles fail to open. |
| April | Optional OpenAI comparison beside the offline baseline | Run one approved synthetic case via a local service. Show model, status and elapsed time. Timeouts remain visible. |
| May | Side-by-side results, filters, control references and CSV export | Reconcile each count with its rows. Separate mock, replay and live results. |
| June | Static showcase, three printable case studies and a reproducible report pack | Reproduce offline examples from a fresh checkout. Review keyboard access, phone layout, grayscale print and source links. |

## Priorities

Budget roughly 60% of effort for React and print design, 25% for the harness and filters, and 15% for verification and documentation. Aim for two focused PRs per month. If time is short, defer the live provider and extra charts first.

Retain existing encryption, privacy accounting and control mappings as supporting research. Label measurements with their original date, environment and commit. Keep illustrative leakage percentages separate from new runs. Synthetic demonstrations cannot establish real-world effectiveness, adoption or compliance.

[Design](DEVELOPMENT_PLAN.md) · [Next tasks](TASKS.md)
