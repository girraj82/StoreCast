# StoreCast | Multi-store sales forecasting

Open **index.html** locally to explore November 2015 demand for 42 shops and 5,100 items. Filter by English name or ID. The table shows the 20 highest matching forecasts. CSV export includes every matching pair. The dashboard reads precomputed XGBoost predictions from sales.js and requires no server.

## Results

October 2015 RMSE was **0.8772** versus **1.0843** for repeating September counts, a 19.1% reduction. This is a local holdout on the November assortment, not a Kaggle leaderboard score. November labels are unavailable. The original [notebook](analysis.ipynb) used a different panel and feature set. Its saved learning curve is preserved separately in Model performance.

## Data and method

The [1C competition](https://www.kaggle.com/competitions/competitive-data-science-predict-future-sales/data) direct download required authentication. All six files from [atmadja](https://www.kaggle.com/datasets/atmadja/predict-future-sales) matched the [ameliadhea copy](https://www.kaggle.com/datasets/ameliadhea/competitive-data-science-predict-future-sales) byte for byte. The training file contains 2,935,849 daily records from January 2013 through October 2015.

For each November test pair, sum net units per month, fill absent months with zero and clip to [0,20]. Missing entries may reflect unavailable products. Using the November assortment for earlier periods limits generalization. Inputs include shop, item and category IDs, calendar month, sales lags of 1, 2, 3, 6 and 12 months, trailing averages and prior shop and product means. No current-month price or sales inputs are used.

After 12 months of history, fit 120 depth-7 trees on January 2014 through September 2015, predict October, then refit through October to predict November. Predictions are clipped to [0,20]. The final booster is storecast.ubj. submission.csv follows Kaggle ID order. No submission was sent.

## Reproduce from this directory (Python 3.12, Windows)

```powershell
curl.exe -fSL https://www.kaggle.com/api/v1/datasets/download/atmadja/predict-future-sales -o atmadja.zip
python -m venv .venv
.venv/Scripts/python.exe -m pip install -r requirements.txt
.venv/Scripts/python.exe train.py
node test.js
```

The raw archives are excluded from the portfolio package. Review dataset terms before public redistribution. The archived notebook is for reference only and contains separate Kaggle submission commands.


English product names come from the [DeepDiveLM Kaggle translation](https://www.kaggle.com/datasets/deepdivelm/predict-future-sales-eng-translation), with selected title corrections. Store labels are manually translated. Some catalog wording is approximate. To rebuild labels.js, download the translation archive as deep.zip and run labels.py.
