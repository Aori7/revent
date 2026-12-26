# REVENT Research-Inspired Scam Scenarios v1

**4,000 fully synthetic transaction records:** 3,200 training and 800 test rows, covering 8 scam and 8 legitimate scenario families. All amounts, flags, ratios, and labels were generated from illustrative design assumptions, **not** measured from Singapore banking records. Do not report accuracy as real-world fraud detection performance.

## Research grounding
- SPF Annual Scam and Cybercrime Brief 2025: https://www.police.gov.sg/-/media/SPF/Advisories/Scams/Annual-Scam-and-Cybercrime-Brief-2025.pdf
- SPF Annual Report 2025 (self-effected transfers): https://www.police.gov.sg/docs/spf/SPF/Files/Publications/PDF/SPF-Annual-Report-2025.pdf
- MHA 2026 discussion of impersonation and deepfakes: https://www.mha.gov.sg/media-room/newsroom/committee-of-supply-debate-2026-on-advancing-the-whole-of-society-effort-to-fight-scams/
- ULB/Worldline card fraud dataset description, NOT compatible with PayNow features: https://www.impactcybertrust.org/dataset_view?idDataset=1276

## What is actually grounded?
The **categories and tactics** are grounded in SPF reporting. The per-record numeric features, correlations, class balance, scenario labels and train/test allocation are **invented for prototype engineering**. Legitimate counterexamples are design cases, not a sample of verified legitimate banking transactions. A 'reported recipient' flag is not a confirmed criminal determination.

## Usage
- Keep `transactions_train.csv` and `transactions_test.csv` separate; do not combine before evaluation.
- Train on seven numeric fields, excluding `is_scam`, `scam_type`, `scenario_description`, `source_reference`, `data_origin`, `scenario_id`, `split`.
- Evaluate scam recall, precision, false positive rate, PR-AUC, and performance by scenario family.
- Even test-set scores will be optimistic: same synthetic generator made both splits. Independently authored scenarios and appropriately licensed real labelled data are necessary for meaningful external validation.
- Do not use this classifier as the authority to approve or block real transactions. Keep mandatory backend protections.
- Synthetic class balance (50% scam) is intentional for testing, **not** a real-world fraud base rate.
