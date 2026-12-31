# TaskCorner

[![CI](https://github.com/AbdElRahman-7/Task-Corner/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AbdElRahman-7/Task-Corner/actions/workflows/ci.yml)

TaskCorner is a full-stack Kanban workspace. Teams organize work into boards, move tasks between lists, and invite people as viewers or editors. It pairs a Next.js client with a NestJS API and MongoDB.

**[Live demo](https://task-corner-next.vercel.app)**

![TaskCorner board with tasks in Todo, In Progress, and Done](docs/screenshots/board.png)

![Workspaces page listing active boards](docs/screenshots/workspaces.png)

## Features

- Email-verified account registration and one-time password reset links
- Create, archive, and delete boards
- Drag tasks between lists, with changes saved to the API
- Task priorities, labels, checklists, and assignments
- Filter tasks by text, priority, and label
- Invite people by link, with viewer and editor roles
- User administration for admins
- Light and dark themes

## Technology stack

| Area | Tools |
| --- | --- |
| Web client | Next.js App Router, React, TypeScript, Tailwind CSS, Sass, Redux Toolkit |
| API | NestJS, TypeScript, Mongoose, MongoDB |
| Validation | class-validator on the API; Yup and Zod in the client |
| Tests | Jest, and Node.js test runner for API tests against MongoDB |
| Hosting | Vercel (client and API), MongoDB Atlas |
| Local deployment | Docker Compose |

## Run with Docker Compose

1. Create the API environment file:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

2. Set a private, long `JWT_SECRET` in `server/.env`. Keep credentials out of Git.
3. From the repository root, start the application:

   ```sh
   docker compose up --build
   ```

4. Open the client at [http://localhost:3000](http://localhost:3000). The API listens on port `5000`.
5. Stop the stack with `docker compose down`. Add `-v` only if you intend to remove the MongoDB data volume.

## Run without Docker

Requirements: Node.js 20 or newer, npm, and MongoDB. Use two terminals from the repository root.

1. In the first terminal, create `server/.env` from `server/.env.example`, configure `JWT_SECRET` and `MONGO_URI`, then run:

   ```sh
   cd server
   npm ci
   npm run start:dev
   ```

2. In the second terminal, run:

   ```sh
   cd client
   npm ci
   npm run dev
   ```

The client defaults to `http://localhost:5000/api`. To use a different API address, set `NEXT_PUBLIC_API_URL` in `client/.env.local` and restart or rebuild the client.

## Verify the local setup

- Open [http://localhost:5000](http://localhost:5000). The API should respond with `API is running...`.
- If the client cannot reach the API, confirm that the server is running and that `NEXT_PUBLIC_API_URL` in `client/.env.local` points to the API base URL, including `/api` (for example, `http://localhost:5000/api`). Restart the client after changing this value.
- If browser requests are blocked by CORS, set `CLIENT_URL` in `server/.env` to the exact client origin, such as `http://localhost:3000`. Separate multiple origins with commas.
- If the API exits during startup, check that MongoDB is reachable at the `MONGO_URI` configured in `server/.env`.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | API | API port; defaults to `5000` |
| `MONGO_URI` | API | MongoDB connection string |
| `JWT_SECRET` | API | Secret used to sign authentication tokens |
| `CLIENT_URL` | API | Allowed client origin or comma-separated origins |
| `AUTH_CLIENT_URL` | API | Single public client origin used for email links; required as an HTTPS origin in production |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` | API | SMTP settings; configure them in production for verification and password reset emails |
| `NEXT_PUBLIC_API_URL` | Client | API base URL, including `/api` |

## Useful commands

Run each command from its service directory:

| Service | Command | Purpose |
| --- | --- | --- |
| Client | `npm run lint` | Check client code with ESLint |
| Client | `npm run build` | Create a production client build |
| Server | `npm run build` | Compile the NestJS API |
| Server | `npm test` | Run the unit tests |
| Server | `npm run test:api` | Build the API and test it against MongoDB |

The API tests need `TEST_MONGO_URI`. They delete the `taskcorner` database on that server, so use a disposable one.

## Repository structure

```text
client/             Next.js web application
server/             NestJS API and MongoDB models
.github/workflows/  GitHub Actions CI
docker-compose.yml  Local full-stack Docker setup
```

## Architecture

The client uses the Next.js App Router, Redux Toolkit for shared board state, and a small API client for authenticated requests. UI components are grouped by product area, including boards, lists, tasks, invitations, and user administration.

The API is divided into NestJS modules for authentication, boards, lists, tasks, invitations, users, and administration. Controllers handle HTTP input, DTOs validate request bodies, services contain application logic, and Mongoose schemas define persisted data.

## Deployment

The client and the API are separate Vercel projects that use this repository.

| Project | Root directory | Variables |
| --- | --- | --- |
| Client | `client` | `NEXT_PUBLIC_API_URL` |
| API | `server` | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` |

## Security

- Every board, list, task, and invitation change checks that the signed-in user has access to that board.
- Passwords are hashed with bcrypt. Disabled accounts cannot sign in or use existing tokens.
- Do not commit `.env`, `.env.local`, production credentials, or real JWT secrets. Use the example files as templates and set deployment secrets in the hosting platform.

## Known limitations

- Login and registration are limited to five requests per minute per server process. A shared storage backend is needed for consistent limits across multiple server instances.
- New accounts must verify their email before signing in. Configure production SMTP settings or registration is unavailable.
- Without SMTP settings, invitation emails go to a test inbox. Share the invitation link instead.
