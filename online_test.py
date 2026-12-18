"""Compare a deployed backend to the locally trained benchmark, using only public UCI data."""
import os
import io
import httpx
import numpy as np
import openpyxl
from app import models, headers, original, regression

url=os.environ['LAB_URL']
with httpx.Client(base_url=url, timeout=60, follow_redirects=True) as client:
    resp=client.get('/api/data')
    print(resp.status_code,resp.text[:110])
    resp.raise_for_status()
    data=resp.json()
    np.testing.assert_allclose(data['rows'],original())
    for model,pipeline in models.items():
        for row in original()[[0,128,901],:8]:
            res=client.post('/api/predict',json={'values':row.tolist(),'model':model})
            res.raise_for_status()
            np.testing.assert_allclose(res.json()['value'],pipeline.predict([row])[0],rtol=1e-5)
        print(model,'OK')
    args=dict(rows=data['rows'],features=list(range(8)),target=8,interaction=3)
    result=client.post('/api/ols',json=args)
    result.raise_for_status()
    np.testing.assert_allclose(result.json()['beta'],regression(**args)['beta'],rtol=1e-6)
    wb=openpyxl.Workbook()
    wb.active.append(headers)
    wb.active.append(data['rows'][0])
    buf=io.BytesIO()
    wb.save(buf)
    resp=client.post('/api/import',files={'file':('sheet.xlsx',buf.getvalue())})
    resp.raise_for_status()
    np.testing.assert_allclose(resp.json()[0],data['rows'][0])
    assert client.post('/api/predict',json={'values':[-2]*8,'model':model}).status_code==422
    print('OLS, Excel, invalid inputs OK')
