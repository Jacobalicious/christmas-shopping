"""Snowball Clash family server: saves, forts and attack recordings. Plain Python, one SQLite file.
GET /state?me=ben  POST /save {me, save}  POST /raid {me, to, stars, left, replay}  GET /replay?id=1
POST /reset {me}: that person starts from scratch (the old save stays in table old)
GET /tag?me=ben  POST /tag {me, url or null}: the own link of somebody's NFC tag
Who you are = the secret key in your link (table keys). Everything needs one; the admin key counts for everybody.
GET /who?key=  GET /links (admin)  POST /newkey {me} (admin): the old link of that person stops working"""
import json, os, secrets, sqlite3, threading, time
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
create table if not exists old(name text, save text, at integer);
create table if not exists forts(name text primary key, n integer, fort text);
create table if not exists crown(name text primary key, since integer, best integer);
create table if not exists stars(by_ text, to_ text, n integer, fort integer, primary key(by_, to_));''')
# forts: which version of their fort somebody is on. stars: the best attack on the newest version you tried; they only count while that is still the fort.
if not db.execute('select 1 from forts').fetchone():  # first start with the leaderboard: everybody keeps the stars they had
    for n, s in db.execute('select name, save from saves').fetchall():
        s = json.loads(s)
        if s.get('built'): db.execute('insert into forts values(?,0,?)', (n, json.dumps(s['fort'])))
        for k, v in (s.get('stars') or {}).items():
            if k in NAMES and v in (1, 2, 3): db.execute('insert into stars values(?,?,?,0)', (n, k, v))
    db.execute('insert or ignore into stars select by_, to_, 0, 0 from raids group by by_, to_'); db.commit()
# in its own file, so a game reset does not wipe people's links
tags = sqlite3.connect(os.path.join(os.path.dirname(os.environ.get('DB', 'snow.db')), 'tags.db'), check_same_thread=False)
tags.execute('create table if not exists tags(name text primary key, url text)')
# the secret links, also in their own file. Made here on the first start, never in the (public) repo
keys = sqlite3.connect(os.path.join(os.path.dirname(os.environ.get('DB', 'snow.db')), 'keys.db'), check_same_thread=False)
keys.execute('create table if not exists keys(name text primary key, key text unique)')
def newkey(who):
    keys.execute('insert or replace into keys values(?,?)', (who, ''.join(secrets.choice('abcdefghjkmnpqrstuvwxyz23456789') for _ in range(12)))); keys.commit()
for n in sorted(NAMES) + ['admin']:
    if not keys.execute('select 1 from keys where name=?', (n,)).fetchone(): newkey(n)
lock, seen = threading.Lock(), {}

class Bad(Exception): pass

def whole(x, lo, hi):
    if type(x) is not int or not lo <= x <= hi: raise Bad
    return x

def name(x):
    if not isinstance(x, str) or x not in NAMES: raise Bad
    return x

def owner(key):
    r = keys.execute('select name from keys where key=?', (key,)).fetchone() if isinstance(key, str) else None
    if not r: raise Bad
    return r[0]

def allow(key, me):  # is this link the one of that person (or the admin's)?
    o = owner(key)
    if o != 'admin' and o != me: raise Bad
    return me

def qkey(q): return q.get('key', [''])[0]

def resets(me):
    r = db.execute('select n from resets where name=?', (me,)).fetchone()
    return r[0] if r else 0

def version(who):
    r = db.execute('select n from forts where name=?', (who,)).fetchone()
    return r[0] if r else 0

def same(a, b):  # the same pieces in the same places? Pieces settle a little every time the builder is opened, that is no change
    b = list(b)
    if len(a) != len(b): return False
    for p in a:
        q = next((q for q in b if q.get('k') == p.get('k') and q.get('m') == p.get('m') and abs(q['x'] - p['x']) < 25 and abs(q['y'] - p['y']) < 25 and abs(q['a'] - p['a']) < .3), None)
        if q is None: return False
        b.remove(q)
    return True

def newfort(who, fort):
    r = db.execute('select fort from forts where name=?', (who,)).fetchone()
    if r and r[0] and fort and same(fort, json.loads(r[0])): return
    db.execute('insert into forts values(?,1,?) on conflict(name) do update set n=n+1, fort=excluded.fort', (who, json.dumps(fort) if fort else None))

def crown(board, me):  # how many days in a row somebody has been first on the leaderboard (their record). First together counts too
    now = int(time.time()); st = {n: sum(s.values()) for n, s in board.items()}; top = max(st.values(), default=0)
    for n in NAMES:
        r = db.execute('select since, best from crown where name=?', (n,)).fetchone(); first = top > 0 and st.get(n) == top
        if first and not r: db.execute('insert into crown values(?,?,0)', (n, now))
        elif first and r[0] is None: db.execute('update crown set since=? where name=?', (now, n))
        elif r and r[0] is not None and (not first or now - r[0] > r[1] + 60): db.execute('update crown set best=max(best,?), since=? where name=?', (now - r[0], r[0] if first else None, n))
    db.commit(); r = db.execute('select best from crown where name=?', (me,)).fetchone()
    return round(r[0] / 86400, 2) if r else 0

def state(q):
    me = allow(qkey(q), name(q.get('me', [''])[0])); mine = None; forts = {}; looks = {}
    for n, s in db.execute('select name, save from saves'):
        s = json.loads(s)
        if n == me: mine = s
        if s.get('built') and isinstance(s.get('fort'), list): forts[n] = s['fort']
        if isinstance(s.get('look'), dict): looks[n] = s['look']
    raids = [dict(zip(('id', 'by', 'to', 'stars', 'left', 'at'), r)) for r in
             db.execute('select id, by_, to_, stars, left_, at from raids order by id desc limit 60')]
    vers = dict(db.execute('select name, n from forts')); board, tried = {}, {}
    for by, to, n, f in db.execute('select by_, to_, n, fort from stars'):
        if n and f == vers.get(to, 0): board.setdefault(by, {})[to] = n
        if by == me: tried[to] = f
    return {'looks': looks, 'crown': crown(board, me), 'save': mine, 'forts': forts, 'raids': raids, 'reset': resets(me), 'vers': vers, 'board': board, 'tried': tried}

def save(b):
    me, s = allow(b.get('key'), name(b.get('me'))), b.get('save')
    if not isinstance(s, dict) or s.get('r', 0) != resets(me): raise Bad  # a phone from before a reset can't send its old save back
    v = whole(s.get('v'), 0, 10**9); t = json.dumps(s, separators=(',', ':'))
    if len(t) > 40_000 or not isinstance(s.get('fort'), list) or len(s['fort']) > 90: raise Bad
    # an older save never replaces a newer one
    c = db.execute('insert into saves values(?,?,?,?) on conflict(name) do update set v=excluded.v, save=excluded.save, at=excluded.at where excluded.v>=saves.v',
                   (me, v, t, int(time.time())))
    try:
        if c.rowcount and s.get('built'): newfort(me, s['fort'])
    except (TypeError, KeyError, AttributeError): db.rollback(); raise Bad
    db.commit()
    return {'ok': 1}

def reset(b):
    allow(b.get('key'), 'admin'); me = name(b.get('me'))
    db.execute('insert into old select name, save, ? from saves where name=?', (int(time.time()), me))
    db.execute('delete from saves where name=?', (me,)); db.execute('delete from raids where to_=?', (me,))
    db.execute('delete from stars where by_=?', (me,)); db.execute('delete from crown where name=?', (me,)); newfort(me, None)
    db.execute('insert into resets values(?,1) on conflict(name) do update set n=n+1', (me,)); db.commit()
    return {'ok': 1}

def raid(b):
    me, to, r = allow(b.get('key'), name(b.get('me'))), name(b.get('to')), b.get('replay')
    if me == to or not isinstance(r, dict) or not isinstance(r.get('t'), list) or not isinstance(r.get('fort'), list) or len(r['t']) > 5: raise Bad
    st, now = whole(b.get('stars'), 0, 3), version(to); f = whole(b.get('fv', now), 0, now)  # fv = the version of the fort that was attacked
    c = db.execute('insert into raids(by_,to_,stars,left_,at,replay) values(?,?,?,?,?,?)',
                   (me, to, st, whole(b.get('left'), 0, 5), int(time.time()), json.dumps(r, separators=(',', ':'))))
    db.execute('''insert into stars values(?,?,?,?) on conflict(by_,to_) do update set
        n=case when excluded.fort>fort then excluded.n else max(n,excluded.n) end, fort=excluded.fort where excluded.fort>=fort''', (me, to, st, f))
    db.execute('delete from raids where id<=?', (c.lastrowid - KEEP,)); db.commit()
    return {'id': c.lastrowid}

def replay(q):
    owner(qkey(q))
    i = q.get('id', [''])[0]
    r = db.execute('select replay from raids where id=?', (int(i) if i.isdigit() and len(i) < 12 else 0,)).fetchone()
    if not r: raise Bad
    return json.loads(r[0])

def tag(q):
    r = tags.execute('select url from tags where name=?', (allow(qkey(q), name(q.get('me', [''])[0])),)).fetchone()
    return {'url': r[0] if r else None}

def settag(b):
    me, u = allow(b.get('key'), name(b.get('me'))), b.get('url')
    if u is None: tags.execute('delete from tags where name=?', (me,))
    else:
        if not isinstance(u, str) or len(u) > 600 or not u.isascii() or any(c <= ' ' for c in u): raise Bad
        p = urlparse(u)
        if p.scheme not in ('http', 'https') or '.' not in (p.hostname or '') or '@' in p.netloc: raise Bad
        tags.execute('insert or replace into tags values(?,?)', (me, u))
    tags.commit(); return {'ok': 1}

def who(q):
    n = owner(qkey(q)); r = tags.execute('select url from tags where name=?', (n,)).fetchone()
    return {'name': n, 'url': r[0] if r else None}

def links(q):
    allow(qkey(q), 'admin'); u = dict(tags.execute('select name, url from tags'))
    return {'links': {n: {'key': k, 'url': u.get(n)} for n, k in keys.execute('select name, key from keys') if n != 'admin'}}

def relink(b):
    allow(b.get('key'), 'admin'); newkey(name(b.get('me'))); return {'ok': 1}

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
        u = urlparse(self.path); f = {'/state': state, '/replay': replay, '/tag': tag, '/who': who, '/links': links}.get(u.path)
        self.run(f, parse_qs(u.query)) if f else self.out(404)
    def do_POST(self):
        f = {'/save': save, '/raid': raid, '/reset': reset, '/tag': settag, '/newkey': relink}.get(urlparse(self.path).path); n = self.headers.get('Content-Length', '')
        if not f: return self.out(404)
        if not n.isdigit() or int(n) > MAX_BODY: self.close_connection = True; return self.out(413)
        try: b = json.loads(self.rfile.read(int(n)))
        except ValueError: return self.out(400)
        self.run(f, b) if isinstance(b, dict) and b.get('season') == SEASON else self.out(400)
    def log_message(self, *a): pass

if __name__ == '__main__':
    ThreadingHTTPServer((os.environ.get('HOST', '127.0.0.1'), int(os.environ.get('PORT', 8791))), H).serve_forever()
