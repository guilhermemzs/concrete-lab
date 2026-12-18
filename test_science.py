from io import BytesIO
import numpy as np
import pytest
import openpyxl
from sklearn.model_selection import GroupKFold
from science import original,split,regression,metrics
from app import headers,parse,models,predict,Input,info,training,valid


def test_integrity():
    d=original()
    assert d.shape==(1030,9) and np.isfinite(d).all()
    assert len(np.unique(d,axis=0))==1005
    assert d[:,8].mean()==pytest.approx(35.81783583)
    assert d[:,8].std(ddof=1)==pytest.approx(16.70567917)


def test_units_and_missing():
    row='1,2,,4,5,6,7,28,31'
    text=','.join(headers)+'\n'+row
    assert parse(text.encode(),'test.csv')[0][2] is None
    with pytest.raises(ValueError):
        parse(text.replace('MPa','psi').encode(),'test.csv')
    for age in (-1,0,1.5):
        assert not valid([1]*7+[age])
    wb=openpyxl.Workbook()
    wb.active.append(headers)
    wb.active.append([2]*9)
    buf=BytesIO()
    wb.save(buf)
    assert parse(buf.getvalue(),'file.xlsx')==[[2]*9]


def test_groups_scaling():
    d,g,a,b=split(original())
    assert set(g[a]).isdisjoint(g[b])
    for i,j in GroupKFold(5).split(d[a],groups=g[a]):
        assert set(g[a[i]]).isdisjoint(g[a[j]])
    assert np.array_equal(d[a],training)
    for pipe in models.values():
        np.testing.assert_allclose(pipe[0].mean_,d[a,:8].mean(0))
        assert pipe[0].n_samples_seen_==len(a)


@pytest.mark.parametrize("name",list(models))
def test_retrain(name):
    from sklearn.base import clone
    d,g,a,b=split(original())
    pipe=clone(models[name]).fit(d[a,:8],d[a,8])
    out=pipe.predict(d[b,:8])
    np.testing.assert_allclose(out,info['models'][name]['pred'],atol=1e-6)
    np.testing.assert_allclose(metrics(d[b,8],out.astype(float)),info['models'][name]['test'])
    query=Input(model=name,values=d[b[0],:8].tolist())
    assert predict(query)['value']==pytest.approx(out[0],abs=1e-5)


def test_metrics_regression():
    np.testing.assert_allclose(metrics([1,3],[1,2]),[.5,np.sqrt(.5),.5])
    data=[[i,i*i,4+2*i+3*i*i] for i in range(10)]
    np.testing.assert_allclose(regression(data,[0,1],2)['beta'],[4,2,3])
    assert regression(data[:2],[0,1],2) is None
