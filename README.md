# Smart Campus Management System

A campus service management system built in an Agile team at Tshwane University of Technology. Students, lecturers, staff and managers each get their own dashboard for logging and tracking campus service requests.

**Live demo:** [portfolio-six-bice-5lh3it3mor.vercel.app](https://portfolio-six-bice-5lh3it3mor.vercel.app) · **Case study:** [tumelosebothoma.vercel.app/projects/smart-campus](https://tumelosebothoma.vercel.app/projects/smart-campus)

**Try it instantly:** open the [live demo](https://portfolio-six-bice-5lh3it3mor.vercel.app/login) and pick a role (Student, Lecturer, Staff, Department Manager or Administrator) to sign straight in. Or go straight to the [student dashboard](https://portfolio-six-bice-5lh3it3mor.vercel.app/demo?role=student).

![Smart Campus sign-in with one-click role demos](public/og-image.jpg)

## At a glance

| | |
|---|---|
| **Who it's for** | Students, lecturers, staff, department managers and administrators on a university campus |
| **The problem** | Room bookings, maintenance reports, appointments and timetables lived in different places, or on paper |
| **My part (team project)** | Requirements and system design with the team; the React frontend: role-based dashboards and request flows; integration with the Java EE REST backend |
| **Result so far** | Live demo with one-click sign-in for every role; booking rules covered by tests |
| **Next** | Server-side clash check for bookings, a room calendar view, QR check-in that frees no-show rooms |
| **60-second walkthrough** | _Coming soon: add the video link here_ |

This repository is the **React + Vite frontend**. It talks to a Java EE backend (REST APIs over a SQL database).

## What I worked on

- Requirements analysis and system design with the team
- Frontend: role-based dashboards and request flows
- Integration with the Java EE REST backend
- Iterative delivery in Agile sprints with Git

## Stack

- **Frontend:** React, Vite, JavaScript
- **Backend (separate service):** Java EE, REST APIs, SQL
- **Deployment:** Vercel

## Demo accounts

The role buttons on the sign-in page use these seeded demo users:

| Role | Email | Password |
|---|---|---|
| Admin | admin@campus.local | admin123 |
| Lecturer | lecturer@campus.local | lecturer123 |
| Manager | manager@campus.local | manager123 |
| Staff | staff@campus.local | staff123 |
| Student | student@campus.local | student123 |

## What a person can do

- **See their own numbers** on the dashboard: rooms free to book, upcoming bookings, unread messages, open issues (admins see campus-wide totals).
- **Book a room in one step** from the rooms list. The form explains a bad slot in plain words (end before start, already past, longer than 8 hours) and stops a double booking of a room you already hold, before it reaches the server.
- **Read dates as dates** ("Tue 16 Dec, 10:00"), and only see Cancel on bookings that can still be cancelled.

## Tests

`npm test` runs the booking and dashboard rules (`src/services/campusRules.js`) with Vitest. CI runs the tests and the production build on every push.

## Run locally

```bash
npm install
npm run dev
```

Then open http://127.0.0.1:5173/. Point the app at the backend with:

```text
VITE_API_URL=http://localhost:8081/CampusServiceManagementSystemBackend/web
```

## Deploy

On Vercel: framework **Vite**, build command `npm run build`, output directory `dist`, and set `VITE_API_URL` to the hosted backend's `/web` URL.
