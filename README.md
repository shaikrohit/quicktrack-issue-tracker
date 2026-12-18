# QuickTrack – Simple Issue & Task Tracker

## 1. Project Name and Description

**QuickTrack – Simple Issue & Task Tracker** is a lightweight, beginner-friendly full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for tracking project bugs and daily tasks.

The codebase uses plain ES6+ JavaScript, clear folder separation, and concise comments so a 2nd-year Computer Science student can read, explain, and maintain every file without heavy abstractions such as Redux, TypeScript, JWT, or Docker.

---

## 2. Features and Functionality

- **Full CRUD & Escape Cancel:** Create, view, edit, and delete issues persisted in MongoDB, and cancel edit mode anytime using the **Cancel** button or the `Escape` key.
- **Quick Status Updates:** Change any issue's status (`Open`, `In Progress`, `Resolved`) directly from its card dropdown without opening the edit form.
- **Priority Badges:** Visual priority badges (`Low`, `Medium`, `High`) for quick scanning.
- **Live Summary Counters:** Dashboard cards automatically count **Total Issues**, **Open**, **In Progress**, and **Resolved** items.
- **Status Filter Tabs:** Filter the card grid using `All`, `Open`, `In Progress`, and `Resolved` tabs with per-status counts.
- **Title Search Filter:** Instant search input filtering displayed cards by title (combined with the active status filter and a quick **Clear Filters** button).
- **Input Validation:** Client-side validation on blur/submit (with focus routing and duplicate-submit protection) plus server-side validation returning clear `400` and `404` JSON responses.
- **Centralized Error & Feedback Handling:** Dismissible success/error banners in React and centralized error-handling middleware in Express, plus a native `<dialog>` delete confirmation modal.

---

## 3. Technologies Used

| Layer | Technology | Version (`package.json`) | Purpose |
| :--- | :--- | :--- | :--- |
| **Frontend UI** | React (`react`, `react-dom`) | `^18.3.1` | Component state (`useState`, `useEffect`, `useRef`) |
| **Build Tool** | Vite (`vite`, `@vitejs/plugin-react`) | `^6.0.11` / `^4.3.4` | Fast local dev server (`5173`) and production bundler |
| **HTTP Client** | Axios (`axios`) | `^1.7.9` | REST API client and error message extraction |
| **Styling** | Plain CSS (`App.css`) | — | Responsive CSS Grid/Flexbox layout, badges, modal dialog |
| **Backend Server** | Node.js + Express (`express`) | Node `v22` / `^4.21.2` | REST API server, routing, and centralized error middleware |
| **Database & ODM** | MongoDB + Mongoose (`mongoose`) | `^8.9.5` | Document persistence, schema validation, timestamps |
| **Config & CORS** | `cors`, `dotenv` | `^2.8.5` / `^16.4.7` | Cross-origin requests and environment variables |
| **Dev Runner** | `nodemon` | `^3.1.9` | Auto-restarts the backend server during local development |

---

## 4. Application Architecture

### Folder Structure

```text
frigga-issue-tracker/
├── .gitignore
├── README.md
├── screenshots/
│   ├── dashboard.png
│   ├── create-edit.png
│   └── filter-search.png
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── server.js
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── issueController.js
│   ├── models/
│   │   └── Issue.js
│   └── routes/
│       └── issueRoutes.js
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.css
        ├── App.jsx
        ├── main.jsx
        ├── components/
        │   ├── IssueCard.jsx
        │   └── IssueForm.jsx
        └── services/
            └── api.js
```

### Request–Response Flow

```text
+--------------------+       Axios HTTP       +--------------------------+
|  React Components  |  ------------------->  |  Express App (server.js) |
| App.jsx            |   (JSON over CORS)     |  cors() + express.json() |
| IssueForm.jsx      |                        +------------+-------------+
| IssueCard.jsx      |                                     |
+---------+----------+                                     v
          ^                                   +--------------------------+
          |                                   |  Routes (issueRoutes.js) |
          |  services/api.js                  |  /api/issues             |
          |  extracts JSON / errors           +------------+-------------+
          |                                                |
          |                                                v
+---------+----------+                        +--------------------------+
|  MongoDB Database  |  <-- Mongoose ODM ---  | Controller               |
|  quicktrack.issues |      models/Issue.js   | (issueController.js)     |
+--------------------+                        | Validates input & IDs    |
                                              +--------------------------+
```

1. **User Action (`IssueForm.jsx` / `IssueCard.jsx`):** The user creates, edits, updates status, or confirms deletion in React.
2. **API Service (`frontend/src/services/api.js`):** Calls `getIssues`, `createIssue`, `updateIssue`, or `deleteIssue` via Axios and normalizes error messages with `extractErrorMessage`.
3. **Express Routing (`backend/routes/issueRoutes.js`):** Maps `/api/issues` HTTP methods to controller handlers.
4. **Validation & Persistence (`backend/controllers/issueController.js` + `backend/models/Issue.js`):** Validates required fields, allowed enums, and MongoDB ObjectIds before reading/writing the `Issue` collection via Mongoose (`backend/config/db.js`).
5. **UI Update & Error Flow (`frontend/src/App.jsx` & `api.js`):** On success, React updates state so summary counts, filter tabs, search results, and cards stay synchronized. On failure (`400`/`404`/`500` JSON errors or an offline backend), Axios `extractErrorMessage` formats the message and `App.jsx` `try/catch/finally` handlers display it in a dismissible error banner while preserving unsaved form text.

