import urllib.request
import webbrowser
import threading
import time
import uvicorn

url='http://127.0.0.1:8765/'


def available():
    try:
        with urllib.request.urlopen(url,timeout=2) as r:
            return b'Concrete Lab' in r.read()
    except OSError:
        return False


def show():
    for _ in range(180):
        if available():
            webbrowser.open(url)
            return
        time.sleep(1)


if __name__=='__main__':
    if available():
        webbrowser.open(url)
    else:
        threading.Thread(target=show,daemon=True).start()
        uvicorn.run('app:app',host='127.0.0.1',port=8765)
