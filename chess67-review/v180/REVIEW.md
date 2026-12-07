# v1.8.0 review (7 Dec 2026)

Live at https://chess-67.pages.dev, GitHub release chess67-v1.8.0 (exe, APK, deb, AppImage), merged into main.

## Verified
- Security, checked live with the public key:
  - every table locked for logged-out users;
  - email_for_username can't be called from outside;
  - RLS on all 14 tables;
  - the email lookup stays on the server;
  - the sign-in answer is always "wrong";
  - the secret key isn't in git.
- /privacy and /terms load. The legal notice (/legal) shows San Stefano 22A.
- Screenshots (28): sign-in, sign-up, friends, challenge, live game, end of game and profile all look clean in light and dark.

## Issues
1. Email confirmation is off: anyone can sign up with someone else's email. Fix: Brevo SMTP + turn confirmation on (in progress).
2. Rating farming: a rated game resigned after 3 moves moved the rating from 1200 to 1362. Two friends can pump ratings that way. Fix in v1.8.1.
3. On phone, "Challenges for you" cuts off the name next to Accept ("Mira_vv1…"). Fix in v1.8.1.
4. The full two-player test never ran on the real project. Do it yourself with a friend.
