# E-02 Hybrid Grid-Forming Support Unit — 3D Digital Twin & Telemetry Visualiser

Interactive, locally run 3D CAD-style digital twin and real-time 5-layer control visualiser for the **E-02 Hybrid Grid-Forming Support Unit** (`500 kVA`, `415 V`, `50 Hz`, AC-coupled PCC retrofit skid for weak coastal solar/wind feeders, `SCR 1.5–2.5`).

Aligned directly with **Technical Proposal v5.2** (neutral daylight studio lighting, zero bloom/post-processing, matte slate-forest engineering UI `#14221C` / `#1D3028` / `#2E473C`).

---

## How to Run

### Prerequisites
- **Node.js 18+** and **npm**

### 1. Clone & Start (Single Command)
```bash
git clone https://github.com/Ruthra-git/DESIGN_HACKS_VIRTUAL_TWIN.git
cd DESIGN_HACKS_VIRTUAL_TWIN
npm install && npm run dev
```
Open **`http://localhost:5173`** in your browser (best viewed at `1440×900` or fullscreen).

### 2. Production Build & Preview
```bash
npm run build && npm run preview
```
Zero paid cloud APIs, zero external HDR/texture fetches, and zero runtime billing dependencies.

---

## What to Visualise

### 1. 3D Hardware Assembly & Cutaways (Left Inspector + Viewport)
- **Exploded View & Cutaways:** Drag the **Exploded View** slider (or click **Explode**) to separate subsystems along their physical assembly axes. Toggle **IP66 Enclosure Cutaway**, **RT50 PCM Cavity Section**, **3L-NPC Shroud Off**, and **Dyn11 Transformer Open**.
- **Camera Inspection Presets:** Use **`ISO`**, **`Front`**, **`3L-NPC`**, **`5S1P`**, **`PCM`**, and **`C2000`** for smooth CAD flythrough views, or **click any 3D component** (supercapacitor rack, laminated busbar, IGBT/SiC legs, film caps, braking chopper, LCL filter, transformer, C2000 rack, or 5 ms watchdog MCU) to inspect its engineering ratings.
- **Hardware Config Toggles:**
  - **`10 kHz IGBT` vs `15 kHz SiC`**: Updates module silkscreens and shrinks the LCL inductor core volume.
  - **`12.4 F Full` vs `Lean 5.5 F`** & **`65 mΩ BOL` vs `130 mΩ EOL`**: Visually scales the 5S1P SkelMod bank and updates live `E_room` / `n_dip` budgets.
  - **`Degraded Fan (PCM Test)`**: Slows the rear axial fans and drives the **6.0 kg RT50 PCM cavity** onto its `50.8 °C` isothermal melt plateau (paraffin shifts from solid cream to translucent amber).

### 2. Coupled 5-Layer Control & Scenarios T1–T13 (Bottom Dock + Right Telemetry)
Click any scenario pill in the bottom dock to run live disturbances and watch the **8 oscilloscope plots** (`V_PCC`, `f / RoCoF`, `P / Q`, `I_abc rms`, `V_dc Link`, `|V_C1 − V_C2|`, `T_j / T_PCM`, `T_chopper`) and **Pass Criteria** cards:
- **`Calm`:** Periodic `±0.5°` online grid-reactance probe (`X_est`) every `10 s`.
- **`T1 Sag`:** `50%` symmetrical sag (`200 ms`) — reactive current `I_q` priority up to `1.0 pu` with `1.20 pu` (`834.7 A rms`) hardware clamp, zero trip.
- **`T2 RoCoF` & `T13 X_est`:** `-2.0 Hz/s` frequency fall on a weak `0.90 pu` feeder comparing **fixed `X_est = 0.65 pu` (`43–45 kW` miss)** against **measured `X_est` (`59 kW` within `50 ms`)**.
- **`T3 6×Sags` & `T11 Derate`:** Six `50%` sags showing `E_room` draw, `680/720 V` active return, `790 V` curtailment, `800 V` `1.9 Ω` braking chopper firing, and smooth Layer 5 SCADA derating (no dip-count trip).
- **`T4 30° Jump`:** `30°` phase jump with constant frequency — verifies Kalman RoCoF rejects false Layer 4 boost.
- **`T9 Combo`:** Simultaneous `50%` sag + `-2.0 Hz/s` fall with `20–30 ms` post-recovery re-arm gate.
- **`T10 Unbal`:** Unbalanced 1-phase/2-phase fault — verifies `K2 = 2.0 pu/pu` sharing and NPC midpoint drift `|V_C1 − V_C2| ≤ ±37.5 V`.

---

## Architecture

- `src/sim/` — Coupled physics & 5-layer real-time control stepper (`constants.ts`, `scenarios.ts`, `engine.ts`)
- `src/three/` — Modular CAD-style Three.js builders & procedural PBR textures (`TwinViewport.tsx`, `buildSkidFrame.ts`, `buildSupercapBank.ts`, `buildNpcPowerStage.ts`, `buildBusbar.ts`, `buildThermalChopper.ts`, `buildProtectionFilter.ts`, `buildControlBay.ts`, `materials.ts`, `textures.ts`)
- `src/components/` — Matte dark-green engineering UI & Canvas 2D multi-trace oscilloscopes (`TopBar.tsx`, `LeftInspector.tsx`, `RightTelemetry.tsx`, `BottomDock.tsx`, `TimeSeriesChart.tsx`)
