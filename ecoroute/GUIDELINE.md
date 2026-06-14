# ECO-ROUTE DLH JAKARTA: SMART FLEET & LOGISTICS ENGINE
## Official Master Guidelines & Prompt Engineering Manual

Welcome to the **EcoRoute DLH Jakarta Platform Playbook**. This document acts as both an English Operational Standard Operating Procedure (SOP) and a master generative prompt that can be used to re-prompt or extend this workspace suite.

---

## SECTION 1: EXECUTIVE BRIEFING
EcoRoute DLH Jakarta is an enterprise-class municipal cockpit developed to coordinate waste gathering and logistics across major administrative sectors of Jakarta. It provides:
1. **Dynamic OpenStreetMap Fleet tracking** using high-accuracy regional geo-bounds.
2. **Predictive Landfill Saturation Forecasting** with built-in holiday weather escalation engines.
3. **DKI Bulky Waste Claims management** for community heavy items scheduler.
4. **AI-Driven Auditing Controls** to check driver violation status, fuel range, resting hours compliance, and leachate spill containment seals.
5. **Kanal Aduan & Aspirasi CS Portal** to streamline public reporting direct to field dispatchers.

---

## SECTION 2: THE SYSTEM PROMPT (ENGLISH COHESION BLUEPRINT)
You can supply the following markdown block directly into conversational AI engines to reconstruct, debug, or extend this application with 100% theme and state fidelity.

```markdown
# TASK: RECONSTRUCT/EXTEND ECO-ROUTE DLH JAKARTA FLEET DASHBOARD

## AESTHETIC RULES (THE "DEEP DECK" THEME)
- Background color: Solid Deep Slate-Black (#06080d) with high-contrast borders (border-white/10).
- Neon State Indicators:
  - normal: Bright Emerald Glow
  - warning: Luminous Golden Amber
  - alarm / emergency: Luminous Scarlet red
  - ai / user help: Cosmic lavender-purple
- Typography pairs: "Inter" for readable controls and "JetBrains Mono" for core numerical data, coordinates, and system logs.

## DATA PRINCIPLES
- Coordinates match Jakarta municipal centroids.
- Paths are calculated dynamically utilizing an OSRM (Open Source Routing Machine) API integration. Avoid hardcoded straight vector lines on map views.
- Active state updates (truck travel, landfill inflow capacity calculations) are fully reactive and triggered on real intervals.

## CORE PANELS
1. Fleet Control Map representing live active, idle, warning, or emergency vehicles.
2. TPA Forecaster calculating Bantargebang safe-fill limits, safe inflow thresholds, and backup stations.
3. Bulky claims booking form allowing instant ticket dispatch with dedicated priority values.
```

---

## SECTION 3: CORE OPERATIONAL PROCEDURES (SOP)
- **Daily Dispatch Operations:** Scan the central fleet tracker once every hour. Address warnings immediately.
- **Emergency Inflow Re-routings:** Utilize backup stations (Sunter or Marunda) once TPA Bantargebang exceeds 85% saturation levels.
- **Complaints Redirection:** Ensure community leachate leaks are patched in under 3 hours with designated personnel.
