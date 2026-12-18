# Concrete Lab

**Computational Concrete Research**

[Launch the live application](https://concrete-lab-mu.vercel.app) · [Model results](#model-results) · [Run locally](#run-locally) · [Research methods](#statistical-methods)

Concrete Lab is a bilingual web application for investigating the compressive strength of concrete. It combines mix comparisons, exploratory statistics and machine learning in a single workflow, from inspecting an individual observation to evaluating predictions on unseen composition groups.

Built by [Guilherme Menezes](https://github.com/guilhermemzs), a Civil Engineering student at Universidade FUMEC with technical training in Information Technology at COTEMIG and Cambridge C1 Advanced certification.

![Concrete Lab dashboard showing strength distributions, ingredients and curing ages for 1,030 UCI records](docs/view0.png)

> **Research prototype.** Predictions cannot certify a mix, approve structural use or replace laboratory testing. Use public or nonconfidential data in the online demo. Uploaded files and regression inputs are sent to the server for processing.

## Try the live demo

1. Open [Concrete Lab](https://concrete-lab-mu.vercel.app) and select **Filters → Add range**. Set both age bounds to 28 days. The overview now describes 425 observations.
2. In **Research Lab**, compare the groups with and without superplasticizer. Check whether cement and water contents also vary between the records.
3. Clear the filter to fit the adjusted model across ages. A fixed age makes the full regression design singular.
4. Open **Machine Learning** to inspect the held-out residuals. The benchmark always uses the original grouped split, independently of the active filters.

## Model results

How well can a model predict strength for compositions it has not seen? The evaluation groups similar ingredient profiles across curing ages before splitting the data. After removing 25 exact repeats, the benchmark contains **814 training rows** and **191 held-out rows**.

XGBoost achieved the lowest mean validation RMSE and became the default predictor. Random Forest recorded the lowest RMSE on the held-out partition. A single split is insufficient to establish a consistent advantage.

MAE and RMSE are in MPa. R² is dimensionless. CV reports the mean of five grouped validation folds.

| Model | CV MAE | CV RMSE | CV R² | Test MAE | Test RMSE | Test R² |
|---|---:|---:|---:|---:|---:|---:|
| Dummy Regressor | 13.129 | 16.283 | −0.015 | 13.612 | 16.487 | −0.075 |
| Linear Regression | 8.343 | 10.448 | 0.580 | 8.122 | 10.271 | 0.583 |
| Random Forest | 4.981 | 6.742 | 0.826 | 4.917 | 6.563 | 0.830 |
| Gradient Boosting | 4.836 | 6.593 | 0.834 | 5.019 | 6.744 | 0.820 |
| XGBoost | 4.744 | 6.529 | 0.837 | 4.879 | 6.625 | 0.826 |

![Held-out scores, measured versus predicted strength and residual diagnostics](docs/view4.png)

## Run locally

Use Python 3.12 and Node.js 24. In PowerShell, run the following commands. The first training run creates a local model cache.

```powershell
git clone https://github.com/guilhermemzs/concrete-lab.git
cd concrete-lab
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
npm.cmd ci
npm.cmd run build
.venv\Scripts\python science.py
.venv\Scripts\python -m uvicorn app:app --host 127.0.0.1 --port 8765
```

Open [localhost:8765](http://127.0.0.1:8765) and use the globe control to switch between English and Portuguese.

On Linux or macOS use .venv/bin/python and npm. Run science.py before starting the server to regenerate the local benchmark. If absent, the cache is built automatically. Restart the server after retraining. Joblib can execute code when loading serialized models. Use only artifacts you generated or trust. Bind this single-user application to loopback. It has no authentication or remote deployment hardening.

## Research workflow

1. **Research Overview** shows complete records, nine fields, strength statistics, a histogram, a scatter plot by age, curing frequencies, mean ingredient masses, benchmark scores and saved views.
2. **Data Explorer** keeps the source order as a one-based sample ID. Search matches parts of numeric values. Combine inclusive ranges with AND. An asterisk identifies repeats after the first occurrence. ∅ marks missing or undefined results. Use Columns before exporting a CSV. Download Attribution alongside UCI subsets when redistributing them.
3. **Mix Analysis** accepts up to ten comma-separated sample IDs within the current selection. When none match, the first three available records are shown. Compare recorded masses, ratios and strength. Age groups pool distinct compositions.
4. **Statistical Analysis** offers summary statistics, histograms, box plots, correlation matrices and ordinary least squares. Choose Y and check one or more predictors. The scatter plot uses the separate X selector.
5. **Machine Learning** compares five fixed pipelines and exposes test diagnostics. **Strength Predictor** uses these UCI pipelines regardless of current data selection. It accepts eight ordered numerical inputs and shows the five closest training observations by Euclidean distance after scaling with training means and standard deviations.
6. **Research Lab** explores superplasticizer content. **Visualization Lab** creates scatter, histogram, box, line, bar and count heatmap views. Expand any chart to export PNG or SVG. Axis label edits do not convert values. Lines and bars summarize mean Y at each distinct X. Log scales exclude nonpositive values.
7. **Reports** generates a descriptive report for the active subset. Choose Export and PDF, then Save as PDF in the browser. For wide tables use landscape orientation and adjust print scale. CSV results include current settings. Save stores a reproducible view, including input settings. Rerun estimates after restoring a view.

## Data lineage and validation

Yeh, I. (1998). [Concrete Compressive Strength](https://doi.org/10.24432/C5PK67). UCI Machine Learning Repository. [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The unmodified workbook and original notes are under data/. [Official archive](https://archive.ics.uci.edu/static/public/165/concrete+compressive+strength.zip).

The SHA-256 digest is checked before loading. We read 1,030 observations without rounding the Excel values. There are no missing cells and 25 exact repeat rows after first occurrences. Raw strength has mean 35.81784 MPa and sample SD 16.70568 MPa. Derived tables use normalized headings, numeric conversions, user selections and complete cases. The raw workbook remains unchanged.

| Index | Quantity | Unit |
|---|---|---|
| 0 to 2 | Cement, blast furnace slag, fly ash | kg/m³ |
| 3 to 4 | Water, superplasticizer | kg/m³ |
| 5 to 6 | Coarse and fine aggregate | kg/m³ |
| 7 | Age | whole days |
| 8 | Compressive strength | MPa |

Download the import template in Data Explorer. Use the exact headers in their original order. CSV accepts UTF-8, comma or semicolon delimiters and quoted decimal commas. Excel uses the first sheet and numeric cells. Empty cells are retained for inspection and excluded from complete-case analysis. Unit validation checks labels, not the actual measuring process. Inputs must be finite, nonnegative and at most 1,000,000 in their declared units. Age must be a positive integer. These are parsing constraints, not material specifications.

Files up to 2 MB and 10,000 rows are supported subject to available browser storage. The original imported bytes, normalized records, saved views and history stay in local storage for this origin. Browser data deletion removes them. Source history provides original downloads and an operation CSV. Its JSON uses zero-based field indices, source 0 for UCI and positive import indices in insertion order. Direction 1 means ascending, −1 descending. Sort index −1 retains source order. Keep private data on a trusted machine. Only import trusted spreadsheets. The service processes requests locally and does not upload data to third parties.

## Statistical methods

- SCM = slag + fly ash. W/C = water / cement. W/B = water / (cement + SCM). All masses share the same volume basis. A zero denominator yields an undefined value.
- Mean = Σx / n. Sample variance = Σ(x − mean)² / (n − 1). SD is its square root. CV = 100 SD / |mean|. Variance and SD require two observations. Quantiles interpolate linearly at zero-based index (n − 1)p.
- Histogram counts use left-closed bins with the rightmost endpoint included. The overview uses 5 MPa bins for UCI. Custom visualization histograms use Plotly binning.
- Pearson r is the centered dot product divided by both centered vector norms. Spearman uses Pearson on average ranks for ties. Constant vectors give undefined correlations.
- OLS minimizes squared residuals with an intercept using NumPy least squares. Rank-deficient designs, constant outcomes and insufficient residual degrees of freedom suppress the fit. Regression R² is in-sample. The study's interaction model uses all eight inputs plus superplasticizer multiplied by a chosen moderator. Selecting superplasticizer itself gives a quadratic term.

## Influence of Superplasticizer Content on Concrete Compressive Strength

![Superplasticizer dosage distribution and strength by dosage with an age-stratified table](docs/view6.png)

The study compares zero vs positive dosage within age strata and displays adjusted fitted lines at the first quartile, median and third quartile of the moderator while holding other covariates at their means. Sparse groups, repeated mixes and dependence between component masses complicate interpretation. UCI does not identify product brands, chemical classes or mechanisms. The plots cannot establish causal effects or optimal dosage. The adjusted curves can involve combinations absent from the sample.

## Evaluation protocol

Only the prediction pipeline removes exact duplicate rows. A graph connects pairs with all seven component differences within [5, 5, 5, 3, 0.5, 10, 10] kg/m³ in workbook order. Connected components group nearby mixes across ages. These heuristic tolerances can chain neighboring recipes together. They do not identify laboratory batches.

GroupShuffleSplit with seed 42 reserves 20% of the 311 groups, producing 814 training and 191 test rows. Five-fold GroupKFold operates only on training groups. Each estimator uses StandardScaler fitted inside its own pipeline. Hyperparameters are fixed before evaluation and available in the model panel. The initial model minimizes mean fold RMSE. No test-set tuning is used.

The application computes scores from the trained artifact. Residual e = measured − predicted. MAE = mean(|e|) and RMSE = √mean(e²), both in MPa. R² = 1 − Σe² / Σ(y − mean(y))². Negative R² is possible. CV entries are unweighted fold averages. Importance measures mean test RMSE increase after eight independent shuffles per input with seed 42. Correlated components may share predictive information. Importance is descriptive and does not guide fitting.

No calibrated prediction intervals or external validation are provided. Marginal range checks cannot detect every unsupported input combination. The benchmark represents a single observational source and one held-out partition. No inference about compliance, durability or safety follows from its scores.

## Architecture and checks

- src/main.ts handles view state, bilingual rendering, Plotly charts and file actions. src/math.ts implements pure client calculations and CSV serialization. Vite bundles TypeScript, local IBM Plex fonts and Lucide icons.
- app.py serves the static bundle and FastAPI routes for data, import, OLS and prediction. science.py isolates scientific computation, grouped splitting, evaluation and persistence. Local analysis requires no commercial APIs or cloud database.
- The browser tests require installed Google Chrome and a running server on port 8765. They use fresh isolated browser contexts. Run from the project directory with the virtual environment activated.

```sh
python -m pytest -q test_science.py
node math.test.mjs
python browser_test.py
python workflow_test.py
```

Tests cover workbook integrity, units, imports, group isolation, training-only standardization, retraining, scores, predictions, regression, descriptive statistics, ratios and export. Browser checks cover all nine views at 1440, 1120, 768 and 390 px, saved state, chart downloads, CSV round trips and printing.

## Web deployment

Vercel hosts the compiled frontend and a Python 3.12 FastAPI function. The function loads the five trained pipelines with the CPU build of XGBoost. Online predictions, OLS requests and file imports send inputs to the server for processing. The application does not save submitted files or analysis data to a shared database. Saved work stays in the browser. Avoid sending confidential data.

After training the models, run `npm ci`, `npm run build`, then `python prepare_web.py`. The script stages an allowlisted release in `.release/concrete-lab`. Change to the staged directory and link it to your own Vercel project before running `vercel deploy --prod` for an authorized release. The live site is independent of the local server and requires a new deployment to publish changes.

Set `$env:LAB_URL='https://concrete-lab-mu.vercel.app'` in PowerShell to run `python online_test.py`, `python browser_test.py` and `python workflow_test.py` against production. The checks submit public UCI data only.

## References and rights

- Yeh, I.-C. (1998). [Modeling of strength of high-performance concrete using artificial neural networks](https://doi.org/10.1016/S0008-8846(98)00165-3). Cement and Concrete Research, 28(12), 1797–1808.
- Public workflow references include [SmartMix](https://www.giatecscientific.com/products/software/smartmix/), [SmartRock Web](https://www.giatecscientific.com/products/software/smartrock-web/) and [Origin](https://www.originlab.com/Origin). No affiliation or endorsement is implied.
- The original project code is reserved to its author pending a licensing decision. Dataset rights remain CC BY 4.0. Retain attribution and identify modifications when sharing subsets. Third-party packages retain their licenses. See licenses/ for bundled frontend notices.

## Roadmap

Evaluate external cohorts, sensitivity to grouping tolerances, nested cross-validation for tuning, calibrated intervals with empirical coverage, versioned storage for larger projects and response surfaces restricted to supported regions of the feature space.
