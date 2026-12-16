# OpportunityNest

A MERN app that helps students track internship applications, deadlines and skills in one place.

## Features
- Register and log in (JWT, passwords hashed with bcrypt)
- Add, edit and delete internships; change status (Saved, Applied, Interview, Offer, Rejected)
- Search and filter by status
- Skill list with a match percentage and missing skills for each internship
- Dashboard with counts, success rate, upcoming deadlines and best matches

## Technologies
MongoDB Atlas, Mongoose, Express, React (Vite), Node.js

## Architecture
React frontend (port 5173) → Express REST API (port 5000) → MongoDB Atlas

- `backend/`: `routes`, `controllers`, `models`, `middleware`, `utils`, `tests`
- `frontend/src/`: one file per page, plus `api.js` for all server calls

## Setup and run
Requires Node.js and a MongoDB Atlas cluster (add your IP under Network Access).

Backend:
```
cd backend
npm install
```
Copy `.env.example` to `.env`, fill in your own values, then run `npm run dev`.

Frontend (second terminal):
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173

## Testing
With the backend running: `cd backend` then `npm test` (32 checks passing).

## Screenshots
![Dashboard](screenshots/dashboard.png)
![Internships](screenshots/internships.png)

## AI development experience
I used an AI assistant (Claude) to generate most of the initial code and to guide setup, and the Code0 VS Code extension for the tasks below.

| Task with Code0 | How it helped | What I verified | Outcome |
|---|---|---|---|
| Understanding authentication | Explained register, login and password protection | Found `bcrypt.hash` and `bcrypt.compare` in `models/User.js` | The explanation matched the code |
| Debugging the internships page | Found that "No internships found" showed while data was still loading, then added a loading state | Searched for a missing company and saw the empty message | Fix committed |
| Testing | Added a test: a negative stipend returns 400 | Ran `npm test`: 32 passed, 0 failed | Test added |

## Known limitations
- Runs locally only (not deployed)
- No password reset
- Reminders appear on the dashboard only (no email or notifications)
- Type filter and sorting exist in the API but not in the UI
- Automated tests cover the backend only
