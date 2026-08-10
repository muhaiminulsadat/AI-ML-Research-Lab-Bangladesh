# Product Requirements Document (PRD)
## ML/AI Workshop Assessment Platform

**Document Version:** 1.0.0  
**Status:** Draft / Pending Review  
**Target Release:** Next.js 16 + React 19 + TypeScript Platform Module  
**Owner:** AI/ML Research Lab Engineering Team  

---

## 1. Executive Summary & Problem Statement

### 1.1 Problem Statement
During AI/ML research lab workshops, organizers face significant friction when evaluating participant comprehension. Existing Learning Management Systems (LMS) and general quiz tools (Google Forms, Kahoot, Moodle) present critical bottlenecks:
1. **Friction-heavy onboarding:** Requiring full user registration/passwords deters participants in physical workshops.
2. **Missing ML/AI Domain Requirements:** Lack of first-class LaTeX rendering (e.g., matrix operations $\mathbf{X}^T\mathbf{X}$, loss functions $L = -\sum y_i \log \hat{y}_i$, probability distribution equations) and inline image support (confusion matrices, network diagrams).
3. **Fragile High-Concurrency Mechanics:** Disconnections, Wi-Fi drops, or page reloads cause lost progress or timer manipulation.
4. **Superficial Analytics:** Standard tools provide basic score totals but lack topic-level mastery distribution and distractor/difficulty validation essential for an AI/ML research lab.

### 1.2 Solution Overview
A high-performance, domain-specific **Workshop Assessment Platform** integrated into the research lab web application. It features:
- **Zero-account participant entry** via QR Code / 6-character Quiz Code (`AIML26`) with configurable identity fields.
- **Server-authoritative assessment engine** with immutable attempt snapshotting, randomized question/option ordering, and debounced optimistic autosave with offline fallback.
- **LaTeX Math + Diagram Editor** powered by KaTeX and live preview.
- **Lab Admin Control Room & Live Analytics** for live quiz state transitions (`DRAFT` $\rightarrow$ `PUBLISHED` $\rightarrow$ `OPEN` $\rightarrow$ `CLOSED`), live participant tracking, topic breakdown, and CSV export.

---

## 2. Technical Compatibility & Stack Integration

### 2.1 Hybrid TypeScript (.ts / .tsx) Adoption
- **Current Base:** Next.js 16 (App Router), React 19, JavaScript (`.js` / `.jsx`), Mongoose 9, Tailwind CSS v4, shadcn/ui.
- **TypeScript Interop:** Next.js natively supports hybrid JavaScript/TypeScript codebases. `tsconfig.json` and `@types` are already configured in the root.
- **Decision:** All new Quiz Platform components, Server Actions (`src/actions/quiz.action.ts`), schemas, and Zustand stores will be authored strictly in **TypeScript (`.ts` / `.tsx`)**.
- **Route Architecture (Optimal Next.js Pattern):**
  - **Admin Control Panel (`src/app/(main)/admin/quizzes/*`):** Placed in `(main)` so lab organizers seamlessly retain the main admin dashboard sidebar and navigation.
  - **Participant Assessment Portal (`src/app/(quiz)/quiz/*`):** Placed in a dedicated `(quiz)` route group with a lightweight, standalone `layout.tsx`. This isolates participants in a distraction-free, full-screen testing view with zero header/footer links that could cause accidental navigation mid-quiz.

### 2.2 Core Tech Stack
- **Framework:** Next.js 16 (App Router) + React 19 (Latest)
- **Language:** TypeScript 7.0.2 (Latest)
- **Styling:** Tailwind CSS v4 + shadcn/ui (CVA, `clsx`, `tailwind-merge`) with custom lab dark theme (`#090A0F`, `border-white/5`)
- **State Management:** `zustand` (Latest)
- **Database & ORM:** MongoDB with Mongoose 9.x (Latest)
- **Math Engine:** KaTeX (`katex`) (Latest) for server & client rendering
- **Icons:** `lucide-react` (Latest)

---

## 3. User Personas & Core Journeys

