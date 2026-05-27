# VedaAI – AI Assessment Creator

VedaAI is a production-ready, full-stack monorepo application designed to help teachers create structured, curriculum-compliant academic assessment question papers and assignments using state-of-the-art AI generation.

---

## 🏗️ Architecture Overview

VedaAI is structured as a monorepo consisting of a fast Next.js 15 client and a modular Express.js backend. The system is engineered to work reliably on standard server configurations while degrading gracefully to a **Zero-Dependency Mode** in serverless or local offline environments.

```mermaid
graph TD
    subgraph Client [Frontend - Next.js 15 App Router]
        UI[Tailwind & Framer Motion UI]
        Zustand[Zustand State Store]
        ReactPrint[react-to-print PDF Engine]
        SocketClient[Socket.IO Client]
        
        UI --> Zustand
        UI --> ReactPrint
        UI --> SocketClient
    end

    subgraph Server [Backend - Express.js Node Server]
        Express[Express REST API]
        SocketServer[Socket.IO Server]
        BullQueue[BullMQ Job Producer]
        BullWorker[BullMQ Worker Service]
        AIServ[OpenAI Structured Output Generator]
        DB[(MongoDB Database)]
        Redis[(Redis Cache & Queue Store)]

        Express --> DB
        Express --> BullQueue
        BullQueue --> Redis
        BullWorker --> Redis
        BullWorker --> AIServ
        BullWorker --> DB
        BullWorker --> SocketServer
    end

    Zustand -->|REST API Requests| Express
    SocketClient <-->|Bi-Directional WebSockets| SocketServer
```

### Core Architecture Components

