# Social App

A social media application built with React and TypeScript. Users can authenticate, browse posts, explore the following feed, and search and sort loaded posts.

## Features

- **Authentication:** Sign up, login, session restoration, and protected routes.
- **Posts Feed:** Browse posts with pagination using infinite queries.
- **Following Feed:** Switch between all posts and posts from followed users.
- **Image Filter:** Filter feed posts to show posts containing images.
- **Frontend Search:** Search loaded posts by post content or author name.
- **Frontend Sorting:** Sort loaded posts by:
  - Newest
  - Oldest
  - Most liked
  - Most commented
- **URL State:** Search and sorting selections are reflected in URL query parameters.
- **Responsive Layout:** Application layout with sidebar, topbar, and theme support.
- **Form Validation:** Forms validated with React Hook Form and Zod.
- **Notifications:** User feedback through toast notifications.
- **Testing:** Unit and component tests using Vitest and React Testing Library.

## Tech Stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Redux Toolkit
- TanStack Query
- Axios
- React Hook Form
- Zod
- Sonner
- Vitest
- React Testing Library

## Getting Started

### Prerequisites

- Node.js
- npm

### Installation

Clone the repository:

```bash
git clone https://github.com/YousefAmgad0/social-app.git
```

Navigate to the project directory:

```bash
cd social-app
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm run lint` | Run ESLint |
| `npm run test:run` | Run the test suite |

## Architecture

The application separates client state from server state:

- **TanStack Query:** Manages server data, including the authenticated user and posts.
- **Redux Toolkit:** Manages client-side state, such as authentication status and UI preferences.
- **Axios:** Centralizes API communication and request/response interceptors.
- **React Router:** Handles application navigation and route protection.

Feature code is organized into separate components, hooks, services, types, and pages to keep responsibilities clear.

## API

The application uses the Route Posts API:

`https://route-posts.routemisr.com`

## Limitations

Search and sorting run on the client over the posts already loaded in the feed, so results may not include posts from pages not yet loaded.

