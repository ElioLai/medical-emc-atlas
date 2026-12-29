# Medical EMC Atlas v1.10.1

> [!IMPORTANT]
> **[MIT + Commons Clause 1.0](LICENSE)**
>
> Free to use, modify and share, including for internal business use. **No direct resale or rebranding for sale.** You may integrate this software into commercial products, but you may not charge for products or services whose value derives entirely or substantially from its functionality. Include the copyright and full license notices, including the Commons Clause, in copies or substantial portions.
>
> 个人和企业均可免费使用、修改和分享。**禁止直接转售或换名出售**，也不得对价值全部或主要来自本软件功能的产品或服务收费。可以集成到有独立价值的商业产品中，前提是其价值并非全部或主要来自本软件。分发副本或实质性部分时，请保留版权声明和完整许可（含 Commons Clause）。

[中文说明](README.md) · **English** and **中文** are available in the same build.

Explore medical electromagnetic compatibility through five interactive 3D labs, 13 test entries, a searchable comparison of YY 9706.102—2021 and IEC 60601-1-2 Ed 4.1, and a map of related standards.

The English text is an unofficial study translation. Review badges describe the underlying source records. They do not certify the English wording. Consult the applicable standards for formal decisions. The animations illustrate concepts and do not calculate field strengths or timing.

[Changelog](CHANGELOG.md) · v1.10.1 corrects EMC test parameters, applicability and clause references.

## Try it

Choose **English** or **中文** in the header or an open rule dialog. Switching keeps your current selection. The app uses an explicit URL preference first, then your saved choice when browser storage is available, then your browser language. Chinese locales start in Chinese and other locales start in English.

- Add `?lang=en` or `?lang=zh` to a page URL to share a specific language.
- Select **CE · Wired LAN** in the test directory or add `#ce-lan` to the site or standalone file URL. Follow the link through the AAN to the auxiliary equipment, then trace the RF output to the receiver. Select **Table 7 · Limits** to explore each class by frequency. Search for `LAN`, `Ethernet`, `ISN` or `AAN` under **Rules**.
- The [wired network supplement](docs/ce-lan.md) follows GB 4824—2025 and CISPR 11:2024. CISPR 11:2024 Table 7 and cited clauses are verified against the IEC CMV original; the official Chinese GB 4824—2025 and CISPR 32:2015+AMD1:2019 texts remain pending. Confirm the intended use, cable specification and edition that applies to the product.
- Use `#eft` or `#cs` to inspect the [revised immunity setups](docs/immunity-wiring.md). In EFT the black signal cable runs through the clamp while a separate teal coax feeds its plates. In the two-port CS example the EUT stands on a 0.10 m insulating pad. Each CDN sits on the reference plane with 0.20 m horizontal clearance from the EUT enclosure.
- Choose a test and a tabletop or floor setup. Use **L1 Basics** to identify components and **L2 Setup** to inspect dimensions.
- Open **Component notes** and choose **L3 Theory**. Select a component in the animation to explore **Intuition**, **Physics** and **Standards**.
- In **L4 Debug**, choose a symptom, replay the relevant part of the animation and compare possible causes, changes and retests against the evidence. All 13 tests include worked examples. These simplified models and scenarios cannot determine compliance or prescribe a device modification. External references require an internet connection.
- The lab opens with both panels closed. Use **Test directory** to switch tests and **Component notes** to read explanations, source clauses and live parameters. Desktop panels open independently. Select the same control or press `Esc` to close a panel.
- In EFT, CS or CE mains, select **Artificial hand** (**Hand** on phones). Purple hatching identifies the foil and the EUT badge identifies the host. Compare standards and coupling points, select a node to inspect it, then use **Back to setup** to restore your view. **Wiring pending review · Not to scale.** The illustration is for discussion only. Do not use it to set up a test.
- Drag to orbit, pinch or scroll to zoom, and select a device in the scene or by name below it. Use the focus button in the notes to inspect it up close. The playback controls include speed, zoom and reset. Use the diagonal arrows to expand the scene and press them again or use `Esc` to return.
- On phones, read L3 and L4 alongside the animation or expand the text. A sheet covering the scene pauses playback until it closes. Use **Fields** in the notes to control the overlays. In landscape the playback controls move to the right.
- Search **Rules** by test, abbreviation, standard or clause in either language. Try `ESD`, `life support` or `Table 10`.
- When a learning tab in a rule dialog has focus, use the arrow keys to switch levels or `Home` and `End` to jump to the first and last levels.

