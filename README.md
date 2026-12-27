# sareea.github.io

The Pogo Arena website: home page, privacy policy, support page and `app-ads.txt`, served free by GitHub Pages at
https://sareea.github.io/ (a user site, so `app-ads.txt` sits at the root, where ad networks look for it).

## Before publishing

1. Create `support@sappycreations.com` (an alias of the Zoho mailbox) so player and ad-network mail arrives; the pages already use it.
2. Have the privacy policy checked: it was drafted from the game's code on 2026-11-28 and is not legal advice.

## Publish

1. On GitHub, create a **public** repository named exactly `sareea.github.io` under the `SareeA` account.
2. Push this folder to it (or upload the files on the repository page).
3. Repository **Settings > Pages**: Source = *Deploy from a branch*, branch `main`, folder `/ (root)`. Save.
4. After a minute the site is at https://sareea.github.io/. Check https://sareea.github.io/app-ads.txt opens.

## After publishing

- LevelPlay and AdMob sign-up: website `https://sareea.github.io/` (AppLovin MAX was the plan until 2026-12-06; it may come back).
- Paste LevelPlay's app-ads.txt lines and the AdMob publisher line into `app-ads.txt` and push.
- The game's Settings buttons: `SettingsView.PrivacyUrl` = `https://sareea.github.io/privacy.html`, `SupportUrl` = `https://sareea.github.io/support.html`.
- Store listings: privacy policy URL `https://sareea.github.io/privacy.html`; developer website `https://sareea.github.io/` (the one ad networks check for app-ads.txt).

## Home page

- `index.html`, `home.css`, `home.js`: no libraries, no build step. `style.css` is shared with the policy and support pages.
- Screenshots: `img/shots/N.webp` (1400 px) and `N-s.webp` (760 px), made from Marketing/Screenshots/Publish/iPhone.
- The Play buttons carry `utm_source=website`, so Play Console shows installs that came from here.
- When Apple approves the game: add an App Store button next to the Play one and change the "Coming soon" line.
- Giant posters and clips are left out until that power-up is in the game.

After changing `style.css`, `home.css` or `home.js`, change its `?v=` in `index.html` too, or visitors keep the old copy for a while.
