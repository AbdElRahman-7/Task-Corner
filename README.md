# TaskCorner

[![CI](https://github.com/AbdElRahman-7/Task-Corner/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/AbdElRahman-7/Task-Corner/actions/workflows/ci.yml)

TaskCorner is a full-stack Kanban workspace for organizing boards, lists, and tasks. The repository contains a Next.js and TypeScript client, a NestJS API, and a MongoDB database.

## Features

- Account registration and sign-in
- Board, list, and task management
- Board invitations and member roles
- User administration
- Drag-and-drop task organization

## Stack

| Area | Tools |
| --- | --- |
| Web client | Next.js App Router, React, TypeScript, Tailwind CSS, Sass, Redux Toolkit |
| API | NestJS, TypeScript, Mongoose, MongoDB |
| Validation | class-validator on the API; Yup and Zod in the client |
| Local deployment | Docker Compose |

## Run locally with Docker

1. Create the server environment file:

   ```powershell
   Copy-Item server/.env.example server/.env
   ```

2. Set `JWT_SECRET` in `server/.env` to a long, private value. Keep real credentials out of Git.
3. Start the stack from the repository root:

   ```sh
   docker compose up --build
   ```

4. Open the client at [http://localhost:3000](http://localhost:3000). The API listens on port `5000`.
5. Stop the stack with `docker compose down`. Add `-v` only when you intend to remove the MongoDB data volume.

## Run locally without Docker

Requirements: Node.js 20 or newer, npm, and MongoDB.

1. Install workspace dependencies from the repository root:

   ```sh
   npm install
   ```

2. Copy `server/.env.example` to `server/.env`, set a private `JWT_SECRET`, and point `MONGO_URI` to your MongoDB instance.
3. In one terminal, start the API:

   ```sh
   npm run dev:server
   ```

4. In another terminal, start the client:

   ```sh
   npm run dev:client
   ```

The client defaults to `http://localhost:5000/api`. Set `NEXT_PUBLIC_API_URL` in `client/.env.local` if the API uses another address. Because this variable is embedded in the client build, rebuild after changing it for a deployed client.

## Environment variables

| Variable | Used by | Purpose |
| --- | --- | --- |
| `PORT` | API | API port; defaults to `5000` |
| `MONGO_URI` | API | MongoDB connection string |
| `JWT_SECRET` | API | Secret used to sign authentication tokens; replace the example value |
| `CLIENT_URL` | API | Allowed client origin or comma-separated origins |
| `EMAIL_HOST`, `EMAIL_PORT`, `EMAIL_USER`, `EMAIL_PASS` | API | Optional SMTP settings for email delivery |
| `NEXT_PUBLIC_API_URL` | Client | API base URL, including `/api` |

## Workspace commands

Run these from the repository root:

```sh
npm run build
npm run lint
npm test
```

The root scripts forward each command to workspaces that define it. For service-specific scripts, see `client/package.json` and `server/package.json`.

## Repository layout

```text
client/             Next.js web application
server/             NestJS API and MongoDB models
docker-compose.yml  Local full-stack Docker setup
```

## Architecture

The client uses the Next.js App Router for pages, Redux Toolkit for shared board state, and a small API client for authenticated requests. UI components are grouped by product area, including boards, lists, tasks, invitations, and user administration.

The API is divided into NestJS modules for authentication, boards, lists, tasks, invitations, users, and administration. Controllers handle HTTP input, DTOs validate request bodies, services contain the application logic, and Mongoose schemas define persisted data.

MongoDB runs alongside the API and client in Docker Compose. The API reads its connection string, JWT secret, and allowed client origins from environment variables.

## Security

Do not commit `.env`, `.env.local`, production credentials, or real JWT secrets. Use the example environment files as templates and configure deployment secrets in the hosting platform.