## Install and use offline

Open [Medical EMC Atlas](https://eliolai.github.io/medical-emc-atlas/) and choose **Install** in the header. Use **Install app** when offered or use your browser menu.

- On Android or desktop, look for **Install app** or **Add to Home screen** in Chrome or Edge.
- On iPhone and iPad, use **Share → Add to Home Screen** in Safari. Enable **Open as Web App** if offered.
- On Mac, use **Share → Add to Dock** in Safari.

Launch the installed app once while online. Open **App** and wait for **Ready offline**. Both languages, rules, the standards map and all five labs are included. WebGL is required for 3D graphics. Notes remain accessible without WebGL. Reconnect if the browser clears site storage.

The app checks for updates at launch, on reconnect and when returning after an hour. You can also check manually. Choose **Reload to update** when ready, or close every app window and browser tab for the site before reopening. Check the data date when offline.

When storage is available, this browser or app remembers your lab setup, component, lesson level, rule filter and selected standard. Opening or reloading starts in the lab with the animation visible. Open the notes to resume your lesson. Search text, panel visibility and expanded view are never stored. Progress does not sync across devices.

## Run a fork

Fork the repository and clone your fork. Use Node.js 22 as in the project workflow. Run these commands from the repository root.

```sh
npm --prefix web ci
npm --prefix web run test:lan
npm --prefix web run test:immunity
node scripts/validate_data.mjs
node scripts/validate_en.mjs
npm --prefix web run dev
```

Open the local URL printed by Vite. The app uses React, TypeScript, CSS and Three.js. No API key, private source files or backend service is needed.

## Build and share

Run `npm --prefix web run build` and serve `web/dist/` as static files. For a subdirectory, set `BASE_PATH` to its path with leading and trailing slashes before building.

For GitHub Pages, enable Actions in your fork and choose GitHub Actions as the Pages source. The included [workflow](.github/workflows/deploy-pages.yml) builds on pushes to main or manual dispatch. If you rename the repository, update its `BASE_PATH` from `/medical-emc-atlas/` to match your site path. Use `/` for a site served at the domain root.

For a portable offline file, use one of the following commands.

**macOS or Linux**

```sh
SINGLE_FILE=true npm --prefix web run build
```

**PowerShell 7**

```powershell
$env:SINGLE_FILE = 'true'
npm --prefix web run build
Remove-Item Env:SINGLE_FILE
```

Open `web/dist-single/index.html` directly. Both languages, the data and the scene assets are embedded. WebGL is needed for the interactive view.

Only the production web build includes the manifest and service worker. Serve the entire `web/dist/` directory over HTTPS or localhost to test installation. After both builds, run `node scripts/validate_pwa.mjs` with the same `BASE_PATH` as the web build to check scope, icon sizes, asset integrity and standalone packaging. The portable file never auto-updates.

## Maintain translations

Read [AGENTS.md](AGENTS.md) before contributing. Keep original standards PDFs and full-text scans private.

- [Content](web/src/i18n/content.en.json) maps exact source strings to English. Test titles already have a separate `nameEn` field.
- [Interface](web/src/i18n/interface.en.json) covers controls, accessible labels, live readings and 3D annotations.
- Translate the display text only. Preserve identifiers, signs, values, units, clause references and review status. Changed source text falls back to the current Chinese wording until translated.
- Run both validators and the production build before submitting a pull request. The English check finds missing or stale content and compares numeric tokens. It cannot verify meaning, units, signs or compliance. Review the translation in context.
