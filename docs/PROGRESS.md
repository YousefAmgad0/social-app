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
- Vitest + React Testing Library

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

### Day 3 — App Layout, Navigation & Theme Management

**Status:** Completed

Implemented the main authenticated application layout, responsive navigation, profile menu, and persistent theme behavior.

#### 1. Application Routing Structure

Updated `AppRouter` to organize the application routes using nested React Router layouts.

- Protected pages are nested inside `ProtectedRoute` and `AppLayout`.
- Guest pages are nested inside `GuestRoute` and `AuthLayout`.
- The Not Found page remains outside both route guards.

Protected routes:

- `/` — Home
- `/explore` — Explore
- `/saved` — Saved Posts
- `/profile` — My Profile
- `/settings` — Settings

Guest routes:

- `/login` — Login
- `/signup` — Signup

Used React Router's `Outlet` to render the matched child route inside its parent layout.

#### 2. AppLayout

Created `src/layouts/AppLayout.tsx` as the shared layout for authenticated pages.

Responsibilities:

- Renders `AppSidebar` and `AppTopbar`.
- Uses `Outlet` to display the currently selected protected page.
- Retrieves the current user through `useRestoreSession`.
- Reads the sidebar visibility state from Redux.
- Displays a mobile backdrop when the sidebar is open.
- Closes the sidebar when the user presses Escape.
- Includes a Skip to content link for keyboard accessibility.

#### 3. AppSidebar

Created `src/layouts/components/AppSidebar.tsx`.

Implemented the main navigation using React Router's `NavLink`.

Navigation links:

- Home
- Explore
- Saved Posts
- My Profile
- Settings

Additional behavior:

- Uses `NavLink`'s active state to highlight the current route.
- Uses `end: true` for the Home route so it only matches `/`.
- Supports responsive mobile drawer behavior.
- Closes the drawer after selecting a navigation link.
- Uses Lucide React icons, which were already installed in the project.

#### 4. AppTopbar

Created `src/layouts/components/AppTopbar.tsx`.

Implemented:

- Mobile navigation toggle.
- Application logo on smaller screens.
- Search field UI (visual only; search functionality is not implemented yet).
- Notifications icon (visual only; notifications functionality is not implemented yet).
- Profile menu displaying the current user's information.
- My Profile and Settings navigation links.
- Theme toggle.
- Logout action using the existing `useLogout` hook.

The profile menu uses local component state because its open/closed status is only needed inside `AppTopbar`.

#### 5. Redux UI State

Extended the existing `uiSlice` to manage shared UI state.

The UI state now contains:

```ts
interface UiState {
  theme: Theme
  isSidebarOpen: boolean
}
```

Implemented the following reducers:

- `setTheme`: Sets a specific theme.
- `toggleTheme`: Switches between light and dark mode.
- `toggleSidebar`: Opens or closes the mobile sidebar.
- `closeSidebar`: Closes the sidebar.

The theme is initialized from `localStorage`, with `light` as the default when no valid saved value exists.

Redux Toolkit and Immer allow the reducers to use simple state update syntax.

#### 6. Theme Persistence & Synchronization

Updated `main.tsx` and `App.tsx` to handle theme initialization and synchronization.

**In `main.tsx`:**

- Reads the saved theme before React's first render.
- Adds or removes the `dark` class on the HTML element.
- Helps prevent the page from briefly displaying the wrong theme on refresh.

**In `App.tsx`:**

- Reads the current theme from Redux using `useAppSelector`.
- Uses `useLayoutEffect` to synchronize the HTML `dark` class with the Redux theme.
- Saves theme changes to `localStorage`.
- Re-runs the effect whenever the theme changes.

This keeps Redux, the DOM, and `localStorage` synchronized.

#### 7. Placeholder Pages

Created the initial placeholder pages for the main application sections:

- `HomePage`
- `ExplorePage`
- `SavedPostsPage`
- `ProfilePage`
- `SettingsPage`

