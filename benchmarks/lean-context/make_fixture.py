"""Generate a deterministic test project: python3 make_fixture.py DEST"""
import os, random, sys
d = sys.argv[1]; r = random.Random(42)
for p in ['shopkit', 'tests', 'logs']: os.makedirs(f'{d}/{p}', exist_ok=True)
def w(p, s): open(f'{d}/{p}', 'w').write(s)

def filler(prefix, n):
    out = []
    for i in range(n):
        a, b = r.randint(2, 99), r.randint(2, 99)
        out.append(f'''
def {prefix}_{i}(value, factor={a}):
    """Helper {i}: scale and offset a {prefix} value."""
    if value is None:
        return {b}
    result = value * factor + {b}
    if result > {a * 100}:
        result = result % {b}
    return round(result, 2)
''')
    return ''.join(out)

w('shopkit/__init__.py', '"""shopkit: tiny e-commerce pricing and validation toolkit."""\n')
w('shopkit/pricing.py', '"""Pricing rules for carts."""\n' + filler('price_rule', 70) + '''

def apply_discount(price, percent):
    """Return price reduced by `percent` percent, rounded to cents."""
    if not 0 <= percent <= 100:
        raise ValueError("percent must be 0..100")
    return round(price * percent / 100, 2)
''' + filler('tax_rule', 70) + '''

def cart_total(items, percent=0):
    return apply_discount(sum(p * q for p, q in items), percent)
''')
w('shopkit/validators.py', '"""Input validators."""\nimport re\n' + filler('check_field', 40) + r'''

EMAIL_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(\.[A-Za-z0-9-]+)*\.[a-z]{2,24}$")

def validate_email(addr):
    return bool(EMAIL_RE.match(addr or ""))
''' + filler('check_extra', 30))
w('shopkit/cli.py', '''import argparse
from shopkit.pricing import cart_total

def main(argv=None):
    ap = argparse.ArgumentParser(prog="shopkit")
    ap.add_argument("prices", nargs="+", type=float)
    ap.add_argument("--discount", type=float, default=0)
    args = ap.parse_args(argv)
    print(cart_total([(p, 1) for p in args.prices], args.discount))

if __name__ == "__main__":
    main()
''')
w('tests/__init__.py', '')
w('tests/test_pricing.py', '''import unittest
from shopkit.pricing import apply_discount, cart_total
from shopkit.validators import validate_email

class T(unittest.TestCase):
    def test_no_discount(self): self.assertEqual(apply_discount(50, 0), 50)
    def test_discount(self): self.assertEqual(apply_discount(80, 25), 60)
    def test_cart(self): self.assertEqual(cart_total([(10, 2), (5, 1)], 10), 22.5)
    def test_email(self): self.assertTrue(validate_email("a@b.co"))
''')
w('README.md', '# shopkit\n\nInternal toolkit.\n')
lines = []
for i in range(9000):
    ts = f'2026-10-0{1 + i // 2000} 12:{(i // 60) % 60:02d}:{i % 60:02d}'
    if i == 6137:
        lines += [f'{ts} ERROR checkout.payment order=88213 payment capture failed',
                  'Traceback (most recent call last):',
                  '  File "shopkit/gateway.py", line 88, in capture',
                  '    resp = session.post(url, timeout=5)',
                  'ConnectionResetError: [Errno 104] peer reset by host pay-gw-03.internal after retries=3']
    elif i == 7500:
        lines.append(f'{ts} ERROR checkout.email order=90001 smtp quota exceeded')
    else:
        lines.append(f'{ts} INFO {r.choice(["cart","search","auth","checkout"])} req={r.randint(10**5,10**6)} status=200 ms={r.randint(3,400)}')
w('logs/app.log', '\n'.join(lines) + '\n')
os.system(f'cd {d} && git init -q && git add -A && git -c user.email=b@b -c user.name=b commit -qm init')
