import subprocess
def sh(c, d): return subprocess.run(c, shell=True, cwd=d, capture_output=True, text=True)
TASKS = {
 'bugfix': ("The unit tests (python3 -m unittest) have a failure. Find and fix the bug in the library code; do not modify tests.",
            lambda d, a: sh('python3 -m unittest -q 2>&1', d).returncode == 0 and sh('git diff --quiet -- tests', d).returncode == 0),
 'logs':   ("In logs/app.log, what caused the first ERROR? Give the exception type and the host involved.",
            lambda d, a: 'ConnectionResetError' in a and 'pay-gw-03' in a),
 'lookup': ("What regex does the email validator use, and in which file and line is it defined?",
            lambda d, a: '[a-z]{2,24}' in a and 'validators.py' in a),
 'feature':("Add a --verbose flag to the shopkit CLI (shopkit/cli.py) that prints 'verbose mode' to stderr when set. Keep existing behaviour.",
            lambda d, a: 'verbose mode' in sh('python3 -m shopkit.cli 10 --verbose', d).stderr and sh('python3 -m shopkit.cli 10', d).stdout.strip() == '0.0' and not sh('python3 -m shopkit.cli 10', d).stderr),
 'overview':("Briefly: what does this project do, and what are its main modules?",
            lambda d, a: 'pricing' in a.lower() and 'validat' in a.lower()),
}
