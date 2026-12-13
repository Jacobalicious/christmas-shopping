# Flatten a Bambu Studio system profile (resolve "inherits" + "include") so the CLI gets every setting.
# Run: python flatten_profile.py <machine|process|filament> "<profile name>" out.json
import json, sys, os
BBL = 'C:/Program Files/Bambu Studio/resources/profiles/BBL'
kind, name, out = sys.argv[1:4]
def load(n):
    d = json.load(open(f'{BBL}/{kind}/{n}.json', encoding='utf-8'))
    base = load(d['inherits']) if d.get('inherits') else {}
    for inc in d.get('include', []):
        base.update({k: v for k, v in load(inc).items() if k not in ('name', 'type', 'from', 'instantiation')})
    base.update(d)
    return base
d = load(name)
for k in ('inherits', 'include'):
    d.pop(k, None)
d['from'] = 'system'
json.dump(d, open(out, 'w', encoding='utf-8'), indent=1)
print(out, len(d), 'keys')
