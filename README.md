# HR Disciplinary Action Module (MERN)

Built from the attached flowchart (Disciplinary Procedure, BLA Section 23 & 24) and the
Bangladesh Labour Act Section 23 (Misconduct & Punishment) / Section 24 (Procedure for
Punishment) text. Two separate projects, as requested:

```
hr-disciplinary-server/   Node.js + Express + MongoDB (Mongoose) API
hr-disciplinary-client/   React (Vite) + Axios + Tailwind CSS + daisyUI
```

## How the law maps to the app

| Flowchart stage | Law | App status value |
|---|---|---|
| Misconduct Identified | — | `misconduct_identified` |
| Preliminary Review | — | `preliminary_review` |
| Show Cause Notice (written, ≥7 days) | Sec 24(1)(a)-(b) | `show_cause_issued` |
| Employee Submits Explanation | Sec 24(1)(c) | `explanation_submitted` |
| Satisfactory → Close Case | — | `closed_no_action` |
| Not satisfactory → Suspension (≤60 days, paid subsistence) | Sec 24(2)-(3) | `suspended` |
| Domestic Inquiry (fair hearing, joint committee, ≤60 days) | Sec 24(1)(d) | `domestic_inquiry` |
| Inquiry Report → Not guilty → Close/Reinstate | — | `closed_reinstated` |
| Inquiry Report → Guilty → 2nd Show Cause | — | `second_show_cause` |
| Final Explanation | — | `final_explanation_submitted` |
| Disciplinary Punishment (removal / demotion / fine / etc.) | Sec 23(2)(a)-(g) | `punishment_decided` |
| Punishment Order Issued (employer/manager approval) | Sec 24(1)(e), Sec 24(8) | `punishment_order_issued` |
| Right to Appeal | — | `appeal_filed` → `appeal_resolved` |

Misconduct categories (`misconductType`) map directly to Sec 23(4)(a)–(j). Punishment types
(`punishment.type`) map to Sec 23(2)(a)–(g). Sec 24(10) (weighing previous record, gravity,
contributions) is captured as `punishment.considerationsNoted`.

## Roles (Bangladesh HR practice)

- **admin** — full access to every module, approves & issues punishment orders, resolves appeals, manages users
- **hr_manager** — opens cases, issues show-cause notices, runs inquiries, proposes punishment
- **dept_manager** — reviews cases for their team, decides if an explanation is satisfactory
- **employee** — sees only their own case(s), submits explanations, can file an appeal

## Registration is NOT public

There is no public sign-up page. `POST /api/auth/register` requires a valid admin JWT
(`verifyToken` + `verifyRole('admin')` in `routes/authRoutes.js`). In the client, `/register` is
wrapped in `AdminRoute`, so only a logged-in admin even sees the page — everyone else is
redirected to the dashboard.

## Setup

### 1. Backend

```bash
cd hr-disciplinary-server
cp .env.example .env      # edit MONGO_URI, JWT_SECRET
npm install
npm run seed               # creates admin + dummy users/employees (wipes existing data)
npm run dev                 # http://localhost:5000
```

### 2. Frontend

```bash
cd hr-disciplinary-client
cp .env.example .env       # VITE_API_BASE_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

## Seeded accounts (`npm run seed`)

| Role | Email | Password |
|---|---|---|
| admin | admin@gmail.com | 789654 |
| hr_manager | hr.manager@example.com | hr123456 |
| dept_manager | dept.manager@example.com | dept123456 |
| employee (Karim Hossain) | karim.hossain@example.com | emp123456 |
| employee (Rima Akter) | rima.akter@example.com | emp123456 |

Also seeds 5 dummy employees (EMP-0001..0005) and one open sample case at the
"Misconduct Identified" stage so the workflow can be exercised immediately.

## API summary

- `POST /api/auth/login` — public
- `POST /api/auth/register` — admin only
- `GET /api/auth/me` — any authenticated user
- `GET/PATCH/DELETE /api/users` — admin only
- `GET/POST/PUT/DELETE /api/employees` — read: any user; write: admin/hr_manager
- `GET/POST /api/cases`, `PATCH /api/cases/:id/transition` — role checks are enforced per
  workflow action inside the controller (see `controllers/caseController.js`), mirroring who is
  legally/organizationally allowed to perform each step of Sections 23-24.

## Notes / next steps you may want

- Add a real notice-board + registered-post fallback per Sec 24(9) (currently only a status field would be needed).
- Add file/document upload for show-cause notices and inquiry reports (e.g. via multer + S3).
- Add email notifications on each transition.
- Add pagination/filtering on the Cases list for larger datasets.
- This was built and syntax-checked in a sandboxed environment without network/MongoDB access — run `npm install` and a real MongoDB instance to fully verify before production use.
