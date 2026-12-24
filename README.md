# Social App

A responsive social media application built with React and TypeScript. It supports authentication, posts, comments, user profiles, bookmarks, following, notifications, and more.

## Live Demo

[Open Social App](https://social-app-livid-pi.vercel.app/)

## Screenshots

### Desktop

| Home Feed                               | Post Details                                       |
| --------------------------------------- | -------------------------------------------------- |
| ![Home Feed](docs/screenshots/home.png) | ![Post Details](docs/screenshots/post-details.png) |

| User Profile                                  | Notifications                                        |
| --------------------------------------------- | ---------------------------------------------------- |
| ![User Profile](docs/screenshots/profile.png) | ![Notifications](docs/screenshots/notifications.png) |

### Themes & Responsive Design

| Dark Mode                                    | Mobile View                                 |
| -------------------------------------------- | ------------------------------------------- |
| ![Dark Mode](docs/screenshots/dark-mode.png) | ![Mobile View](docs/screenshots/mobile.png) |

## Features

### Authentication & Account

- User signup and login.
- Persistent authentication using localStorage.
- Automatic session restoration.
- Protected and guest routes.
- Centralized handling of unauthorized API responses.
- Change password.
- Profile photo upload.

### Posts

- Home feed with For You and Following feeds.
- Paginated post loading.
- Create text-only and image posts.
- Edit and delete posts.
- Post details page.
- Like and unlike posts.
- View users who liked a post.
- Share posts and copy post links.
- Bookmark and remove bookmarks.
- Saved Posts page.

### Comments & Replies

- View comments with pagination.
- Add comments.
- Edit and delete comments.
- Like and unlike comments.
- View replies.
- Add replies with image upload.

### Profiles & Explore

- View the current user's profile.
- View other users' profiles and posts.
- Follow and unfollow users.
- Display profile follower and following counts.
- Explore page.
- Follow suggestions.

### Notifications

- Notifications dropdown and notifications page.
- Unread notification count.
- Background polling every 30 seconds.
- Mark notifications as read.
- Mark all notifications as read.
- Navigate from notifications to related content.

### UI & Accessibility

- Responsive desktop and mobile layouts.
- Light and dark themes.
- Theme persistence across page reloads.
- Mobile sidebar navigation.
- Loading, error, empty, and success states.
- Keyboard accessibility improvements.
- Accessible dialogs and interactive controls.

## Tech Stack

| Technology            | Purpose                                                               |
| --------------------- | --------------------------------------------------------------------- |
| React 19              | Component-based UI development.                                       |
| TypeScript            | Static typing and safer application code.                             |
| Vite                  | Development server and production bundling.                           |
| Tailwind CSS v4       | Utility-first styling and responsive layouts.                         |
| React Router          | Client-side routing and protected routes.                             |
| Redux Toolkit         | Client-side state such as authentication status and UI preferences.   |
| TanStack Query        | Server state, caching, pagination, mutations, and query invalidation. |
| Axios                 | Centralized HTTP client and request/response interceptors.            |
| React Hook Form       | Form state management.                                                |
| Zod                   | Form validation and schema definitions.                               |
| Sonner                | Application toast notifications.                                      |
| Vitest                | Unit and component testing.                                           |
| React Testing Library | Testing UI behavior from the user's perspective.                      |

### Why TanStack Query and Redux Toolkit?

**TanStack Query — Server State**

Used for data that comes from the API, including posts, comments, profiles, and notifications.

It handles:

- Data fetching and caching.
- Query invalidation.
- Mutations.
- Infinite queries and pagination.
- Refetching and background updates.

**Redux Toolkit — Client State**

Used for application state that belongs to the frontend, including:

- Authentication status.
- Theme preference.
- Sidebar visibility.

This separation avoids duplicating server data in Redux.

## Architecture

The project follows a feature-based folder structure.

```text
src/
├── app/
│   ├── providers/
│   ├── router/
│   └── store/
├── features/
│   ├── auth/
│   ├── posts/
│   ├── profiles/
│   ├── notifications/
│   └── ...
├── layouts/
├── pages/
└── shared/
    ├── components/
    ├── hooks/
    └── lib/
```

Each feature groups its related components, hooks, services, types, and query keys.

### Key Architecture Decisions

**Server State vs. Client State**

- TanStack Query owns API data.
- Redux Toolkit owns shared client-side application state.
- Server data is not duplicated in Redux.

**Query Keys**

Feature-specific query key factories organize cached data and support targeted invalidation after mutations.

**Mutation Strategy**

The application generally uses API mutations followed by query invalidation instead of optimistic updates.

This keeps the UI aligned with confirmed server responses and avoids maintaining manual cache snapshots and rollback logic.

**Authentication & Session Restoration**

- The authentication token is stored in localStorage.
- Axios attaches the Bearer token to authenticated requests.
- Session restoration retrieves the current user's profile when the application starts.
- Redux manages authentication status.
- Protected routes wait for session restoration before deciding whether access is allowed.
- Unauthorized responses are handled centrally by the Axios response interceptor.

## Testing

The project uses Vitest and React Testing Library.

**Latest confirmed test result: 361 tests passed across 56 test files.**

Run the test suite:

```bash
npm run test:run
```

Run lint:

```bash
npm run lint
```

Run the production build:

```bash
npm run build
```

Tests cover application components, hooks, services, forms, routing, query behavior, mutations, and accessibility-related interactions.

## Running Locally

### Requirements

- Node.js 20.19+ or 22.12+.
- npm.

### 1. Clone the repository

```bash
git clone https://github.com/YousefAmgad0/social-app.git
cd social-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
VITE_API_BASE_URL=https://route-posts.routemisr.com
```

The API base URL must point to the Route Posts API.

**Note:** Variables prefixed with `VITE_` are exposed to the client-side bundle. Do not store secrets in them.

### 4. Start the development server

```bash
npm run dev
```

### Available Scripts

| Command            | Description                                                   |
| ------------------ | ------------------------------------------------------------- |
| `npm run dev`      | Starts the Vite development server.                           |
| `npm run build`    | Runs TypeScript compilation and creates the production build. |
| `npm run lint`     | Runs ESLint.                                                  |
| `npm run test:run` | Runs the automated test suite.                                |

## Deployment

The application is deployed on Vercel.

- Framework preset: Vite.
- Build command: `npm run build`.
- Output directory: `dist`.
- Environment variable: `VITE_API_BASE_URL`.
- `vercel.json` contains an SPA rewrite to support direct navigation and page refreshes on client-side routes.

## Known Limitations

- **Search and sorting:** Operate on posts already loaded in the frontend, not across the entire backend dataset.
- **Reply management:** Editing and deleting replies are not implemented because verified API endpoints are unavailable.
- **Refresh tokens:** No refresh-token flow is implemented because a confirmed refresh-token endpoint is not available in the documented API.
- **Ownership permissions:** Manual testing of edit/delete permissions using a different, non-owner account has not been confirmed.
- **Followers and Following lists:** Dedicated list pages are not implemented because a verified API endpoint was not found.
- **User Posts pagination:** Backend pagination behavior for User Posts is not verified; the current implementation does not rely on it.
- **Profile bio:** Bio display is not implemented because a confirmed API field was not available in the tested responses.
- **Bundle size:** The production build generates multiple JavaScript chunks. The combined JavaScript size is 679.14 kB (211.78 kB gzipped). No chunk-size warning was reported in the latest build.
- **Native sharing:** The native Web Share API is not integrated; the application supports copying post links.

## Future Improvements

- Optimize the production bundle and introduce code splitting where appropriate.
- Improve automated test coverage for remaining edge cases.
- Add more integration and manual testing with different user accounts.
- Revisit User Posts pagination if backend support becomes available.
- Revisit deferred API-dependent features when verified endpoints become available.
- Continue improving accessibility and shared component consistency.

## License

No license has been specified for this project yet.
