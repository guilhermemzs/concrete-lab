"""Rebuild the fixed UCI benchmark with python science.py."""
import hashlib
from pathlib import Path
import joblib
import numpy as np
import xlrd
from scipy.spatial import cKDTree
from scipy.sparse.csgraph import connected_components
from sklearn.model_selection import GroupShuffleSplit, GroupKFold, cross_validate
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.dummy import DummyRegressor
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.inspection import permutation_importance
from sklearn.metrics import mean_absolute_error, root_mean_squared_error, r2_score
from xgboost import XGBRegressor

SEED = 42
FILE = Path('data/Concrete_Data.xls')
CACHE = Path('benchmark.joblib')
TOL = [5,5,5,3,0.5,10,10]


def original():
    assert hashlib.sha256(FILE.read_bytes()).hexdigest() == '710076c66b9ca3f8050e7942f3dcbdbe04013534daeb0077ffd3079a52d8e0c4'.replace(' ', '')
    sheet = xlrd.open_workbook(str(FILE)).sheet_by_index(0)
    return np.array([sheet.row_values(i) for i in range(1,sheet.nrows)])


def split(data):
    unique = np.unique(data,axis=0)
    tree = cKDTree(unique[:,:7]/TOL)
    graph = tree.sparse_distance_matrix(tree,1.0000001,p=np.inf,output_type='coo_matrix')
    _, groups = connected_components(graph,directed=False)
    train,test = next(GroupShuffleSplit(n_splits=1,test_size=.2,random_state=SEED).split(unique,groups=groups))
    return unique,groups,train,test


def metrics(y,p):
    return [mean_absolute_error(y,p),root_mean_squared_error(y,p),r2_score(y,p)]


def train_all():
    d,g,a,b = split(original())
    x,y = d[a,:8],d[a,8]
    folds = list(GroupKFold(5).split(x,y,g[a]))
    scores = ['neg_mean_absolute_error','neg_root_mean_squared_error','r2']
    models = {'Dummy Regressor':DummyRegressor(), 'Linear Regression':LinearRegression(),
              'Random Forest':RandomForestRegressor(n_estimators=200,random_state=SEED,n_jobs=2),
              'Gradient Boosting':GradientBoostingRegressor(n_estimators=250,learning_rate=.05,random_state=SEED),
              'XGBoost':XGBRegressor(n_estimators=220,max_depth=4,learning_rate=.06,random_state=SEED,n_jobs=2)}
    results = {}
    for name,model in models.items():
        pipe = make_pipeline(StandardScaler(),model)
        cv = cross_validate(pipe,x,y,cv=folds,scoring=scores)
        pipe.fit(x,y)
        models[name] = pipe
        results[name] = dict(cv=[cv['test_'+k].mean()*s for k,s in zip(scores,[-1,-1,1])],
                             params=str(model.get_params()))
    for name,pipe in models.items():
        pred = pipe.predict(d[b,:8]).astype(float)
        importance = permutation_importance(pipe,d[b,:8],d[b,8],scoring=scores[1],n_repeats=8,random_state=SEED)
        results[name].update(pred=pred.tolist(),test=metrics(d[b,8],pred),importance=importance.importances_mean.tolist())
        print(name,results[name]['cv'],results[name]['test'])
    info = dict(models=results,observed=d[b,8].tolist(),groups=len(set(g)),train=len(a),
                bounds=np.array([x.min(0),x.max(0)]).T.tolist())
    joblib.dump((models,info,d[a]),CACHE,compress=3)


def regression(rows,features,target,interaction=None):
    data = np.asarray(rows,float)
    x = data[:,features]
    if interaction is not None:
        x = np.column_stack([x,data[:,4]*data[:,interaction]])
    x = np.column_stack([np.ones(len(data)),x])
    y = data[:,target]
    coef,_,rank,_ = np.linalg.lstsq(x,y,rcond=None)
    if len(y)<=len(coef) or rank<len(coef) or not np.ptp(y):
        return None
    return dict(beta=coef.tolist(),r2=r2_score(y,x@coef))


if __name__ == '__main__':
    train_all()
