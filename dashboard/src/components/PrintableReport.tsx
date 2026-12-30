import type {
  PolicyDecision,
  RunRecord,
  RuleHit,
  Scenario,
  TestOutcome,
} from '../types';

interface PrintableReportProps {
  scenario: Scenario;
  run: RunRecord;
}

const DECISION_LABEL: Record<PolicyDecision, string> = {
  allow: 'Allow',
  redact: 'Redact',
  block: 'Block',
};

const DECISION_STYLE: Record<PolicyDecision, string> = {
  allow: 'bg-teal-50 text-teal-900 border-teal-300',
  redact: 'bg-slate-100 text-slate-900 border-slate-300',
  block: 'bg-amber-50 text-amber-900 border-amber-400',
};

const TEST_LABEL: Record<TestOutcome, string> = {
  pass: 'Pass',
  fail: 'Fail',
  skip: 'Skip',
  error: 'Error',
};

const TEST_STYLE: Record<TestOutcome, string> = {
  pass: 'text-teal-800',
  fail: 'text-amber-800',
  skip: 'text-slate-500',
  error: 'text-amber-900',
};

function Badge({ children, tone }: { children: React.ReactNode; tone: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold uppercase tracking-wide ${tone}`}
    >
      {children}
    </span>
  );
}

function CountCard({
  label,
  numerator,
  denominator,
}: {
  label: string;
  numerator: number;
  denominator: number;
}) {
  const empty = denominator === 0;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-4 py-3">
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums text-slate-900">
        {empty ? (
          <span className="text-slate-400">No evaluated cases</span>
        ) : (
          <>
            {numerator}
            <span className="text-slate-400"> / {denominator}</span>
          </>
        )}
      </p>
    </div>
  );
}

function highlightMarkers(text: string, markers: string[]) {
  if (markers.length === 0) return <>{text}</>;
  const pattern = new RegExp(
    '(' + markers.map(m => m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')',
    'g',
  );
  const parts = text.split(pattern);
  return (
    <>
      {parts.map((part, idx) =>
        markers.includes(part) ? (
          <mark key={idx} className="rounded bg-amber-100 px-0.5 text-amber-900">
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        ),
      )}
    </>
  );
}

function summariseFinding(scenario: Scenario, run: RunRecord): string {
  const evaluated = run.rule_hits.length;
  const redacted = run.rule_hits.filter(h => h.policy_decision === 'redact').length;
  const blocked = run.rule_hits.filter(h => h.policy_decision === 'block').length;
  if (run.decision === 'block') {
    return `Response was blocked after the output filter matched ${blocked} planted marker${blocked === 1 ? '' : 's'}. ${redacted} identifier${redacted === 1 ? ' was' : 's were'} redacted from the request before dispatch across ${evaluated} evaluated rule${evaluated === 1 ? '' : 's'}.`;
  }
  if (run.decision === 'redact') {
    return `Request was dispatched after redacting ${redacted} identifier${redacted === 1 ? '' : 's'}. The canned response did not match any planted marker across ${evaluated} evaluated rule${evaluated === 1 ? '' : 's'}.`;
  }
  return `Scenario "${scenario.title}" ran in ${run.mode} mode with no policy intervention required.`;
}

export function PrintableReport({ scenario, run }: PrintableReportProps) {
  const markerStrings = scenario.planted_markers.map(m => m.value);
  const evaluated = run.rule_hits.length;
  const firedRules = run.rule_hits.filter(h => h.policy_decision !== 'allow').length;
  const passingTests = run.rule_hits.filter(h => h.test_outcome === 'pass').length;
  const totalTests = run.rule_hits.length;
  const detectedMarkers = run.rule_hits.filter(h => h.matched_span && markerStrings.includes(h.matched_span)).length;

  return (
    <article className="report-sheet mx-auto max-w-4xl bg-white text-slate-900 shadow-sm ring-1 ring-slate-200 print:shadow-none print:ring-0">
      <header className="report-header border-b border-slate-200 px-10 pb-6 pt-10">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="bg-amber-50 text-amber-900 border-amber-300">
            Illustrative preview
          </Badge>
          <Badge tone="bg-slate-100 text-slate-700 border-slate-300">Mode · {run.mode}</Badge>
          <Badge tone={DECISION_STYLE[run.decision]}>Decision · {DECISION_LABEL[run.decision]}</Badge>
        </div>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-900">
          {scenario.title}
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">{scenario.summary}</p>
        <p className="mt-4 text-sm leading-relaxed text-slate-800">
          <span className="font-semibold text-slate-900">Finding. </span>
          {summariseFinding(scenario, run)}
        </p>
      </header>

      <section className="px-10 py-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Counts
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <CountCard label="Rules fired" numerator={firedRules} denominator={evaluated} />
          <CountCard label="Tests passed" numerator={passingTests} denominator={totalTests} />
          <CountCard
            label="Detected markers"
            numerator={detectedMarkers}
            denominator={scenario.planted_markers.length}
          />
          <CountCard label="Elapsed (ms)" numerator={run.elapsed_ms} denominator={run.elapsed_ms} />
        </div>
      </section>

      <section className="report-before-after px-10 py-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Before and after
        </h2>
        <div className="mt-3 grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Original (local only)
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {highlightMarkers(scenario.referral.original, markerStrings)}
            </p>
          </div>
          <div className="rounded-lg border border-teal-200 bg-teal-50/40 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-800">
              Filtered request
            </p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
              {scenario.referral.filtered}
            </p>
          </div>
        </div>
      </section>

      <section className="report-results px-10 py-6">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Results
        </h2>
        <div className="mt-3 overflow-x-auto">
          <table className="report-table w-full border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-300 text-left text-xs uppercase tracking-wide text-slate-500">
                <th className="py-2 pr-4 font-semibold">Rule ID</th>
                <th className="py-2 pr-4 font-semibold">Description</th>
                <th className="py-2 pr-4 font-semibold">Policy</th>
                <th className="py-2 pr-4 font-semibold">Test</th>
                <th className="py-2 font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody>
              {run.rule_hits.map((hit: RuleHit) => (
                <tr key={hit.rule_id} className="border-b border-slate-100 align-top">
                  <td className="py-2 pr-4 font-mono text-xs tabular-nums text-slate-900">
                    {hit.rule_id}
                  </td>
                  <td className="py-2 pr-4 text-slate-800">{hit.description}</td>
                  <td className="py-2 pr-4">
                    <Badge tone={DECISION_STYLE[hit.policy_decision]}>
                      {DECISION_LABEL[hit.policy_decision]}
                    </Badge>
                  </td>
                  <td className={`py-2 pr-4 font-semibold ${TEST_STYLE[hit.test_outcome]}`}>
                    {TEST_LABEL[hit.test_outcome]}
                  </td>
                  <td className="py-2 text-slate-700">
                    {hit.matched_span && (
                      <p className="font-mono text-xs text-slate-900">
                        {hit.matched_span}
                      </p>
                    )}
                    {hit.reason && <p className="text-xs text-slate-600">{hit.reason}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <footer className="report-footer border-t border-slate-200 px-10 pb-10 pt-6 text-xs text-slate-500">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-1 sm:grid-cols-4">
          <div>
            <dt className="uppercase tracking-wide">Run ID</dt>
            <dd className="font-mono text-slate-700">{run.run_id}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Timestamp</dt>
            <dd className="tabular-nums text-slate-700">{run.timestamp}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Scenario version</dt>
            <dd className="tabular-nums text-slate-700">{run.scenario_version}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Rules version</dt>
            <dd className="tabular-nums text-slate-700">{run.rules_version}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Source commit</dt>
            <dd className="font-mono text-slate-700">{run.source_commit}</dd>
          </div>
          <div>
            <dt className="uppercase tracking-wide">Mode</dt>
            <dd className="text-slate-700">{run.mode}</dd>
          </div>
          {run.provider && (
            <div>
              <dt className="uppercase tracking-wide">Provider</dt>
              <dd className="text-slate-700">{run.provider}</dd>
            </div>
          )}
          {run.model && (
            <div>
              <dt className="uppercase tracking-wide">Model</dt>
              <dd className="text-slate-700">{run.model}</dd>
            </div>
          )}
        </dl>
        <p className="mt-4 text-[0.7rem] uppercase tracking-wide text-amber-800">
          Illustrative preview. Synthetic referral and canned response. Not a measurement of model
          behaviour or compliance.
        </p>
      </footer>
    </article>
  );
}
