# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

- Presentation tier decision: Use React 19 route components with `src/api/client.ts` for all API requests. Render explicit loading, success, empty, and accessible error states.
- Logic tier decision: Keep Express routes thin and place validation and business behavior in `src/services/octofitService.ts`. Return deliberate 4xx responses for invalid or missing resources.
- Data tier decision: Use Mongoose schemas for required fields and ObjectId relationships, with stable seeded demo records created through upserts.
- Activity tracking approach: Validate IDs and input fields, verify the referenced user and team exist, then create points equal to submitted minutes and set `occurredAt` to the creation time.
- Team management approach: Validate the name and mascot, validate existing member IDs, create the team, and assign referenced users to the team.
- Leaderboard approach: Aggregate activity points by team, join team names, sort descending, and add 1-based ranks.
- Workout suggestions approach: Find the user by email, inspect recent activity types, prefer the user's goal and recent activity focus, and include a specific reason with each suggestion.

## Test plan

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` — verifies Mongoose required fields, defaults, relationships, and stable idempotent seed behavior. Result: 5 tests passed.
- API command: `npm run test:api --prefix octofit-tracker/backend` — verifies activity/team API validation, leaderboard ranking, and workout suggestions. Result: 4 tests passed.
- Frontend command: `npm test --prefix octofit-tracker/frontend` — verifies route content plus loading, empty, success, and accessible error states. Result: 15 tests passed.
- Backend build command: `npm run build --prefix octofit-tracker/backend` — verifies Express and service TypeScript compilation. Result: passed.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` — verifies React/TypeScript compilation and the Vite production bundle. Result: passed.