These pages establish the routing structure and will be expanded when their respective features are implemented.

#### 8. Accessibility & Responsive Behavior

Implemented several accessibility and responsive design practices:

- Semantic HTML elements such as `header`, `main`, `aside`, and `nav`.
- Accessible labels for icon-only buttons.
- Visible keyboard focus styles.
- Skip to content link.
- Escape key support for closing the mobile sidebar.
- Responsive sidebar and topbar layouts.

#### 9. Validation

- `npm run build` — Passed.
- `npm run lint` — Passed.
- Manual browser testing — Passed.

Manual tests covered:

- Desktop and mobile layout behavior.
- Opening and closing the mobile sidebar.
- Closing the sidebar using the backdrop and Escape key.
- Navigation between protected pages.
- Profile menu navigation.
- Logout behavior.
- Theme switching.
- Theme persistence after refresh.
- Direct access to protected routes while unauthenticated.

**Build note:** The Vite chunk-size warning remains. The production build succeeds, and bundle optimization is still deferred.

---

### Day 4 — Change Password, Profile Photo Upload, Settings & Auth Review

**Status:** Completed

Implemented the remaining account-management features and completed an authentication review and testing pass.

#### 1. Change Password

- Implemented the Change Password flow using the documented API endpoint.
- Added form validation with React Hook Form and Zod.
- Kept the API request type in the dedicated `auth.types.ts` file as `ChangePasswordCredentials`.
- Tested the change-password flow through the application successfully.

#### 2. Profile Photo Upload

- Implemented profile photo selection and upload using the documented API.
- Verified the upload through the API and manually through the application.
- Confirmed that the updated profile photo is displayed and the selected file state is cleared after a successful upload.

#### 3. Settings Page

- Implemented the Settings page to provide access to account settings, including the password and profile photo actions.

#### 4. Authentication Code Review

Reviewed the main authentication implementation:

- `useLogin.ts` — stores the token, retrieves the current profile, updates the query cache and Redux authentication status, and handles login failures.
- `useRestoreSession.ts` — restores the authenticated session from the stored token.
- `authService.ts` — centralizes authentication API requests and uses the shared authentication types.
- `axios.ts` — attaches the Bearer token and handles unauthorized responses centrally, while excluding login and signup requests from the global redirect behavior.
- `authSlice.ts` — manages the authentication status in Redux.
- `tokenStorage.ts` — encapsulates token access in `localStorage`.

API request and response types remain in the dedicated `auth.types.ts` file rather than being defined inline in service functions.

#### 5. Automated Tests

Configured and used the existing Vitest and React Testing Library setup. No additional testing dependencies were needed.

Added tests for:

- Login schema validation — 5 tests.
- Change Password schema validation — 6 tests.
- ProtectedRoute behavior — 3 tests covering the `idle`, `unauthenticated`, and `authenticated` states.

The existing test setup smoke test also ran as part of the full suite.

**Full test result:** 4 test files passed, 15 tests passed.

#### 6. Final Validation