1. **Client Layer (Next.js 15 App Router)**:
   - Built on React 19 and Next.js 15 App Router.
   - Global state is handled via a **Zustand store** ([useAssessmentStore](file:///d:/Chiku Project/VedAnkitGit/frontend/src/store/useAssessmentStore.ts)) that handles loading, active papers, list states, and backend dispatchers.
   - Implements a dual-mode communication hook ([useSocket](file:///d:/Chiku Project/VedAnkitGit/frontend/src/hooks/useSocket.ts)): it connects to the Socket.IO server for real-time progress events, falling back to HTTP short-polling if the environment is stateless (e.g., Vercel Serverless Functions).

2. **API & Orchestration Layer (Express.js)**:
   - Receives form data and reference document uploads via **Multer** buffer memory storage.
   - Manages asynchronous background processing using **BullMQ** and **Redis** to avoid client-side API timeout blocks during complex AI generations.

3. **Stateless Database & Worker Fallbacks (Zero-Dependency Mode)**:
   - **MongoDB Fallback**: The DB service ([dbService.ts](file:///d:/Chiku Project/VedAnkitGit/backend/src/services/dbService.ts)) checks Mongoose connection status. If MongoDB is offline, it transparently redirects all writes and reads to a local in-memory JavaScript repository pre-populated with high-quality Chemistry, Mathematics, and History assessments.
   - **Redis/BullMQ Fallback**: If Redis connection is offline, the API bypasses the queue and runs the generation in-process using an async execution block ([inProcessWorker.ts](file:///d:/Chiku Project/VedAnkitGit/backend/src/workers/inProcessWorker.ts)).
   - **AI Generation Fallback**: If the OpenAI API key is missing, a localized mock generation service parses the inputs and outputs curriculum-grade structured question sets mapping to the selected subjects and difficulty distributions.

---

## 🛠️ Step-by-Step Approach

The development of VedaAI followed a systematic pipeline to ensure decoupling and reliability:

1. **Modular In-Memory Datastores First**:
   - We built the database-agnostic service wrapper (`dbService.ts`) early on. This allowed us to run, compile, and test the entire project locally without needing database servers active, accelerating UI integration.
2. **Strict JSON Schema Enforcement**:
   - The AI generation routine utilizes OpenAI's structured schema format to enforce type safety on responses. The output always matches the structured typescript interfaces (`ISection`, `IQuestion`, `IGeneratedPaper`).
3. **Double-Layered Connection Resilience**:
   - The client-side `useSocket` hook wraps connection sockets safely. If connection is lost or Socket.IO is blocked (like in serverless hosting), the hook mounts an HTTP interval routine that polls `/api/result/:id` every 1.5 seconds, mapping updates to the progress UI identically.
4. **Build-Time Variable Alignment for Deployments**:
   - Because client-side `NEXT_PUBLIC_` variables are baked in during page compilation, we deployed the frontend using both Vercel runtime parameters and build-time env hooks (`--build-env`), preventing localhost fallbacks in production bundles.

---

## 🚀 Setup & Running Guide

### Prerequisites
- Install **Node.js** (v18 or higher)
- Ensure **MongoDB** is running locally (`mongodb://127.0.0.1:27017/vedaai`) *[Optional]*
- Ensure **Redis** is running locally on port `6379` *[Optional]*
*(If MongoDB/Redis are offline, the system will enter **Zero-Dependency Mode** automatically).*

### Environment Configuration

#### 1. Backend Config (`/backend/.env`)
Create a `.env` file in the `backend/` directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/vedaai
REDIS_URL=redis://127.0.0.1:6379
OPENAI_API_KEY=your_openai_api_key_here
```

#### 2. Frontend Config (`/frontend/.env.local`)
Create a `.env.local` file in the `frontend/` directory:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SOCKET_URL=http://localhost:5000
```

### Installation & Run

From the root workspace directory, run:
```bash
# Installs workspace dependencies and recursive child folders
npm run install:all

# Starts both frontend and backend concurrently in development mode
npm run dev
```
- **Frontend App**: `http://localhost:3000`
- **Backend API**: `http://localhost:5000`

---

## 💎 Bonus Implementations & UI Polish

We have implemented several professional upgrades to set the codebase apart:

### 1. High-Fidelity PDF Export (`react-to-print`)
- Rather than running heavy server-side PDF render engines that introduce layout bugs, VedaAI leverages the client's native browser engine via `react-to-print`.
- Renders a clean academic paper stylesheet ([ExamPaper.tsx](file:///d:/Chiku Project/VedAnkitGit/frontend/src/components/ExamPaper.tsx)) featuring dotted candidate metadata boxes, points badges, and structured sections.
- Embedded custom `@media print` rules prevent page-breaks from cutting questions in half (`print:break-inside-avoid`), automatically hide navigation buttons (`print:hidden`), and force margins optimized for Letter/A4 sizing.

### 2. Auto-playing Instagram-Style Story Slideshow
- The **About Developer** page features an auto-playing slideshow that rotates through 6 newspaper clippings and award ceremony images every 5 seconds.
- **Instagram-Style Progress Timelines**: Features 6 horizontal bars at the top of the photo card that fill up linearly over 5 seconds.
- **Interactive Tap Controls**: Splits the click zones (clicking the left 30% goes to the previous slide, clicking the right 70% goes forward) with hover chevrons and custom resizing pointers (`cursor-w-resize`, `cursor-e-resize`).
- **Hover-to-Pause**: Hovering over the image stops the slideshow timer, allowing users to read newspaper text.
- **Double-Layer Aspect-Ratio Optimization**: Integrates a blurred back-layer copy (`object-cover blur-xl opacity-30`) to fill the container, combined with a sharp foreground container (`object-contain`) to ensure portrait/landscape images fit cleanly without text cropping.

### 3. Advanced 3D Particle Parallax Background
- Built a custom particle projection background canvas ([ThreeDBackground.tsx](file:///d:/Chiku Project/VedAnkitGit/frontend/src/components/ThreeDBackground.tsx)) featuring:
  - 100+ node coordinates moving with random velocity vectors in 3D space.
  - Automatic boundary bouncing and connecting grid lines.
  - Interactive laser beams (diagonal shooting energy stars) flashing across the screen with glowing tail blurs.

### 4. Parallax 3D Tilt Card
- The profile card on the About page listens to cursor coordinates. It tilts dynamically in 3D space (up to 12 degrees max) with depth-offset transformations (`translateZ`) applied to the profile photo and headers for three-dimensional popping depth.

### 5. CodeCraze 3.0 Typography overrides
- Applied specialized modern typography overrides across the About page scope:
  - **Space Grotesk** as the primary reading typeface.
  - **Orbitron** for digital-tech header styling.
  - **JetBrains Mono** for code fragments, achievement tables, and monospace metrics.
