"""Start Scrl Studio using only the Python standard library."""
import functools
import http.server
from pathlib import Path
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent / "dist"


def main():
    if not (ROOT / "index.html").is_file():
        raise SystemExit("Extract the entire project folder before starting.")
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    for port in range(8080, 8091):
        try:
            server = http.server.ThreadingHTTPServer(("127.0.0.1", port), handler)
            break
        except OSError:
            continue
    else:
        raise SystemExit("No free local port in 8080-8090. Close another local server and retry.")
    url = f"http://127.0.0.1:{port}/"
    print(f"Scrl Studio is running at {url}", flush=True)
    print("Press Ctrl+C in this window to stop.", flush=True)
    if port != 8080:
        print("Using a different port. Browser drafts are stored separately for each port.")
    threading.Timer(0.4, webbrowser.open, args=[url]).start()
    with server:
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    main()
