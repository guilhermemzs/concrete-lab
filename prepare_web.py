"""Build an allowlisted Vercel source folder after npm run build."""
from pathlib import Path
from shutil import copyfile, copytree
import json

root = Path('.release/concrete-lab')
for folder in ['api','data','public']:
    (root/folder).mkdir(parents=True,exist_ok=True)
copytree('dist',root/'public',dirs_exist_ok=True)
copytree('licenses',root/'public/licenses',dirs_exist_ok=True)
for item in ['science.py','data/Concrete_Data.xls','benchmark.joblib']:
    copyfile(item,root/item)
copyfile('app.py',root/'api/index.py')
(root/'requirements.txt').write_text("""numpy==2.2.6
scipy==1.15.3
scikit-learn==1.7.2
joblib==1.6.0
fastapi==0.119.1
xlrd==2.0.2
openpyxl==3.1.5
python-multipart==0.0.26
defusedxml==0.7.1
xgboost-cpu==3.0.5
""")
(root/'.python-version').write_text('3.12')
(root/'vercel.json').write_text(json.dumps({
    'framework':None,
    'outputDirectory':'public',
    'functions':{'api/index.py':{'includeFiles':'{data/Concrete_Data.xls,benchmark.joblib,science.py}','maxDuration':60}},
    'rewrites':[{'source':'/api/:path*','destination':'/api/index'}],
    'headers':[{'source':'/(.*)','headers':[
        {'key':'X-Content-Type-Options','value':'nosniff'},
        {'key':'X-Frame-Options','value':'DENY'},
        {'key':'Referrer-Policy','value':'strict-origin-when-cross-origin'}]}]
},indent=2))
