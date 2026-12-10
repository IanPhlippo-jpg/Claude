# Testserver voor de kiezer: statische bestanden (no-store) plus POST /opslaan/<naam> om een canvasbeeld (dataURL) te bewaren.
# Gebruik: python testserver.py <kiezer3d-map> <map-voor-beelden>  (poort 8764)
import http.server, base64, os, sys
ROOT = sys.argv[1]; UIT = sys.argv[2]; os.makedirs(UIT, exist_ok=True)
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def do_POST(s):
        naam = os.path.basename(s.path.split('/opslaan/')[-1])
        data = s.rfile.read(int(s.headers['Content-Length'])).decode()
        open(os.path.join(UIT, naam), 'wb').write(base64.b64decode(data.split(',', 1)[1]))
        s.send_response(200); s.end_headers(); s.wfile.write(b'ok')
    def end_headers(s):
        s.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(s, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8764), H).serve_forever()