```text
                               AI/ML WORKSHOP ASSESSMENT SYSTEM
                                              │
                    ┌─────────────────────────┴─────────────────────────┐
                    │                                                   │
         ORGANIZER / LAB ADMIN                                     PARTICIPANT
                    │                                                   │
        ├── Create / Import Questions                       ├── Scan QR Code / Enter Code
        │   (MCQ, Multi-select, True/False, LaTeX)          │
        ├── Build & Configure Quiz                          ├── Register (Name, Email, Inst)
        ├── Control Quiz States (DRAFT -> OPEN -> CLOSED)   ├── Take Assessment (Autosave, Timer)
        ├── Monitor Live Progress                           ├── Instant Score & Feedback
        └── Analyze Topics & Export Leaderboard             └── View Lab Leaderboard
```

### Persona A: Lab Workshop Organizer (Admin)
- Wants to assemble a 20-question quiz in under 5 minutes using a persistent Question Bank.
- Requires live rendering of complex mathematical equations (e.g., loss functions, matrix algebra).
- Needs live visibility during the workshop (how many joined, taking, submitted).
- Needs topic-level analytics (e.g., "Participants scored 88% in GenAI but 62% in Deep Learning").

### Persona B: Workshop Participant
- Wants to scan a QR code on a projector screen, enter Name + Email + Institution, and immediately begin.
- Requires a clean, distraction-free test interface that automatically saves progress every few seconds.
- Expects resilience against temporary Wi-Fi disconnects without losing answers.

---

## 4. Feature Specifications & Requirements

### 4.1 Participant Identity & Session Management
- **No Password Requirement:** Participants join via Quiz Code (`AIML26`) or direct URL (`/quiz/AIML26`).
- **Configurable Registration Fields:** Admins can enforce required fields per workshop:
  - Name (Required)
  - Email / Participant ID (Required for leaderboard anti-spoofing)
  - Institution / Department (Optional/Configurable)
- **Session Token Security:** Upon registration, server issues an `HttpOnly` secure attempt session cookie containing signed `attemptId` and `participantId`. Prevents duplicate simultaneous attempts from different devices under the same identity.

### 4.2 Question Bank & LaTeX Editor
- **Question Types (MVP):**
  1. Single-Choice MCQ
  2. Multiple-Choice (Select all that apply)
  3. True / False
- **Question Schema & Metadata:**
  - Topic / Category (e.g., `Neural Networks`, `Optimization`, `Probability`)
  - Difficulty Level (`Easy`, `Medium`, `Hard`)
  - Marks / Positive Score (e.g., `+2.0`)
  - Negative Marking Penalty (e.g., `-0.5`, default `0.0`)
  - Explanation / Solution Note (Shown post-quiz if configured)
- **KaTeX Integration:**
  - Real-time side-by-side LaTeX editor & preview for question stem and options.
  - Supports inline math (`$ ... $`) and display equations (`$$ ... $$`).
- **Image Attachments:** Support for diagram URLs / uploads (e.g., architecture diagrams, confusion matrices).

### 4.3 Quiz Engine & Anti-Cheat Randomization
- **State Machine:**
  - `DRAFT` $\rightarrow$ `PUBLISHED` $\rightarrow$ `OPEN` $\rightarrow$ `CLOSED` $\rightarrow$ `ARCHIVED`
- **Server-Authoritative Timer:**
  - Timer calculated exclusively via server timestamps: `expiresAt = startedAt + durationSeconds`. Client-side clock tampering is ignored during submission evaluation.
- **Immutable Attempt Snapshotting:**
  - When a participant clicks "Start Quiz", the server generates a fixed `AttemptQuestion` snapshot:
    - Randomizes question sequence for this attempt.
    - Randomizes option choices for each question.
    - Stores indices in `attempt.questionOrder` and `attempt.optionOrder`.
    - Subsequent page reloads retrieve the identical randomized order.
- **Optimistic Autosave & Offline Buffer:**
  - UI updates immediately upon selection.
  - Debounced (750ms) background sync to Server Action `saveAnswerAction`.
  - In case of network loss, answers buffer in `localStorage` with visual status (`Offline - Local Sync Pending`). Auto-flushes when connection restores.
- **Mark for Review:** Participants can flag questions and filter via navigation grid.

### 4.4 Live Admin Control Room & Analytics
- **Live Monitor Dashboard:**
  - Real-time counts: Total Joined, Currently Taking, Submitted, Incomplete.
  - Live state toggle buttons (`[OPEN QUIZ]`, `[CLOSE QUIZ]`).
