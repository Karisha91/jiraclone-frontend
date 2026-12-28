# Jira Clone

Plan projects on a board you can drag, with workspaces, comments and live notifications. A full-stack app, built end to end: this is the React frontend, and the [Spring Boot backend](https://github.com/Karisha91/jiraclone) is in its own repository.

**[Open the live demo](https://jiraclone-frontend.vercel.app)** and choose **Try the demo**. You need no account. All visitors share the demo, and it starts fresh every night.

![A card is dragged from To do to In progress](docs/drag.gif)

![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?style=flat&logo=github-actions&logoColor=white)
![React](https://img.shields.io/badge/React_19-20232A?style=flat&logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat&logo=typescript&logoColor=white)
![Java](https://img.shields.io/badge/Java_21-ED8B00?style=flat&logo=openjdk&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat&logo=spring&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat&logo=postgresql&logoColor=white)

## What it does

- **Board and list.** Drag a card with the mouse or the keyboard, or move it one step with its button. The card moves at once, and goes back if the server refuses.
- **Workspaces.** Invite members, and keep projects and issues apart. The owner manages the workspace.
- **Issues.** Status, priority, assignee and comments. Filters are part of the address, so you can share them.
- **Live notifications** over WebSocket when someone assigns you an issue or adds you to a workspace.
- **Dashboard** with the progress of each project and the issues assigned to you.
- **Payments.** Stripe Checkout for the Premium plan, which removes the limit of 3 workspaces.
- **Accounts.** Register, log in, reset a password by email, upload a picture.
- **Admin panel** with a searchable log of who changed what.

It works on a phone, and with only a keyboard. The login, board and issue pages score 100 for accessibility in Lighthouse.

| Issue | Dashboard | Phone |
| --- | --- | --- |
| ![An issue with comments and details](docs/issue.png) | ![The dashboard with progress and assigned issues](docs/dashboard.png) | <img src="docs/phone.png" alt="The board on a phone" width="220"> |

## How it fits together

```mermaid
flowchart LR
    Browser["React 19 + TypeScript<br/>on Vercel"] -- "REST and WebSocket" --> API["Spring Boot 3.5<br/>on Railway"]
    API --> DB[("PostgreSQL<br/>on Railway")]
    API -- "payments" --> Stripe
    API -- "pictures" --> Cloudinary
```

The look comes from a small design system in `src/design-system`: tokens for every color and size, and the components made from them. In development, `/design-system` shows them all.

## Run it on your computer

You need Node.js 22.12 or newer, and the [backend](https://github.com/Karisha91/jiraclone#run-it-on-your-computer) on `http://localhost:8080`.

```bash
git clone https://github.com/Karisha91/jiraclone-frontend
cd jiraclone-frontend
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

## Tests

| Command | What it checks |
| --- | --- |
| `npm test` | 165 tests of the pages and components, with Vitest, Testing Library and MSW |
| `npm run test:e2e` | One Playwright test in Chrome: register, make a project and an issue, move it to Done. Needs the backend. |
| `npm run typecheck` and `npm run lint` | Types and code style |

GitHub Actions runs the type check, lint, tests and build on every pull request.

## Author

**Ivan Djurdjevic** — Career changer from 14 years of retail management to full-stack development. Self-taught.

[GitHub](https://github.com/Karisha91) · [LinkedIn](https://linkedin.com/in/ivandjurdjevic)
