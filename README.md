# Beyond Limits — Inclusive, Gamified & AI-Powered Learning Platform

> **Education for Every Mind.**  
> Beyond Limits is an accessibility-first, full-stack learning platform built specifically for **disabled and neurodivergent learners** — including blind/low-vision, deaf/hard-of-hearing, ADHD, and autistic students.

---

## 1. Project Vision & Problem Statement

Traditional e-learning platforms rely heavily on long passive videos, cluttered interfaces, low-contrast colors, and one-size-fits-all testing — creating major barriers for disabled and neurodivergent students.

**Beyond Limits** solves this by combining:
- **Short, hands-on gamified missions** instead of passive lecture videos
- **WCAG-focused accessibility controls** (themes, reduced motion, dyslexia-friendly spacing, screen-reader navigation, voice control, and calm breathing breaks)
- **Real-time Adaptive MCQ Quizzes** that scaffold struggling learners and challenge high performers
- **A kind, motivating AI Tutor** powered by Google Gemini
- **ArtAbility Studio & Artisan Marketplace** that empowers disabled students to create, showcase, and sell their artwork and handmade crafts safely

---

## 2. Core Features

### A. Accessibility-First Experience
- **3 High-Contrast Themes** (accessible from a compact 3-emoji toolbar on the Dashboard and in Settings):
  - `☀️ Morning Sun` — Crisp bright education theme
  - `🌙 Dreamy Night` — Deep midnight purple dark mode with universal high-contrast surfaces & text
  - `⚫ Monochrome Mind` — Distraction-free black-and-white focus theme
- **Working Accessibility Controls:**
  - Text scaling (`Default`, `Large`, `Extra Large`)
  - High Contrast mode (compatible with both light and dark themes)
  - **Reduced Motion** (disables CSS animations & transitions globally)
  - **Dyslexia-Friendly & Calm Reading** (wider letter/word spacing, `1.85` line height, removes cursive italics & sparkles)
  - **Screen Reader Optimized Mode** (`4px` focus outlines, explicit link underlines, hides decorative icons)
  - **Automatic Route Announcements & Focus Management** (`aria-live="polite"` + auto-focus to `#main-content` on route change)
  - Skip-to-content links across all layouts and `Escape`-to-close modal support
- **Voice & Sensory Tools:**
  - Hands-free **Voice Navigation** (Web Speech API)
  - **Text-to-Speech ("Read Aloud")** & Simplified Concept mode in lessons
  - **1-Minute Calm Breathing Break** (`4-2-4` guided breathing circle with optional chime) embedded inside lessons and quizzes

### B. 100% Gamified, Video-Free Courses (All 6 Subjects)
Every course uses a predictable, ADHD/Autism-friendly **3-Mission Interactive Lab** (`+50 XP` per mission) before launching an Adaptive MCQ Quiz:
1. **Mathematics Foundations (`Apple & Pizza Math Lab`):**
   - `🍎 Apple Orchard Addition` — Animated `+1` / `+2` apples drop into a woven basket with a Hop-Along Number Line
   - `🍕 Pizza Sharing Subtraction` — Animated slices fly off a wooden pizza board to a chomping Pizza Buddy while showing exact leftovers
   - `🌻 Sunflower Multiplication Garden` — Equal-group flower pot builder (`3 × 2 = 6`)
   - `🍕 Fair-Share Pizza Division` (`math-4`) — Deal 8 slices equally onto friend plates (`8 ÷ 2 = 4`)
2. **Exploring Our World: Science:**
   - `Living vs. Non-Living Lab`, `Photosynthesis Simulator`, `Food Chain Builder` (`sci-1`)
   - `States of Matter Heat Shifter`, `Clean Energy Switchboard`, `Planet Sorter` (`sci-2` to `sci-4`)
3. **English Communication Skills (`Word Craft Studio`):**
   - `Context Clue Detective`, `Sentence Snap Builder`, `Paragraph Blueprint`
4. **Digital Literacy & Safety (`Cyber Shield Academy`):**
   - `Hardware Matcher`, `Scam Shield Defender`, `Super Password Forge`
5. **Life Skills & Independence (`Daily Hero HQ`):**
   - `Calm Daily Routine Builder`, `Smart ₹500 Budget Challenge`, `Kind Communication Coach`
6. **Creative Expression & Arts (`Color & Story Canvas Lab`):**
   - `Color Alchemy Mixer`, `Mood Palette Matcher`, `3-Panel Comic Story Builder`

### C. Real-Time Adaptive Learning Engine
- **Dynamic Adaptive Quizzes:**
  - Tracks live streaks and topic accuracy across every course.
  - **2+ Streak (`Accelerated`):** Dynamically injects a **🌟 Adaptive Bonus Challenge Question** (`+75 Bonus XP`) tailored to the course.
  - **Missed Question (`Support`):** Automatically activates **🌱 Adaptive Coach Tips** with visual hints on the next question.
  - **Post-Quiz Diagnostic:** Generates topic-by-topic strengths, reinforcement targets, and personalized next-step recommendations (`Extra Practice`, `Quick Review`, or `Challenge`).
- **ML-Ready Architecture:**
  - Currently runs a transparent, explainable rule-based engine for fairness and zero cold-start issues, wrapped behind `MlAdaptiveEngineAdapter` so a Python **Bayesian Knowledge Tracing (BKT)** or **Deep Knowledge Tracing (DKT)** microservice can be plugged in seamlessly.

