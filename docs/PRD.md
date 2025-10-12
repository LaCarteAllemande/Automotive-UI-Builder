# Product Requirements Document (PRD)

**Project:** AI‑Driven Automotive UI Builder  
**Organization:** Politecnico di Milano — Advanced Experience Design Lab (AXD) + DEIB  
**Date:** 2025-10-12  
**Status:** Working Draft

---

## 0) Executive Summary

Build a **research prototype** demonstrating conversational assembly of an **instrument‑cluster UI**. The app renders a **7×3 grid** on a **1920×720 px** canvas; users add/rescale tiles via **text and voice**. Focus on: (1) grid behavior and component set, (2) **live** Music/Maps/Weather integrations, (3) **AI‑SDK** streaming of components from natural‑language prompts, and (4) a documented **alternative layout** study. De‑emphasize production hardening.

---

## 1) Objectives

1. **Next.js scaffold + grid** — fixed canvas, add/remove/resize tiles; simple persistence.
2. **API integrations (live)** — Music, Map (current‑location pin), Weather.
3. **AI‑SDK (text → voice)** — parse intent, stream components, place consistently; show skeleton/partial UI while loading.
4. **Alternative layout study** — implement one non‑grid variant and report trade‑offs for automotive HMI.
5. **Demo** — cohesive walkthrough of grid, live tiles, and AI flow.

---

## 2) Scope

### 2.1 Canvas & Grid

- Canvas: **1920×720 px**; Grid: **7 cols × 3 rows**; **45 px margins**, **30 px gaps**.
- Components span multiple cells; empty cells are valid slots.
- Actions: add, remove, resize; **snap‑to‑grid**.
- Minimal UI kit (e.g., shadcn/ui) for modals/toasts; dark theme for legibility.

### 2.2 Base Component Library

- **Driving:** speedometer, tachometer, fuel, temperature, warnings.
- **Infotainment:** media player, phone.
- **Convenience:** map, climate, seat/lighting toggles.

### 2.3 Live API Tiles

- **Music:** one provider (Spotify/YouTube Music/SoundCloud) → now‑playing, artwork, controls, progress.
- **Maps:** one provider (Mapbox/Google) → **current location pin** (turn‑by‑turn **out of scope** for MVP).
- **Weather:** OpenWeatherMap → current + short forecast.
- Server‑side calls and basic error fallbacks (placeholder tiles).

### 2.4 AI Interaction

- **AI‑SDK** chat with **voice** option.
- Interprets prompts, **streams** components, and places them without overlap.
- Shows interpreted plan and asks a **quick confirmation** when intent is ambiguous.

### 2.5 Alternative Layout Study

- Build **one** non‑grid approach (e.g., circular/floating/hybrid).
- Produce a short **trade‑off report**: usability, scalability across resolutions/aspect ratios, adaptability to automotive contexts, and performance notes.
- Include side‑by‑side screenshots (grid vs. alternative).

## 4) Milestones & Deliverables (course timeline)

| Date      | Milestone | Exit Criteria                                                                            |
| --------- | --------- | ---------------------------------------------------------------------------------------- |
| **10/03** | Kickoff   | Shared vision & constraints captured.                                                    |
| **10/13** | Scoping   | Finalize grid spec, component list, provider choices, and AI prompts.                    |
| **11/07** | Setup     | Next.js scaffold; minimal SQL persistence; GitHub→Vercel deploy; basic 7×3 grid working. |
| **12/09** | APIs      | Live Music/Map/Weather tiles demo; placeholders on errors.                               |
| **12/21** | AI‑SDK    | Chat+voice streams components; consistent placement; quick confirmation on ambiguity.    |
| **01/19** | Demo      | Integrated walkthrough: grid + live tiles + AI flow + **alt layout study** findings.     |

---

## 5) Acceptance Tests

1. **Grid math** — 1920×720; **7×3**; 45 px margins; 30 px gaps; multi‑cell span; snap‑to‑grid.
2. **Add via chat** — “Add speedometer large center” → skeleton within ~1s; final tile render follows.
3. **Music tile** — shows track, artwork, play/pause/seek, and progress.
4. **Map tile** — renders **current location pin**.
5. **Weather tile** — shows current conditions + short forecast.
6. **Persistence** — refresh restores identical layout.
7. **Alt layout** — one non‑grid version + 1‑page trade‑off report.

---

## 6) UX Notes

- States: **empty (chat‑prompting)** and **assembled**.
- Controls: drag/resize; context menu (remove/configure).
- Accessibility basics: keyboard focus for tile selection and resize handles.
- Visual: dark theme, high contrast, minimal motion (avoid distraction).

---

## 7) Evaluation

- **AI efficacy:** % prompts that yield intended components without manual correction.
- **Layout quality:** # of collisions/overlaps; # of user corrections.
- **Task time:** assemble a target layout ≤ 2 minutes.
- **Alt layout insights:** qualitative notes + simple rating (usability, adaptability, performance).

---

## 8) Risks & Mitigations

- **Ambiguous prompts** → show parsed plan; quick confirm.
- **API quotas/failures** → server proxy + caching; tile placeholders.
- **Layout collisions** → conservative first‑fit; no overlaps without approval.
- **Latency variance** → rely on **streaming** + skeletons; fetch hydration post‑placement.

---

## 9) Open Questions

- Which single provider for **Music** and **Maps** for MVP?
- Which LLM behind **AI‑SDK** (cost/latency)?
- Voice: browser Web Speech vs external STT?
- Minimal auth (anon vs lightweight login) for saving layouts?
- Candidate alternative layout to implement (circular vs free‑form vs hybrid)?

---

## 10) Demo Checklist

- Grid spec validated live (overlay toggle).
- Chat adds ≥5 distinct components; voice path exercised.
- Live Music/Map/Weather tiles; offline/failed calls show placeholders.
- Side‑by‑side comparison: **grid vs alternative layout**; 1‑page findings.
