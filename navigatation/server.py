import http.server
import socketserver
import threading
import time
import webbrowser

PORT = 8000
URL = f"http://localhost:{PORT}/index.html"


class Handler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        super().end_headers()


def open_browser():
    time.sleep(1.0)
    webbrowser.open(URL)


def main():
    with socketserver.TCPServer(("", PORT), Handler) as httpd:
        print(f"Server running at {URL}")
        print("Press Ctrl+C to stop.")
        threading.Thread(target=open_browser, daemon=True).start()
        httpd.serve_forever()


if __name__ == "__main__":
    main()