---

## 5. Setup and Installation Instructions

### Prerequisites

- **Node.js** (v18+ recommended; verified locally with Node `v22.24.0` and `npm`)
- **MongoDB Community Server** running locally on `127.0.0.1:27017` (or a **MongoDB Atlas** URI)

### PowerShell Setup Commands

Open Windows PowerShell in the project root (`frigga-issue-tracker`):

**1. Install Backend Dependencies and Configure Environment**

```powershell
cd backend
npm install
Copy-Item .env.example .env
cd ..
```

*(If using MongoDB Atlas instead of local MongoDB, edit `backend/.env` and replace `MONGO_URI` with your Atlas connection string.)*

**2. Install Frontend Dependencies**

```powershell
cd frontend
npm install
cd ..
```

---

## 6. Instructions to Run the Application

Run the backend and frontend in **two separate PowerShell terminals** from the project root (`frigga-issue-tracker`), with MongoDB running locally on port `27017`.

### Terminal 1 — Start the Backend (`http://localhost:5000`)

```powershell
cd backend
npm run dev
```

*(Use `npm start` to run `node server.js` without `nodemon`.)*

Expected output:

```text
MongoDB connected: 127.0.0.1
QuickTrack server running on http://localhost:5000
```

Health check URL: `http://localhost:5000/api/health` (returns `{"status":"ok","message":"QuickTrack API is running"}`).

### Terminal 2 — Start the Frontend (`http://localhost:5173`)

```powershell
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### API Endpoints Reference

| Method | Endpoint | Description | Success Status |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Verify backend server availability | `200 OK` |
| `GET` | `/api/issues` | List all issues (optional `?status=` filter) | `200 OK` |
| `POST` | `/api/issues` | Create a new issue (`title` & `description` required) | `201 Created` |
| `PUT` | `/api/issues/:id` | Update issue fields or quick-change status | `200 OK` |
| `DELETE` | `/api/issues/:id` | Delete an issue by MongoDB ObjectId | `200 OK` |

---

## 7. Screenshots or Short Demonstration

![Dashboard](./screenshots/dashboard.png)
*Main dashboard displaying summary counts, the Create New Issue form, and the responsive grid of sample issue cards.*

![Create / Edit Issue](./screenshots/create-edit.png)
*Edit Issue mode pre-populated in the left panel with the selected issue card highlighted on the right.*

![Filter and Search](./screenshots/filter-search.png)
*Combined `Open` status filter tab and `"navbar"` title search filtering the displayed issue cards.*

---

## 8. AI Development Experience

- **How Code0 (`frigga.code0`) Was Used:**
  - Used the Code0 VS Code extension (`frigga.code0`) for **3 specific read-only review and audit tasks** across both backend and frontend:
    1. Backend error-handling and validation audit (`backend/controllers/issueController.js`, `backend/server.js`, `backend/models/Issue.js`).
    2. Frontend `Escape`-key `useEffect` lifecycle and guard review (`frontend/src/components/IssueForm.jsx`).
    3. End-to-end frontend error-flow trace (`frontend/src/services/api.js` → `frontend/src/App.jsx`).
- **Independent Verification Performed:**
  - Checked every Code0 finding directly against the source files line by line before accepting or skipping any recommendation—for example, verifying `backend/server.js` (lines 40–55) and `backend/models/Issue.js` to confirm no `unique: true` index exists before intentionally skipping `11000` duplicate-key handling, verifying `IssueForm.jsx` lines 74–89 and `App.jsx` `<dialog>` behavior, and verifying `api.js` + `App.jsx` `try/catch/finally` coverage.
- **Follow-Up Local Verification & Implementation:**
  - Independently tested live backend validation (including whitespace-only `POST` and `PUT` inputs returning HTTP `400`), verified `Escape`-key edit cancellation in Chrome at `http://localhost:5173`, and ran `npm run build` on `frontend/`.

---

## 9. Specific Code0 Development Tasks

1. **Backend Error & Validation Audit *(Code0 — Read-Only)***
   - **Task:** Asked Code0 to review `backend/controllers/issueController.js` and `backend/server.js` for missing-field handling, invalid ObjectIds, non-existent IDs, and accidental `500` errors.
   - **How Code0 Helped:** Mapped `createIssue`, `updateIssue`, and `deleteIssue` and checked the central error handler in `server.js`—confirming malformed JSON (`400`), `ValidationError` (`400`), and `CastError` (`400`) are handled—while flagging duplicate-key (`11000`) and DB outage errors falling back to `500`.
   - **Independent Verification:** Checked `backend/server.js` lines 40–55 and `backend/models/Issue.js` directly; confirmed no `unique: true` index exists in `issueSchema` before deciding not to add extra `11000` handling.
   - **Final Outcome:** Kept existing backend error handling unchanged and confirmed database outages returning HTTP `500` is the right behavior.