- `npm run test:run` — Passed (15/15 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Manual testing — Change Password and Profile Photo Upload were tested successfully in the application.

**Build note:** Vite still reports that the generated JavaScript chunk is larger than 500 kB after minification (approximately 561 kB). This is a warning only; the production build succeeds. Bundle optimization and code splitting remain deferred.



### Day 5 — Home Feed & Posts Listing

**Status:** Completed and verified

Implemented the first-page Home Feed using the documented Get All Posts endpoint.

#### 1. API Integration & Data Fetching

- Endpoint: `GET /posts` (base URL: `https://route-posts.routemisr.com`).
- Uses the shared Axios instance, which attaches the stored Bearer token.
- Added `getPosts` in `features/posts/services/postsService.ts`.
- Added the feed query in `features/posts/hooks/useGetPosts.ts` using TanStack Query's `useQuery`.
- Uses `postsQueryKeys.feed()` for the feed query key.
- The implementation currently fetches the first page only. Infinite scrolling / pagination is not implemented in Day 5.

#### 2. Post Types & Observed API Response

Post-related types are defined in `src/features/posts/types/post.types.ts`.

- `PostAuthor`: `_id`, `name`, `username`, and `photo`.
- `Post`: includes `_id`, `id`, optional `body`, optional `image`, `privacy`, `user`, `sharedPost`, `likes`, `createdAt`, `commentsCount`, `topComment`, `sharesCount`, `likesCount`, `isShare`, and `bookmarked`.
- `PostTopComment`: includes `_id`, `content`, `commentCreator`, `post`, `parentComment`, `likes`, and `createdAt`.
- `PostsPagination`: `currentPage`, `numberOfPages`, `limit`, `nextPage`, and `total`.
- `GetPostsResponse`: models the `success`, `message`, `data.posts`, and `meta.pagination` response envelope.

**Type decisions based on the supplied successful API response:**

- `body` is optional because image-only posts were present without a `body` field.
- `image` is optional.
- `topComment` is typed as `PostTopComment | null`; the observed comment objects included `parentComment: null`.
- `sharedPost` remains `unknown` because the inspected response examples showed it as `null` and did not provide a confirmed non-null shared-post shape. Do not assume or invent that shape; refine the type when a real non-null response is available.
- `privacy` is currently a `string`; no exhaustive set of values was established from the inspected response.

#### 3. UI Components & States

- `PostCard` displays author information, date, optional body and image, likes, and comments counts.
- Author initials provide a fallback when a profile photo is unavailable.
- `PostList` renders posts as a semantic `ul` / `li` list.
- `HomePage` handles loading, error with retry, empty (`No posts yet.`), and success states.
- Added reusable post skeletons for the loading state.
- Used semantic article/time elements, image alt text, and responsive Tailwind styling with dark-mode support.

#### 4. API Notes & Constraints

- The Postman collection's Get All Posts request is `GET /posts` and does not define explicit query parameters for this request.
- The inspected response includes pagination metadata under `meta.pagination`; the sample showed a `limit` of 40 and a `nextPage` of 2. These are observed sample values, not hardcoded assumptions about every response.
- Do not confuse this endpoint with `/posts/feed?only=following&limit=10`; that is a different request.
- The non-null `sharedPost` response shape remains unverified.
- Continue using only `Route Academy - Route Posts API.postman_collection.json` as the API documentation source of truth.

#### 5. Validation

- Real API Home Feed — manually tested successfully.
- Responsive mobile layout — manually checked successfully.
- Dark mode — manually checked successfully.
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `npm run test:run` — Passed (5 test files, 19/19 tests).

**Build note:** Vite reports a JavaScript chunk of approximately 565.77 kB after minification, above the 500 kB warning threshold. This is a warning only; the production build succeeds. Bundle optimization and code splitting remain deferred.

---

## 4. Deferred Work

The following items are intentionally postponed:

- Bundle optimization and code splitting.
- Any refresh-token implementation unless supported by the API documentation.
- Search functionality.
- Notifications functionality.
- Actual feature implementation for the placeholder pages.

---

## 5. Current Project Status

| Day | Description | Status |
|---|---|---|
| Day 0 | Project Audit & Planning | Completed |
| Day 1 | Project Foundation & Authentication Setup | Completed |
| Day 2 | Session Restoration, Protected Routes & Axios Interceptors | Completed |
| Day 3 | App Layout, Navigation & Theme Management | Completed |
| Day 4 | Change Password, Profile Photo Upload, Settings & Auth Review | Completed |
| Day 5 | Home Feed & Posts Listing | Completed |

**Last completed milestone:** Day 5 — Home Feed & Posts Listing.

**Project status:** The planned work through Day 5 is complete.
