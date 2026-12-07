// v1.8 sign-up rules. The database enforces the same username rules (private.username_problem, same word lists
// from nameRules.json); this copy gives instant feedback in the form.
import rules from "./nameRules.json" with { type: "json" };

export type NameProblem = "format" | "reserved" | "offensive" | "taken" | null;

const fold = (s: string) => {
  const map: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t", "@": "a", $: "s", "8": "b" };
  return [...s.toLowerCase()].map((c) => map[c] ?? c).join("");
};

/** 3-20 characters a-z 0-9 _ (any case; unique ignoring case), not reserved, not offensive */
export function usernameProblem(name: string): NameProblem {
  if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) return "format";
  const l = name.toLowerCase();
  if (rules.reserved.includes(l) || rules.reservedPrefix.some((p: string) => l.startsWith(p))) return "reserved";
  const f = fold(l);
  const flat = f.replace(/_/g, "");
  const parts = f.split("_");
  if (rules.offensive.some((w: string) => flat.includes(w)) || rules.offensiveExact.some((w: string) => w === flat || parts.includes(w))) return "offensive";
  return null;
}

// the most common passwords (8+ characters) from public breach lists (SecLists top-10k), lower case
const COMMON = new Set(
  `password password1 password12 password123 password1234 passw0rd p@ssw0rd p@ssword 12345678 123456789 1234567890
11111111 00000000 88888888 99999999 12341234 87654321 11223344 12121212 123123123 1q2w3e4r 1qaz2wsx qwertyui qwertyuiop
qwerty123 qwerty12 qwerty1234 asdfghjk asdfghjkl zxcvbnm1 iloveyou iloveyou1 sunshine sunshine1 princess princess1 football
football1 baseball baseball1 basketball superman batman123 starwars whatever trustno1 letmein1 welcome1 welcome123 monkey123
dragon123 master123 abc12345 abcd1234 abcdefgh aa123456 a1234567 q1w2e3r4 1q2w3e4r5t zaq12wsx michael1 jennifer charlie1
computer internet 123abc123 freedom1 shadow12 mustang1 jordan23 liverpool chelsea1 arsenal1 barcelona realmadrid michelle
jessica1 nicole12 daniel12 ashley12 summer12 hello123 hellohello loveyou1 lovelove 1234qwer qazwsxedc changeme changeme1
secret12 test1234 testtest admin123 administrator chess123 chess1234 chessmaster checkmate magnus123 knight12 bishop12
pokemon1 minecraft fortnite roblox123 youtube1 google123 samsung1 iphone12 football12 soccer12 hockey12 matrix12 killer12
cookie12 chocolate butterfly flower12 jesus123 blessed1 family12 forever1 friends1 mother12 father12 1qazxsw2 asdf1234
zxcv1234 password! password12! qwerty!! 147258369 159753456 741852963 963852741 01234567 987654321 112233445566
123qweasd q1w2e3r4t5 parola123 passwort passwort1 motdepasse contrasena contraseña haslo123 sifre123 parol123 12345qwert`
    .split(/\s+/)
    .filter(Boolean),
);

export type PasswordProblem = "short" | "common" | "name" | null;

/** at least 8 characters, not one of the most common passwords, not the username */
export function passwordProblem(pw: string, username: string): PasswordProblem {
  if (pw.length < 8) return "short";
  const l = pw.toLowerCase();
  if (COMMON.has(l) || /^(.)\1+$/.test(pw) || /^(0123456789|1234567890|9876543210)/.test(pw)) return "common";
  if (username && l.includes(username.toLowerCase()) && username.length >= 3 && l.length - username.length < 4) return "name";
  return null;
}