2. **`IssueForm.jsx` Escape-Key `useEffect` Review *(Code0 — Read-Only)***
   - **Task:** Asked Code0 to review the `Escape`-key `useEffect` in `frontend/src/components/IssueForm.jsx` for proper listener cleanup, stale state, and unintended firing during form submission or open dialogs.
   - **How Code0 Helped:** Analyzed `IssueForm.jsx` lines 74–89 and confirmed `return () => window.removeEventListener('keydown', handleKeyDown)` cleans up the exact listener reference, `[editingIssue, isSubmitting, onCancelEdit]` keeps closures fresh, `!isSubmitting` blocks canceling mid-submit, and `!document.querySelector('dialog[open]')` blocks firing while a modal `<dialog>` is open (noting only the minor edge case of a non-modal `<dialog>` without `open`).
   - **Independent Verification:** Checked `frontend/src/components/IssueForm.jsx` lines 73–89 and `frontend/src/App.jsx` lines 57–66 and 348–383 (confirming the delete `<dialog>` uses `showModal()`/`close()`, which toggles the `open` attribute reliably), plus tested clicking **Edit** and pressing `Escape` in Chrome at `http://localhost:5173`.
   - **Final Outcome:** Confirmed the `Escape`-key implementation is clean and leak-free with no edits needed.

3. **Frontend Error Flow Review (`api.js` → `App.jsx`) *(Code0 — Read-Only)***
   - **Task:** Asked Code0 to trace how HTTP `400` and offline/network errors propagate from `frontend/src/services/api.js` to `frontend/src/App.jsx` and check for silent failures or unhandled promise rejections.
   - **How Code0 Helped:** Traced the 10-second Axios timeout and `extractErrorMessage` branches (`error.response.data.message` for 4xx/5xx, `ECONNABORTED` for timeouts, and `error.request && !error.response` for offline/unreachable servers), and audited every awaited call site in `App.jsx` (`loadIssues` line 38, `handleSaveIssue` lines 76/83, `handleQuickStatusChange` line 105, `handleConfirmDelete` line 135) feeding `banner-error` (lines 225–237), confirming no `.then()` chains or un-awaited rejections exist and preserving form inputs on failed saves.
   - **Independent Verification:** Verified exact lines in `frontend/src/services/api.js` (lines 12–78), `frontend/src/App.jsx` (lines 33–152, 225–237), and `frontend/src/components/IssueForm.jsx` (lines 135–147) directly.
   - **Final Outcome:** Confirmed zero silent failures or unhandled rejections across HTTP `400` and network/offline paths; no code edits needed.

4. **Whitespace-Only Input Validation *(Follow-up Local Verification)***
   - **Task:** Verify how `POST /api/issues` and `PUT /api/issues/:id` handle whitespace-only strings such as `{"title": "   ", "description": "   "}` and confirm frontend build/test readiness.
   - **Verification Method:** Inspected `isNonEmptyString` (`.trim().length > 0`) in `backend/controllers/issueController.js` and `trim: true` in `backend/models/Issue.js`, then ran live HTTP tests against `http://localhost:5000/api/issues` alongside `npm run build` in `frontend/`.
   - **Result:** Confirmed both `POST /api/issues` and `PUT /api/issues/:id` reject whitespace-only values with HTTP `400` and clear JSON error messages, and confirmed `vite build` passes cleanly with zero errors.
   - **Final Outcome:** Verified strict whitespace rejection and end-to-end CRUD readiness locally without altering existing API routes or schemas.

---

## Environment Variables

| File | Variable | Default / Example Value | Description |
| :--- | :--- | :--- | :--- |
| `backend/.env` | `PORT` | `5000` | Port where the Express API server listens |
| `backend/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/quicktrack` | MongoDB connection string |
| `frontend/.env` *(optional)* | `VITE_API_URL` | `http://localhost:5000/api` | Base URL used by Axios in `src/services/api.js` |

*(See [backend/.env.example](./backend/.env.example) for the safe template committed to the repository.)*

---

## Known Limitations & Future Improvements

### Known Limitations
- **No User Authentication:** Intentionally omitted to keep the project focused on core MERN CRUD operations; all issues share a single global board.
- **Single-User Local Tracker:** Built for local single-team or personal issue tracking without user accounts, permissions, or real-time multi-user sync.
- **Client-Side Search & Filtering:** Filtering by status and title runs in browser memory over all fetched issues rather than paginated database queries.
- **No Automated CI Pipeline:** Verification relies on manual/local test scripts and `npm run build` rather than a hosted CI workflow.

### Future Improvements
- Add optional pagination and server-side text search on `GET /api/issues` for larger issue lists.
- Add sorting controls (by priority or creation date) and issue assignee/tags fields.
- Add automated unit and integration tests (e.g., Node test runner / Vitest) for backend routes and React components.
