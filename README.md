## Mini‑marketplace for caregivers (demo)

A small demo of a mini‑marketplace that connects caregivers with clients who need care. The homepage shows a calendar with open care requests from clients. A caregiver can click a request to view details and apply to take it; once taken, the request disappears from the homepage. Clients can add new care requests via a form. This demo provides both backend and frontend; there is no email/notification flow and no user registration.

### Components (from docker‑compose)
- **db (PostgreSQL 16)**: persistent database used by the backend.
- **backend (Node + Express + TypeORM)**: REST API serving care requests and actions.
- **frontend (Vite + React)**: web UI with calendar overview and request creation form.

### Requirements
- Docker and Docker Compose must be installed and running.

### Start the solution
```bash
docker-compose up -d --build
```

### Stop the solution
```bash
docker-compose down
```

### Default URLs
- Frontend: `http://localhost:5173`
- Backend API base: `http://localhost:3000/api`

### Key API endpoints
- `GET /api/health` – service health check
- `GET /api/care-requests/open` – list open care requests
- `GET /api/care-requests/:id` – get a single care request by id
- `POST /api/care-requests` – create a new care request
- `POST /api/care-requests/:id/apply` – apply to a care request

### How it works (at a glance)
- The frontend shows a an overview of open care requests and a form to add a request.
- Clicking a request opens a details modal with an option to apply as a caregiver.
- Applying closes the request on the backend so it no longer appears in the open list.

### Decisions made during development
- Use Docker instead of Google App Engine to simplify running the full stack (including the database) locally for demo purposes.
- Apply DDD/Clean Architecture to align with the intended architectural direction discussed during interviews.
- Use a database from the start, since the skeleton already includes DB wiring and an in-memory store would add work now and require a later rework.
- Choose PostgreSQL because it’s already used at Elanza; this improves maintainability and avoids a learning curve for the team.
- Merge user stories 4 and 5: applying to a request also immediately closes it, since both are outcomes of the same action.
- Disregard user story 6 explicitly as a separate requirement, because persistence in a database is part of the solution from the outset.

### AI tools disclosure
- Cursor was used during development.
- Backend: occasional AI autocompletion assisted authoring of boilerplate and routine code.
- Frontend: an agent mode was occasionally used to scaffold UI changes and wire API calls.