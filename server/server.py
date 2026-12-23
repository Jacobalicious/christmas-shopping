"""Snowball Clash family server: saves, forts and attack recordings. Plain Python, one SQLite file.
GET /state?me=ben  POST /save {me, save}  POST /raid {me, to, stars, left, replay}  GET /replay?id=1
POST /reset {me}: that person starts from scratch (the old save stays in table old)
GET /tag?me=ben  POST /tag {me, url or null}: the own link of somebody's NFC tag"""
import json, os, sqlite3, threading, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import urlparse, parse_qs

NAMES = {'jacob', 'mom', 'dad', 'max', 'henry', 'makenna', 'jaden', 'ben', 'oriana'}
MAX_BODY, KEEP, PER_MIN = 700_000, 300, 120
SEASON = 3  # same as in game/tag.js: pages from before a reset can't send their old saves back
db = sqlite3.connect(os.environ.get('DB', 'snow.db'), check_same_thread=False)
db.executescript('''PRAGMA journal_mode=WAL;
create table if not exists saves(name text primary key, v integer, save text, at integer);
create table if not exists raids(id integer primary key autoincrement, by_ text, to_ text, stars integer, left_ integer, at integer, replay text);
create table if not exists resets(name text primary key, n integer);
create table if not exists old(name text, save text, at integer);''')
# in its own file, so a game reset does not wipe people's links
tags = sqlite3.connect(os.path.join(os.path.dirname(os.environ.get('DB', 'snow.db')), 'tags.db'), check_same_thread=False)
tags.execute('create table if not exists tags(name text primary key, url text)')
lock, seen = threading.Lock(), {}

class Bad(Exception): pass

def whole(x, lo, hi):
    if type(x) is not int or not lo <= x <= hi: raise Bad
    return x

def name(x):
    if not isinstance(x, str) or x not in NAMES: raise Bad
    return x

def resets(me):
    r = db.execute('select n from resets where name=?', (me,)).fetchone()
    return r[0] if r else 0

def state(q):
    me = name(q.get('me', [''])[0]); mine = None; forts = {}
    for n, s in db.execute('select name, save from saves'):
        s = json.loads(s)
        if n == me: mine = s
        if s.get('built') and isinstance(s.get('fort'), list): forts[n] = s['fort']
    raids = [dict(zip(('id', 'by', 'to', 'stars', 'left', 'at'), r)) for r in
             db.execute('select id, by_, to_, stars, left_, at from raids order by id desc limit 60')]
    return {'save': mine, 'forts': forts, 'raids': raids, 'reset': resets(me)}

def save(b):
    me, s = name(b.get('me')), b.get('save')
    if not isinstance(s, dict) or s.get('r', 0) != resets(me): raise Bad  # a phone from before a reset can't send its old save back
    v = whole(s.get('v'), 0, 10**9); t = json.dumps(s, separators=(',', ':'))
    if len(t) > 40_000 or not isinstance(s.get('fort'), list) or len(s['fort']) > 90: raise Bad
    # an older save never replaces a newer one
    db.execute('insert into saves values(?,?,?,?) on conflict(name) do update set v=excluded.v, save=excluded.save, at=excluded.at where excluded.v>=saves.v',
               (me, v, t, int(time.time()))); db.commit()
    return {'ok': 1}

def reset(b):
    me = name(b.get('me'))
    db.execute('insert into old select name, save, ? from saves where name=?', (int(time.time()), me))
    db.execute('delete from saves where name=?', (me,)); db.execute('delete from raids where to_=?', (me,))
    db.execute('insert into resets values(?,1) on conflict(name) do update set n=n+1', (me,)); db.commit()
    return {'ok': 1}

def raid(b):
    me, to, r = name(b.get('me')), name(b.get('to')), b.get('replay')
    if me == to or not isinstance(r, dict) or not isinstance(r.get('t'), list) or not isinstance(r.get('fort'), list) or len(r['t']) > 5: raise Bad
    c = db.execute('insert into raids(by_,to_,stars,left_,at,replay) values(?,?,?,?,?,?)',
                   (me, to, whole(b.get('stars'), 0, 3), whole(b.get('left'), 0, 5), int(time.time()), json.dumps(r, separators=(',', ':'))))
    db.execute('delete from raids where id<=?', (c.lastrowid - KEEP,)); db.commit()
    return {'id': c.lastrowid}

def replay(q):
    i = q.get('id', [''])[0]
    r = db.execute('select replay from raids where id=?', (int(i) if i.isdigit() and len(i) < 12 else 0,)).fetchone()
    if not r: raise Bad
    return json.loads(r[0])

def tag(q):
    r = tags.execute('select url from tags where name=?', (name(q.get('me', [''])[0]),)).fetchone()
    return {'url': r[0] if r else None}

def settag(b):
    me, u = name(b.get('me')), b.get('url')
    if u is None: tags.execute('delete from tags where name=?', (me,))
    else:
        if not isinstance(u, str) or len(u) > 600 or not u.isascii() or any(c <= ' ' for c in u): raise Bad
        p = urlparse(u)
        if p.scheme not in ('http', 'https') or '.' not in (p.hostname or '') or '@' in p.netloc: raise Bad
        tags.execute('insert or replace into tags values(?,?)', (me, u))
    tags.commit(); return {'ok': 1}

class H(BaseHTTPRequestHandler):
    timeout = 20
    def out(self, code, obj=None):
        d = json.dumps(obj or {}).encode(); self.send_response(code)
        for k, v in (('Access-Control-Allow-Origin', '*'), ('Content-Type', 'application/json'), ('Cache-Control', 'no-store'), ('Content-Length', str(len(d)))): self.send_header(k, v)
        self.end_headers(); self.wfile.write(d)
    def run(self, f, arg):
        who = self.headers.get('X-Forwarded-For', self.client_address[0]); m = int(time.time() // 60)
        try:
            with lock:
                if len(seen) > 5000: seen.clear()
                k = (who, m); seen[k] = seen.get(k, 0) + 1
                if seen[k] > PER_MIN: return self.out(429)
                r = f(arg)
            self.out(200, r)
        except (Bad, ValueError, TypeError, KeyError): self.out(400)
    def do_GET(self):
        u = urlparse(self.path); f = {'/state': state, '/replay': replay, '/tag': tag}.get(u.path)
        self.run(f, parse_qs(u.query)) if f else self.out(404)
    def do_POST(self):
        f = {'/save': save, '/raid': raid, '/reset': reset, '/tag': settag}.get(urlparse(self.path).path); n = self.headers.get('Content-Length', '')
        if not f: return self.out(404)
        if not n.isdigit() or int(n) > MAX_BODY: self.close_connection = True; return self.out(413)
        try: b = json.loads(self.rfile.read(int(n)))
        except ValueError: return self.out(400)
        self.run(f, b) if isinstance(b, dict) and b.get('season') == SEASON else self.out(400)
    def log_message(self, *a): pass

if __name__ == '__main__':
    ThreadingHTTPServer((os.environ.get('HOST', '127.0.0.1'), int(os.environ.get('PORT', 8791))), H).serve_forever()
