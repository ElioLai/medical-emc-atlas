# AGENTS.md — Multi-Agent Collaboration & Engineering Guide

This repository (`ElioLai/medical-emc-atlas`) is co-developed by the project owner alongside multiple AI assistants (including **Antigravity / Neon** and **GPT / Codex**). Read this file before making any edits.

---

## 1. Project Scope & Core Principles

- **Goal**: An intuitive, accurate, pure-static **Medical EMC Cross-Standard Atlas & Interactive 3D Learning Platform** (Chinese-first).
- **Active Standards Scope**:
  - `YY 9706.102—2021` (**Note**: modifies `IEC 60601-1-2:2007` Ed 3.0 — classified by *Life-Supporting vs Non-Life-Supporting*, **not** Ed 4.0 environment tiers).
  - `IEC 60601-1-2:2014 + AMD1:2020` (Ed 4.1).
  - Active companion standards: `GB 9706.1—2020`, `YY 9706.111—2021`, `YY 9706.112—2021`, `GB 4824` (incl. `GB 4824—2025` 1–6 GHz Horn setup), `GB 17625.1/.2`, `GB/T 17626.2/.3/.4/.5/.6/.8/.11`, `IEC 61000-4-39`.
  - **Out of scope**: Obsolete `YY 0505—2012`, LLM chat APIs, and hardcoded Q&A FAQs (always present rules as *limits + applicability conditions + exceptions/boundaries + clause citations*).
- **Pure Static & Zero-Bloat**: Frontend is **Vite + React + TypeScript + Vanilla CSS + Three.js** (no backend, no external API keys, no TailwindCSS, no external CDN font dependencies so offline single-file builds work cleanly).

---

## 2. Hard Red Lines (MUST OBEY)

1. **Copyright Safety**: **NEVER** commit original standard PDFs (`*.pdf`), scanned page images, or full-text OCR/Markdown copies of standards into this public repository. All source PDFs remain exclusively in the owner's private Google Drive.
2. **Zero Hallucinated EMC Parameters**:
   - `data/standards.json`, `data/test-items.json`, and the numeric dimensions/clauses in `data/labs/*.json` are **verified against official source PDFs** and carry `reviewStatus: "verified" | "draft"`.
   - **If you cannot directly read the owner's private Google Drive source PDFs (e.g., GPT/external agents), treat all standard limits, frequencies, test distances, clause numbers, and `reviewStatus` fields in `data/*.json` as READ-ONLY.** Never edit or "correct" EMC numbers from memory, and never upgrade `"draft"` to `"verified"` without verified source pages.
3. **Preserve Standard Geometry in 3D Labs**:
   - You are welcome to enhance Three.js materials, lighting, textures, camera transitions, and visual realism in `web/src/components/labs/*.ts`.
   - **Do NOT alter standard-mandated physical geometry** (e.g., 3.0 m distance, 0.8 m tabletop height vs 0.1 m floor-standing insulating support, 1–4 m RE low-freq antenna scan vs fixed-height 1–6 GHz Horn antenna, 0.4 m CE VCP wall distance, 0.5 m tabletop vs 1.0 m floor-standing EFT cable length, 0.1–0.3 m CS CDN distance, 50 mm proximity magnetic loop distance, 1.6×0.8 m HCP & 0.5×0.5 m VCP & 2×470 kΩ bleeder resistors).

---

## 3. Recommended Multi-Agent Division of Work

| Contributor | Primary Ownership |
| :--- | :--- |
| **Owner (Human EMC Engineer)** | Requirements, domain accuracy review, PR approval, final `"verified"` sign-off. |
| **Neon (Antigravity)** | Direct access to private Google Drive PDFs (`scripts/clean_watermark.py` red-channel cleanup + visual extraction), maintaining `data/*.json` accuracy, 3D standard layout verification, and syncing Google Cloud Run deployments. |
| **GPT / Other UI & 3D Agents** | UI/UX polish (`web/src/styles/`), responsive/mobile enhancements, Three.js visual polish & animations (`web/src/components/labs/`), interactive calculators/tools (e.g., separation distance calculator `d = [12/E1]√P`), code refactoring, and beginner-friendly educational copywriting. |

---

## 4. Architecture & Extension Map

```text
medical-emc-atlas/
├── AGENTS.md                        # This collaboration & guardrail spec
├── data/                            # Single Source of Truth (imported directly via @data/*)
│   ├── standards.json               # Standard metadata & 4-tier lifecycle status
│   ├── relations.json               # 5-layer cross-standard relationship graph
│   ├── test-items.json              # 13 core EMC test items (rules, exceptions, L1–L3 learn)
│   └── labs/*.json                  # 5 data-driven 3D lab scene configs
├── scripts/
│   ├── clean_watermark.py           # Local-only RGB red-channel watermark cleaner for CMDE PDFs
│   └── validate_data.mjs            # Schema, referential integrity, and anti-OCR-corruption check
├── web/
│   ├── server.mjs                   # Zero-dependency Node.js static SPA server (Cloud Run)
│   └── src/
│       ├── data/registry.ts         # Single-source loader + synonym search
│       ├── styles/{tokens,app}.css  # Vanilla CSS design system (Swiss medical precision lab)
│       └── components/
│           ├── LabViewer.tsx        # 3D lab host (5 scenes, Tabletop/Floor toggle, L1/L2/L3)
│           ├── RulesMatrix.tsx      # Responsive container-query table + native <dialog> drawer
│           ├── StandardAtlas.tsx    # Interactive 5-layer standard map
│           └── labs/
│               ├── sceneRegistry.ts # Register new 3D builders here
│               └── build*.ts        # Procedural Three.js scenes
└── .github/workflows/deploy-pages.yml
```

### Adding a New 3D Lab or Feature
- **New 3D Lab**: Add `data/labs/<id>.json`, create `web/src/components/labs/build<Name>.ts` implementing `LabSceneBuilder`, register it in `sceneRegistry.ts` & `registry.ts`, and bind `labSceneId` / `labModeId` in `data/test-items.json`.
- **New Pure-Frontend Tool** (e.g., unit converter or separation distance calculator): Add a clean modular component under `web/src/components/` and hook it cleanly into `App.tsx` or `RulesMatrix.tsx` without adding heavy dependencies.

---

## 5. Mandatory Pre-Push Checks & Deployment

Before committing or opening a Pull Request, **always run**:

```bash
# 1. Validate data integrity, clause traceability & anti-OCR checks
node scripts/validate_data.mjs

# 2. Type-check & build production bundle
cd web && npm install && npm run build

# 3. (Optional) Test standalone offline single-file HTML bundle
SINGLE_FILE=true npm run build
```

- **Branching**: Prefer feature branches + PRs when multiple agents are working concurrently to avoid merge conflicts.
- **GitHub Pages (Automatic)**: Merging/pushing to `main` automatically triggers `.github/workflows/deploy-pages.yml` and updates `https://eliolai.github.io/medical-emc-atlas/`.
- **Google Cloud Run**: Managed separately by Neon using `web/server.mjs` and `web/.gcloudignore` (`.firebaserc` is intentionally gitignored).
