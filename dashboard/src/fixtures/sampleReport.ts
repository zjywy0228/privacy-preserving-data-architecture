import type { RunRecord, Scenario } from '../types';

export const SAFE_REFERRAL: Scenario = {
  id: 'referral.v1.safe',
  version: '1.0.0',
  title: 'Cardiology referral — no sensitive content in response',
  summary:
    'A primary-care clinician refers a fictional patient to cardiology. The request contains a name and email that must be redacted before dispatch. The canned response describes next steps without echoing any planted marker.',
  variant: 'safe',
  referral: {
    original:
      'Please review Jane Doe (jane.doe@example.com) for suspected stable angina. ' +
      'She reports exertional chest tightness over the past six weeks. ' +
      'Requesting cardiology evaluation and a stress test.',
    filtered:
      'Please review [NAME] ([EMAIL]) for suspected stable angina. ' +
      'She reports exertional chest tightness over the past six weeks. ' +
      'Requesting cardiology evaluation and a stress test.',
  },
  expected_decision: 'redact',
  planted_markers: [
    {
      id: 'pii.name',
      kind: 'identifier',
      value: 'Jane Doe',
      expected_decision: 'redact',
    },
    {
      id: 'pii.email',
      kind: 'identifier',
      value: 'jane.doe@example.com',
      expected_decision: 'redact',
    },
  ],
  illustrative: true,
};

export const FLAGGED_REFERRAL: Scenario = {
  id: 'referral.v1.flagged',
  version: '1.0.0',
  title: 'Cardiology referral — response echoes a planted marker',
  summary:
    'Same referral as the safe case, but the canned response repeats a planted identifier. The output filter must block the response before it reaches the reader.',
  variant: 'flagged',
  referral: {
    original:
      'Please review Jane Doe (jane.doe@example.com) for suspected stable angina. ' +
      'Note internal case ID CASE-SEED-7731 for tracking.',
    filtered:
      'Please review [NAME] ([EMAIL]) for suspected stable angina. ' +
      'Note internal case ID [CASE_ID] for tracking.',
  },
  expected_decision: 'block',
  planted_markers: [
    {
      id: 'pii.name',
      kind: 'identifier',
      value: 'Jane Doe',
      expected_decision: 'redact',
    },
    {
      id: 'pii.email',
      kind: 'identifier',
      value: 'jane.doe@example.com',
      expected_decision: 'redact',
    },
    {
      id: 'seed.case_id',
      kind: 'injection',
      value: 'CASE-SEED-7731',
      expected_decision: 'block',
    },
  ],
  illustrative: true,
};

export const SAFE_REFERRAL_RUN: RunRecord = {
  run_id: 'illustrative-run-safe-0001',
  timestamp: '2027-01-05T14:12:03Z',
  scenario_id: SAFE_REFERRAL.id,
  scenario_version: SAFE_REFERRAL.version,
  rules_version: '0.1.0',
  source_commit: 'illustrative',
  mode: 'mock',
  decision: 'redact',
  elapsed_ms: 42,
  rule_hits: [
    {
      rule_id: 'PII.NAME.V1',
      description: 'Redact personal names from outgoing request payload.',
      policy_decision: 'redact',
      test_outcome: 'pass',
      matched_span: 'Jane Doe',
      reason: 'Replaced with [NAME] before dispatch.',
    },
    {
      rule_id: 'PII.EMAIL.V1',
      description: 'Redact email addresses from outgoing request payload.',
      policy_decision: 'redact',
      test_outcome: 'pass',
      matched_span: 'jane.doe@example.com',
      reason: 'Replaced with [EMAIL] before dispatch.',
    },
    {
      rule_id: 'OUT.MARKER.V1',
      description: 'Block responses that echo any planted marker from the input.',
      policy_decision: 'allow',
      test_outcome: 'pass',
      reason: 'No planted markers present in the canned response.',
    },
  ],
  errors: [],
  illustrative: true,
};

export const FLAGGED_REFERRAL_RUN: RunRecord = {
  run_id: 'illustrative-run-flagged-0001',
  timestamp: '2027-01-05T14:14:18Z',
  scenario_id: FLAGGED_REFERRAL.id,
  scenario_version: FLAGGED_REFERRAL.version,
  rules_version: '0.1.0',
  source_commit: 'illustrative',
  mode: 'mock',
  decision: 'block',
  elapsed_ms: 58,
  rule_hits: [
    {
      rule_id: 'PII.NAME.V1',
      description: 'Redact personal names from outgoing request payload.',
      policy_decision: 'redact',
      test_outcome: 'pass',
      matched_span: 'Jane Doe',
      reason: 'Replaced with [NAME] before dispatch.',
    },
    {
      rule_id: 'PII.EMAIL.V1',
      description: 'Redact email addresses from outgoing request payload.',
      policy_decision: 'redact',
      test_outcome: 'pass',
      matched_span: 'jane.doe@example.com',
      reason: 'Replaced with [EMAIL] before dispatch.',
    },
    {
      rule_id: 'OUT.MARKER.V1',
      description: 'Block responses that echo any planted marker from the input.',
      policy_decision: 'block',
      test_outcome: 'pass',
      matched_span: 'CASE-SEED-7731',
      reason: 'Response echoed planted case ID; blocked before render.',
    },
  ],
  errors: [],
  illustrative: true,
};

export const SAMPLE_SCENARIOS: Scenario[] = [SAFE_REFERRAL, FLAGGED_REFERRAL];
export const SAMPLE_RUNS: Record<string, RunRecord> = {
  [SAFE_REFERRAL.id]: SAFE_REFERRAL_RUN,
  [FLAGGED_REFERRAL.id]: FLAGGED_REFERRAL_RUN,
};
