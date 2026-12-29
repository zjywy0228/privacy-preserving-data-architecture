# Report harness tasks

The [roadmap](ROADMAP.md) defines monthly outcomes. The previous checklist is preserved in Git history at `2bee86a`.

## First PR · Printable report

- [ ] Define typed scenario and run records in `dashboard/src/types.ts`. Include mode and separate policy and test outcomes.
- [ ] Create one synthetic referral with safe and flagged variants. Mark the preview illustrative until the runner exists.
- [ ] Open the report from `dashboard/src/App.tsx` and retain access to the existing research views.
- [ ] Build the decision header, before/after comparison, results table and source footer. Add print rules in `dashboard/src/styles/index.css`.
- [ ] Run the dashboard build. Attach desktop and narrow screenshots plus Letter and A4 print samples. Check for overflow, missing mode labels and clipped rows.

## Second PR · Offline replay

- [ ] Add deterministic mock and replay adapters. Display the selected mode on every result.
- [ ] Add a scenario chooser, a single run button and a timeline with rule IDs.
- [ ] Verify replay consistency, failure handling, table counts and zero external requests.

## Later milestones

Track filters, encrypted bundles, optional provider comparison and publication against the [design](DEVELOPMENT_PLAN.md). Preserve existing test and data-validation checks. Record outcomes as they are verified.
