# SG-DLS Research Studio 3.0 — computational preview

Independent browser-based research interface to the frozen SG-DLS v0.1.0 MATLAB/Octave experiment. Run from a static HTTP server (e.g. python -m http.server 8000 from this directory); open advanced.html for bilingual modal/sensitivity/optimization/statistics/reporting, index.html for the original static member inspector. Web Workers require HTTP(S); file:// is not supported. No external JS runtime dependencies.

## Numerical contract

- Geometry, material properties, consistent translational mass, additional lumped masses, static loads and required modal frequencies follow DiscreteDynamicSteelTruss.m in the frozen release sgdls-v0.1.0. The 120-bar model uses the dynamic dome geometry, not the static dome.
- Generalized symmetric eigenproblem: Cholesky reduction of the mass matrix, cyclic Jacobi diagonalization, back transformation, mass normalization and relative residual check. Mode animation is a normalized illustrative amplitude and arbitrary visual rate, not a physical time history. Repeated eigenspaces can rotate.
- Group-area sensitivity: central and directional finite differences in continuous area, with sorted eigenfrequencies (no MAC tracking); not a replication of the original analytical SG-DLS cluster derivative implementation.
- Live baselines: discrete PSO, DE and feasibility-first discrete local search (FF-DLS); these are NOT the original BMPOA/SG-DLS. Full static and modal evaluations, common budget, seeded pseudorandom number generator, feasibility-first ranking by max normalized violation and weight. 8–200 evaluations, 4–20 population. Browser runs are separate from frozen 35,070-evaluation experiments. No claim of equal computational time or algorithm superiority.
- Convergence: best feasible weight (missing until feasible) and incumbent positive max violation per evaluator call; no fabricated histories. Complete JSON export; session-only paired run storage.
- Wilcoxon signed ranks: exact two-sided enumeration of sign assignments, midranks, tolerance 1e-8, zero differences omitted, rank-biserial effect size. Archive pairs matched by benchmark and seed. Live pairs matched by benchmark, seed, budget and population; current budget/population fields select the comparison stratum; weight pairs require both feasible. Exploratory, no multiplicity correction, maximum 20 nonzero pairs.
- PDF via browser print / Save as PDF; LaTeX source export is English. Reports label missing outputs, archive vs new runs, and latest live run identity. Actual print output and TeX compilation require browser/TeX verification.

## Verification in development

Recomputed all 30 archived designs. All 30 feasible under the reference 1e-6 max-violation tolerance; maximum absolute difference of maxG vs archived CSV 4.48e-14; maximum relative eigen residual for constrained modes 1.05e-9. Example SG-DLS seed 2026: 72-bar 4.004255, 4.004255, 6.048794 Hz; 120-bar 9.348174, 11.007667 Hz. Prior static engine: 45 load cases, relative weight difference <=2.46e-15, equilibrium residual <=7.93e-15. Three short 8-evaluation, population-4 live smoke runs on 72-bar completed; sensitivity sample and signed-rank [1,2,3] p=0.25 checked. This is not independent solver certification. No live benchmark performance claim. Browser deployment and real-browser UI/printing verification remain separate.

## Citation and archive

Research software preview; not a peer-reviewed paper. Cite the original SG-DLS v0.1.0 release for the archived data and the separately versioned Studio source for the browser implementation. An independent DOI is not verified or minted. Before deposit, search existing records, confirm authorship and licensing, freeze archive bytes, check SHA-256 and publish through an authenticated repository. Do not invent DOI or confuse archive code with this web UI. Code MIT, derived original figures/documentation CC BY 4.0; original reference data source identified below.

- Original: https://github.com/y0bahrambeigi/bhb/releases/tag/sgdls-v0.1.0
- Original release SHA: b1a0e507c096fbb380e603c97b29cd9beebc717f
- Reference experiment SHA: a8d9fc46966842ec56980853a4ee4ab56395a7e0
- Browser studio: https://y0bahrambeigi.github.io/bhb/sgdls-studio/advanced.html
- Source: https://github.com/y0bahrambeigi/bhb/tree/main/sgdls-studio

Not for certified design, construction or safety decisions.
