<div align="center">

# Jotno (Matri-Jotno · মাতৃ যত্ন)
### Maternal Mental Health & Postpartum Support Companion — *Built for Aethermind Hackathon*

> **“- যত্ন, মায়ের জন্যও। -”**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_on_Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://jotno-sigma.vercel.app)
[![Swagger API Docs](https://img.shields.io/badge/Swagger_API-Interactive_Docs-85EA2D?style=for-the-badge&logo=swagger&logoColor=black)](https://jotno-sigma.vercel.app/api-docs)
[![Android APK](https://img.shields.io/badge/Android_App-Download_APK-3DDC84?style=for-the-badge&logo=android&logoColor=white)](https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk)
[![YouTube Demo](https://img.shields.io/badge/Video_Demo-Watch_on_YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/ra81M2WrJeg)
[![Figma Prototype](https://img.shields.io/badge/Interactive_Prototype-View_in_Figma-7A4C9E?style=for-the-badge&logo=figma&logoColor=white)](https://www.figma.com/make/L461dKvqqoskSLaUrB7cOo/Jotno-Prototype)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-431A60?style=for-the-badge)](./LICENSE)

</div>

---

## Overview

**Jotno** (**Matri-Jotno · মাতৃ যত্ন**) is an open-source maternal mental health and postpartum depression (PPD) support companion built for the **Aethermind Hackathon**. It provides new mothers with a safe, low-friction, judgment-free space to navigate everyday emotional overwhelm—while equipping partners with consent-respecting awareness tools and connecting families with verified mental-health professionals.

- **Live Web App (Vercel):** [Open Jotno Live Demo](https://jotno-sigma.vercel.app)
- **Interactive Swagger API Docs (OpenAPI 3.0):** [Explore API in Swagger UI](https://jotno-sigma.vercel.app/api-docs) · [Raw OpenAPI JSON](https://jotno-sigma.vercel.app/api/openapi.json)
- **Android App (APK):** [Download Latest `Jotno-Android.apk`](https://github.com/mahir-dev007/Jotno/releases/latest/download/Jotno-Android.apk)
- **Video Demonstration:** [Watch the Jotno Story & Prototype Walkthrough](https://youtu.be/ra81M2WrJeg)
- **Interactive Prototype:** [Explore Jotno on Figma](https://www.figma.com/make/L461dKvqqoskSLaUrB7cOo/Jotno-Prototype)

---

## Problem Statement

Postpartum depression (PPD) frequently goes unspoken and unnoticed. Many new mothers experience sleeplessness, emotional numbness, loss of appetite, and quiet overwhelm behind closed doors—feeling pressured to appear "fine" in front of family. In many households, partners are not uncaring; they simply lack the awareness to recognize subtle postpartum symptoms and do not know how to offer meaningful, respectful support.

---

## Solution & Core Features

Jotno bridges the gap between unexpressed postpartum struggles and accessible daily care through a calm pastel-lavender interface (**Light Mode & Midnight Lavender Dark Mode**) across **Mobile, Tablet, PC Web, and Android APK** with full **English & বাংলা (`EN | বাংলা`)** support:

| Feature | Description |
| :--- | :--- |
| **Role-Based Onboarding, Profiles & Photos** | Separate flows for **Mother Mode**, **Father Mode**, **Doctor Portal**, and **Admin Governance**, with real **Profile Photo Upload** (auto-compressed), **Light/Dark Mode**, and **Supabase PostgreSQL** persistent storage. |
| **Mother Mode Dashboard** | Low-friction pastel lavender home with daily Mood Check-ins, weekly emotional rhythm, one-way partner kindness notes, and quick care shortcuts. |
| **Gentle Self-Care (*Relax & Breathe*)** | Interactive **Guided Breathing Timer** (4-4-6 & Box Breathing), **2,000 ml Hydration Tracker**, **8-Hour Sleep Tracker & 7-day chart**, **Do Something You Love** (Private Journal, Calm Sketch Pad, Reading, Knitting), and **Gentle Newborn Care Log**. |
| **Jotno AI Companion** | Live empathetic 24/7 bilingual AI companion (**Google Gemini `gemini-3.5-flash-lite`**) with quick-reply chips, role-aware suggestions, strict non-diagnostic guardrails, and automatic Bangladesh crisis escalation (`999` & Kaan Pete Roi). |
| **Curated PPD Videos (EN & বাংলা)** | Dedicated **Videos** tab in both Mother Mode and Father Mode featuring verified clinician videos (Mayo Clinic, Cleveland Clinic, LifeSpring, Prothom Alo, Jamuna TV, Channel 24, and Jotno Official) with watched-progress tracking. |
| **Mini-Games & Husband–Wife Multiplayer** | 3 calming solo games (**Lavender Memory Match**, **Lotus Bubble Pop**, **Cozy 2048 Bloom**) plus 3 live **Husband & Wife Multiplayer** games (**Couple Tic-Tac-Toe**, **Couple Quiz Sync**, **Co-op Love Story Builder**) supporting both live 2-phone sync and same-device Pass & Play. |
| **PHQ-9 & Maternal Mental Health Screening** | Public-domain **PHQ-9 (Q1–Q9)** depression severity screening + comprehensive **Sections B–G (Q10–Q30)** maternal mental health intake (functional difficulty, history, medications, psychosocial & postpartum context), optional launch skip with a dedicated **Mother Dashboard** screening card, clinician alert flags, and persistent Supabase storage. |
| **Motherhood Circle & Dad Community** | Role-isolated peer communities with anonymous posting, profile avatars, likes, Enter-to-submit comments, owner delete, and safety reporting. |
| **Father Mode & Father Academy** | Consent-gated partner mood updates (*support, never surveillance*), Guidelines for Father, **Night-Shift & Protected Rest Planner**, **Supportive Conversation Scripts**, One-Way Kindness Notes, daily checklist, Articles Library, 4-lesson PPD Micro Course + Quiz, and Animation Storyboards. |
| **Doctor Portal, Admin Desk & In-App Updates** | BMDC credential registration & verification lock, isolated mother-authorized patient folders, printable clinical documents, payment-gated appointment notifications, community safety moderation, CSV audit logs, and **In-App APK Update Checker (`v1.5.0`)**. |

---

## Prototype Preview

| Mother Mode Home | Relax & Breathe | Chat with Jotno AI |
| :---: | :---: | :---: |
| ![Mother Mode](screenshots/mother-mode.png) | ![Relax & Breathe](screenshots/relax-breathe.png) | ![Jotno AI](screenshots/jotno-ai.png) |

| Father Mode |
| :---: |
| ![Father Mode](screenshots/father-mode.png) |

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite, Tailwind CSS, Lucide Icons, Capacitor (Android APK)
- **Backend & Serverless API:** Node.js, Express, TypeScript, Vercel Serverless Functions (`api/index.js`)
- **Database, Auth & Persistent Sync:** **Supabase** (PostgreSQL, Auth, Row Level Security via `supabase/schema.sql`) + `localStorage` offline retry queue for zero-data-loss syncing + SQLite local dev engine
- **AI Companion:** Multi-provider free AI router (Live **Google Gemini `gemini-3.5-flash-lite`**, Local Ollama `gemma4:12b`, Groq Free Tier, OpenRouter Free, plus safe bilingual fallback)
- **Hosting & CI/CD:** **Vercel** (Production Web & Serverless API) + GitHub Actions automated Android APK build & GitHub Releases (`v1.5.0`)
- **Design System:** Soft pastel lavender Light Mode & Midnight Lavender Dark Mode (`#431A60`, `#7A4C9E`, `#F4EAFF`, `#0E061C`), native Android `StatusBar` sync, Playfair Display & Noto Serif/Sans Bengali typography, custom lotus iconography

---

## Local Setup & Supabase Sync Guide

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/mahir-dev007/Jotno.git
cd Jotno
npm install
npm --prefix client install
npm --prefix server install
```

### 2. Configure Supabase Environment Variables
1. Create a free project at [supabase.com](https://supabase.com).
2. Open **SQL Editor -> New Query**, paste the contents of [`supabase/schema.sql`](./supabase/schema.sql), and run it to create `profiles`, `mental_health_screenings`, `chat_messages`, and `self_care_logs` with Row Level Security (RLS) enabled.
3. Copy `client/.env.example` to `client/.env.local` (gitignored) and add your credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-ref.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```
4. Configure `server/.env` (from `server/.env.example`) with your Supabase PostgreSQL connection string (`DATABASE_URL`) and optional free `GEMINI_API_KEY` or `GROQ_API_KEY`.

### 3. Run Locally
```bash
# Development mode (Web on :5173, API on :4000)
npm run dev

# Or Production mode (single server on http://localhost:4000)
npm run build
npm start
```

### Getting Started
Create a real account directly from the app as a **Mother**, **Father**, or **Doctor / Mental Health Professional**—all user profiles, profile photos, hydration logs, journals, sleep records, mood entries, PHQ-9 & maternal mental health screenings, and AI conversations persist directly in **Supabase PostgreSQL** with zero pre-seeded dummy data.

---

## Roadmap

- [x] **Phase 1:** Problem research, visual design system, interactive Figma prototype (Mother Mode, Father Mode, Self-Care, Screening flow, and Jotno AI Chat), and awareness demonstration video.
- [x] **Phase 2:** Full-stack responsive Web App (Mobile, Tablet, PC) + Capacitor Android project, live free AI companion, Supabase Auth/PostgreSQL RLS persistent sync, Doctor Portal, Admin Governance Desk, and Vercel production deployment.
- [x] **Phase 3:** Full **বাংলা & English** bilingual support, Light & Dark Mode, curated PPD Videos tab, Solo Mini-Games & live Husband–Wife Multiplayer, Profile Photo Upload, In-App Android APK Update Checker (`v1.5.0`), Personal Safety Plan, Newborn Care Log, Protected Rest Planner, Supportive Father Scripts, and verified emergency helpline escalation (`999`, Kaan Pete Roi).

---

## License, Privacy Policy & User Policy

- **Open-Source License:** Licensed under the **GNU Affero General Public License v3.0 (GNU AGPLv3)**. See [`LICENSE`](./LICENSE).
- **Privacy Policy (v1.0, 19 Sections):** See [`PRIVACY_POLICY.md`](./PRIVACY_POLICY.md) (in-app at `/privacy-policy` & `/legal?tab=privacy`).
- **User Policy and Terms of Use (v1.0, 23 Sections):** See [`USER_AGREEMENT.md`](./USER_AGREEMENT.md) (in-app at `/user-policy` & `/legal?tab=terms`, accepted during registration).

---

## Medical Disclaimer

Jotno is designed for emotional support, self-care, awareness, and professional-care facilitation only. It does **not** provide medical diagnosis, clinical therapy, medication prescriptions, or emergency medical services. Anyone experiencing severe postpartum depression, self-harm thoughts, or emotional crisis should immediately consult a qualified healthcare professional or contact emergency services (**999** in Bangladesh, or **Kaan Pete Roi**: `+880 1779-554391`).