- **Post-Quiz Research Analytics:**
  - Score distribution histogram ($0-100\%$).
  - Question discrimination & difficulty validation (flags questions marked "Easy" that scored $<30\%$ correct).
  - Topic-Level Mastery Radar/Bar chart (identifies aggregate lab strengths and weaknesses).
  - One-click CSV Export (Participants, Raw Submissions, Topic Analysis, Leaderboard).

### 4.5 Workshop Leaderboard
- **Ranking Rules:**
  1. Score `DESC`
  2. Total Completion Duration (`expiresAt - startedAt` / actual duration) `ASC`
  3. Submission Timestamp `ASC`
- **Privacy Controls:** Exposes Name, Institution, Rank, and Score. Hides private emails.

---

## 5. System Architecture & Data Models (MongoDB / Mongoose)

```text
┌─────────────────┐       1:N       ┌──────────────────┐
│  QuestionBank   │ ───────────────> │   QuizQuestion   │
└─────────────────┘                 └──────────────────┘
                                             │
                                             │ N:1
┌─────────────────┐       1:N       ┌──────────────────┐
│  WorkshopQuiz   │ ───────────────> │   QuizAttempt    │
└─────────────────┘                 └──────────────────┘
                                             │
                                             │ 1:N
                                    ┌──────────────────┐
                                    │  AttemptAnswer   │
                                    └──────────────────┘
```

### 5.1 Proposed Mongoose Models (`src/models/quiz/`)
1. **`QuestionBank.ts`**: Store reusable lab questions with LaTeX strings, options, correct answers, topic, difficulty, and image URLs.
2. **`WorkshopQuiz.ts`**: Quiz metadata (`title`, `code`, `durationMinutes`, `state`, `settings`, `questionIds`, `totalMarks`).
3. **`QuizAttempt.ts`**: Participant snapshot (`participantInfo`, `quizId`, `startedAt`, `expiresAt`, `status`, `questionOrder`, `optionOrder`, `score`, `rank`).
4. **`AttemptAnswer.ts`**: Individual question response (`attemptId`, `questionId`, `selectedOptionIds`, `isCorrect`, `marksAwarded`, `updatedAt`).

---

## 6. Non-Goals (Explicitly Out of Scope for MVP)

- ❌ **Gamification & Avatars:** No XP systems, streaks, badges, or virtual coins.
- ❌ **Proctoring Lockdown:** No invasive webcam monitoring, browser tab locking, or extension checks.
- ❌ **Complex LMS Features:** No assignments, peer reviews, file uploads from participants, or course prerequisites.
- ❌ **Payment Gateways:** Completely free open lab assessment tool.

---

## 7. Confirmed Product & Architectural Decisions

> [!NOTE]
> **Decision 1: Better-Auth Integration**  
> Workshop Organizers/Admins use `better-auth` (`getCurrentUser()`, `requireAdmin()`) for authentication and quiz management. Participants use zero-friction Quiz Code registration (`AIML26`) issuing a secure attempt token cookie.

> [!NOTE]
> **Decision 2: V1 Question Scope**  
> V1 natively supports Single-Choice MCQ, Multiple-Choice MCQ (Select all that apply), and True/False questions. Numeric float inputs are deferred to V2.

> [!NOTE]
> **Decision 3: Post-Quiz Key Release**  
> Upon submission, participants immediately see their score percentage, raw score, correct/incorrect count, and rank. Full question-by-question answer keys and LaTeX explanations become accessible **only after the quiz is officially CLOSED** by the organizer.


---

## 8. Success Metrics & Verification Plan

### 8.1 Success Metrics
- **Load Capacity:** Support 150+ concurrent participants submitting answers simultaneously without DB locks or dropouts.
- **Latency:** Autosave debounced write latency $< 200\text{ms}$.
- **Accuracy:** Zero discrepancy between client timer end and server-side submission scoring.

### 8.2 Automated & Manual Verification Plan
- **Type Checking:** Run `npx tsc --noEmit` to verify type safety across JS/TS boundaries.
- **Build Verification:** Run `npm run build` to confirm zero SSR / KaTeX bundling errors.
- **Simulated Workshop Load Test:** Execute script simulating 100 concurrent attempts starting, autosaving, and submitting within a 5-minute window.
