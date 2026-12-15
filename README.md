# E-commerce Product Catalog Analysis & Interactive Dashboard

An end-to-end data analysis project focused on product catalog intelligence, pricing analysis, inventory assessment, and data quality auditing for **Robrah Service**.

The project combines Python-based statistical analysis with a lightweight, interactive dashboard built using **HTML, CSS, and Vanilla JavaScript**, featuring a clean UI inspired by shadcn/ui.

## Project Overview

This project analyzes a dataset of 1,833 product records collected from [roberahservice.com](https://roberahservice.com).

The main objective is to evaluate product pricing patterns, compare Bosch-title and non-Bosch-title product groups, assess inventory availability, identify data quality issues, and audit potentially duplicated product listings.

The final output includes a statistical analysis pipeline, data quality reports, and an interactive RTL dashboard designed for exploring the product catalog.

## Dataset Overview

| Metric | Value |
|---|---:|
| Total Products | 1,833 |
| Product Fields | 34 |
| Dashboard KPIs | 13 |
| Products with Positive Prices | 1,264 |
| Products with Zero Prices | 340 |
| Products with Missing Prices | 229 |
| Available Products | 702 |
| Confirmed Available Products | 456 |
| Unavailable Products | 1,000 |
| Unknown Stock Status | 131 |
| Products with Images | 1,614 |
| Products with Technical Codes | 1,533 |
| Products with Brand Metadata | 690 |
| Products with Comments | 62 |

## Dashboard Features

### 1. Catalog Overview
- Key performance indicators (KPIs).
- Product category distribution.
- Brand distribution.
- Price distribution using a logarithmic scale.
- Inventory status overview.

### 2. Pricing Analysis
- Positive, zero, and missing price classification.
- Descriptive price statistics.
- Price anomaly detection.
- Identification of suspicious 1,000 Toman prices.
- Price distribution analysis.

### 3. Statistical Comparison
- Bosch-title vs. non-Bosch-title product comparison.
- Mann–Whitney U statistical tests.
- Median price comparison.
- Rank-biserial effect size.
- Sensitivity analysis excluding products priced at exactly 1,000 Toman.
- Within-category comparisons.
- Holm adjustment for multiple comparisons.

### 4. Inventory Analysis
- Inventory availability classification.
- Confirmed availability identification.
- Unknown inventory status detection.
- Inventory quantity assessment.
- Management-oriented inventory insights.

### 5. Product Explorer
- Interactive product search.
- Category filtering.
- Brand filtering.
- Inventory status filtering.
- Price status filtering.
- Product sorting by price, stock quantity, and name.
- Paginated product table.
- Individual product details.
- Filtered CSV export.

### 6. Data Quality Assessment
- Field completeness analysis.
- Missing-value detection.
- Empty-content auditing.
- Technical code coverage.
- Image availability assessment.
- Data normalization documentation.

### 7. Duplicate Product Audit
- Repeated product title identification.
- Technical code comparison.
- Price variation analysis.
- Inventory metadata comparison.
- Duplicate candidate classification.
- Dedicated duplicate audit CSV export.

## Statistical Methodology

The statistical analysis focuses on comparing product prices between two title-based groups:

- **Bosch in title**
- **No Bosch in title**

The analysis includes:

1. Descriptive statistics, including mean, median, standard deviation, quartiles, minimum, and maximum.
2. Mann–Whitney U tests for independent group comparisons.
3. Rank-biserial correlation for effect size estimation.
4. Sensitivity analysis after excluding suspicious 1,000 Toman prices.
5. Within-category comparisons for categories containing both groups.
6. Holm correction to control for multiple comparisons.

**Important methodological considerations:**

- Bosch classification is based on product title text and does not necessarily confirm the manufacturer's brand.
- Price comparisons use positive prices standardized to Toman.
- Prices of exactly 1,000 Toman are flagged for sensitivity analysis but are not automatically deleted from the original dataset.
- Repeated product titles are not automatically treated as duplicate products.
- Products with missing inventory information are classified separately rather than assumed to be available or unavailable.

## Technology Stack

| Area | Technologies |
|---|---|
| Data Analysis | Python |
| Data Processing | Pandas, NumPy |
| Statistical Analysis | SciPy |
| Interactive Dashboard | HTML, CSS, JavaScript |
| UI Design | shadcn/ui-inspired design |
| Development Environment | Jupyter Notebook, VS Code |
| Data Export | JSON, CSV |

The dashboard uses Vanilla JavaScript without React or external JavaScript frameworks.

## Project Structure

```text
ecommerce-customer-analysis/
│
├── data/
│   └── raw/
│       └── .gitkeep
│
├── dashboard/
│   ├── index.html
│   ├── styles.css
│   ├── app.js
│   └── data/
│       ├── dashboard_data.json
│       └── dashboard_data.js
│
├── notebooks/
│   └── 02_final_audit_and_statistics.ipynb
│
├── reports/
│   ├── FINAL_ANALYSIS_REPORT.md
│   ├── data_quality_audit.csv
│   ├── duplicate_title_audit.csv
│   ├── overall_price_tests.csv
│   └── within_category_price_tests.csv
│
├── scripts/
│   ├── sync_dashboard_data.py
│   └── validate_project.py
│
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation & Usage

### 1. Clone the Repository

```bash
git clone https://github.com/mr-amirasgari/ecommerce-customer-analysis.git

cd ecommerce-customer-analysis
```

### 2. Run the Dashboard

Open:

```text
dashboard/index.html
```

The dashboard uses the locally stored JavaScript data file and does not require a backend server.

Product images require an internet connection and accessible source image URLs.

### 3. Install Python Dependencies

Python 3.10 or newer is recommended.

```bash
pip install -r requirements.txt
```

### 4. Run the Analysis Notebook

Open the following notebook using Jupyter Notebook or VS Code:

```text
notebooks/02_final_audit_and_statistics.ipynb
```

Run the cells sequentially to reproduce the statistical analysis and data quality audits.

### 5. Validate the Project

From the project root:

```bash
python scripts/validate_project.py
```

This script checks dashboard data integrity, key KPI values, statistical test outputs, and duplicate audit results.

### 6. Synchronize Dashboard Data

If the dashboard JSON data is updated, regenerate its browser-compatible JavaScript version:

```bash
python scripts/sync_dashboard_data.py
```

## Data Availability

The raw source dataset is intentionally excluded from the GitHub repository.

The derived dashboard dataset is included so that the dashboard can run immediately after cloning.

To reproduce the complete raw-to-dashboard audit, place the original source file at:

```text
data/raw/output_clustered.json
```

The repository's `.gitignore` prevents accidental commits of the raw source data and local environment files.

## Project Scope & Limitations

This project analyzes a snapshot of a product catalog rather than a live e-commerce database.

Product prices, availability, and metadata may change over time. Therefore, the dashboard represents the dataset at its recorded extraction date and should not be interpreted as a real-time inventory or pricing system.

The analysis also distinguishes between observed product-title information and verified brand metadata to avoid overstating classification accuracy.

---

**Project:** E-commerce Product Catalog Analysis

**Dashboard:** HTML · CSS · Vanilla JavaScript

**Data Analysis:** Python · Pandas · NumPy · SciPy

**UI Design:** shadcn/ui-inspired · Zinc-inspired neutral theme

**Dataset Size:** 1,833 Product Records