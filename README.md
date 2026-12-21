<div align="center">

# JOTNO (Matri-Jotno · মাতৃ যত্ন)
### Maternal Mental Health & Postpartum Support Platform — *Built for Aethermind Hackathon*

> **“- যত্ন, মায়ের জন্যও। -”**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_on_Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://jotno-sigma.vercel.app)
[![Swagger API Docs](https://img.shields.io/badge/Swagger_API-Interactive_Docs-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://jotno-sigma.vercel.app/api-docs)
[![Android APK](https://img.shields.io/badge/Android_App-Download_APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk)
[![YouTube Demo](https://img.shields.io/badge/Video_Demo-Watch_on_YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/ra81M2WrJeg)
[![Figma Prototype](https://img.shields.io/badge/Interactive_Prototype-View_in_Figma-7A4C9E?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/make/L461dKvqqoskSLaUrB7cOo/Jotno-Prototype)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-431A60?style=for-the-badge)](./LICENSE)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Problem Statement & Project Objectives](#problem-statement--project-objectives)
- [Solution & Core Features](#solution--core-features)
- [Prototype Preview](#prototype-preview)
- [Technology Stack](#technology-stack)
- [System Architecture](#system-architecture)
- [Team Members & Responsibilities](#team-members--responsibilities)
- [Installation & Setup Instructions](#installation--setup-instructions)
- [Deployment Documentation](#deployment-documentation)
- [Roadmap & Future Development](#roadmap--future-development)
- [License, Privacy Policy & User Policy](#license-privacy-policy--user-policy)
- [Privacy, Security & Medical Disclaimer](#privacy-security--medical-disclaimer)

---

## Overview

**JOTNO** (**Matri-Jotno · মাতৃ যত্ন**) is an open-source digital maternal mental health support platform originally initiated for the **Aethermind Hackathon**, focused on postpartum depression (PPD) awareness, voluntary screening, accessible education, and supportive care facilitation.

JOTNO is designed for **new mothers**, **fathers and partners**, **families**, and **qualified healthcare professionals**. It provides mothers with a calm, private, low-friction digital environment for daily emotional check-ins, self-care, and standardized preliminary screening—while equipping fathers with consent-respecting awareness tools and enabling mother-authorized record sharing with verified clinicians.

**Clinical Scope:** JOTNO supports awareness, self-monitoring, voluntary screening, and care navigation. It does **not** diagnose, cure, treat, or replace qualified psychiatrists, gynecologists, clinical psychologists, or emergency medical services.

### Project Links

- **Live Web App (Vercel):** [Open JOTNO Live Demo](https://jotno-sigma.vercel.app)
- **Interactive Swagger API Docs (OpenAPI 3.0.3):** [Explore API in Swagger UI](https://jotno-sigma.vercel.app/api-docs) · [Raw OpenAPI JSON](https://jotno-sigma.vercel.app/api/openapi.json)
- **Android App (APK):** [Download Latest `Jotno-Android.apk`](https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk)
- **Video Demonstration:** [Watch the JOTNO Story & Prototype Walkthrough](https://youtu.be/ra81M2WrJeg)
- **Interactive Prototype:** [Explore JOTNO on Figma](https://www.figma.com/make/L461dKvqqoskSLaUrB7cOo/Jotno-Prototype)

---

## Problem Statement & Project Objectives

### Problem Statement

Postpartum depression (PPD) frequently goes unspoken and unnoticed. During the postpartum period, many new mothers experience prolonged emotional overwhelm, sleeplessness, emotional numbness, appetite changes, anxiety, and isolation behind closed doors—often feeling social pressure to appear "fine" in front of family.

Key barriers observed in maternal mental health care include:

- **Limited awareness and recognition:** Early symptoms of postpartum depression are often mistaken for ordinary fatigue or temporary "baby blues," delaying timely support.
- **Stigma and lack of private spaces:** Mothers frequently hesitate to express emotional distress openly due to fear of judgment or guilt.
- **Uninformed but willing family members:** In many households, partners and family members are not uncaring; they simply lack structured guidance on recognizing subtle postpartum warning signs and offering practical, respectful support.
- **Delayed connection to clinical care:** Without accessible screening tools and clear guidance on when to consult a specialist, many mothers do not reach psychiatrists or gynecologists until symptoms become severe.

### Project Objectives

1. **Promote maternal mental health literacy:** Deliver clear, non-judgmental bilingual (**English & বাংলা**) educational articles, micro-courses, and curated clinician videos for mothers and partners.
2. **Facilitate voluntary early screening:** Provide the public-domain **PHQ-9** depression severity scale paired with structured maternal mental health intake questions (Sections A–G) that mothers can start, pause, skip, or complete on their own schedule.
3. **Encourage compassionate family involvement without surveillance:** Equip fathers through **Father Mode** with practical checklists, rest-shift planning, supportive communication scripts, and consent-gated partner updates where the mother retains full privacy control.
4. **Support everyday emotional well-being:** Offer low-friction mood tracking, hydration and sleep logs, guided breathing, personal safety planning, peer community circles, and a guardrail-enforced AI companion.
5. **Bridge screening with qualified healthcare professionals:** Enable mothers to share authorized screening summaries and mood trends with verified clinicians via a dedicated **Doctor Portal**.

**Screening vs. Clinical Diagnosis:** Standardized screening scores (such as PHQ-9) measure self-reported symptom severity to indicate when further evaluation may be helpful. They are **never** a confirmed psychiatric or medical diagnosis; only a qualified healthcare professional can conduct a clinical evaluation and determine treatment.

---

## Solution & Core Features

JOTNO bridges the gap between unexpressed postpartum struggles and accessible daily care through a calm pastel-lavender interface (**Light Mode & Midnight Lavender Dark Mode**) across **Mobile, Tablet, PC Web, and Android APK** with full **English & বাংলা (`EN | বাংলা`)** support.

### 1. Mother Account & Postpartum Journey

| Feature | Implementation Status | Description |
| :--- | :--- | :--- |
| **Role-Based Onboarding & 4-Consent Acknowledgements** | Implemented | Separate registration and login flows for Mothers, Fathers, Doctors, and Admins. Immediately after account creation, users complete 4 clinician-recommended required acknowledgements (`/consent`: Voluntary Information Submission, Information Accuracy, Privacy Awareness, and Data Usage Agreement) linked to the full Privacy Policy and User Policy. |
| **Mother Mode Dashboard** | Implemented | Low-friction pastel-lavender dashboard featuring quick daily Mood Check-ins, a single 4-state **Maternal Mental Health Screening** card (`Not Started`, `In Progress`, `Skipped`, `Completed`), one-way partner kindness notes, and shortcuts to self-care, videos, games, community, and counselling. |
| **Mood Tracking & Emotional Rhythm** | Implemented | Daily mood logging across 8 emotional states with optional private notes, a 7-day visual mood rhythm strip, and private history persisted in Supabase PostgreSQL. |
| **Newborn Care Log & Personal Safety Plan** | Implemented | Gentle convenience log for feeds, diapers, and naps, plus a private postpartum safety plan storing trusted contacts, personal calming steps, and warning signs. |
| **Profile Photo, Privacy Controls & Data Rights** | Implemented | Auto-compressed profile photo upload, granular partner sharing toggles (with instant revocation), per-doctor record authorization toggles, full personal data export (`JSON`), and password-confirmed permanent account deletion. |

### 2. Maternal Mental Health Screening (PHQ-9 + Sections A–G)

| Feature | Implementation Status | Description |
| :--- | :--- | :--- |
| **Non-Compulsory Entry & 4-State Dashboard Tracking** | Implemented | Mothers are never forced to complete screening during registration. They can start from the dashboard, click **Skip for Now** on the *Before You Begin* screen, or **Pause & Save** at any question and resume from the exact saved question later. |
| **30-Question Step-by-Step Screening (Sections A–G)** | Implemented | One-question-at-a-time interface (`Question 1 of 30`) covering **Section A: PHQ-9 (Q1–Q9)**, **Section B: Functional Difficulty (Q10)**, **Section C: Previous Mental Health History (Q11–Q15)**, **Section D: Substance-Use History (Q16–Q20)**, **Section E: Medication & Medical History (Q21–Q24)**, **Section F: Environmental & Psychosocial Factors (Q25–Q27)**, and **Section G: Additional Postpartum Information (Q28–Q30)** with conditional fields for Q21, Q24, and Q27. |
| **Scoring, Review Screen & Clinical Safety Alerts** | Implemented | Pre-submission review screen (*Review My Answers*, *Edit Answers*, *Submit Screening*). Calculates PHQ-9 total (`0–27`) strictly from Q1–Q9 (`0–4 Minimal`, `5–9 Mild`, `10–14 Moderate`, `15–19 Moderately severe`, `20–27 Severe`), excluding Q10–Q30. Any positive **Q9** response immediately displays a safety-support message and crisis helplines (`999`, Kaan Pete Roi) without waiting for final scoring; **Q15 = Yes** flags for further professional assessment without auto-diagnosing; **Q25** safety concerns surface confidential helplines (`999`, `109`). |

### 3. Relaxation, Self-Care & Mental Health Education

| Feature | Implementation Status | Description |
| :--- | :--- | :--- |
| **Relax & Breathe Self-Care Hub** | Implemented | Interactive **Guided Breathing Timer** (4-4-6 Calm Breathing & Box Breathing), **2,000 ml Daily Hydration Tracker**, **8-Hour Sleep Tracker & 7-Day Chart**, **Postpartum Nutrition Guide**, and **Do Something You Love** (Private Journal, Calm Sketch Pad with saved drawings, Reading, and Knitting logs). |
| **Curated PPD Video Library (EN & বাংলা)** | Implemented | Dedicated **Videos** tab in both Mother Mode and Father Mode featuring verified educational YouTube videos (Mayo Clinic, Cleveland Clinic, LifeSpring Limited, Prothom Alo, Channel 24, Jamuna TV, and JOTNO Official) with watched-progress tracking. |
| **JOTNO AI Companion** | Implemented | 24/7 bilingual (**English & বাংলা**) supportive AI chat powered by **Google Gemini (`gemini-3.5-flash-lite`)** with multi-provider fallback (Ollama / Groq / OpenRouter / built-in guide), strict non-diagnostic prompts, and hard-coded crisis escalation (`999`, Kaan Pete Roi). |
| **Solo Mini-Games & Husband–Wife Multiplayer** | Implemented | 3 relaxing solo games (**Lavender Memory Match**, **Lotus Bubble Pop**, **Cozy 2048 Bloom**) and 3 **Husband & Wife Multiplayer** games (**Couple Tic-Tac-Toe**, **Couple Trivia Sync**, **Co-op Love Story Builder**) supporting live 2-phone sync via PostgreSQL and same-device Pass & Play. |
| **Motherhood Circle & Dad Community** | Implemented | Role-isolated peer communities (`403` enforced cross-circle) supporting anonymous posting, profile avatars, likes, Enter-to-submit comments, owner deletion, and safety reporting. |

### 4. Father Mode, Family Support & Father Academy

| Feature | Implementation Status | Description |
| :--- | :--- | :--- |
| **Consent-Gated Partner Updates** | Implemented | Partners link via a mother-generated private code. Father Mode displays **only** high-level wellness updates explicitly toggled ON by the mother—never private chats, journals, individual screening responses, or prescriptions (*support, never surveillance*). |
| **Father Education & Micro-Course** | Implemented | **Guidelines for Father**, **Articles Library**, **4-Lesson PPD Micro-Course with Quiz**, and **Animation Storyboards** covering postpartum warning signs, non-judgmental listening, and when to encourage clinical consultation. |
| **Practical Support Tools** | Implemented | **How to Help Today** daily checklist, **Night-Shift & Protected Rest Planner**, **Supportive Conversation Scripts**, and **One-Way Kindness Notes** sent directly to the mother's dashboard. |

### 5. Professional Consultation, Doctor Portal & Platform Governance

| Feature | Implementation Status | Description |
| :--- | :--- | :--- |
| **Doctor Portal & BMDC Verification** | Implemented | Dedicated doctor registration with credential document attachment and administrator verification lock (`pending` / `approved` / `rejected`). Approved doctors manage availability, fees, confirmed appointments, printable clinical records (diagnoses, prescriptions, consultation notes, follow-ups), and mother-authorized patient folders displaying full **Q1–Q30** screening responses and Q9/Q15/Q25 alert flags. |
| **Admin Governance Desk** | Implemented | Manages clinician credential verification, public community report moderation, role-targeted announcements, and downloadable CSV security audit logs—with zero access to private mother health records, screening answers, or chats. |
| **Interactive Swagger API Explorer & Android Updater** | Implemented | Live OpenAPI 3.0.3 documentation at `/api-docs` (94 HTTP operations across 9 domain groups) and an in-app Android APK update checker (`GET /api/app/version`, `v1.5.0`). |

### 6. Upcoming, Coming-Soon & Prototype-Only Features

To maintain full transparency for users and reviewers, the following modules are explicitly marked in the application UI as upcoming or prototype demonstrations rather than live clinical/commercial services:

| Feature | Current Status | Notes |
| :--- | :--- | :--- |
| **Free Staffed Counselling Sessions** | Coming Soon | Mother accounts track reserved entitlement (2 free sessions & 2 counsellor replacements) and a live priority notification waitlist; live free counsellors are not yet staffed. |
| **Available Specialists Sample Profiles (`Dr. A`, `Dr. B`, `Dr. C`)** | Demo Only (Fallback) | Displayed under *Find a Psychiatrist* with an explicit *"Demo only. These profiles do not represent real doctors."* notice and zero-charge booking preview whenever no admin-approved real doctors are active in the database. Real approved doctors replace these cards automatically. |
| **Consultation Payment Step (`bKash` / `Nagad` / `Card`)** | Prototype Flow | Simulates payment verification references and terms acceptance to trigger Doctor Portal notifications; not yet connected to a live merchant payment gateway. |
| **Guided Meditation Audio Library** | Coming Soon | Dedicated placeholder screen (`MeditationComingSoonPage`); guided breathing timer is live. |
| **Personalized Clinical Nutritionist Consultations** | Coming Soon | General postpartum nutrition guidance is live; 1-on-1 clinical dietitian booking is planned. |

---

## Prototype Preview

| Mother Mode Home | Relax & Breathe | Chat with Jotno AI |
| :---: | :---: | :---: |
| ![Mother Mode](screenshots/mother-mode.png) | ![Relax & Breathe](screenshots/relax-breathe.png) | ![Jotno AI](screenshots/jotno-ai.png) |

| Father Mode |
| :---: |
| ![Father Mode](screenshots/father-mode.png) |

---

## Technology Stack

### Core Platforms & Development Tools

| Technology | Purpose |
| :--- | :--- |
| **Google Antigravity** | AI-assisted application development |
| **Supabase** | Database management (PostgreSQL) and backend data services |
| **Vercel** | Production web application and serverless API deployment and hosting |
| **GitHub** | Version control, source code management, CI/CD Actions, and APK Releases |
| **Figma** | UI/UX design system and interactive prototyping |

### Verified Application Stack (From Repository)

| Layer | Technologies |
| :--- | :--- |
| **Frontend & Mobile** | React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router v7, Lucide Icons, Capacitor 7 (Android APK + native `StatusBar` & `App` plugins) |
| **Backend & API** | Node.js (`>= 22.0.0`), Express 4, TypeScript, Vercel Serverless Function adapter (`api/index.js`), Swagger UI 5 / OpenAPI 3.0.3 (`/api-docs`, `/api/openapi.json`) |
| **Database & Persistence** | Supabase PostgreSQL (`pg` via Transaction Pooler for primary `jotno.*` relational schema; `@supabase/supabase-js` + `supabase/schema.sql` RLS tables), Node.js `node:sqlite` fallback for zero-config local development, `localStorage` draft & offline cache |
| **Authentication & Security** | JWT (`jsonwebtoken`), salted `scrypt` password hashing (`node:crypto`), role-based & verification-gated Express middleware, access audit logging |
| **AI Companion Router** | Multi-provider free AI router supporting **Google Gemini (`gemini-3.5-flash-lite`)**, local **Ollama** (auto-detects local models), **Groq**, **OpenRouter**, and a safe bilingual fallback with hard-coded crisis detection |
| **Design System** | Pastel lavender Light Mode & Midnight Lavender Dark Mode (`#431A60`, `#7A4C9E`, `#F4EAFF`, `#0E061C`), Playfair Display & Noto Serif/Sans Bengali typography, custom SVG lotus artwork |

---

## System Architecture

JOTNO uses a unified TypeScript architecture deployed on **Vercel** with **Supabase PostgreSQL** as the persistent cloud database and **Capacitor** wrapping the compiled web application for Android.

```mermaid
flowchart TD
    subgraph Clients["Client Layer (Web & Android)"]
        WEB["Responsive Web App (Mobile / Tablet / PC)\nReact 18 + Vite + Tailwind CSS"]
        APK["Android APK (Capacitor 7)\nCalls Vercel Production API"]
    end

    subgraph Vercel["Vercel Platform (Production Hosting)"]
        STATIC["Static SPA Assets (client/dist)\nRewrites non-API routes to index.html"]
        API["Express Serverless API (api/index.js -> server/dist)\nJWT Auth · Role Guards · Validation · Audit Logs"]
        SWAGGER["Swagger UI (/api-docs) & OpenAPI JSON (/api/openapi.json)"]
    end

    subgraph DataAI["Backend Services & External Integrations"]
        PG["Supabase PostgreSQL (Transaction Pooler)\n29+ tables in private jotno.* schema + RLS public.* tables"]
        AI["AI Companion Router\nHard-Coded Crisis Guardrail -> Gemini / Ollama / Fallback"]
        YT["Embedded Curated YouTube PPD Videos (oEmbed Verified)"]
    end

    WEB --> STATIC
    WEB --> API
    APK --> API
    API --> SWAGGER
    API --> PG
    API --> AI
    WEB -.-> YT
    APK -.-> YT
```

### Data Flow & Access Boundaries

1. **Client to API:** Web clients issue same-origin `/api/*` requests; the Capacitor Android app routes API calls automatically to the deployed Vercel origin (`VITE_API_BASE_URL` or production default).
2. **Authentication & Role Isolation:** Every protected endpoint validates the Bearer JWT (`requireAuth`) and enforces role checks (`requireRole('mother' | 'father' | 'doctor' | 'admin')`). Clinical endpoints additionally require `requireVerifiedDoctor`.
3. **Database Layer:** When `DATABASE_URL` is configured (production on Vercel), `server/src/db.ts` connects to Supabase PostgreSQL (`search_path = jotno, public`) via `pg.Pool`. When `DATABASE_URL` is omitted locally, the same queries run transparently against a local SQLite file via Node 22's `node:sqlite`.
4. **Consent Enforcement:** Father Mode queries read partner summaries **only** when `partner_links.status = 'linked'` and the specific mother-controlled boolean toggle is enabled. Doctor folder queries enforce an active `patient_authorizations` record before returning PHQ-9 screening details or mood history.

---

## Team Members & Responsibilities

### Kakon – Team Leader & Idea Initiator

- Identified the core problem of postpartum depression.
- Initiated the project concept and overall vision.
- Led the team and coordinated project direction.
- Contributed to strategic decisions and core feature planning.

### Zarin – Researcher & Product Development Strategist

- Conducted research on postpartum depression and maternal mental health.
- Consulted psychiatrists and gynecologists to understand clinical perspectives.
- Collected professional insights and translated research into product requirements.
- Proposed and developed product features.
- Introduced Father Mode as a family-support concept.
- Contributed to product innovation and feature planning.

### Mahir – Technical Lead & Development Coordinator

- Led the technical development workflow.
- Used Google Antigravity for AI-assisted application development.
- Integrated Supabase for database and backend services.
- Deployed and hosted the application using Vercel.
- Managed the GitHub repository and technical workflow.
- Managed the Figma account and supported prototyping.
- Guided technical implementation and development decisions.

### Sporshi – Design, Prototyping & Marketing Strategist

- Contributed hardware resources for development.
- Participated in prompting and AI-assisted development.
- Contributed to application design and prototyping.
- Helped maintain UI consistency.
- Conducted marketing research and discussions.
- Explored target audiences, market opportunities, and business models.

### Team Contribution Summary

| Member | Primary Role | Core Focus Areas |
| :--- | :--- | :--- |
| **Kakon** | Team Leader & Idea Initiator | Problem identification, project vision, team leadership, strategic & core feature planning |
| **Zarin** | Researcher & Product Development Strategist | PPD research, psychiatrist & gynecologist consultations, clinical requirements, Father Mode & feature innovation |
| **Mahir** | Technical Lead & Development Coordinator | Technical architecture, Google Antigravity development workflow, Supabase & Vercel integration, GitHub & Figma management |
| **Sporshi** | Design, Prototyping & Marketing Strategist | UI/UX design & consistency, prototyping, hardware & AI-assisted development support, market & business model research |

---

## Installation & Setup Instructions

### Prerequisites

- **Node.js** `>= 22.0.0` (required for the built-in `node:sqlite` local development fallback)
- **npm** `>= 10`
- **Git**
- *(Optional, for cloud database)* A free [Supabase](https://supabase.com) PostgreSQL project
- *(Optional, for local Android APK builds)* Android Studio & Java 17+

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/mahir-dev007/Jotno.git
cd Jotno
npm install
npm --prefix client install
npm --prefix server install
```

### 2. Configure Environment Variables

Never commit real secrets or `.env` files to Git. Copy the provided templates and fill in placeholders with your own values:

#### Frontend (`client/.env.local` from [`client/.env.example`](./client/.env.example))

```env
# Optional: custom backend URL when building Android APK
VITE_API_BASE_URL=

# Optional: Supabase client URL and anon/publishable key
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

#### Backend (`server/.env` from [`server/.env.example`](./server/.env.example))

```env
PORT=4000
JWT_SECRET=replace-with-a-strong-random-secret

# Supabase PostgreSQL Transaction Pooler URI (leave blank to use local SQLite)
DATABASE_URL=postgresql://postgres.your-ref:your-password@your-pooler-host:6543/postgres

# AI Provider Routing: auto | ollama | gemini | groq | openrouter
AI_PROVIDER=auto

# Option A: Free local Ollama
OLLAMA_URL=http://127.0.0.1:11434
OLLAMA_MODEL=

# Option B: Free cloud LLM keys (leave unused providers blank)
GEMINI_API_KEY=your-gemini-api-key
GEMINI_MODEL=gemini-3.5-flash-lite
GROQ_API_KEY=
OPENROUTER_API_KEY=
```

### 3. Optional Supabase Schema Setup

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor -> New Query**, paste [`supabase/schema.sql`](./supabase/schema.sql), and run it to configure `profiles`, `mental_health_screenings`, `chat_messages`, and `self_care_logs` with Row Level Security (RLS).
3. When `DATABASE_URL` is configured on the server, the Express API automatically initializes and queries the relational application tables in PostgreSQL.

### 4. Run Locally

```bash
# Development mode (Client on http://localhost:5173, API + Swagger on http://localhost:4000)
npm run dev

# Or Production mode (builds client & server, serves SPA + API + Swagger on http://localhost:4000)
npm run build
npm start
```

Local URLs once running:
- **Web App:** `http://localhost:4000` (or `http://localhost:5173` in `npm run dev`)
- **Swagger API Explorer:** `http://localhost:4000/api-docs`
- **API Health Check:** `http://localhost:4000/api/health`

### 5. Optional Android Capacitor Sync

```bash
npm run android:sync
npm run android:open
```

### Getting Started

Create an account directly in the application as a **Mother**, **Father**, or **Doctor / Mental Health Professional**, review and accept the 4 required post-signup consents, and explore the dashboard. All profiles, profile photos, hydration logs, sleep records, journals, mood entries, PHQ-9 & maternal mental health screenings, community posts, multiplayer games, and AI conversations persist in **Supabase PostgreSQL** (or local SQLite in offline dev) with zero pre-seeded dummy user accounts.

---

## Deployment Documentation

### Vercel Web & Serverless API Hosting

Deployment is configured via [`vercel.json`](./vercel.json) and the Express serverless entry point [`api/index.js`](./api/index.js):

- **Install Command:** `npm install && npm --prefix client install && npm --prefix server install`
- **Build Command:** `npm run build` (compiles `client/dist` via Vite and `server/dist` via `tsc`)
- **Output Directory:** `client/dist`
- **Serverless Function Bundle:** `api/index.js` includes `server/dist/**` and handles all `/api/*`, `/api-docs`, and `/swagger` routes via rewrites in `vercel.json`.

#### Steps to Deploy Your Own Instance on Vercel

1. Import the GitHub repository in the [Vercel Dashboard](https://vercel.com).
2. Configure the following Environment Variables in **Project Settings -> Environment Variables** (use your own values—never commit credentials):
   - `DATABASE_URL` (Supabase Transaction Pooler PostgreSQL URI)
   - `JWT_SECRET` (strong random production secret)
   - `GEMINI_API_KEY` and `GEMINI_MODEL` (e.g., `gemini-3.5-flash-lite`) — or `GROQ_API_KEY` / `OPENROUTER_API_KEY`
   - `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` *(optional client config)*
3. Deploy from `main`. Every subsequent push to `main` triggers an automatic production build and deployment.
4. Verify live health at `https://<your-domain>/api/health` and interactive API documentation at `https://<your-domain>/api-docs`.

### Automated Android APK Releases (GitHub Actions)

The workflow [`.github/workflows/android-apk.yml`](./.github/workflows/android-apk.yml) automatically builds the frontend, runs `npx cap sync android`, compiles `app-debug.apk` with the Android SDK on `ubuntu-latest`, and publishes `Jotno-Android.apk` to GitHub Releases.

---

## Roadmap & Future Development

### Completed Milestones

- [x] **Phase 1:** Problem research, clinician consultations, visual design system, interactive Figma prototype (Mother Mode, Father Mode, Self-Care, Screening flow, and Jotno AI Chat), and awareness demonstration video.
- [x] **Phase 2:** Full-stack responsive Web App (Mobile, Tablet, PC) + Capacitor Android project, live free AI companion, Supabase PostgreSQL persistence, Doctor Portal, Admin Governance Desk, and Vercel production deployment.
- [x] **Phase 3:** Complete **PHQ-9 + Sections A–G (Q1–Q30)** one-question-at-a-time screening with 4-state dashboard card and Q9/Q15/Q25 safety alerts, post-signup 4-Consent Acknowledgements, full 19-section Privacy Policy & 23-section User Policy, live **Swagger / OpenAPI 3.0.3** documentation (`/api-docs`), full **বাংলা & English** bilingual support, Light & Dark Mode, curated PPD Videos tab, Solo Mini-Games & live Husband–Wife Multiplayer, Profile Photo Upload, In-App Android APK Update Checker (`v1.5.0`), Personal Safety Plan, Newborn Care Log, Protected Rest Planner, Supportive Father Scripts, and verified emergency helpline escalation (`999`, `109`, Kaan Pete Roi).

### Under Development / Coming Soon

- [ ] Onboarding and verifying licensed volunteer/partner counsellors to launch live **Free Counselling** sessions for reserved mother entitlements.
- [ ] Guided postpartum audio meditation sessions and localized Bangla audio tracks.
- [ ] Live merchant payment gateway integration (bKash / Nagad / SSLCommerz) for paid specialist consultations.
- [ ] Signed Google Play Store production release bundle (`.aab`) alongside direct GitHub APK releases.

### Future Possibilities

- [ ] Hospital and maternity clinic onboarding workflows across Bangladesh for postpartum follow-up care.
- [ ] Offline-first Progressive Web App (PWA) caching for low-connectivity rural regions.
- [ ] Structured longitudinal mood and PHQ-9 trend charts exportable as clinical PDFs for in-person doctor visits.
- [ ] Expanded regional Bengali dialect voice accessibility for mothers with lower literacy barriers.

---

## License, Privacy Policy & User Policy

- **Open-Source License:** Licensed under the **GNU Affero General Public License v3.0 (GNU AGPLv3)**. See [`LICENSE`](./LICENSE).
- **Privacy Policy (v1.0, 19 Sections):** See [`PRIVACY_POLICY.md`](./PRIVACY_POLICY.md) (in-app at `/privacy-policy` and `/legal?tab=privacy`).
- **User Policy and Terms of Use (v1.0, 23 Sections):** See [`USER_AGREEMENT.md`](./USER_AGREEMENT.md) (in-app at `/user-policy` and `/legal?tab=terms`).

---

## Privacy, Security & Medical Disclaimer

### Verified Privacy & Security Practices

The following safeguards are directly implemented in this repository:

- **Password & Session Security:** Passwords are never stored in plain text (`node:crypto` salted `scrypt` hashing); API authentication uses signed Bearer JWT tokens (`jsonwebtoken`) over HTTPS/TLS in production.
- **Role-Based Access Control:** Separate middleware enforces Mother, Father, Verified Doctor, and Admin access boundaries.
- **Mother-Controlled Consent:** Screening answers, private journals, and AI chats are never shared automatically with partners or doctors. Partner sharing is strictly opt-in and revocable; doctor access to patient folders requires active mother authorization.
- **Admin Data Isolation:** Admin endpoints support credential verification, community moderation, and audit-log CSV exports without exposing private mother mood logs, chats, journals, screening answers, or prescriptions.
- **User Data Sovereignty & Auditability:** Users can export their personal data (`GET /api/auth/export-data`), permanently delete their account (`DELETE /api/auth/account`), and review consent records (`user_consents` and `access_audit_logs`).
- **Scope Note:** JOTNO is an open-source software platform and does not claim formal third-party security certifications or regulatory accreditation (such as HIPAA, ISO 27001, or clinical medical device approval). Organizations deploying JOTNO for clinical operations should complete formal legal, clinical governance, and security audits appropriate to their jurisdiction.

### Medical & Emergency Disclaimer

JOTNO (Matri-Jotno) is a maternal mental health awareness, self-care, voluntary screening, and support-facilitation platform. **Screening results (including PHQ-9 scores) are not a medical diagnosis.** The application and its AI companion do **not** provide clinical diagnoses, psychiatric evaluations, therapy, medication prescriptions, or emergency medical services, and do **not** replace psychiatrists, gynecologists, or other qualified healthcare professionals.

If you or someone you know is experiencing severe psychological distress, thoughts of self-harm, feeling unsafe, or any medical emergency, seek immediate help from a qualified healthcare professional or emergency services:

- **Bangladesh National Emergency Service:** `999`
- **National Helpline for Violence Against Women & Children (Bangladesh):** `109`
- **Kaan Pete Roi Emotional Support Helpline:** `+880 1779-554391` / `+880 1779-554392`
- **Or visit your nearest emergency hospital immediately.**
