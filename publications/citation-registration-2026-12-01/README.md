# Research citation and registration audit — reviewed 2026-12-23

Status: preparation only. No new DOI issued; no Google Scholar entries added. Existing DOI strings below were extracted from repository metadata. Public DOI resolution and Scholar membership remain unverified in the December 23 review. Earlier findings below are dated evidence. See [the reconciliation worksheet](SCHOLAR_ENTRY_WORKSHEET.md). Before depositing, search DataCite, Zenodo and Figshare for existing records and confirm author, title, version and artifact.

| Research object | Type | Version | Identifier / source | Next action |
|---|---|---|---|---|
| سازه‌های هوشمند و کنترل پاسخ لرزه‌ای | Book | 1.0.0 | https://doi.org/10.6084/m9.figshare.34063335.v2 | Verify public record, then use one canonical entry |
| MohandesYar AI 2.0 | Software | 2.0.0 | https://doi.org/10.6084/m9.figshare.33511795.v1 | Verify public record |
| MohandesYar AI 2.0 technical report | Technical report | 2.0.0 | https://doi.org/10.6084/m9.figshare.33935692.v2 | Verify public record; distinguish from software |
| Python Learning Studio Ultra | Software | 1.0.1 | https://doi.org/10.5281/zenodo.21960225 | Verify public record |
| BMPOA-FF-SG-DLS | Software | 0.1.0 | https://github.com/y0bahrambeigi/bhb/releases/tag/sgdls-v0.1.0 | Draft only. Match the exact files and check for a software DOI before deposit |
| SG-DLS manuscript | Preprint | Check archive | https://doi.org/10.5281/zenodo.24694523 | Related to software. Concept DOI 10.5281/zenodo.24694522 groups versions of the preprint |
| IFD Seismic Optimization Framework | Software | 1.0.0-rc1 | https://github.com/y0bahrambeigi/bhb/releases/tag/ifd-v1.0.0-rc1 | Check for existing DOI; use existing zenodo_metadata.json |
| BMPOA Truss Studio | Software | Not frozen | https://github.com/y0bahrambeigi/bhb/tree/main/bmpoa-truss-studio | Confirm license, author and release version; freeze and validate a separate release |
| پایش هوشمند ساختمان با هوش مصنوعی | Book manuscript | 1.0 | 10.6084/m9.figshare.34322970 (reserved-unpublished per repository) | Complete existing Figshare record; do not create duplicate |
| Python Academy Offline | Educational software | 2.0 | https://github.com/y0bahrambeigi/bhb/releases/tag/python-academy-v2.0.0 | Check existing records, scope and license |

## SG-DLS deposit gate

Use exact release commit b1a0e507c096fbb380e603c97b29cd9beebc717f. Reference experiment source a8d9fc46966842ec56980853a4ee4ab56395a7e0. Download release assets including sgdls-v0.1.0-reproducibility.zip, RELEASE_MANIFEST.json and SHA256SUMS.txt; verify checksums against original assets. Preserve source, data, provenance, limitations and distinct MIT code / CC BY 4.0 documentation licenses. Do not deposit unrelated monorepo content. Confirm creator spelling and ORCID against existing scholarly profile before publication. Use draft metadata in this directory; do not use it to trigger unattended publication.

### SG-DLS software deposit review (2026-12-04)

- Zenodo and DataCite confirmed the [related preprint](https://doi.org/10.5281/zenodo.24694523) (concept DOI `10.5281/zenodo.24694522`). Its file list contains the manuscript PDF. An exact software-title search did not identify a matching software deposit. Keep the software record separate and link the preprint with `isSupplementTo`.
- Match the release CFF and the preprint by using `Bahrambeigi, Yousef`. [ORCID](https://orcid.org/0000-0002-3421-8679) displays `Yousef BahramBeigi` and records the `Bahrambeigi` spelling in the public profile. The software version is `0.1.0` (release date 2026-10-24).
- All 12 listed original release assets independently matched `SHA256SUMS.txt`. The official `sgdls-v0.1.0-reproducibility.zip` passed its archive integrity check and has SHA-256 `1ce30afbe80c8d77251366b57f7c270ecd920771ce8b6b3476a4c1f91423c7ba`.
- Preserve the file-specific notices included in `release-source.tar.gz`: MIT for code and CC BY 4.0 for documentation and figures. The description in the draft records their respective scopes. No software DOI has been issued in this review.

## IFD deposit gate

Use [zenodo_metadata.json at the root of the isolated tag](https://github.com/y0bahrambeigi/bhb/blob/ifd-v1.0.0-rc1/zenodo_metadata.json). The main branch uses the subdirectory ifd-seismic-optimization/. The tag specifies Bahram Beigi, Yousef, MIT and 2026-09-25. Preserve the rc1 suffix. Check for existing archival record and frozen source integrity. Do not imply exact experimental reproduction or validated comparative earthquake performance.

## Truss Studio deposit gate

Dashboard is distinct from the 30-run SG-DLS study: its README describes a frozen 40-run four-method comparison. Confirm release identity, authorship, software/data licenses, exact reference commit, data checksums, model topology and static force regeneration. Freeze a tagged version before DOI deposit. Avoid duplicate deposits of the same dataset.

## Release identity and permissions

[PR #85](https://github.com/y0bahrambeigi/bhb/pull/85) maps the Smart Structures RC1 to [Figshare v1](https://doi.org/10.6084/m9.figshare.34063335.v1) and the final book 1.0.0 to v2. Compare the title page and file with that exact version. Do not trigger a second archive for RC1 during reconciliation.

The [MohandesYar citation](../../mohandesyar-ai/CITATION.cff) associates Yousef Bahrambeigi with ORCID 0000-0002-3421-8679. The [root citation](../../CITATION.cff) applies only to Python Learning Studio Ultra and uses Bahram Beigi. Preserve source spellings. Confirm authorship and ORCID for each work before deposit.

For SG-DLS, the draft describes two license scopes. Verify both notices in the selected package and map them to the destination's license fields before upload. Do not apply MIT to the entire mixed archive. Keep the GitHub identity relation only for an equivalent release package.

## Scholar workflow

Search existing profile and Scholar by exact published title and DOI before adding. Prefer matched indexed records; otherwise add a manual entry with accurate work type (book, technical report, other/software as available), actual author, year and venue/archive. Never label software as a peer-reviewed article unless an independently published article exists. Merge duplicate records only when they refer to the same scholarly work; preserve distinct report/software records. Google Scholar indexing and citation counts are not guaranteed by DOI or manual entry.

No citation count, journal acceptance or DOI activation is claimed. Author-name variants Bahrambeigi / Bahram Beigi need review; do not alter original deposited metadata without author confirmation. ORCID recorded in existing project metadata: https://orcid.org/0000-0002-3421-8679.