### D. Gemini-Powered AI Tutor
- Warm, encouraging **"Champ" mentor persona** with short, punchy explanations (no walls of text).
- Safe GitHub-Flavored Markdown rendering (`react-markdown` + `remark-gfm`, no raw HTML injection).
- **Adaptive-Aware Coaching:** Reads the learner's quiz topic mastery and offers 1-click **30-second warm-ups** for tricky topics or **Boss-Level challenges** for mastered topics.
- Supports learning style modes, lesson context, voice input, and Text-to-Speech.

### E. ArtAbility Creative Studio & Artisan Marketplace
- **Sensory Drawing Studio:** HTML5 Canvas sketching with calming color palettes and personal gallery saving.
- **Creator Submission Portal:** Students upload handmade crafts or digital art (capped at ₹5,000) and track live verification status (`Pending Review` → `Under Review` → `Approved` → `Listed in Marketplace`).
- **Public & Student Marketplace:** Community members can browse verified student-made crafts and artwork.

### F. Gamification, Sensory Games, Opportunities & Admin Portal
- **Real Persisted XP & Unlockable Ranks:** `🌱 Lv.1 Curious Explorer` → `⭐ Lv.2 Rising Star` → `🚀 Lv.3 Focus Trailblazer` → `🏆 Lv.4 Beyond Limits Champ`.
- **Sensory & Cognitive Games:** Constellation Memory and Sensory Sound Harmonizer.
- **Opportunities Hub:** Curated scholarships, schemes, and entitlements for Divyangjan learners.
- **Admin Dashboard:** Student management, Divyangjan credential verification, course management, and ArtAbility submission review & pricing approval workflow.

---

## 3. Tech Stack

### Frontend
| Category | Technology |
| :--- | :--- |
| Framework | **React 19** (`react`, `react-dom`) |
| Language | **TypeScript 6** |
| Build Tool | **Vite 8** |
| Styling | **Tailwind CSS v4** (`@tailwindcss/vite`) + custom CSS theme tokens |
| Routing | **React Router v7** (`react-router-dom`) |
| Icons | **Lucide React** (`lucide-react`) |
| Markdown Rendering | **react-markdown** + **remark-gfm** (safe, sanitized GFM rendering) |
| Speech & Audio | Browser **Web Speech API** (`speechSynthesis`, `SpeechRecognition`) + Web Audio earcons |
| Linting | **Oxlint** |

### Backend
| Category | Technology |
| :--- | :--- |
| Framework | **Spring Boot 3.3.5** (`spring-boot-starter-web`, `data-jpa`, `validation`) |
| Language | **Java 17** |
| Build Tool | **Apache Maven** |
| ORM | **Hibernate / Spring Data JPA** |
| AI Integration | **Google Gemini REST API** (`gemini-3.5-flash-lite` configurable via `.env`) |
| Config | `dotenv-java` + `application.properties` |

### Data Storage
| Layer | Technology | What It Stores |
| :--- | :--- | :--- |
| Primary Database | **MySQL 8** (`beyond_limits_db`) | Users, Courses, Lessons, Sections, Quizzes, Questions, Options, LessonProgress, QuizAttempts, Achievements, AccessibilitySettings, ArtSubmissions |
| Client Persistence | **Browser `localStorage`** | Instant sync for accessibility preferences (`bl-accessibility`), local XP/progress cache (`bl-progress`), and auth session |
| Static Course Bank | **TypeScript Modules** | `src/data/mockData.ts` & `src/data/adaptiveChallengeBank.ts` for zero-latency gamified lessons and adaptive bonus challenges |

---

## 4. High-Level Architecture

```text
┌─────────────────────────────────────────────────────────────────┐
│                    React + TypeScript + Vite                    │
│  ┌──────────────┐ ┌──────────────┐ ┌────────────┐ ┌──────────┐ │
│  │ Gamified Labs│ │ Adaptive Quiz│ │  AI Tutor  │ │ArtAbility│ │
│  └──────┬───────┘ └──────┬───────┘ └─────┬──────┘ └────┬─────┘ │
│         └────────────────┴───────────────┴─────────────┘       │
│              Accessibility Context + Voice + localStorage       │
└──────────────────────────────┬──────────────────────────────────┘
                               │ REST API (JSON / HTTP :8080)
┌──────────────────────────────▼──────────────────────────────────┐
│                 Spring Boot 3.3.5 (Java 17)                     │
│  Auth & Admin │ Courses & Quizzes │ Adaptive Engine │ Art API  │
│               │                   │ (ML Adapter)    │          │
└──────────────┬───────────────────────────────────────┬──────────┘
               │ Spring Data JPA                       │ HTTPS
               ▼                                       ▼
┌──────────────────────────────┐        ┌─────────────────────────┐
│    MySQL (beyond_limits_db)  │        │   Google Gemini API     │
└──────────────────────────────┘        └─────────────────────────┘
```

---

## 5. Running the Project Locally

### Backend (Spring Boot — Port `8080`)
```bash
cd beyond-limits/backend
mvn spring-boot:run
```
> Requires MySQL running on `localhost:3306` (`beyond_limits_db` auto-created) and `GEMINI_API_KEY` set in `.env` or environment variables.

### Frontend (Vite — Port `5173`)
```bash
cd beyond-limits
npm install
npm run dev
```
