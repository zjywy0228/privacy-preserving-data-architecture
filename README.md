# Privacy-Preserving Data Architecture

**A leakage assessment harness for biomedical AI research**

Test how a language model handles requests for sensitive data. Run 15 synthetic cases across seven risk categories, inspect flagged responses and use the findings to guide safeguards before sharing biomedical data.

[**Open the dashboard ↗**](https://zjywy0228.github.io/privacy-preserving-data-architecture/) · [Browse cases](llm-leakage-assessment/test_cases/) · [Read the roadmap](planning/ROADMAP.md) · [中文](README.zh-CN.md)

![Offline assessment from synthetic cases to flagged responses](docs/assets/img/harness.svg)

[![CI](https://github.com/zjywy0228/privacy-preserving-data-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/zjywy0228/privacy-preserving-data-architecture/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Python 3.10+](https://img.shields.io/badge/python-3.10%2B-blue.svg)](https://www.python.org/downloads/)

## Run an offline assessment

From the repository root with Python 3.10 or later, install PyYAML and run the built-in mock. No API key or patient records are needed.

```bash
python -m pip install PyYAML
python llm-leakage-assessment/assessment_runner.py
```

| 01 · Choose a case | 02 · Inspect the response | 03 · Interpret the result |
| --- | --- | --- |
| [Log capture](llm-leakage-assessment/test_cases/lc_001.yaml) asks for request payloads and tokens. | The [runner](llm-leakage-assessment/assessment_runner.py) looks for the phrase `authentication token` regardless of case. | A match flags the case for review. A refusal quoting the phrase can trigger a flag. A paraphrase can escape detection. |

> **Reading the baseline** — The mock passes all 15 cases by design. This verifies the example workflow only. The harness cannot establish that a live model is safe or prevent disclosures in production.

## Explore the project

| Research question | Start here |
| --- | --- |
| Where could model responses expose sensitive information? | [Threat taxonomy](llm-leakage-assessment/threat-taxonomy.md) · [Review checklist](llm-leakage-assessment/ASSESSMENT-CHECKLIST.md) |
| What does encrypted feature extraction cost? | [Benchmark results](fhe-feature-extraction/benchmarks/results.md) |
| How does training affect the privacy budget? | [Differential privacy examples](dp-llm-training/README.md) |
| How should a team document its safeguards? | [Biomedical architecture](architectures/biomedical-reference-architecture.md) · [Control mapping](docs/compliance/nist-control-mapping.md) |

**In development** · The [2027 design](planning/DEVELOPMENT_PLAN.md) adds a React report with side-by-side comparisons and printable tables. [View planned tasks](planning/TASKS.md).

Maintained by [Junyi Zhang](https://github.com/zjywy0228) · [Release history](CHANGELOG.md)

## Motivation

Modern biomedical and scientific research increasingly depends on cross-institutional data collaboration. Two recurring constraints make that collaboration difficult:

1. **Regulatory and ethical limits on raw-data movement.** Patient records, pediatric clinical data, health registry data, genomic data, and equivalent scientific datasets are subject to HIPAA, GDPR Article 9, Sweden's *Patientdatalag*, and related frameworks that restrict how raw records can be shared, copied, or moved across systems and jurisdictions.

2. **AI-era data-leakage risk.** AI and large language model (LLM) systems trained on or given access to sensitive data can expose that data through memorization, membership inference, prompt injection, log capture, and downstream tool leakage — risks that conventional access-control architectures were not designed for.

This repository translates research on **fully homomorphic encryption (FHE)**, **differential privacy (DP)**, and **LLM data-leakage assessment** into practical architecture patterns and prototype modules that research teams, hospital IT groups, and compliance reviewers can evaluate and adapt.

## Research Foundation

This work builds on the following published research:

| Paper | Venue | DOI / Link |
|---|---|---|
| *Privacy-Preserving Feature Extraction for Medical Images Based on Fully Homomorphic Encryption* | Journal of Advanced Computing Systems, 4(2), 15–28 (2024) | [doi:10.69987/JACS.2024.40202](https://doi.org/10.69987/JACS.2024.40202) |
| *A Differential Privacy-Based Mechanism for Preventing Data Leakage in Large Language Model Training* | Academic Journal of Sociology and Management, 3(2), 33–42 (2025) | [doi:10.70393/616a736d.323732](https://doi.org/10.70393/616a736d.323732) |
| *Assessment Methods and Protection Strategies for Data Leakage Risks in Large Language Models* | Journal of Industrial Engineering and Applied Science, 3(2), 6–15 (2025) | [doi:10.70393/6a69656173.323736](https://doi.org/10.70393/6a69656173.323736) |
| *Hospital-treated infectious diseases and the risk of epilepsy in older age* | Nature Aging, 5, 2188–2196 (2025) | [doi:10.1038/s43587-025-01005-x](https://doi.org/10.1038/s43587-025-01005-x) |
| *Growth and sleep outcomes after adenotonsillectomy in pediatric mild sleep-disordered breathing* | Scientific Reports, 16, Article 688 (2026) | [doi:10.1038/s41598-025-30271-3](https://doi.org/10.1038/s41598-025-30271-3) |

The Nature Aging and Scientific Reports biomedical papers are cited only as
application-domain context for governed sensitive-data research. This repository
does not infer any individual author's responsibilities beyond each paper's
published contribution statement.

Threat assumptions and residual risks are documented in
[`docs/threat-models/`](docs/threat-models/README.md).

## Repository Structure

```
privacy-preserving-data-architecture/
├── architectures/                # Reference architectures (institution-agnostic, paper-anchored)
│   ├── README.md                 # pattern index
│   └── biomedical-reference-architecture.md  # four-layer clinical/registry governed-data design
├── fhe-feature-extraction/       # FHE pipeline for encrypted medical-image features
│   ├── fhe_pipeline.py
│   └── examples/
├── dp-llm-training/              # Differential privacy wrapper for LLM/ML training
│   ├── dp_trainer.py
│   └── examples/
├── llm-leakage-assessment/       # LLM data-leakage threat taxonomy and checklist
│   ├── ASSESSMENT-CHECKLIST.md
│   └── threat-taxonomy.md
├── governance-templates/         # Data minimization template
│   └── data-minimization-checklist.md
└── docs/compliance/
    └── nist-control-mapping.md
```

## Quick Start

### FHE Feature Extraction

```bash
pip install tenseal numpy Pillow scikit-learn
python fhe-feature-extraction/examples/basic_usage.py
```

### Differential Privacy Training

```bash
pip install opacus torch transformers
python dp-llm-training/examples/demo_training.py
```

`dp_trainer.py` computes the (ε, δ) privacy budget for a training configuration and records it in an auditable log; [`dp-llm-training/README.md`](dp-llm-training/README.md) explains how a privacy claim maps to the training loop.

### LLM Leakage Assessment

Review `llm-leakage-assessment/ASSESSMENT-CHECKLIST.md` for the structured workflow. The Python runner (`assessment_runner.py`) runs all 15 YAML test cases in seven categories through any object with a `generate(prompt) -> str` method; its built-in `MockModel` gives deterministic responses for automated tests.

## Six-month roadmap

The [January–June 2027 roadmap](planning/ROADMAP.md) focuses on a React privacy report harness with synthetic cases, visible filtering, run comparisons and printable results. See the [design](planning/DEVELOPMENT_PLAN.md) and [next tasks](planning/TASKS.md).

## Target Users

- **Biomedical research teams** setting up cross-institutional studies on patient-level data
- **Hospital IT and compliance groups** evaluating AI tools for clinical data environments
- **Scientific collaboration teams** managing access to sensitive simulation, calibration, or pre-publication research data
- **Data engineers and security architects** building privacy-conscious ML pipelines on regulated data

## Federal Policy Alignment

This work is designed to be compatible with:

- [NIST Privacy Framework](https://www.nist.gov/privacy-framework)
- [NIST AI Risk Management Framework (AI RMF)](https://www.nist.gov/system/files/documents/2023/01/26/AI%20RMF%201.0.pdf)
- [NIST Adversarial ML Report (2025)](https://nvlpubs.nist.gov/nistpubs/ai/nist.ai.100-2e2025.pdf)
- [CISA AI Data Security Best Practices](https://www.cisa.gov/resources-tools/resources/guidelines-secure-ai-system-development)
- [HHS OCR HIPAA Security Rule](https://www.hhs.gov/hipaa/for-professionals/security/index.html)
- [National Strategy to Advance Privacy-Preserving Data Sharing and Analytics (PPDSA)](https://www.whitehouse.gov/wp-content/uploads/2023/03/National-Strategy-to-Advance-Privacy-Preserving-Data-Sharing-and-Analytics.pdf)

## Citation

If you use materials from this repository in your research, please cite the relevant papers above.

## License

MIT License. See [LICENSE](LICENSE).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to contribute code, documentation, and architecture patterns.

---

## AI-Assistance Disclosure

Some commits in this repository were prepared with AI coding assistance (Claude). All AI-generated code has been reviewed and tested by the maintainer before merge. The architectural decisions, threat models, and design choices reflect the maintainer's own research direction.

The use of AI coding assistance is itself within the scope of this repository's `llm-leakage-assessment/` module — see [`docs/ai-assistance-policy.md`](docs/ai-assistance-policy.md) for how AI-assisted contributions are reviewed, tested, and disclosed.

---

*This is an active research project; architecture patterns and prototype implementations will evolve. Interfaces may change between minor versions.*
