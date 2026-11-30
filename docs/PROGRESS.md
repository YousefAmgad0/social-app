# Social App — Project Progress

## 1. Project Overview

A social media application built with React and TypeScript.

The project focuses on implementing real-world frontend practices, including authentication, posts, comments, user profiles, bookmarks, notifications, responsive layouts, and application state management.

### Tech Stack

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
- Vitest + React Testing Library (planned for the Testing phase)

### API

- Base URL: `https://route-posts.routemisr.com`
- API documentation source: `Route Academy - Route Posts API.postman_collection.json`

**Important:** The Route Posts Postman collection is the only source of truth for API implementation. Older API collections should not be used.

---

## 2. Architecture Decisions

These decisions guide the implementation of the project.

| Area | Decision |
|---|---|
| Server State | TanStack Query |
| Client State | Redux Toolkit |
| HTTP Client | Centralized Axios instance |
| Authentication Token | localStorage |
| Routing | React Router |
| Forms | React Hook Form + Zod |
| Styling | Tailwind CSS v4 |
| Notifications | Sonner |
| Project Structure | Feature-based architecture |

### State Management

- **TanStack Query:** Handles server data such as the current user, posts, comments, and notifications.
- **Redux Toolkit:** Handles client-side application state, such as authentication status and UI preferences.

Avoid storing duplicated server data in Redux.

### Authentication

- The authentication token is stored in `localStorage`.
- Axios automatically attaches the token to authenticated requests.
- The current user profile is retrieved through the API.
- Authentication status is managed through Redux.

### General Development Rules

- Prefer simple, readable, and maintainable solutions.
- Avoid unnecessary abstractions and custom hooks.
- Do not add new dependencies without discussing them first.
- Preserve existing working code whenever possible.
- Use strict TypeScript types.
- Keep implementation aligned with the documented API.

---

## 3. Daily Progress

### Day 0 — Project Audit & Planning

**Status:** Completed

- Audited the existing project before implementation.
- Reviewed the existing folder structure and configuration.
- Reviewed the API documentation.
- Identified the required architecture and technologies.
- Established the implementation plan.
- Decided to preserve the existing project instead of recreating it.

### Day 1 — Project Foundation & Authentication Setup

**Status:** Completed

Established the application foundation and initial authentication structure.

#### Main Work

- Configured the Axios instance.
- Set up TanStack Query's `QueryClientProvider`.
- Set up Redux Toolkit's `Provider` and store.
- Created `AppProviders` to organize application-level providers.
- Integrated `SessionInitializer`.
- Added the `ErrorBoundary`.
- Integrated Sonner's `Toaster`.
- Created the Not Found page.
- Created authentication query keys.
- Created the UI Redux slice for theme state.
- Defined authentication-related TypeScript types.
- Implemented token storage utilities.
- Created authentication services and login/signup hooks.
- Implemented the initial session restoration logic.

#### Validation

- Signup and login flows were tested successfully.
- Production build completed successfully.

### Day 2 — Session Restoration, Protected Routes & Axios Interceptors

**Status:** Completed

Implemented persistent authentication behavior and route protection.

#### 1. Session Restoration

Implemented `useRestoreSession` using TanStack Query.

When the application starts:

1. Check whether a token exists in `localStorage`.
2. If a token exists, request the current user's profile.
3. If the profile request succeeds, update authentication status to `authenticated`.
4. If there is no token or restoration fails, update authentication status to `unauthenticated`.
5. While restoration is pending, display the authentication loading screen.

This prevents protected pages from making routing decisions before session restoration finishes.

#### 2. Authentication Status

The Redux authentication status has three possible values:

```ts
type AuthStatus = 'idle' | 'authenticated' | 'unauthenticated'
```

- `idle`: Authentication status has not been determined yet.
- `authenticated`: A valid authenticated session has been established.
- `unauthenticated`: No authenticated session is available.

#### 3. Route Protection

Created two route guards:

- `ProtectedRoute`
  - Allows authenticated users to access protected pages.
  - Redirects unauthenticated users to `/login`.
  - Displays a loading screen while the authentication status is `idle`.

- `GuestRoute`
  - Allows unauthenticated users to access login and signup pages.
  - Redirects authenticated users to `/`.
  - Displays a loading screen while the authentication status is `idle`.

The Not Found route remains outside both guards.

#### 4. Authentication Loading UI

Created `AuthLoading` as a reusable loading component.

It is used while the application is restoring the user's session or waiting for authentication status to become available.

#### 5. Axios Request Interceptor

The request interceptor:

- Reads the token from `localStorage`.
- Adds it to the request's Authorization header when available.
- Uses the Bearer authentication format.

```ts
Authorization: `Bearer ${token}`
```

This avoids manually adding the token to every API request.

#### 6. Axios Response Interceptor — 401 Handling

Added centralized handling for unauthorized responses.

When a request returns `401`:

1. Check whether the request is a login or signup request.
2. If it is a login or signup request, leave the normal error handling to the calling component.
3. Otherwise:
   - Remove the stored token.
   - Update Redux authentication status to `unauthenticated`.
   - Redirect the user to `/login`.

**Important decisions:**

- Login and signup requests are excluded from the global redirect logic.
- This prevents authentication form errors from triggering unnecessary session redirects.
- The interceptor returns `Promise.reject(error)` so the original request can still handle its error.
- No refresh-token flow was implemented because the documented API collection does not provide a confirmed refresh-token endpoint.
- Axios is responsible for centralized 401 handling; session restoration does not duplicate token removal logic.

#### 7. Validation

- `npm run build` — Passed.
- `npm run lint` — Passed.
- Manual browser testing — Passed.

**Build note:** Vite reported a chunk-size warning because one generated JavaScript chunk exceeded 500 kB. The build itself succeeded. Code splitting and bundle optimization are deferred until they become relevant.

**Testing decision:** Automated tests were postponed to the dedicated Testing phase. No testing dependencies were installed during Day 2.

---

## 4. Deferred Work

The following items are intentionally postponed:

- Automated tests with Vitest and React Testing Library.
- Bundle optimization and code splitting.
- Any refresh-token implementation unless supported by the API documentation.

---

## 5. Current Project Status

| Day | Description | Status |
|---|---|---|
| Day 0 | Project Audit & Planning | Completed |
| Day 1 | Project Foundation & Authentication Setup | Completed |
| Day 2 | Session Restoration, Protected Routes & Axios Interceptors | Completed |

**Last completed milestone:** Day 2 — Authentication flow and route protection.

**Next step:** Continue with the next planned development day without repeating completed work.
