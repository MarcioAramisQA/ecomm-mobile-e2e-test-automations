# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Run all tests
npm run wdio

# Generate and open Allure report (after test run)
npm run report:allure

# View CTRF JSON report
npm run report:ctrf
```

There is no lint or build step — TypeScript is compiled on-the-fly by WebdriverIO's ts-node runner (`tsconfig.json` has `noEmit: true`).

To run a single spec file, temporarily edit `wdio.conf.ts` → `specs` to point to the desired file, or pass it via CLI:
```bash
npx wdio run ./wdio.conf.ts --spec ./test/specs/test.spec.ts
```

## Architecture

This is a **WebdriverIO + Appium** mobile end-to-end test suite targeting the Android app `com.aramis.ecomm` (Aramis e-commerce). Tests run against an Android emulator named `pixel_7` via the UiAutomator2 driver. Appium is launched automatically as a WDIO service on `127.0.0.1:4723`.

### Page Object Model

All page objects live in `test/pageobjects/` and extend `BasePage`:

- `BasePage` — shared base with `waitForElement()` (20 s default timeout), `elementVisible()` (assertion helper), `fechaBanner()` (dismisses promotional popup if present), app-launch permission helpers (`iniciaApp`, `ativaGps`, `permiteNotificacao`, `negaNotificacao`, `continua`, `termo1`, `termos2`), and exported scroll utilities
- `HomePage` — app launch sequence (`ativarApp`) and bottom-nav navigation
- `LoginPage` — login form interaction; credentials come from `.env` via `process.env.CLIENT_USER` / `CLIENT_PASSWORD`
- `CategoriasPage` — category browsing and product favoriting
- `PerfilPage` — profile screen, favorites navigation, logout
- `FavoritosPage` — favorites screen interactions

### Scroll utilities (exported from `BasePage`)

| Export | Purpose |
|---|---|
| `scrollFinger()` | Single swipe-up gesture using `driver.performActions` |
| `scrollUntilVisible(element, maxScrolls)` | Scrolls up to 14 times until element is displayed |
| `forceScrollBeforeSearching(n)` | Performs `n` mandatory scrolls before searching |
| `timewhait` | Shared 3000 ms pause constant used after most interactions |

### Debug utility (`BasePage`)

`debugContextAndSource()` — prints the current WebView context, all available contexts, and the first 3000 characters of the page source to the console. **Use this method inside a failing test to diagnose selector and context issues.** Call it at the point where the test breaks:

```typescript
await page.debugContextAndSource();
```

Do not leave calls to this method in committed test code; it is a temporary debugging aid only.

### Test lifecycle

- **`before`** hook in `wdio.conf.ts`: pauses 10 s after app launch to let it fully load
- **`afterTest`** hook: attaches the latest `.mp4` from `./wdio-videos/` to the Allure report, then clears app data via `adb shell pm clear com.aramis.ecomm`

### Reporters

Four reporters run in parallel:
1. **spec** — terminal output
2. **wdio-video-reporter** — saves MP4 recordings to `./wdio-videos/`
3. **allure** — XML results in `./allure-results/`; generate HTML with `npm run report:allure`
4. **ctrf-json** — machine-readable summary at `./ctrf/ctrf-report.json`

### Element selector conventions

Selectors follow UiAutomator2 patterns:
- `accessibility id:` / `~` — preferred for named UI elements
- `-android uiautomator:new UiSelector().text("…")` — text-based lookup
- `id:` — Android resource IDs (e.g. `com.aramis.ecomm:id/…`)
- `className:` with `.instance(n)` — SVG/vector elements that lack accessible names

### Environment

Credentials are read from `.env` at the project root (loaded via `dotenv` in `wdio.conf.ts`):
```
CLIENT_USER=<email>
CLIENT_PASSWORD=<password>
```
