# Handover — Madani STEM Lab

Last updated: 19 December 2026. Live at https://stem.madanischool.com (Docker Manager project `madani-stem`, deployed 19 Dec 2026).

## Hosting (school VPS, Hostinger KVM 2, IP 189.72.147.141)
- Runs as the **Docker Manager project `madani-stem`** from `deploy/vps/docker-compose.yml`:
  - `stem-sync` pulls `main` from GitHub every 5 minutes into a volume. On its first start it writes
    `/srv/caddy-sites/stem.caddy` and reloads the school's Caddy (via the Docker socket).
  - `stem-web` (nginx) serves `web/`. It joins the Docker network `web`, so the school's Caddy can reach it.
- The school software's Caddy (repo `madani-school-management`, `deploy/vps`) imports `/srv/caddy-sites/*.caddy`
  and makes the HTTPS certificate for stem.madanischool.com by itself.
- DNS: A record `stem` → 189.72.147.141 in the madanischool.com zone (hPanel).
- The repo must stay **public** so the server can download updates without a password.
  (No secrets are in the code; the Android signing key lives only in GitHub Secrets.)

## Android app
- Trusted Web Activity in `android/` (package `org.madanischool.stemlab`), built by `.github/workflows/android.yml`
  whenever `android/` changes, or by hand (Actions → Android app → Run workflow).
- Signed with the **same key as the Kanjul Ihsan app**. Add the repo secrets `ANDROID_KEYSTORE_B64` and
  `ANDROID_KEYSTORE_PASSWORD` (same values as in kanjul-ihsan-shomity). Without them the workflow makes a test build only.
- The key's SHA-256 is in `web/.well-known/assetlinks.json`; the workflow refuses an APK that doesn't match.
- The finished APK is committed to `web/madani-stem-lab.apk`, so it's downloadable from the site's "App" button.
- Bump `appVersionCode` in `android/app/build.gradle` for every new APK.

## Where the pieces came from
- 3D apps were first made as Claude artifacts on a shared engine. Since 20 Dec 2026 their source lives in `app/`
  (Vite + TypeScript); `web/apps/*.html` are built from it by `tools/build.py`.
- Little Makers, Little Coders and the films are the latest versions of their artifacts.
  The water-cycle film is not included yet (too large to copy across); add it to `web/films/v/` and the list in `films/index.html`.

## Next (see the plan in the school's Claude project: `claude/madani-stem-lab-plan.md`)
1. Brighter colour system per subject across all modules; real planet textures; 3D props as small `.glb` files.
2. New modules (Life Lab done 20 Dec 2026): My Body, Water & Weather, Light & Sound, Shapes & Patterns, Matter, Builders, Muslim Scientists.
3. Teacher projector mode, printable lesson plans, class quiz summary.
