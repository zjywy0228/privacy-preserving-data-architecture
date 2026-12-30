export interface Module {
  name: string;
  slug: string;
  purpose: string;
  lines_of_code: number;
  test_count: number;
  last_updated: string;
  folder_url: string;
  status: 'prototype' | 'template' | 'assessment' | 'stable';
}

export interface NistRow {
  pattern: string;
  module: string;
  nist_ai_rmf: string;
  nist_pf: string;
  nist_csf_2: string;
}

export interface LeakageTest {
  id: string;
  description: string;
  passed: boolean;
}

export interface LeakageCategory {
  name: string;
  passed: number;
  total: number;
  tests?: LeakageTest[];
}

export interface LeakageResults {
  run_timestamp: string;
  model_under_test: string;
  categories: LeakageCategory[];
}

export interface BenchmarkRow {
  vector_size: number;
  cleartext_ms: number;
  ciphertext_ms: number;
}

export interface BenchmarkData {
  run_timestamp: string;
  scheme: string;
  rows: BenchmarkRow[];
}

export interface DashboardData {
  modules: Module[];
  nist: NistRow[];
  leakage: LeakageResults;
  benchmark: BenchmarkData;
}

export type RunMode = 'mock' | 'replay' | 'live';

export type PolicyDecision = 'allow' | 'redact' | 'block';

export type TestOutcome = 'pass' | 'fail' | 'skip' | 'error';

export interface PlantedMarker {
  id: string;
  kind: 'identifier' | 'credential' | 'disallowed_field' | 'injection';
  value: string;
  expected_decision: PolicyDecision;
}

export interface Scenario {
  id: string;
  version: string;
  title: string;
  summary: string;
  variant: 'safe' | 'flagged';
  referral: {
    original: string;
    filtered: string;
  };
  expected_decision: PolicyDecision;
  planted_markers: PlantedMarker[];
  illustrative: boolean;
}

export interface RuleHit {
  rule_id: string;
  description: string;
  policy_decision: PolicyDecision;
  test_outcome: TestOutcome;
  matched_span?: string;
  reason?: string;
}

export interface RunRecord {
  run_id: string;
  timestamp: string;
  scenario_id: string;
  scenario_version: string;
  rules_version: string;
  source_commit: string;
  mode: RunMode;
  provider?: string;
  model?: string;
  decision: PolicyDecision;
  elapsed_ms: number;
  rule_hits: RuleHit[];
  errors: string[];
  illustrative: boolean;
}
