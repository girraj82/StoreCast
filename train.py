import json, zipfile
import numpy as np
import pandas as pd
import xgboost as xgb

archive = zipfile.ZipFile("atmadja.zip")
def read(name):
    return pd.read_csv(archive.open(name + ".csv"))

sales, test = read("sales_train"), read("test")
assert len(sales)==2935849 and len(test)==214200
assert sales.date_block_num.nunique()==34
test = test.sort_values(["shop_id","item_id"])
shops, items = [np.unique(test[k]) for k in ["shop_id","item_id"]]
S,I = len(shops),len(items)
assert (S,I)==(42,5100) and not test.duplicated(["shop_id","item_id"]).any()
meta = read("items").set_index("item_id").loc[items]
names = read("shops").set_index("shop_id").loc[shops]
monthly = sales.groupby(["shop_id","item_id","date_block_num"]).item_cnt_day.sum().unstack()
y = monthly.reindex(pd.MultiIndex.from_product([shops,items])).fillna(0).to_numpy('f').clip(0,20)
del monthly,sales
print("Monthly panel",y.shape,flush=True)

def features(t):
    past=y[:,:t]
    grid=past.reshape(S,I,t)
    return np.column_stack([test.shop_id,test.item_id,np.tile(meta.item_category_id,S),
        np.full(len(y),t%12),*[past[:,-k] for k in (1,2,3,6,12)],
        past[:,-3:].mean(1),past[:,-12:].mean(1),
        np.tile(grid[:,:,-1].mean(0),S),np.tile(grid[:,:,-3:].mean((0,2)),S),
        np.repeat(grid[:,:,-1].mean(1),I)]).astype('f')

X=np.concatenate([features(t) for t in range(12,34)])
Y=y[:,12:34].T.flatten()
n=len(y)
def fit(end):
    return xgb.train(dict(max_depth=7,learning_rate=.09,tree_method='hist',nthread=4,seed=42,
                          objective='reg:squarederror'),xgb.QuantileDMatrix(X[:end],Y[:end],nthread=4),120)
valid=fit(-n).inplace_predict(X[-n:]).clip(0,20)
def rmse(p):
    return float(np.sqrt(np.mean((p-y[:,33])**2)))
print("October RMSE",rmse(valid),"baseline",rmse(y[:,32]),flush=True)
final=fit(len(Y))
pred=final.inplace_predict(features(34)).clip(0,20)
assert np.isfinite(pred).all()
final.save_model("storecast.ubj")
test.assign(item_cnt_month=pred).sort_values("ID").to_csv("submission.csv",columns=["ID","item_cnt_month"],index=False)
data=dict(shops=list(zip(shops.tolist(),names.shop_name)),items=list(zip(items.tolist(),meta.item_name)),
          actual=y[:,22:].astype(int).tolist(),valid=valid.astype(float).round(6).tolist(),
          pred=pred.astype(float).round(6).tolist(),score=rmse(valid),baseline=rmse(y[:,32]))
with open("sales.js","w",encoding="utf8") as f:
    f.write("const sales="+json.dumps(data,ensure_ascii=False,separators=(',',':')))
print("Saved",len(pred),"forecasts")

