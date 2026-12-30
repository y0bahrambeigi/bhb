---
title: "BMPOA-FF-SG-DLS: A reproducible software framework for sensitivity-guided discrete steel-truss sizing"
status: "Draft software manuscript — author review required; not submitted or published"
software_version: "0.1.0"
software_release: "https://github.com/y0bahrambeigi/bhb/releases/tag/sgdls-v0.1.0"
---

# BMPOA-FF-SG-DLS: A reproducible software framework for sensitivity-guided discrete steel-truss sizing

Proposed author: Yousef Bahrambeigi (confirm authorship, contributor roles, affiliations and spelling before submission).

## Abstract

Discrete sizing of steel trusses under static and modal constraints requires many exact structural evaluations. BMPOA-FF-SG-DLS is a MATLAB/GNU Octave research implementation that combines feasibility-first ranking, family-balanced constraint aggregation, analytical static and modal sensitivities, and a one-step sensitivity-guided discrete local search. Sensitivity predictions prioritize candidate section changes, but every accepted change is evaluated by the exact structural evaluator. The archived reference experiment compares the feasibility-first BMPOA core, a random discrete local-search variant and the sensitivity-guided variant on 72- and 120-member steel trusses using five paired seeds and 35,070 evaluator calls per run. All 30 archived final designs remained feasible on structural re-evaluation. The sensitivity-guided variant yielded lower descriptive mean final weight than the core on both benchmarks; however, the five-seed results do not establish statistical superiority. The release provides source snapshots, result tables, checksums, independent derivative tests and supplementary diagnostic replays. The software is intended as a reproducible platform for investigating constraint handling and sensitivity-assisted metaheuristics, not as a certified structural-design tool.

## Statement of need

Research comparisons of structural optimization algorithms can be confounded by inconsistent evaluator budgets, constraint-ranking methods, benchmark implementations and unreported extra computation. The framework makes these elements explicit and supplies an auditable experiment with the same structural evaluator across the three variants. The design-evaluation budget is distinguished from sensitivity operations and wall-clock cost.

## Mathematical and computational method

Let A denote the grouped discrete cross-sectional areas, W(A) the structural weight, and g_c(A) <= 0 dimensionless constraints. The optimization minimizes W subject to feasibility and catalog bounds. Define v_c = max(0,g_c) and for constraint family k,

V_k = [(1/N_k) sum_c v_c^p]^(1/p),

V_p = [sum_k beta_k V_k^p]^(1/p).

The reference experiment sets p=4. Feasible solutions outrank infeasible solutions; weight orders feasible solutions. Infeasible solutions are ranked by V_p, then V_inf, then weight.

For a fixed load vector F and equilibrium K U = F, the static displacement derivative is U_,q = -K^(-1) K_,q U. For an isolated generalized eigenvalue satisfying K phi = lambda M phi, its derivative is phi^T(K_,q - lambda M_,q)phi/(phi^T M phi). For close or repeated eigenvalues, the implementation uses reduced perturbation matrices on clustered modes. The compression constraint in the 120-member model includes the change in allowable compression stress with area.

For an infeasible design, the local-search operator considers one-step upward catalog changes ranked by predicted violation reduction per additional weight. For a feasible design, it prioritizes predicted-safe one-step area reductions with the reference safety margin 1e-4. The exact evaluator, not the linear prediction, determines final acceptance.

## Implementation and reference experiment

The versioned software contains structural benchmark evaluators, the three BMPOA variants, experiment drivers, result-export utilities, independent validation scripts and archived evidence. The reference uses two benchmarks, three methods, five paired seeds (2026–2030), a population of 70, 35,070 evaluator calls per run, and no restart or QIO extension. The total is 30 runs, not 30 runs per method. All numerical summaries below are transcribed from the frozen release results-summary.csv; no new simulations were performed for this manuscript draft.

| Benchmark | Method | n | Mean final weight (lbf) | Median final weight (lbf) | Median runtime (s) |
|---|---|---:|---:|---:|---:|
| 72-bar | FF-core | 5 | 793.322 | 790.599 | 284.968 |
| 72-bar | RandomDiscreteLS | 5 | 793.322 | 790.599 | 282.996 |
| 72-bar | SG-DLS | 5 | 791.961 | 790.599 | 331.708 |
| 120-bar | FF-core | 5 | 38519.396 | 38512.149 | 939.219 |
| 120-bar | RandomDiscreteLS | 5 | 38508.277 | 38485.930 | 945.682 |
| 120-bar | SG-DLS | 5 | 38503.220 | 38512.149 | 971.623 |

