# BMPOA Truss Optimization Studio — iPhone PWA

A read-only first-stage mobile dashboard for validated dynamic-discrete BMPOA evidence.

## Scientific boundary
- Publication-grade optimization remains in the repository MATLAB/Octave + CI path.
- The PWA does not reimplement the optimizer in JavaScript.
- Smoke data are excluded from performance claims.
- Pre-correction 120-bar data are diagnostic-only and excluded.
- Current summary values mirror the validated post-correction publication package.

## iPhone
Serve this directory over HTTPS (for example through GitHub Pages), open it in Safari, then Share → Add to Home Screen.

## Next stage
Add authenticated workflow dispatch, run-status polling, convergence plots, benchmark geometry visualization, artifact inspection, and CSV/PDF export without weakening publication gates.


## Completed implementation (2026-10-03)
- Summary values are computed from the frozen 40-row post-correction dataset, not manually copied constants.
- `data.json` and downloadable `results.csv` derive from official artifact 10795994838, run 35961509977, source 723bdc81d198a7895ce5401c083620c709897307.
- Dataset validation fails closed on wrong provenance, incomplete/duplicate keys, wrong seeds, budgets, feasibility or nonfinite weight.
- Weight is labeled lbf; static load-case counts are separate from evaluator/modal counts.
- Comparison bars use a zero baseline. No algorithm-superiority claim is made.
- PNG installation icons and scoped versioned offline asset caching are included.
- The frozen snapshot is identified; this is not live workflow monitoring.

## QA evidence and remaining gates
The official ZIP digest and internal checksums were verified; all 40 CSV rows match the ten MATLAB-v7 shards. All eight combinations passed a local JavaScript rendering/data-gate check. This does not substitute for browser/device testing.

Before ready-for-review: verify an HTTPS deployment, Safari Add to Home Screen on a physical iPhone, relaunch and offline rendering after the first online load. Record URL, tested commit, device/OS, date and actual result. No physical-device result is claimed here.

## 120-bar display audit (2026-12-04)

- Tested PWA revision: `ce1140cd7ef87008e3f21ec024b1865f850255b4`. Reference: [corrected source commit](https://github.com/y0bahrambeigi/bhb/commit/723bdc81d198a7895ce5401c083620c709897307) and [pilot publication package](https://github.com/y0bahrambeigi/bhb/actions/runs/35961509977/artifacts/10795994838).
- The downloaded package SHA-256 matched `9a459e474cfac14f8aa9bd763a2ebb97e87488b9aee927b65a4accf78309b1ae`. Every internal checksum passed, the PWA CSV matched byte-for-byte and all 40 JSON rows matched the source CSV. The four 120-bar selections each display 5/5 feasible runs, zero violation and 35,070 each for evaluator calls, modal solves and static load-case solves.
- The corrected dome model has 49 nodes, 120 distinct members and seven section groups. The apex is at 7.00 m. Ring radius/elevation pairs in metres are 6.94/5.85, 12.04/3.00 and 15.89/0.00. Rebuilding the member lengths and summing the archived catalogue areas with the solver's weight density reproduced all 20 archived weights to within 0.000000001 lbf. The current PWA has no geometry view, so on-screen geometry comparison remains pending.
- Ran the actual dashboard JavaScript in a Node test harness and compared the values rendered into the four sets of cards and comparison bars. The same harness exercised service-worker precaching, cached data reads and offline navigation fallback with an in-memory Cache API.

| 120-bar variant | Mean (lbf) | Median (lbf) | Sample SD (lbf) |
| --- | ---: | ---: | ---: |
| BMPOA-core | 38,496.418 | 38,485.930 | 14.361 |
| BMPOA-DiscreteLS | 38,500.734 | 38,485.930 | 33.103 |
| BMPOA-QIO | 38,492.732 | 38,485.930 | 15.211 |
| BMPOA-DiscreteLS-QIO | 38,528.957 | 38,519.942 | 45.700 |

| Physical iPhone Safari check | Status | Evidence to record |
| --- | --- | --- |
| HTTPS and Add to Home Screen | Pending | HTTPS URL, deployed commit, iPhone model, iOS version, and whether the icon opens standalone |
| Relaunch | Pending | Fully close the installed app, open it from the Home Screen and select 120-bar |
| Offline | Pending | After the first online load, enable airplane mode with Wi-Fi off, relaunch, change the 120-bar variant and compare the cards with the table above |


Convergence histories are absent from the source dataset and are not fabricated. The optimizer and scientific artifacts are unchanged.
