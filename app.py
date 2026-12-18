import csv
import os
import io
import zipfile
import openpyxl
import xlrd
import joblib
import numpy as np
from fastapi import FastAPI, UploadFile, HTTPException
from fastapi.staticfiles import StaticFiles
from starlette.middleware.trustedhost import TrustedHostMiddleware
from pydantic import BaseModel, Field, FiniteFloat
from science import CACHE, original, regression, train_all

if not CACHE.exists():
    train_all()
models, info, training = joblib.load(CACHE)
app = FastAPI(docs_url=None,redoc_url=None,openapi_url=None)
if not os.getenv('VERCEL'):
    app.add_middleware(TrustedHostMiddleware,allowed_hosts=['localhost','127.0.0.1','testserver'])

from fastapi.responses import Response

@app.middleware("http")
async def request_limit(request, call_next):
    if request.method == 'POST':
        size=request.headers.get("content-length","")
        if not size.isdigit() or len(size)>9 or int(size)>3000000:
            return Response(status_code=413)
    response=await call_next(request)
    response.headers["Cache-Control"]="no-store"
    return response
headers = [s+' (kg/m³)' for s in ['Cement','Slag','Fly ash','Water','Superplasticizer','Coarse aggregate','Fine aggregate']]+['Age (days)','Strength (MPa)']


@app.get('/api/data')
def data():
    return dict(rows=original().tolist(), headers=headers, info=info)


def valid(row):
    return all(0<=v<=1e6 for v in row if v is not None) and (
        row[7] is None or (row[7]>=1 and float(row[7]).is_integer()))


def parse(raw,name):
    stream = io.BytesIO(raw)
    if name.endswith('.xlsx'):
        with zipfile.ZipFile(stream) as z:
            if sum(f.file_size for f in z.infolist())>=16000000: raise ValueError("archive")
        book = openpyxl.load_workbook(stream,read_only=True,keep_links=False)
        rows = iter(book.worksheets[0].values)
    elif name.endswith('.xls'):
        sheet = xlrd.open_workbook(file_contents=raw).sheet_by_index(0)
        rows = (sheet.row_values(i) for i in range(sheet.nrows))
    else:
        text = raw.decode('utf-8-sig')
        rows = csv.reader(io.StringIO(text),delimiter=';' if ';' in text.splitlines()[0] else ',')
    if list(next(rows))!=headers:
        raise ValueError('units')
    out = []
    for r in rows:
        values = [None if v in ('',None) else float(str(v).replace(',','.')) for v in r]
        if len(values)!=9 or not valid(values) or len(out)>=10000:
            raise ValueError('row')
        out.append(values)
    if not out:
        raise ValueError('empty')
    return out


@app.post('/api/import')
def ingest(file:UploadFile):
    try:
        raw = file.file.read(2000001)
        if len(raw)>2000000:
            raise ValueError()
        return parse(raw,file.filename.lower())
    except Exception:
        raise HTTPException(422,'Invalid table')


class Query(BaseModel):
    rows:list[list[FiniteFloat]] = Field(min_length=1,max_length=10000)
    features:list[int] = Field(min_length=1,max_length=8)
    target:int
    interaction:int|None = None


@app.post('/api/ols')
def fit(q:Query):
    if (any(len(r)!=9 or not valid(r) for r in q.rows) or q.target in q.features
            or not set([*q.features,q.target,q.interaction or 0])<=set(range(9))):
        raise HTTPException(422)
    return regression(q.rows,q.features,q.target,q.interaction)


class Input(BaseModel):
    model:str
    values:list[FiniteFloat] = Field(min_length=8,max_length=8)


@app.post('/api/predict')
def predict(q:Input):
    if q.model not in models or not valid(q.values):
        raise HTTPException(422)
    dist = np.linalg.norm((training[:,:8]-q.values)/training[:,:8].std(axis=0),axis=1)
    ids = dist.argsort()[:5]
    return dict(value=float(models[q.model].predict([q.values])[0]),
                neighbors=training[ids].tolist(),distance=dist[ids].tolist())


if not os.getenv('VERCEL'):
    app.mount('/', StaticFiles(directory='dist',html=True,check_dir=False))