SG-DLS has the same median weight as the core on each benchmark; on the 120-bar model, the random local-search variant has a lower median than SG-DLS. The release audit reports two wins, two ties and one loss relative to the core for each benchmark. The median paired runtime overhead versus the core is 16.46% and 3.40% for the 72- and 120-bar benchmarks, respectively. These paired statistics are not ratios of the tabulated marginal medians.

## Verification and limitations

The archived scientific audit reports that all 30 final designs were re-evaluated and remained feasible. Independent continuous group-area perturbations checked analytical derivatives, including clustered modal cases. The reported tolerances are absolute 2e-5 plus relative 2e-3, with two smaller step sizes passing; nondifferentiable zero-response absolute-value constraints were explicitly excluded. The audit reports 3,468 checks at the two smaller steps and worst scaled residual below 0.196 of the allowed tolerance.

The finite-step modal prediction is not a feasibility guarantee. In a diagnostic replay, seed 2030 on the 72-bar benchmark reproduced 239 exact local trials and 25 acceptances; 214 rejected proposals repeatedly targeted the same group reduction and failed the exact frequency constraint. Rejection caching is not part of this release. The observed initial feasibility is consistent with feasible midpoint initialization; it does not demonstrate superior repair. Historical full-run convergence histories and a complete historical hardware/package manifest are unavailable. The supplementary replay histories must not be pooled with the original study. The limited sample does not justify a claim of statistical superiority or general engineering design validity.

## Reproducibility and availability

- Software release: https://github.com/y0bahrambeigi/bhb/releases/tag/sgdls-v0.1.0
- Release commit: b1a0e507c096fbb380e603c97b29cd9beebc717f
- Reference experiment source: a8d9fc46966842ec56980853a4ee4ab56395a7e0
- Reference workflow: https://github.com/y0bahrambeigi/bhb/actions/runs/39207965973
- Validation workflow: https://github.com/y0bahrambeigi/bhb/actions/runs/40136478577
- Frozen release archive: sgdls-v0.1.0-reproducibility.zip with SHA256SUMS.txt
- Code license: MIT; SG-DLS publication documents and figures: CC BY 4.0.
- Software DOI remains unverified. Cite the tagged software release pending confirmation.
- Related preprint reported in the registration audit: https://doi.org/10.5281/zenodo.24694523. Compare the archived PDF with this draft before submission. The identifier belongs to the preprint.

From the released Dissertation-Truss-Optimization directory, the documented validation commands are:

```sh
python3 release-validation/audit_reference.py release-validation/reference-data/reference.zip release-validation/evidence
octave --no-gui --quiet --eval "addpath('release-validation'); r=ValidateSGDLSDerivatives('release-validation/derivatives'); assert(r.pass); ReevaluateArchivedDesigns('release-validation/structural-reevaluation.csv'); RunProjectTests;"
```

The original validation documentation specifies GNU Octave 8.4.0. Check the release environment metadata and dependency versions before executing. This draft has not rerun the validation commands.

## Source evidence and references to verify before submission

- Frozen software citation: https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/CITATION_SGDLS.cff
- Scientific method: https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/SCIENTIFIC_METHOD_SGDLS_FA.md
- Scientific audit: https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/release-validation/SCIENTIFIC_AUDIT.md
- Frozen summary: https://github.com/y0bahrambeigi/bhb/blob/sgdls-v0.1.0/Dissertation-Truss-Optimization/release-validation/evidence/results-summary.csv
- Benchmark references as listed by repository README (verify publisher metadata and exact correspondence to discrete models): Camp and Farshchin (2014), Design of space trusses using modified teaching-learning based optimization, Engineering Structures 62–63, 87–97; Kao, Hung and Setiawan (2020), Two Strategies to Improve the Differential Evolution Algorithm for Optimizing Design of Truss Structures, Advances in Civil Engineering, article 8741862.

## Before publication

Author approval; verify references and software novelty against literature; reconcile any existing manuscript to avoid duplicate publication; verify contributor and funding/conflict declarations; confirm target venue's eligibility; verify archive DOI and licenses; review numerical units and tables against original release; obtain independent usability review where needed. No journal submission, DOI activation, or Google Scholar indexing is represented by this draft.
