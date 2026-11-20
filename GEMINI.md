# OMEN Development Guidelines & Team Collaboration Rules

## 1. Team Context
* **Team Structure**: 3 developers (2 Frontend, 1 Backend).
* **Current Developer**: Frontend Developer (`0NYX07`).
* **Repository**: `TheVicky1/OMEN`

---

## 2. Feature & PR Workflow Protocol
Whenever implementing or updating features, strictly adhere to the following sequence:

1. **Always Branch From Latest `main`**:
   * Create dedicated feature branches: `git checkout -b feat/<feature-name> origin/main`.

2. **3-Step Review & PR Process**:
   * **Step 1 (Notify User)**: Complete feature implementation locally and notify the user with a concise summary of changes and the local preview link (`http://localhost:5173/`).
   * **Step 2 (User Review)**: Hold commits/pushes until the user inspects and confirms the changes locally.
   * **Step 3 (Sync, Commit & PR)**:
     * Fetch and merge `origin/main` (`git fetch origin && git merge origin/main`) to eliminate any merge conflicts before raising the PR.
     * Run `npm run build` in `omen-landing/` to verify zero compile or bundle regressions.
     * Commit, push to the feature branch, and open the Pull Request. Provide the PR link, clear title, and structured description.

---

## 3. Design & Typography Invariants
* **OMEN Wordmark Alignment**:
  * All letters (`O`, `M`, `E`, `N`) must share identical cap height (`y = 26`) and baseline (`y = 116`) in `OmenTypography.tsx` and matching proportions in `Logo.tsx`.
  * The letter `M` must remain a clean metallic arched bridge; never add a red vertical line or dagger through it.
* **Scroll Animations**:
  * Use hardware-accelerated Framer Motion springs (`useScroll`, `useTransform`, `useSpring`) for the split and horror void burst. Avoid layout jumps or cartoonish transitions; maintain a premium, cinematic A24 psychological horror aesthetic.
