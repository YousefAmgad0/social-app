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

| Area                 | Decision                   |
| -------------------- | -------------------------- |
| Server State         | TanStack Query             |
| Client State         | Redux Toolkit              |
| HTTP Client          | Centralized Axios instance |
| Authentication Token | localStorage               |
| Routing              | React Router               |
| Forms                | React Hook Form + Zod      |
| Styling              | Tailwind CSS v4            |
| Notifications        | Sonner                     |
| Project Structure    | Feature-based architecture |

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

**Status:** Completed

Implemented the first-page Home Feed using the documented Get All Posts endpoint.

#### 1. API Integration & Data Fetching

- Endpoint: `GET /posts` (base URL: `https://route-posts.routemisr.com`).
- Uses the shared Axios instance, which attaches the stored Bearer token.
- Added `getPosts` in `features/posts/services/postsService.ts`.
- Added the feed query in `features/posts/hooks/useGetPosts.ts` using TanStack Query's `useQuery`.
- Uses `postsQueryKeys.feed()` for the feed query key.
- The implementation initially fetched the first page only. Pagination was added in Day 6.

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

**Build note:** Vite reported a JavaScript chunk above the 500 kB warning threshold. This is a warning only; the production build succeeds. Bundle optimization and code splitting remain deferred.

### Day 6 — Pagination, Feed Tabs, Refresh & Image Filter

**Status:** Completed and verified

Extended the Home Feed with pagination and separate feed modes while keeping server data managed by TanStack Query.

#### 1. Feed Modes

Implemented two feed tabs:

- **For You:** Uses `GET /posts`.
- **Following:** Uses `GET /posts/feed` with `only=following`.

Each feed mode has a separate TanStack Query cache key, preventing the two feeds from sharing the same cached result.

Created `FeedTabs.tsx` to provide accessible tab navigation between the two feeds.

#### 2. Pagination & Load More

Updated `useGetPosts` to use TanStack Query's `useInfiniteQuery`.

- Starts fetching from page 1.
- Sends the current `page` and `limit` to the posts service.
- Uses `fetchNextPage` to request the next page.
- Uses `hasNextPage` to determine whether another page is available.
- Appends the fetched pages to the displayed feed using `flatMap`.

The pagination logic supports both observed response cases:

- When `nextPage` is present, it uses that value.
- When `nextPage` is absent, it checks `currentPage` against `numberOfPages` and calculates the next page when appropriate.

This fallback is based on the actual response structures tested through Postman.

#### 3. Following Image Filter

Added a **Posts with images** filter to the Following feed.

- The filter is available only when the Following tab is active.
- It sends `hasImage=true` to `/posts/feed`.
- The filter is included in the query key so filtered and unfiltered Following feeds have separate cache entries.
- The filter is not sent to `/posts`, because support for `hasImage` on that endpoint has not been verified.

#### 4. Refresh Feed

Added a Refresh action to the Home Feed.

- Uses the active infinite query's `refetch`.
- Keeps the currently displayed posts visible while refreshing.
- Disables the refresh button and displays `Refreshing...` while a refetch is in progress.

#### 5. Loading, Error & Empty States

Kept the existing loading skeletons, error retry behavior, and empty states.

The page also handles the active feed's posts and pagination state, including the loading state for fetching another page.

Empty messages:

- For You: `No posts yet.`
- Following: `You're not following anyone yet.`

#### 6. API Verification Through Postman

The API behavior below was checked using actual Postman requests and responses, in addition to the documented Postman collection.

**For You pagination**

Request:

```http
GET /posts?page=2&limit=10
```

Observed response metadata:

- `currentPage: 2`
- `numberOfPages: 1180`
- `limit: 10`
- `nextPage: 3`
- `prevPage: 1`
- `total: 11797`

This confirms page-based pagination for `/posts`.

**Following feed**

Request:

```http
GET /posts/feed?only=following&limit=10
```

The response returned page-based pagination metadata. In the observed response, `nextPage` was absent, so the implementation also supports the `currentPage` / `numberOfPages` fallback.

**Following image filter**

Request:

```http
GET /posts/feed?only=following&hasImage=true&limit=10
```

The request succeeded and returned a post containing an image. This confirms that `only=following` and `hasImage=true` work together on this endpoint.

**Important API constraints:**

- `GET /posts` is the For You source.
- `GET /posts/feed?only=following` is the Following source.
- The combined `only=following` and `hasImage=true` behavior was verified on `/posts/feed`.
- `hasImage` support on `/posts` remains unverified and is not used there.
- Do not assume undocumented parameters or response fields.

#### 7. Automated Tests

Updated `HomePage.test.tsx` to cover the Day 6 behavior.

The tests cover:

- Loading skeletons.
- Initial loading error and retry.
- Empty feed state.
- Rendering loaded posts.
- Switching to the Following feed.
- Following empty state.
- Enabling the image filter in Following.
- Keeping posts visible during refresh.
- Fetching and appending the next page.

Removed a redundant Load More test after retaining the more complete test that verifies both the fetch action and the appended posts.

**Full test result:** 5 test files passed, 24 tests passed.

#### 8. Final Validation

- `npm run test:run -- src/features/posts/pages/HomePage.test.tsx` — Passed (9/9 tests).
- `npm run test:run` — Passed (5 test files, 24/24 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- API requests for pagination and Following image filtering — Manually verified through Postman.

**Build note:** Vite reports that the generated JavaScript chunk is `570.18 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

### Day 7 — Frontend Search, Sorting & URL State

**Status:** Completed and verified

Implemented client-side search and sorting for the loaded Home Feed posts without changing the API requests, feed query keys, or server-state architecture.

#### 1. API Verification & Constraints

Reviewed the `Route Academy - Route Posts API.postman_collection.json` collection and the previously verified Postman requests.

- `GET /posts` does not document Search or Sort query parameters.
- `GET /posts/feed` supports the previously verified feed parameters, but Search and Sort query parameters are not documented.
- Search and sorting therefore run on the frontend over posts already loaded by the active feed.
- No new API requests or undocumented query parameters were introduced.
- Redux state, feed query keys, and `useGetPosts` were left unchanged.

#### 2. Debounced Search

Created `src/shared/hooks/useDebouncedValue.ts`.

- Uses a 300 ms default debounce delay.
- Clears the previous timeout when the input changes again.
- Keeps the search input responsive while avoiding URL updates on every keystroke.

Added `useDebouncedValue.test.ts` covering the initial value, delayed update, and resetting the delay when the value changes again.

#### 3. Search & URL Synchronization

Updated `AppTopbar` to connect the search field to the URL.

- Search is case-insensitive.
- Searches post `body` and `user.name`.
- Stores the search term in the `search` URL query parameter.
- Restores the search input from the URL after refresh/navigation.
- Navigates to the Home page with the search query when search is initiated from another page.
- Preserves other URL parameters, including the selected sort option.

The search form includes an accessible label and `role="search"`.

#### 4. Frontend Sorting & Results

Updated `HomePage` to filter and sort the loaded posts.

Available sort options:

- Newest
- Oldest
- Most liked
- Most commented

Sorting uses `createdAt`, `likesCount`, and `commentsCount`.

- Uses `useMemo` for the derived posts list.
- Sorts a copied array rather than mutating the TanStack Query cache.
- Stores the selected sort option in the `sort` URL query parameter.
- Removes the `sort` parameter when the default Newest option is selected.
- Keeps the search and sort URL parameters independent.

#### 5. Empty & Pagination States

- Keeps the original empty-feed state separate from the no-search-results state.
- Displays `No results for "..."` when a search has no matches.
- Provides a Clear Search action that removes only the `search` parameter and preserves the selected sort.
- Announces the result count using `aria-live`.
- When search is active and more pages are available, informs the user that search only includes loaded posts and provides the existing Load More action to expand the searchable set.

#### 6. Automated Tests

Added or updated tests for:

- `useDebouncedValue` — 3 tests.
- `AppTopbar` search behavior — 5 tests.
- `HomePage` search, sorting, no-results, Clear Search, URL state, pagination notice, and Following feed behavior — 21 tests.

**Full test result:** 7 test files passed, 44 tests passed.

The HomePage tests cover:

- Filtering posts by body and author name, case-insensitively.
- Handling searches with no matches.
- Clearing search while preserving the selected sort.
- Sorting by newest, oldest, most liked, and most commented.
- Updating the sort URL parameter while preserving the search parameter.
- Displaying the loaded-posts notice when more pages are available, including when the current search has no matches.
- Keeping search active in the Following feed and allowing Load More.

#### 7. Validation

- `npm run lint` — Passed after the application changes.
- `npm run build` — Passed after the application changes, including TypeScript compilation.
- Targeted tests for the debounce hook, AppTopbar, and HomePage — Passed.

**Build note:** Vite reports that the generated JavaScript chunk exceeds the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

### Day 8 — Create Post, Image Upload & Preview

**Status:** Implementation completed, audited, and verified

Implemented the Create Post feature, allowing authenticated users to publish text posts, image posts, or posts containing both text and an image. Completed a follow-up code audit to improve shared image validation and expand automated test coverage.

#### 1. API Verification

Reviewed the `Route Academy - Route Posts API.postman_collection.json` collection.

Create Post request:

```http
POST /posts
```

- Authentication: Bearer token.
- Request body: `multipart/form-data`.
- `body`: Text field.
- `image`: File field.

Verified successful Postman requests for:

- Text-only posts.
- Image-only posts.
- Posts containing both text and an image.

**Important API constraints:**

- Both `body` and `image` are optional according to the observed successful requests.
- The API collection does not document a maximum text length.
- The API collection does not document image file types or maximum image size.
- The frontend requires at least text or an image as a UI validation rule. This is a frontend decision, not a confirmed API requirement.
- The frontend reuses the existing Settings image validation rules: JPEG, PNG, WebP, and a maximum size of 5 MB. These are application-level rules, not documented Create Post API restrictions.

#### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

Added:

- `CreatePostInput` — represents the optional post body and image file.
- `CreatedPost` — represents the post returned by the Create Post response.
- `CreatePostResponse` — represents the API response envelope.

Kept `CreatedPost` separate from the existing feed `Post` type because the Create Post response returns `user` as a string ID, while the feed response provides author information as an object.

#### 3. API Service

Updated `src/features/posts/services/postsService.ts`.

Added `createPost`:

- Creates a `FormData` instance.
- Appends the trimmed body when provided.
- Appends the selected image when provided.
- Sends the request through the centralized Axios instance.
- Uses the dedicated request and response types.

No manual `Content-Type` header is set; the browser and Axios handle the multipart boundary.

#### 4. Create Post Mutation

Created `src/features/posts/hooks/useCreatePost.ts`.

Implemented the mutation using TanStack Query's `useMutation`.

After a successful request:

- Invalidates queries using `postsQueryKeys.all`.
- Refreshes the relevant feed queries, including For You and Following.

The shared `['posts']` query-key prefix allows the mutation to invalidate the different feed variants without manually updating each cache entry.

No optimistic update was implemented.

#### 5. Shared Image Validation

Created `src/shared/schemas/imageSchema.ts` as the shared source of truth for image validation.

It defines:

- `MAX_IMAGE_SIZE` — 5 MB.
- `ALLOWED_IMAGE_TYPES` — JPEG, PNG, and WebP.
- `IMAGE_ACCEPT` — the accepted MIME types for file inputs.
- `imageSchema` — Zod validation for file type and size.

Updated both:

- `src/features/posts/components/CreatePostForm.tsx`
- `src/features/settings/pages/SettingsPage.tsx`

Both features now reuse the same schema and accepted file types instead of maintaining duplicated validation rules.

Removed the redundant `src/shared/lib/imageValidation.ts` file after confirming that its functions had no usages elsewhere in the project.

This keeps image validation consistent between Settings and Create Post.

#### 6. CreatePostForm

Created `src/features/posts/components/CreatePostForm.tsx`.

Implemented the form using React Hook Form and Zod.

Features:

- Optional post text.
- Optional image selection.
- Image preview using `URL.createObjectURL`.
- Remove image action.
- Shared image validation for JPEG, PNG, and WebP.
- Maximum image size of 5 MB.
- Validation requiring at least text or an image.
- Cleanup of preview object URLs using `URL.revokeObjectURL`.
- Accessible labels and validation messages using `role="alert"`.

Submission behavior:

- Disables the submit button while the mutation is pending.
- Displays a publishing state.
- Shows a success toast after successful creation.
- Resets the form, preview, and file input after success.
- Shows an error toast if the request fails.
- Retains the entered text and selected image after failure.
- Allows selecting the same image again after removing it by resetting the file input.

No character counter was added because the API documentation does not specify a text length limit.

#### 7. Home Feed Integration

Updated `src/features/posts/pages/HomePage.tsx`.

- Added `CreatePostForm` above the feed.
- Kept the existing feed tabs, search, sorting, pagination, and refresh behavior.
- Did not change the existing feed query implementation.

#### 8. Automated Tests

Expanded `src/features/posts/components/CreatePostForm.test.tsx` to cover:

- Empty form validation.
- Successful text-only submission.
- Image preview and image-only submission.
- Removing the selected image.
- Clearing the form after successful submission.
- Retaining form values after a failed submission.
- Rejecting unsupported image file types.
- Rejecting images larger than 5 MB.
- Preventing another submission while a request is pending.

Created `src/features/posts/services/postsService.test.ts` to verify:

- Sending text and image through `FormData`.
- Trimming the submitted body.
- Sending an image-only post without a body field.
- Calling the expected `/posts` endpoint.

The HomePage test setup was updated to provide the Query Client required by `CreatePostForm`.

**Final full test result:** 9 test files passed, 55 tests passed.

#### 9. Code Audit & Final Validation

Completed a follow-up audit of the Day 8 implementation.

- Centralized image validation shared between Settings and Create Post.
- Added invalid image type and oversized image tests.
- Added a pending submission test.
- Added API service tests for multipart FormData.
- Confirmed that no optimistic update, edit/delete feature, or unrelated post interactions were introduced.
- Preserved the existing Day 5–7 feed behavior.

Final validation:

- `npm run test:run` — Passed (9 test files, 55/55 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Create Post API behavior — Manually verified through Postman for text-only, image-only, and combined posts.

**Build note:** Vite reports that the generated JavaScript chunk is `578.52 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

---

### Day 9 — Edit Post, Delete Post & Confirmation Dialogs

**Status:** Implementation completed, audited, and verified

Implemented post editing and deletion, including ownership-based post actions, accessible confirmation dialogs, and TanStack Query cache updates.

#### 1. API Verification

Verified the post update and delete operations using the authoritative Route Posts API collection and Postman.

**Update Post**

```http
PATCH /posts/{{postId}}
```

- Authentication: Bearer token.
- Request body supports optional `body` and `image` fields.
- Uses `multipart/form-data` when sending post data.
- A successful update returned `post updated successfully`.

**Delete Post**

- Implemented the delete operation using the documented post deletion endpoint.
- Success is determined from the HTTP response status.
- No undocumented response body structure is assumed.

**Important API constraints:**

- Updating a post without selecting a new image does not explicitly remove its existing image.
- Image deletion behavior was not confirmed, so the frontend does not assume that omitting the image removes it.
- Non-owner authorization behavior was considered during verification. Do not assume undocumented permission behavior.

#### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

- Added `UpdatePostInput` with optional `body` and `image` fields.
- Kept post-related request and response types in the dedicated types file.
- Avoided defining API types inline inside service functions.

#### 3. API Services

Updated `src/features/posts/services/postsService.ts`.

Added the update and delete service functions.

**Update Post:**

- Creates `FormData`.
- Appends `body` only when it is provided.
- Appends `image` only when a new image is selected.
- Sends the request through the centralized Axios instance.

**Delete Post:**

- Sends the delete request for the specified post.
- Checks the HTTP status to determine whether the operation succeeded.

#### 4. Mutation Hooks & Cache Management

Created:

- `useUpdatePost.ts`
- `useDeletePost.ts`

Both use TanStack Query's `useMutation`.

After successful mutations, the relevant post queries are invalidated so the displayed data can refresh.

#### 5. Post Actions Menu

Created `PostActionsMenu.tsx`.

- Provides Edit and Delete actions.
- Uses a React ref to manage the menu element.
- Handles outside clicks and Escape key behavior.
- Uses callbacks supplied by the parent component to trigger the corresponding action.

Updated `PostCard.tsx` to display the actions for the current user's posts.

The current user ID is passed from the page through `PostList` to `PostCard`, allowing the component to determine whether the post belongs to the authenticated user.

#### 6. Edit Post Dialog

Created `EditPostDialog.tsx`.

- Uses a native HTML `<dialog>`.
- Implements the edit form using React Hook Form and Zod.
- Supports updating post text and selecting a replacement image.
- Uses `useId` for accessible form field IDs.
- Provides image preview using `URL.createObjectURL`.
- Cleans up preview object URLs.
- Prevents submission when no actual post changes have been made.
- Handles pending, success, and error states.

#### 7. Confirmation Dialog

Created `ConfirmDialog.tsx`.

- Uses the native HTML `<dialog>` element.
- Uses `showModal()` to display a modal confirmation dialog.
- Implements `role="alertdialog"`.
- Connects the dialog title and description through accessible attributes.
- Supports confirmation and cancellation callbacks.
- Handles Escape key behavior and focus return.

The same reusable dialog is used for post deletion rather than creating a separate confirmation implementation.

#### 8. Post Details & Feed Integration

Updated:

- `PostCard.tsx`
- `PostList.tsx`
- `HomePage.tsx`

Integrated editing and deletion into the existing feed while keeping the existing feed behavior intact.

#### 9. Final Validation

- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `npm run test:run` — Executed as part of the full test suite.
- Post editing and deletion flows — Manually verified.

**Build note:** The generated JavaScript chunk still exceeds Vite's default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

### Day 10 — Post Details Page

**Status:** Implementation completed, audited, and verified

Implemented a dedicated Post Details page that allows users to open and view an individual post.

#### 1. API Verification

Verified the Get Single Post endpoint.

```http
GET /posts/{{postId}}
```

- Authentication: Bearer token.
- A successful response returns the post under `data.post`.
- Tested an invalid/non-existing post ID.
- The API returned HTTP 404 Not Found with the message `Post Not Found`.

#### 2. Query Keys & Data Fetching

Updated `postsQueryKeys` to support individual post details.

Added:

- `postsQueryKeys.detail(postId)`

Created `useGetPost.ts` using TanStack Query to retrieve a single post.

The post ID is included in the query key so each post has its own cached query.

#### 3. Post Details Page

Created `PostDetailsPage.tsx`.

Implemented:

- Fetching and displaying an individual post.
- Loading state.
- Error handling.
- Dedicated Not Found state for a non-existing post.
- Displaying the post using the existing post UI.
- Supporting the current user's post actions.

#### 4. Routing Integration

Updated the application routing structure.

Added:

```text
/posts/:postId
```

Updated the post date/link in `PostCard` to navigate to the corresponding Post Details page.

#### 5. Edit & Delete Integration

Integrated the existing edit and delete functionality into the Post Details page.

After deleting a post from its details page:

- The relevant post query is removed from the cache.
- The user is redirected to the Home page.

The existing feed and details query caches are handled through TanStack Query.

#### 6. API Error Handling

Verified the behavior for a non-existing post ID.

- HTTP 404 is handled by the Post Details page.
- The user sees a dedicated Not Found state instead of a generic application failure.

#### 7. Automated Tests & Final Validation

- Full test suite — Passed (10 test files, 60/60 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Post Details API behavior — Manually verified through Postman.
- Invalid post ID / HTTP 404 behavior — Verified.

**Build note:** Vite continues to report a chunk-size warning above 500 kB. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

### Day 11 — Like & Unlike Posts

**Status:** Implementation completed, manually tested, and verified

Implemented Like and Unlike functionality for posts in both the Home Feed and Post Details page.

#### 1. API Verification

Verified the Like Post endpoint using Postman.

```http
PUT /posts/{{postId}}/like
```

- Authentication: Bearer token.
- No request body is required.
- The same endpoint toggles the authenticated user's like state.

Verified both operations:

**Like:**

- `data.liked: true`
- `data.likesCount` increased.

**Unlike:**

- `data.liked: false`
- `data.likesCount` decreased.

The response includes the updated post, the `likes` array containing user ID strings, and `likesCount`.

#### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

Added:

- `LikePostResultPost`
- `LikePostResponse`

Kept `LikePostResultPost` separate from the full feed `Post` type because the Like response does not include every field available in the feed response.

No missing response fields were invented or assumed.

#### 3. API Service

Updated `src/features/posts/services/postsService.ts`.

Added `likePost(postId)`:

- Sends a `PUT` request to the verified endpoint.
- Does not send a request body.
- Uses the dedicated response type.

#### 4. Like Mutation Hook

Created `src/features/posts/hooks/useLikePost.ts`.

Implemented the mutation using TanStack Query's `useMutation`.

After a successful request:

- Updates the corresponding Post Details cache using `setQueryData`.
- Merges the updated post returned by the API into the existing cached post.
- Invalidates all feed query variants using the shared posts query-key prefix.

The feed queries are refetched so the displayed like state and count stay synchronized.

No optimistic update was implemented.

#### 5. PostCard Integration

Updated `PostCard.tsx`.

- Uses `useLikePost`.
- Determines whether the current user liked the post by checking their ID in `post.likes`.
- Displays Like or Unlike depending on the current state.
- Displays the current `likesCount`.
- Disables the action while the mutation is pending.
- Disables the action when the current user ID is unavailable.
- Uses `aria-pressed` to communicate the toggle state accessibly.
- Displays an error toast if the mutation fails.

#### 6. Feed & Post Details Integration

The current user ID is passed through the existing component structure:

- `HomePage` passes the current user ID to `PostList`.
- `PostList` passes it to `PostCard`.
- `PostDetailsPage` also passes the current user ID to `PostCard`.

This keeps the Like state consistent between the Home Feed and Post Details page.

#### 7. Manual Verification

Tested Like and Unlike through the application.

Verified that:

- Like changes the button state.
- Unlike changes the button state back.
- The likes count updates correctly.
- The Feed and Post Details pages display consistent state.
- The API response is reflected in the relevant query caches.

#### 8. Final Validation

- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `npm run test:run` — Passed (10 test files, 60/60 tests).
- Like and Unlike API behavior — Manually verified through Postman.
- Like and Unlike UI behavior — Manually verified in the Feed and Post Details pages.

**Testing note:** The existing full test suite passes. Dedicated automated tests for the Like mutation were not added in this milestone.

**Build note:** Vite reports that the generated JavaScript chunk is `592.41 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

### Day 12 — View Post Likes & Share Post

**Status:** Implementation completed, manually tested, and verified

Implemented the ability to view users who liked a post, share posts through the API, and copy post links.

#### 1. API Verification

Verified the following endpoints using the authoritative Postman collection and Postman responses.

**Get Post Likes:**

```http
GET /posts/{{postId}}/likes?page=1&limit=20
```

- Authentication: Bearer token.
- Supports pagination using `page` and `limit`.
- The response contains full user objects inside `data.likes`.
- Pagination information is available in `meta.pagination`.

**Share Post:**

```http
POST /posts/{{postId}}/share
```

Request body:

```json
{
  "body": "Sharing this great post @mentor_user"
}
```

Verified that:

- Sharing creates a new post returned in `data.post`.
- The new post has `isShare: true`.
- The new post references the original post through `sharedPost`.
- The original post's `sharesCount` increases.
- Sharing the same post again returns HTTP `409` with the message `Post already shared`.

**Important distinction:** Sharing a post creates a new post through the API. Copy Link only copies the post URL and does not create a share.

#### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

Added:

- `PostLikeUser`
- `GetPostLikesResponse`
- `SharePostInput`
- `SharePostResponse`

Used the existing pagination type for the likes response.

#### 3. API Services

Updated `src/features/posts/services/postsService.ts`.

Added:

- `getPostLikes(postId, page, limit)` — fetches users who liked a post.
- `sharePost(postId, input)` — creates a new shared post.

Both services use the verified endpoints and dedicated response types.

#### 4. Query Keys & Hooks

Updated `src/features/posts/queryKeys.ts` with a dedicated likes query key.

Created:

- `useGetPostLikes.ts`
- `useSharePost.ts`

**useGetPostLikes:**

- Uses TanStack Query's `useInfiniteQuery`.
- Fetches likes in pages of 20.
- Determines the next page using `currentPage` and `numberOfPages`.
- Fetching is enabled only while the Likes Dialog is open.

**useSharePost:**

- Uses TanStack Query's `useMutation`.
- Invalidates feed queries after a successful share.
- Invalidates the original post's details query.

#### 5. View Post Likes Dialog

Created `PostLikesDialog.tsx` and integrated it into `PostCard.tsx`.

Implemented:

- Clicking the likes count opens a native HTML dialog.
- Displays each user's photo, name, and username.
- Supports loading and error states.
- Provides a Retry action after an error.
- Displays an empty state when there are no likes.
- Supports Load More when additional pages are available.
- Supports Escape to close and restores focus to the triggering element.

The likes query does not fetch until the dialog is opened.

#### 6. Share Post Dialog

Created `SharePostDialog.tsx` and integrated it into `PostCard.tsx`.

Implemented:

- A dialog with a text area for the share body.
- Submits the share through `useSharePost`.
- Prevents repeated submissions while the mutation is pending.
- Closes the dialog after the request completes.
- Displays success and error toasts from the parent `PostCard`.

HTTP `409` is handled separately with the message:

`You have already shared this post`

The existing `ConfirmDialog` was extended with an optional `pendingLabel` while preserving its previous Day 9 behavior.

#### 7. Copy Post Link

Created `src/shared/lib/copyToClipboard.ts`.

Implemented:

- Copies the current post URL.
- Uses `navigator.clipboard.writeText` when available.
- Falls back to `document.execCommand('copy')` when needed.
- Displays `Link copied` on success.
- Displays an error toast if copying fails.

Copy Link is separate from the Share Post API functionality.

#### 8. Automated Tests

Added tests covering:

- Likes Dialog displaying users.
- Empty likes state.
- Error state and Retry.
- Loading more likes.
- Share mutation and query invalidation.
- Copying the correct post URL.
- Copy failure handling.
- Likes and Share API services.

#### 9. Final Validation

- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `npm run test:run` — Passed (13 test files, 69/69 tests).
- Get Post Likes API — Manually verified through Postman.
- Share Post API — Manually verified through Postman.
- Likes Dialog — Verified through the application.
- Share Post — Verified through the application.
- Copy Link — Verified through the application.

**Build note:** Vite reports that the generated JavaScript chunk is `602.35 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

## Day 13 — Bookmarks & Saved Posts

**Status:** Implementation completed, audited, and verified

Implemented the ability to bookmark and unbookmark posts, and view saved posts on a dedicated Saved Posts page.

### 1. API Verification

Verified the following endpoints using the authoritative Postman collection and manual Postman responses.

**Bookmark / Unbookmark Post:**

```http
PUT /posts/{{postId}}/bookmark
```

- Authentication: Bearer token.
- No request body is required.
- The same endpoint toggles the bookmark state.
- The response contains `data.bookmarked` and `data.bookmarksCount`.

Verified responses:

- First request: `bookmarked: true`.
- Second request: `bookmarked: false`.

**Get Bookmarks:**

```http
GET /users/bookmarks?page=1&limit=10
```

- Authentication: Bearer token.
- Supports pagination using `page` and `limit`.
- The response contains saved posts inside `data.bookmarks`.
- Pagination information is available in `meta.pagination`.
- The default limit observed when no parameters are supplied is 20.

Also verified that the regular posts feed returns the `bookmarked` property for posts.

### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

Implemented:

- Added `bookmarked: boolean` to the `Post` type.
- Added `BookmarkPostResponse`.
- Added `GetBookmarksResponse`.

Reused the existing `Post` and pagination types.

### 3. API Services

Updated `src/features/posts/services/postsService.ts`.

Added:

- `bookmarkPost(postId)` — toggles the bookmark state.
- `getBookmarks(page, limit)` — fetches the current user's bookmarked posts.

Both services use the verified endpoints and dedicated response types.

### 4. Query Keys & Hooks

Updated `src/features/posts/queryKeys.ts` with a dedicated bookmarks query key.

Created:

- `useBookmarkPost.ts`
- `useGetBookmarks.ts`

**useBookmarkPost:**

- Uses TanStack Query's `useMutation`.
- Uses an invalidation-only approach; no Optimistic Update is implemented.
- After a successful mutation, invalidates:
  - Feed queries.
  - The corresponding post details query.
  - The bookmarks query.
- Returns `Promise.all` from `onSuccess` to wait for all three invalidation operations to finish.
- Keeps the mutation pending while the returned Promise is unresolved.

**useGetBookmarks:**

- Uses `useInfiniteQuery`.
- Fetches saved posts in pages of 20.
- Determines the next page using `currentPage` and `numberOfPages`.
- Supports enabling or disabling the query.

### 5. Bookmark Integration

Integrated bookmarking into `PostCard.tsx`.

Implemented:

- Save / Saved button based on the post's `bookmarked` state.
- Uses `aria-pressed` to communicate the current state.
- Disables the button only while the bookmark mutation is pending.
- Displays an error toast if the request fails.

### 6. Saved Posts Page

Created `SavedPostsPage.tsx`.

Implemented:

- Fetches the current user's saved posts.
- Uses the existing authenticated session query cache to obtain the current user.
- Displays loading skeletons.
- Displays an error state with Retry.
- Displays an empty state when there are no saved posts.
- Renders saved posts using the existing `PostList` and `PostCard` components.
- Supports Load More pagination.
- Includes a Refresh action.
- Handles refresh loading and disabled states.

The existing protected `/saved` route is used for this page.

### 7. Automated Tests

Added tests covering:

**Bookmark Mutation:**

- Calls the bookmark service.
- Invalidates feed, post details, and bookmarks queries.

**PostCard Bookmark Button:**

- Displays Save when the post is not bookmarked.
- Displays Saved when the post is bookmarked.
- Verifies the `aria-pressed` state.
- Verifies that the button is disabled while the mutation is pending.
- Verifies error toast handling when the mutation fails.

**Saved Posts Page:**

- Loading state.
- Error state and Retry.
- Empty state.
- Rendering saved posts.
- Passing the current user ID to the post list.
- Load More pagination.
- Pagination loading state.
- Refresh action.
- Disabled refresh state.

No Optimistic Update or rollback tests are included because the bookmark mutation intentionally uses invalidation only.

### 8. Final Validation

- `npm run test:run` — Passed (15 test files, 82/82 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Bookmark / Unbookmark API — Manually verified through Postman.
- Get Bookmarks API — Manually verified through Postman.
- Bookmark button — Verified through automated tests.
- Saved Posts page — Verified through the application.

**Build note:** Vite reports that the generated JavaScript chunk is `606.15 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

## Day 14 — Buffer Review: Like & Bookmark

**Status:** Review completed, implementation and validation passed

Reviewed the Like / Unlike and Bookmark implementations and standardized their mutation behavior.

### 1. Like / Unlike Mutation Review

Updated `useLikePost.ts`.

- Keeps the existing Post Details cache update using `setQueryData`.
- Returns `Promise.all` from `onSuccess` to wait for query invalidations.
- Invalidates Feed queries and the corresponding Likes query.
- Keeps the Like button disabled while the mutation is pending.
- Displays an error toast if the mutation fails.
- Does not implement a true Optimistic Update.

### 2. Bookmark Design Decision

- The API returns `bookmarksCount`.
- The application intentionally does not display this count.
- This is a UI design decision, not a bug.

### 3. Like Button Tests

Updated `PostCard.test.tsx` with four Like button tests:

- Displays Like when the post is not liked, with `aria-pressed="false"`.
- Displays Unlike when the post is liked, with `aria-pressed="true"`.
- Disables the Like button while the mutation Promise is pending.
- Displays an error toast and re-enables the button after a failed request.

### 4. Validation

- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `npm run test:run` — Passed (15 test files, 86/86 tests).

**Build note:** The generated JavaScript chunk is `606.16 kB` after minification, exceeding Vite's default 500 kB warning threshold. The production build succeeds. Bundle optimization remains deferred.

---

## Day 15 — View Comments, Add Comment & Pagination

**Status:** Implementation completed and verified

Implemented viewing comments on Post Details pages, adding new comments with optional images, and loading comments through infinite pagination.

### 1. API Verification

Verified the following endpoints using the authoritative Route Posts API collection and manual Postman responses.

**Get Post Comments:**

```http
GET /posts/{{postId}}/comments?page=1&limit=10
```

- Authentication: Bearer token.
- Returns comments inside `data.comments`.
- Pagination metadata is available in `meta.pagination`.
- Verified the response structure and an empty second page.

**Create Comment:**

```http
POST /posts/{{postId}}/comments
```

- Authentication: Bearer token.
- Uses `multipart/form-data`.
- `content` is required.
- `image` is optional.
- Verified successful text-only and text-with-image submissions.
- Confirmed that an empty `content` value is rejected by the API.

The API response includes the created comment under `data.comment`.

### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

Added:

- `PostComment`
- `CreatedComment`
- `GetPostCommentsResponse`
- `CreateCommentInput`
- `CreateCommentResponse`

The comment image URL is optional. The `likes` array remains typed as `unknown[]` because its contents were not verified for this feature.

### 3. API Services & Query Keys

Updated:

- `src/features/posts/services/postsService.ts`
- `src/features/posts/queryKeys.ts`

Added:

- `getPostComments(postId, page, limit)`
- `createComment(postId, input)`
- `postsQueryKeys.comments(postId)`

The Create Comment service uses `FormData` with the verified `content` and optional `image` fields.

### 4. Comments Pagination

Created `useGetPostComments.ts`.

- Uses TanStack Query's `useInfiniteQuery`.
- Fetches comments in pages of 10.
- Uses `currentPage` and `numberOfPages` to determine whether another page is available.
- Uses a dedicated query key for each post's comments.
- Does not store server comments in Redux.

### 5. Comments UI

Created:

- `CommentCard.tsx`
- `CommentsList.tsx`

**CommentCard:**

- Displays the comment author's photo or an initials fallback.
- Displays the author's name and comment date.
- Displays comment content.
- Displays the comment image when available.
- Uses semantic `<time>` markup.

**CommentsList:**

- Displays loading skeletons.
- Displays an empty state.
- Displays an error state with Retry.
- Renders comments using semantic list elements.
- Supports Load More when another page is available.

Integrated the comments section into `PostDetailsPage.tsx`.

Comments are displayed on Post Details pages only, not in the Home Feed.

### 6. Add Comment Form

Created:

- `CreateCommentForm.tsx`
- `useCreateComment.ts`

Implemented:

- React Hook Form and Zod validation.
- Required, non-empty comment content.
- Optional image upload using the existing `imageSchema`.
- Image preview using `URL.createObjectURL`.
- Object URL cleanup using `URL.revokeObjectURL`.
- Ability to remove the selected image.
- Disabled submission while the mutation is pending.
- Success and error toast messages.
- Form reset after successful submission.
- Preservation of form values after a failed submission.

After a successful submission:

- Invalidates the corresponding comments query.
- Invalidates post queries so displayed post data can refresh.

### 7. Automated Tests

Added:

- `CommentsList.test.tsx` — 6 tests.
- `CreateCommentForm.test.tsx` — 9 tests.

Coverage includes:

**CommentsList:**

- Loading state.
- Empty state.
- Rendering comments.
- Error state and Retry.
- Loading the next page.
- Disabling Load More while fetching.

**CreateCommentForm:**

- Required content validation.
- Text-only submission.
- Text with image submission.
- Image preview and removal.
- Reset after successful submission.
- Preserving values after failure.
- Invalid image type.
- Image larger than 5 MB.
- Preventing repeated submission while pending.

### 8. Scope & Final Validation

- No Comment Like functionality was introduced.
- No comment replies, editing, or deletion were introduced.
- No unrelated post interactions were changed.
- Existing Feed and Post Details behavior was preserved.

Final validation at the end of Day 15:

- `npm run test:run` — Passed (17 test files, 101/101 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Get Post Comments API — Manually verified through Postman.
- Create Comment API — Manually verified through Postman for text-only and text-with-image submissions.

**Build note:** The generated JavaScript chunk exceeded the default 500 kB warning threshold. The production build succeeded. Bundle optimization and code splitting remain deferred.

---

## Day 16 — Edit Comment & Delete Comment

**Status:** Implementation completed and verified

Implemented editing and deleting comments on Post Details pages, including owner-only action controls, confirmation dialogs, query cache invalidation, accessibility improvements, and automated tests.

### 1. API Verification

Verified both endpoints using the authoritative Route Posts API collection and manual Postman responses.

**Update Comment:**

```http
PUT /posts/{{postId}}/comments/{{commentId}}
```

- Authentication: Bearer token.
- Uses `multipart/form-data`.
- `content` is required.
- `image` is optional.
- Verified updating the comment content without sending a new image.
- Confirmed that the existing image remains unchanged when only `content` is sent.
- Verified replacing the existing image by sending both `content` and a new `image`.

The API returned the message:

```text
comment updated successfully
```

**Delete Comment:**

```http
DELETE /posts/{{postId}}/comments/{{commentId}}
```

- Authentication: Bearer token.
- No request body.
- Successful response:

```json
{
  "success": true,
  "message": "comment deleted successfully",
  "data": {}
}
```

- Verified that the deleted comment ID no longer appears in the comments response.
- Confirmed that `meta.pagination.total` decreased from 7 to 6 after deletion.

**Important API observations:**

- The comment owner identifier is `commentCreator._id`.
- The minimum accepted comment content length was verified as 2 characters.
- The exact HTTP status codes were not recorded.
- Backend authorization behavior for non-owner edit/delete requests was not tested. Frontend owner-only controls do not replace backend authorization.

### 2. TypeScript Types & API Services

Updated:

- `src/features/posts/types/post.types.ts`
- `src/features/posts/services/postsService.ts`

Added:

- `UpdateCommentInput`
- `UpdatedComment`
- `UpdateCommentResponse`

Added services:

- `updateComment(postId, commentId, input)`
- `deleteComment(postId, commentId)`

**Update Comment service:**

- Uses `PUT`.
- Sends `FormData`.
- Always includes the required `content`.
- Includes `image` only when a new image is selected.
- Does not send an image-removal instruction because that behavior was not verified.

**Delete Comment service:**

- Uses `DELETE`.
- Does not send a request body.
- Does not assume an undocumented response payload.

### 3. Mutation Hooks & Query Cache

Created:

- `useUpdateComment.ts`
- `useDeleteComment.ts`

**useUpdateComment:**

- Uses TanStack Query's `useMutation`.
- Calls the verified update service.
- Invalidates the corresponding post comments query after success.

**useDeleteComment:**

- Uses TanStack Query's `useMutation`.
- Calls the verified delete service.
- Invalidates the corresponding comments query.
- Invalidates the posts feed query.
- Invalidates the corresponding Post Details query.

The implementation relies on query invalidation instead of optimistic updates.

Server state remains managed by TanStack Query, not Redux.

### 4. Comment Actions Menu

Updated:

- `PostActionsMenu.tsx`

Made the existing actions menu reusable for posts and comments through the optional `itemLabel` prop.

For comments, the menu displays:

- Edit comment.
- Delete comment.

Implemented and verified:

- Accessible button and menu labels.
- Escape key support.
- Closing when clicking outside the menu.
- Returning focus to the trigger after Escape.
- Returning focus to the trigger after clicking outside.
- Closing the menu before invoking Edit or Delete callbacks.

Comment actions are displayed only when the current user ID matches `comment.commentCreator._id`.

### 5. Edit Comment Dialog

Created:

- `EditCommentDialog.tsx`

Implemented:

- React Hook Form and Zod validation.
- Initial content populated from the existing comment.
- Minimum content length of 2 characters.
- Optional image upload using the existing `imageSchema`.
- Existing image preview.
- New image preview using `URL.createObjectURL`.
- Object URL cleanup using `URL.revokeObjectURL`.
- Save disabled when there are no actual changes.
- Pending state to prevent repeated submissions.
- Success and error toast messages.
- Preservation of edited values after a failed update.
- Cancel and Escape handling.
- Focus restoration after closing the dialog.

The update request always includes the required content and includes a new image only when one has been selected.

Existing images are preserved when the user updates the content without selecting a replacement image.

### 6. Delete Comment & Confirmation Dialog

Updated:

- `CommentCard.tsx`
- `CommentsList.tsx`
- `PostDetailsPage.tsx`

Implemented:

- Reused the existing `ConfirmDialog` from Day 9.
- Delete confirmation before sending the request.
- Disabled repeated submission while deletion is pending.
- Success toast after deletion.
- Error toast when deletion fails.
- Closing the confirmation dialog after successful deletion.
- Keeping the dialog open after a failed deletion.
- Passing the current user ID from Post Details to the comments list.

No new dialog dependency was introduced.

### 7. Automated Tests

Added:

- `CommentCard.test.tsx` — 7 tests.
- `EditCommentDialog.test.tsx` — 5 tests.
- `PostActionsMenu.test.tsx` — 6 tests.

Coverage includes:

**CommentCard:**

- Shows actions for the comment owner.
- Hides actions for a non-owner.
- Hides actions when the current user ID is missing.
- Canceling confirmation does not delete the comment.
- Confirming deletion calls the mutation with the correct IDs.
- Successful deletion displays a success toast and closes the dialog.
- Failed deletion displays an error toast and keeps the dialog open.

**EditCommentDialog:**

- Renders the existing comment content.
- Keeps Save disabled when no changes are made.
- Submits the updated content and displays a success toast.
- Displays an error toast when updating fails.
- Shows the updated content when reopening the dialog after saving.

**PostActionsMenu:**

- Renders the accessible actions button.
- Opens the menu and displays Edit and Delete.
- Closes on outside click and restores focus.
- Closes on Escape and restores focus.
- Calls the Edit callback.
- Calls the Delete callback.

### 8. Scope & Final Validation

- Comment Like was not implemented.
- Comment Replies were not implemented.
- No optimistic comment updates were introduced.
- Existing post editing and deletion functionality was preserved.
- Existing `ConfirmDialog` was reused.
- No new dependencies were added.

Final validation:

- `npm run test:run` — Passed (20 test files, 119/119 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Update Comment API — Manually verified through Postman.
- Delete Comment API — Manually verified through Postman.

**Build note:** The generated JavaScript chunk is `620.03 kB` after minification, exceeding the default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

## Day 17 — Like & Unlike Comment

**Status:** Implementation completed and verified

Implemented Like and Unlike functionality for comments on Post Details pages, including API integration, mutation handling, accessible button states, query invalidation, and automated tests.

### 1. API Verification

Verified the following endpoint using the authoritative Route Posts API collection and manual Postman responses.

**Like / Unlike Comment:**

```http
PUT /posts/{{postId}}/comments/{{commentId}}/like
```

- Authentication: Bearer token.
- No request body is documented in the collection.
- The same endpoint toggles Like / Unlike.

Manually tested the endpoint twice on the same comment.

**First request — Like:**

- `data.liked: true`
- `data.likesCount: 1`
- `data.comment.likes` contains the current user's ID.

**Second request — Unlike:**

- `data.liked: false`
- `data.likesCount: 0`
- `data.comment.likes` is an empty array.

**Get Comments response observations:**

- Each comment contains a `likes` array of user IDs.
- The response does not contain `likesCount`, `liked`, or `isLiked`.
- The UI derives the current Like state using `comment.likes.includes(currentUserId)`.
- The displayed count is derived from `comment.likes.length`.

**Additional observations:**

- Successfully liked the user's own comment.
- No confirmed endpoint for retrieving the users who liked a comment was found.
- Actual HTTP status codes were not recorded.

### 2. TypeScript Types

Updated `src/features/posts/types/post.types.ts`.

- Changed comment `likes` fields from `unknown[]` to `string[]`, reflecting the verified user ID values.
- Added `LikeCommentResponse` to represent the mutation response:
  - `liked`
  - `likesCount`
  - `comment`

### 3. API Service

Updated `src/features/posts/services/postsService.ts`.

Added:

- `likeComment(postId, commentId)` — toggles the comment's Like state through the verified PUT endpoint.

The service uses the dedicated response type and the existing Axios instance.

### 4. Like Mutation Hook

Created `src/features/posts/hooks/useLikeComment.ts`.

Implemented the mutation using TanStack Query's `useMutation`.

After a successful request:

- Invalidates only the comments query belonging to the corresponding post.
- Returns a Promise from `onSuccess` so the mutation waits for invalidation to finish.

Additional decisions:

- No Optimistic Update was implemented.
- Error feedback is handled by the UI through an error toast.
- Feed and Post Details queries are not invalidated because the feature only requires refreshing the comments data.

### 5. CommentCard Integration

Updated `CommentCard.tsx`.

Implemented:

- Uses `useLikeComment`.
- Determines whether the current user liked the comment using `comment.likes.includes(currentUserId)`.
- Displays Like or Unlike based on the current state.
- Displays the count using `comment.likes.length`.
- Uses `aria-pressed` to communicate the toggle state accessibly.
- Disables the action while the mutation is pending.
- Disables the action when the current user ID is unavailable.
- Displays `Updating...` while the mutation is pending.
- Displays an error toast if the mutation fails.

Existing Edit and Delete Comment functionality was preserved.

### 6. Automated Tests

Updated `CommentCard.test.tsx` and created `useLikeComment.test.tsx`.

**CommentCard tests — 13 tests:**

Coverage includes:

- Like button when the comment is not liked.
- Unlike button when the comment is liked.
- Correct Like count.
- Correct `aria-pressed` state.
- Calling the mutation with the correct post and comment IDs.
- Disabling the button while pending.
- Displaying `Updating...` while pending.
- Disabling the button when the current user ID is unavailable.
- Displaying an error toast after failure.
- Existing Edit and Delete Comment behavior.

**useLikeComment tests — 2 tests:**

- Calls the Like Comment service with the correct IDs.
- Invalidates only the corresponding comments query after success.

### 7. Scope & Final Validation

- Comment Like / Unlike was implemented.
- No endpoint for viewing comment likers was implemented.
- No Optimistic Update was introduced.
- Existing post interactions and Day 16 comment editing/deletion were preserved.
- No new dependencies were added.

Final validation:

- `npm run test:run` — Passed (21 test files, 127/127 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- Like / Unlike Comment API — Manually verified twice through Postman.
- Liking the user's own comment — Manually verified through Postman.
- Comment Like button states and error handling — Covered by automated tests.
- Mutation query invalidation — Covered by automated tests.

**Build note:** The generated JavaScript chunk is `621.16 kB` after minification, exceeding Vite's default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

---

## Day 18 — View Replies, Add Reply & Reply Image Upload

**Status:** Implementation completed and verified

Implemented viewing replies on comments, adding text and image replies, and paginated reply loading.

### 1. API Verification

Verified the following endpoints using the authoritative Route Posts API collection and manual Postman responses.

**Get Comment Replies:**

```http
GET /posts/{{postId}}/comments/{{commentId}}/replies?page=1&limit=10
```

- Authentication: Bearer token.
- Query parameters: `page` and `limit`.
- No request body.
- Returns replies inside `data.replies`.
- Pagination metadata is available in `meta.pagination`.
- Manually verified an empty response and a response containing two replies.

**Create Reply:**

```http
POST /posts/{{postId}}/comments/{{commentId}}/replies
```

- Authentication: Bearer token.
- Uses `multipart/form-data`.
- Supports `content` and optional `image`.
- The parent comment is identified through the endpoint URL; it is not sent as a request body field.
- Manually verified a successful response containing `data.reply`, including reply author, content, parent comment, post, likes, and creation date.
- The response may include an image URL.

**Important API observations:**

- The replies endpoint returns `currentPage`, `limit`, `total`, and `numberOfPages`.
- The next page is determined using `currentPage < numberOfPages`.
- The comments response includes `repliesCount`.
- The Postman collection does not document response bodies for these endpoints; response structures were confirmed through manual Postman testing.
- API-side content minimum length and image size/type limits were not confirmed.

### 2. TypeScript Types & API Services

Updated:

- `src/features/posts/types/post.types.ts`
- `src/features/posts/services/postsService.ts`

Added:

- `Reply`
- `GetCommentRepliesResponse`
- `CreateReplyInput`
- `CreateReplyResponse`

Updated `PostComment` with `repliesCount`.

Added services:

- `getCommentReplies(postId, commentId, page, limit)`
- `createReply(postId, commentId, input)`

The Create Reply service uses `FormData` with `content` and optional `image`.

### 3. Query Keys & Hooks

Updated:

- `src/features/posts/queryKeys.ts`

Added:

- `postsQueryKeys.allReplies()`
- `postsQueryKeys.replies(postId, commentId)`

Created:

- `useGetCommentReplies.ts`
- `useCreateReply.ts`

**useGetCommentReplies:**

- Uses `useInfiniteQuery`.
- Fetches replies in pages of 10.
- Determines the next page using `currentPage` and `numberOfPages`.
- Uses a dedicated query key for each post/comment pair.
- Supports enabling or disabling the query.

**useCreateReply:**

- Uses `useMutation`.
- Calls the verified Create Reply service.
- Uses an invalidation-only approach; no Optimistic Update is implemented.
- After success, invalidates:
  - The corresponding replies query.
  - The corresponding comments query.
  - All feed queries.
  - The corresponding Post Details query.
  - All User Posts queries.

### 4. Reply UI

Created:

- `ReplyCard.tsx`
- `RepliesList.tsx`

**ReplyCard:**

- Displays the reply author's name and username.
- Displays the creation date using semantic `<time>` markup.
- Displays reply content.
- Displays the author's profile photo or initials fallback.
- Displays the attached image when available.
- Does not implement editing, deletion, or Like actions for replies.

**RepliesList:**

- Displays loading skeletons.
- Displays an error state with Retry.
- Displays an empty state.
- Renders replies using semantic list elements.
- Supports Load More pagination.
- Includes the Add Reply form.

### 5. Comment Integration & Lazy Loading

Updated:

- `CommentCard.tsx`

Implemented:

- Displays the Reply action when a comment has no replies.
- Displays View Replies with the current `repliesCount` when replies exist.
- Uses `aria-expanded` to communicate the expanded state.
- Mounts `RepliesList` only when the user opens the replies section.
- Keeps replies hidden until requested by the user.

Lazy loading was verified through a component-level test confirming that the replies API is not called before opening the section.

Closing and reopening the replies section may trigger a refetch depending on TanStack Query's cache freshness settings. This is expected behavior.

### 6. Add Reply Form

Created:

- `AddReplyForm.tsx`

Implemented:

- React Hook Form and Zod validation.
- Non-empty reply content validation.
- Optional image upload using the existing `imageSchema`.
- Image preview using `URL.createObjectURL`.
- Object URL cleanup using `URL.revokeObjectURL`.
- Ability to remove the selected image.
- Disabled submission while the mutation is pending.
- Success and error toast messages.
- Form reset after successful submission.
- Preservation of form values after a failed submission.

The existing image schema enforces the application's client-side image validation. API-side image limits were not independently verified.

### 7. Automated Tests

Added tests covering:

- API services: Get Comment Replies and Create Reply.
- Query hooks: disabled query, first-page fetching, next-page fetching, last-page detection, mutation arguments, and query invalidation.
- RepliesList: loading, error, empty, multiple pages, Load More, and pending states.
- AddReplyForm: validation, text-only submission, image submission, preview/removal, reset, failure preservation, invalid image type, file size limit, and pending state.
- CommentCard: reply action, replies count, expanded state, and lazy loading.
- ReplyCard: author information, date, content, profile photo, initials fallback, and optional image.

### 8. Scope & Final Validation

- View Replies was implemented.
- Add Reply with optional image was implemented.
- Reply editing and deletion were not implemented because no verified endpoints were available.
- Reply Like functionality was not implemented.
- No Optimistic Update was introduced.
- Existing comment and post functionality was preserved.
- No new dependencies were added.

Additional test results:

- Lazy Loading test — Passed (1/1).
- ReplyCard tests — Passed (5/5).

**Final full-suite validation:**

- `npm run test:run` — Passed (27 test files, 162/162 tests at the end of Day 18).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.

---

## Day 19 — My Profile, User Profile & User Posts

**Status:** Implementation completed, verified, committed, and pushed

Implemented the current user's profile page, other users' profile pages, user posts, profile navigation links, and synchronization between post mutations and User Posts queries.

### 1. API Verification

Verified the following endpoints using the authoritative Route Posts API collection and manual Postman responses.

**Get My Profile:**

```http
GET /users/profile-data
```

- Authentication: Bearer token.
- No request body or query parameters.
- Returns the current user inside `data.user`.
- The tested response includes user information, profile photo, cover, account dates, and profile counts.
- The tested response did not contain a `bio` field.

**Get User Profile:**

```http
GET /users/{{userId}}/profile
```

- Authentication: Bearer token.
- No request body or query parameters.
- Returns the user inside `data.user`.
- The response also includes `data.isFollowing`.
- The tested response was for the current user's ID; a different user's complete response shape remains unverified.

**Get User Posts:**

```http
GET /users/{{userId}}/posts
```

- Authentication: Bearer token.
- No request body or query parameters are documented.
- Returns posts inside `data.posts`.
- Pagination metadata is available in `meta.pagination`.

### 2. Important API Findings & Decisions

**User Posts Pagination:**

Manually tested the endpoint with:

```http
GET /users/{{userId}}/posts?page=1&limit=5
GET /users/{{userId}}/posts?page=2
```

The API returned the same first 12 posts and unchanged pagination metadata:

- `currentPage: 1`
- `numberOfPages: 1`
- `limit: 40`
- `total: 12`

The API did not honor the tested page and limit parameters.

**Implementation decision:**

- Used `useQuery` for User Posts instead of `useInfiniteQuery`.
- Did not implement a fake Load More button.
- Pagination can be revisited if the backend behavior is corrected and verified.

**Other observations:**

- My Profile and User Profile responses have different observed shapes for follower data.
- `bio` was not present in the tested profile responses.
- The tested invalid ID response returned an invalid user ID message.
- A valid-format but nonexistent ID returned the message `user not found`.
- Actual HTTP status codes for these error responses were not recorded.
- Follow / Unfollow functionality was reserved for Day 20.

### 3. TypeScript Types & API Services

Created:

- `src/features/profiles/types/profile.types.ts`
- `src/features/profiles/services/profilesService.ts`

Added dedicated types for:

- `MyProfileUser`
- `UserProfileUser`
- `ProfileFollower`
- `MyProfileResponse`
- `UserProfileResponse`
- `UserPostsResponse`

Added services:

- `getUserProfile(userId)`
- `getUserPosts(userId)`

Reused the existing `getMyProfile()` service from the authentication feature.

Profile API types remain in the dedicated profiles types file rather than being defined inline in service functions.

### 4. Query Keys & Hooks

Created:

- `src/features/profiles/queryKeys.ts`
- `src/features/profiles/hooks/useMyProfile.ts`
- `src/features/profiles/hooks/useUserProfile.ts`
- `src/features/profiles/hooks/useUserPosts.ts`

Query keys include the relevant `userId` for User Profile and User Posts queries.

This keeps each user's cached data separate.

Implemented:

- `useMyProfile` using `useQuery`.
- `useUserProfile(userId)` using `useQuery`.
- `useUserPosts(userId)` using `useQuery`.

Queries are disabled when the required user ID is unavailable.

Added query key tests to verify that different user IDs produce different query keys.

### 5. Profile Header & UI

Created:

- `ProfileHeader.tsx`
- `ProfileHeaderSkeleton.tsx`

The profile header displays:

- Profile photo with fallback.
- User name.
- Username.
- Followers count.
- Following count.
- Joined date using semantic `<time>` markup.

The API did not provide a verified `bio` field, so no bio was invented or displayed.

### 6. My Profile Page

Updated:

- `src/features/profiles/pages/ProfilePage.tsx`

Implemented the `/profile` page.

Features:

- Loads the current user's profile.
- Loads the current user's posts.
- Reuses the existing `PostList` and `PostCard`.
- Preserves existing post actions, including Edit and Delete.
- Provides navigation to Settings for profile photo management.
- Displays profile and posts loading states.
- Displays errors with Retry.
- Displays an empty state when the user has no posts.
- Supports refreshing profile posts.

### 7. User Profile Page

Created:

- `src/features/profiles/pages/UserProfilePage.tsx`

Implemented the `/users/:userId` page.

Features:

- Loads the selected user's profile.
- Loads that user's posts.
- Reuses the existing post components.
- Displays profile and posts loading states.
- Displays errors with Retry.
- Displays a Not Found state when the API response indicates `user not found`.
- Displays an empty posts state.
- Supports refreshing posts.
- Redirects to `/profile` when the requested user ID belongs to the current user.

### 8. Author Profile Navigation

Updated:

- `PostCard.tsx`
- `CommentCard.tsx`
- `ReplyCard.tsx`
- `PostLikesDialog.tsx`

Added real React Router links to `/users/:userId` for:

- Post authors.
- Shared post authors.
- Comment authors.
- Reply authors.
- Users who liked a post.

Implemented accessible link labels and keyboard focus styles while preserving existing component behavior.

### 9. User Posts Cache Invalidation

Updated relevant mutation hooks so changes to posts and comments are reflected in User Posts queries.

The following operations invalidate the User Posts query cache:

- Create Post.
- Update Post.
- Delete Post.
- Like / Unlike Post.
- Bookmark / Unbookmark Post.
- Share Post.
- Create Comment.
- Update Comment.
- Delete Comment.
- Like / Unlike Comment.
- Create Reply.

Used the `profileQueryKeys.allUserPosts()` prefix to invalidate User Posts queries consistently.

Delete Post also removes the corresponding Post Details query from the cache, preserving the existing deletion behavior.

No new dependencies were introduced.

### 10. Accessibility

Applied and reviewed:

- Semantic page headings and landmarks.
- Profile image alt text and fallback behavior.
- Semantic `<time>` elements.
- Semantic post and user lists.
- Accessible profile navigation links.
- Visible keyboard focus styles.
- Accessible dialog and action controls.
- Existing skip-to-content behavior.

### 11. Automated Tests

Added:

- `ProfilePage.test.tsx` — 4 tests.
- `UserProfilePage.test.tsx` — 8 tests.
- `queryKeys.test.ts` — 2 tests.

Updated existing tests to support the new Router links and User Posts cache invalidation.

Updated test coverage includes:

- CommentCard.
- ReplyCard.
- CommentsList.
- PostLikesDialog.
- Create Reply mutation.
- Like Comment mutation.

Coverage includes:

- My Profile display.
- Profile and posts loading states.
- Profile error and Retry.
- Empty profile posts.
- User Profile display.
- User Not Found.
- Profile error and Retry.
- Posts error and Retry.
- Empty User Posts.
- Redirecting the current user to `/profile`.
- Query key separation by user ID.
- Router context for components containing profile links.
- User Posts cache invalidation after relevant mutations.

### 12. Final Validation

Final validation at the end of Day 19:

- `npm run test:run` — Passed (30 test files, 176/176 tests).
- `npm run lint` — Passed.
- `npm run build` — Passed, including TypeScript compilation.
- `git diff --cached --check` — Passed before commit.

**Build note:** The generated JavaScript chunk is approximately `640.91 kB` after minification (`188.90 kB` gzip), exceeding Vite's default 500 kB warning threshold. The production build succeeds. Bundle optimization and code splitting remain deferred.

### 13. Git & Delivery

Committed and pushed successfully.

```text
f22cf79 feat(profiles): add my profile and user profile pages
```

- Branch: `main`
- Remote: `origin/main`
- Push completed successfully.

The following local ZIP and TXT files remain untracked and were intentionally excluded from the commit:

- `day16-auth-files.txt`
- `day16-files.txt`
- `social-app-day10-final.zip`
- `social-app-review.zip`
- `social-app.zip`

---

## Day 20 — Follow / Unfollow & Profile Counts

**Status:** Completed, tested, committed, and pushed.

Implemented Follow / Unfollow functionality on User Profile pages and synchronized follower counts and following feed data using TanStack Query invalidation.

### 1. API Verification

Verified the following endpoint using the authoritative Route Posts API collection and manual Postman responses.

**Follow / Unfollow User:**

```http
PUT /users/{{userId}}/follow
```

- Authentication: Bearer token.
- No request body.
- The endpoint toggles between following and unfollowing the selected user.
- The Postman collection did not include a response example.

Manually tested responses:

**Follow response:**

```json
{
  "data": {
    "following": true,
    "followersCount": 3
  }
}
```

**Unfollow response:**

```json
{
  "data": {
    "following": false,
    "followersCount": 2
  }
}
```

Self-follow was also tested and rejected with:

```text
you can't follow yourself
```

### 2. Important API Findings & Decisions

- User Profile response includes `data.isFollowing`.
- Profile user data includes `followersCount` and `followingCount`.
- Follow / Unfollow updates the following state and followers count.
- The feed author object does not include `isFollowing`.
- No dedicated followers/following list endpoint was found in the authoritative Postman collection.

**Implementation decisions:**

- Follow / Unfollow is available on User Profile pages.
- No Follow button was added to `PostCard`.
- No dedicated followers/following list UI was implemented because a verified list endpoint is unavailable.
- No Optimistic Updates were implemented.
- The UI relies on query invalidation and refreshed server data after successful mutations.

### 3. TypeScript Types & API Services

Updated:

- `src/features/profiles/types/profile.types.ts`
- `src/features/profiles/services/profilesService.ts`

Added:

- `FollowUserResponse`
- `followUser(userId)`

The service sends a `PUT` request to `/users/${userId}/follow` without a request body.

### 4. Follow Mutation Hook

Created:

- `src/features/profiles/hooks/useFollowUser.ts`

Implemented `useFollowUser` using TanStack Query's `useMutation`.

After a successful mutation, the following queries are invalidated:

- The selected user's profile query.
- The current user's profile query.
- The following feed query.

On mutation failure, an error toast is displayed.

No Optimistic Updates or manual cache snapshots were introduced.

### 5. Profile Header & UI

Updated:

- `src/features/profiles/components/ProfileHeader.tsx`

Added Follow button integration with:

- Follow / Following labels.
- Accessible `aria-pressed` state.
- Disabled state while the mutation is pending.
- Waiting state during the request.

### 6. User Profile Integration

Updated:

- `src/features/profiles/pages/UserProfilePage.tsx`

Integrated `useFollowUser` with the existing User Profile query.

The page reads the current follow state from `data.isFollowing`, passes the selected user ID to the mutation, and uses refreshed profile data after successful mutations.

Follow / Unfollow is not displayed on the current user's own profile.

### 7. Automated Tests

Added:

- `useFollowUser.test.tsx` — 2 tests.

Updated:

- `UserProfilePage.test.tsx` — 12 tests.

Coverage includes service arguments, query invalidation, error handling, Follow button state, accessibility, pending behavior, and existing User Profile states.

### 8. Git & Validation

- Full test suite: 182/182 tests passed across 31 test files.
- `npm run lint` — Passed.
- `npm run build` — Passed.
- Day 20 commits:
  - `fd48d06 feat(profiles): add follow and unfollow functionality`
  - `a2437f2 refactor(profiles): use route id for user posts`
- Both commits were pushed successfully.

---

## Day 21 — Explore Page & Follow Suggestions

**Status:** Completed. Tests, lint, and production build passed.

Implemented the Explore page with suggested users to follow and an infinite list of posts from the general feed.

### 1. Explore Posts

Implemented the Explore posts section by reusing the existing posts infrastructure:

- Reused `useGetPosts` with the general feed source.
- Reused `PostList` and `PostCard`.
- Preserved the existing infinite pagination behavior.
- Avoided duplicating feed logic specifically for Explore.

### 2. Follow Suggestions API

Verified the Follow Suggestions endpoint using the authoritative Route Posts API collection and user-tested Postman responses.

**Get Follow Suggestions:**

```http
GET /users/suggestions?limit=10
```

The response contains:

- `data.suggestions`
- `meta.pagination`

The suggestion data used by the implementation includes:

- `_id`
- `name`
- `username`
- `photo`
- `mutualFollowersCount`
- `followersCount`

### 3. Follow Suggestions Integration

Implemented the Follow Suggestions feature using dedicated profile types, query keys, API service, and query hook.

The UI displays suggested users and integrates the existing Follow functionality.

After a successful Follow mutation:

- The followed user is removed from the suggestions cache.
- Relevant profile queries are invalidated.
- The following feed query is invalidated.

No Optimistic Updates were introduced.

### 4. Important API Decisions

- The initial suggestions request uses `limit=10`.
- Additional suggestions pagination was not implemented because its behavior was not sufficiently verified.
- No user-search or trending functionality was introduced because no verified endpoints were available in the authoritative collection.
- The existing Follow / Unfollow implementation was reused instead of creating duplicate mutation logic.

### 5. Main Implementation Areas

Added or updated:

- Profile types and query keys.
- Follow Suggestions API service.
- `useFollowSuggestions`.
- `FollowButton`.
- `FollowSuggestionsList`.
- `ExplorePage`.
- Existing profile and follow integration where needed.

### 6. Automated Tests & Validation

- ExplorePage targeted tests: 11/11 passed.
- Full test suite: 207/207 tests passed across 35 test files.
- `npm run lint` — Passed.
- `npm run build` — Passed.

**Build note:**

Vite reported a chunk-size warning because the generated JavaScript bundle exceeded 500 kB after minification. The production build completed successfully. Bundle optimization remains deferred.

### 7. Git Status

Day 21 implementation and validation were completed. Commit and push status had not yet been confirmed in the previous project progress record.

## Day 22 — Notifications, Unread Count & Polling

**Status:** Completed. Full test suite, lint, and production build passed.

Implemented Notifications API integration, unread notification count, background polling, and an unread indicator in the application topbar.

### 1. API Verification

Verified the Notifications endpoints using the authoritative Route Posts API collection and user-tested Postman responses.

**Get Notifications:**

```http
GET /notifications?unread=false&page=1&limit=10
```

**Get Unread Count:**

```http
GET /notifications/unread-count
```

Both endpoints use the existing Bearer authentication setup.

The tested Notifications response contains:

- `data.notifications`
- `meta.feedMode`
- `meta.pagination`

Notification fields used by the implementation:

- `_id`
- `recipient`
- `actor`
- `type`
- `entityType`
- `entityId`
- `isRead`
- `createdAt`
- `entity`

The Unread Count response contains:

- `data.unreadCount`

**Important API decisions:**

- The notifications list uses `unread=false`, `page=1`, and `limit=10` for its initial request.
- The unread count comes from its dedicated endpoint, not by counting notifications from the current page.
- Notification `type` remains a string because only the tested value `like_post` was observed.
- `entity.topComment` uses `unknown` because its complete response shape has not been verified.
- Additional notification page behavior is handled through the returned `nextPage` metadata.
- The API's actual last-page `nextPage: null` behavior has not been independently verified; the implementation's test covers this using a mocked response.

No undocumented endpoints or request parameters were introduced.

### 2. TypeScript Types

Created:

- `src/features/notifications/types/notification.types.ts`

Added dedicated types:

- `NotificationUser`
- `NotificationEntity`
- `Notification`
- `NotificationsPagination`
- `NotificationsResponse`
- `UnreadCountResponse`

The types reflect the fields observed in the user-tested API responses. Unverified nested response shapes were not invented.

### 3. Query Keys

Created:

- `src/features/notifications/queryKeys.ts`

Added dedicated notification query keys:

- `notificationsQueryKeys.all`
- `notificationsQueryKeys.lists()`
- `notificationsQueryKeys.list(unread)`
- `notificationsQueryKeys.unreadCount()`

The query-key structure supports identifying all notification queries, individual list variants, and the unread count query independently.

### 4. Notifications API Service

Created:

- `src/features/notifications/services/notificationsService.ts`

Implemented:

- `getNotifications({ page, limit })`
- `getUnreadCount()`

The service uses the existing Axios instance and returns typed API responses.

Added service tests covering:

- The notifications endpoint and its query parameters.
- The unread-count endpoint.

### 5. Notifications Infinite Query

Created:

- `src/features/notifications/hooks/useNotifications.ts`

Implemented the notifications list using TanStack Query's `useInfiniteQuery`.

The hook:

- Uses `notificationsQueryKeys.list(false)`.
- Starts from page 1.
- Requests 10 notifications per page.
- Reads `nextPage` from the API pagination metadata.
- Stops requesting additional pages when `nextPage` is `null` or `undefined`.

Added automated tests covering:

- Fetching the first page.
- Fetching the next page.
- Handling the absence of another page.

### 6. Unread Count & Polling

Created:

- `src/features/notifications/hooks/useUnreadCount.ts`

Implemented the unread count query using TanStack Query's `useQuery`.

The hook:

- Uses `notificationsQueryKeys.unreadCount()`.
- Calls the dedicated unread-count service.
- Runs only when the authentication status is `authenticated`.
- Refetches every 30 seconds.
- Uses `refetchIntervalInBackground: false` to avoid polling while the browser tab is in the background.

No WebSocket or push-notification implementation was introduced because no such API behavior is documented in the authoritative collection.

Added automated tests covering:

- Preventing requests when the user is not authenticated.
- Fetching the unread count when authenticated.
- Refetching every 30 seconds.

### 7. Topbar Unread Indicator

Updated:

- `src/layouts/components/AppTopbar.tsx`
- `src/layouts/components/AppTopbar.test.tsx`

Integrated `useUnreadCount` into the application topbar.

The notification bell:

- Displays no badge when the unread count is zero.
- Displays the unread count when it is greater than zero.
- Displays `99+` when the count exceeds 99.
- Provides an accessible label describing the unread notification count.
- Uses `aria-live="polite"` and `aria-atomic="true"` for accessible count updates.

The bell remains non-interactive in Day 22. Dropdown and notification navigation functionality are intentionally deferred to Day 23.

Added tests covering:

- Hiding the badge when the count is zero.
- Displaying the unread count.
- Displaying `99+` for counts above 99.

### 8. Logout & Notification Cache Cleanup

Updated:

- `src/features/auth/hooks/useLogout.ts`

Updated logout behavior to remove cached notification queries using:

```ts
queryClient.removeQueries({
  queryKey: notificationsQueryKeys.all,
})
```

This prevents notification data belonging to the previous authenticated user from remaining in the query cache after logout.

The existing authentication session cleanup and navigation behavior are preserved.

Created:

- `src/features/auth/hooks/useLogout.test.tsx`

Added a test covering:

- Removing the authentication session query.
- Removing all notification queries.
- Removing the stored token.
- Updating the authentication status.
- Navigating to the login page.

### 9. Scope & Deferred Decisions

Day 22 includes:

- Notifications API integration.
- Notifications infinite-query setup.
- Unread count integration.
- 30-second polling.
- Topbar unread indicator.
- Notification cache cleanup on logout.

The following features are intentionally deferred to Day 23:

- Mark Notification as Read.
- Mark All Notifications as Read.
- Notifications Dropdown.
- Notifications Page.
- Navigation from a notification to its related post.

Additional decisions:

- The unread count is retrieved from the dedicated endpoint.
- No WebSocket or push-notification functionality was added.
- No new dependencies were introduced.
- The notification bell remains non-interactive until the next milestone.

### 10. Automated Tests & Final Validation

Added or updated tests for:

- `notificationsService`
- `useNotifications`
- `useUnreadCount`
- `AppTopbar`
- `useLogout`

**Final validation:**

- `npm run test:run` — Passed (219/219 tests across 39 test files).
- `npm run lint` — Passed.
- `npm run build` — Passed.

**Build note:**

Vite reported a chunk-size warning because the generated JavaScript bundle exceeds 500 kB after minification.

Latest generated bundle:

- JavaScript: 648.30 kB.
- Gzipped JavaScript: 190.03 kB.

The production build completed successfully. Further bundle optimization was addressed in Day 24.

**Testing note:**

The full automated test suite passed. Manual browser testing of the notification indicator and polling behavior has not yet been confirmed.

---

## Day 23 — Notification Actions, Dropdown & Notifications Page

**Status:** Completed. Full test suite, lint, and production build passed.

Implemented notification actions, a Notifications Dropdown, and a dedicated Notifications Page.

### 1. API Verification

Verified the notification mutation endpoints using the authoritative Route Posts API collection and user-tested Postman responses.

**Mark Notification as Read:**

```http
PATCH /notifications/:notificationId/read
```

**Mark All Notifications as Read:**

```http
PATCH /notifications/read-all
```

The existing GET endpoints from Day 22 are reused.

No undocumented endpoints or request parameters were introduced.

### 2. Types & Services

Updated:

- `src/features/notifications/types/notification.types.ts`
- `src/features/notifications/services/notificationsService.ts`
- `src/features/notifications/services/notificationsService.test.ts`

Added service functionality for:

- Marking an individual notification as read.
- Marking all notifications as read.

Service tests cover the verified endpoints and their request behavior.

### 3. Notification Mutation Hooks

Added hooks for:

- Marking a notification as read.
- Marking all notifications as read.

The mutation hooks update the relevant notification queries through invalidation, including the notifications list and unread count.

Mutation errors are handled with user-facing Toast messages.

### 4. Reusable Notification Item

Created a reusable `NotificationItem` component.

It handles notification presentation and navigation.

Navigation behavior:

- Notifications related to posts navigate to the related post.
- Other supported notifications navigate to the actor's profile.

The implementation does not assume undocumented notification entity types.

### 5. Notifications Dropdown

Implemented the notifications dropdown in the application topbar.

Features include:

- Fetching notifications when the dropdown opens.
- Displaying up to 5 notifications.
- Loading, error, and empty states.
- A View All link to `/notifications`.
- Marking individual notifications as read.
- Escape key handling.
- Outside-click handling.
- Focus management.

Updated:

- `src/layouts/components/AppTopbar.tsx`
- `src/layouts/components/AppTopbar.test.tsx`

### 6. Notifications Page

Created the dedicated `/notifications` page.

Features include:

- Infinite Query pagination.
- Load More functionality.
- Loading, error, and empty states.
- Retry behavior for failed next-page requests while preserving already loaded pages.
- Mark All as Read functionality.
- Notification timestamps using the semantic `<time>` element.

Updated the application router to include the Notifications Page.

### 7. Automated Tests & Final Validation

Added tests covering:

- Individual notification actions.
- Mark All as Read.
- Notification components.
- Dropdown states and interactions.
- Notifications Page states.
- Pagination and next-page retry behavior.
- Navigation behavior.

**Final validation:**

- `npm run test:run` — Passed (262/262 tests across 43 test files).
- `npm run lint` — Passed.
- `npm run build` — Passed.

**Build note:**

The existing Vite chunk-size warning (>500 kB after minification) remained. The production build completed successfully. Code splitting was addressed later in Day 24.

**Git:**

- Commit: `bb4209e feat(notifications): add notification actions and UI`
- Pushed successfully to `origin/main`.
- Working tree was clean after the commit.

---

## Day 24 — Performance, Accessibility & Responsive Review

**Status:** Completed. Automated validation passed. Manual browser review completed, with manual Error State testing deferred.

The goal of Day 24 was to review and improve the application's performance, accessibility, responsiveness, dark mode, and error handling without changing existing functionality unnecessarily.

Work was divided into small batches. Each batch was reviewed and validated independently.

### 1. Initial Audit

Reviewed the application for:

- Bundle size and route loading.
- Query invalidation behavior.
- Image loading and layout stability.
- Potential unnecessary re-renders.
- Accessibility and keyboard interactions.
- Responsive layouts.
- Dark mode consistency.
- Error handling and route-level failures.

The initial audit was source-code based. Visual behavior requiring browser testing was identified separately.

### 2. Batch 1 — Route-Level Code Splitting

Updated:

- `src/app/router/AppRouter.tsx`

Implemented:

- Converted all 12 page components to React `lazy()` imports.
- Added `Suspense` around the application routes.
- Added an accessible loading fallback using `role="status"` and `aria-live="polite"`.
- Kept layouts, route guards, and existing route behavior unchanged.

**Build comparison:**

| Metric                 |    Before |     After |
| ---------------------- | --------: | --------: |
| Main JavaScript bundle | 657.79 kB | 247.45 kB |
| Gzipped main bundle    | 191.53 kB |  77.59 kB |

The main entry bundle decreased by approximately 62.4%.

Page code is now split into separate chunks and loaded when needed.

**Validation:**

- `npm run lint` — Passed.
- `npm run build` — Passed.

### 3. Batch 2 — Query Invalidation Optimization

Updated:

- `src/features/comments/hooks/useCreateComment.ts`
- `src/features/comments/hooks/useCreateComment.test.tsx`

Replaced broad posts-query invalidation with more targeted invalidation.

After successfully creating a comment, the hook invalidates:

- `postsQueryKeys.comments(postId)`
- `postsQueryKeys.detail(postId)`
- `postsQueryKeys.allFeeds()`
- `profileQueryKeys.allUserPosts()`

This keeps the affected comment list, post details, feeds, and user posts synchronized without invalidating unrelated post queries.

Added tests verifying the service arguments and exact invalidation targets.

**Validation:**

- Targeted tests — Passed (2/2).
- Full test suite at that stage — Passed (264/264 tests across 44 test files).

**Git:**

- Commit: `80b3d56 perf(posts): narrow comment query invalidation`
- Push status: Not confirmed.

### 4. Batch 3 — Image Performance & Lightbox

Created:

- `src/features/posts/components/ImageLightbox.tsx`
- `src/features/posts/components/ImageLightbox.test.tsx`

Updated:

- `src/features/posts/components/PostCard.tsx`
- `src/features/posts/components/CommentCard.tsx`
- `src/features/posts/components/ReplyCard.tsx`
- `src/features/posts/components/ReplyCard.test.tsx`

Implemented a reusable image component for post, comment, and reply images.

Image presentation:

- Reserves a 16:9 aspect ratio to reduce layout shifts.
- Uses a blurred version of the image as the background.
- Displays the original image using `object-contain`.
- Uses `loading="lazy"` and `decoding="async"`.

Lightbox functionality:

- Opens the image in a native HTML `<dialog>`.
- Displays the image at a larger size.
- Supports closing through the close button, backdrop click, and Escape.
- Returns focus to the image trigger after closing.
- Provides accessible labels and dialog title.
- Uses a 44×44 px close button for a suitable touch target.

Avatar and form-preview behavior was left unchanged.

**Manual browser testing:**

Tested the image display and lightbox behavior at:

- 320px
- 375px
- 768px
- 1024px
- 1440px

The tested image interactions worked as expected.

### 5. Batch 4 — Error Handling Improvements

Reviewed and improved error handling across session restoration, notifications, pagination, Explore, settings, and application-level errors.

Implemented:

- Session restoration no longer treats temporary network or server errors as an unauthenticated session.
- Session restoration errors are displayed with a Retry action.
- Notification unread-count errors no longer silently become zero.
- Notifications Page displays pending, empty, error, and retry states.
- AppTopbar preserves cached unread-count data when a refresh fails and provides an unavailable state with retry.
- Comments, replies, saved posts, and Explore preserve already loaded data when next-page requests fail.
- Added next-page error feedback and Retry behavior.
- Explore suggestions retain cached suggestions when a refresh fails.
- Settings profile-photo upload input is disabled while uploading.
- Successful profile-photo updates synchronize the session query cache.
- ErrorBoundary provides a Try Again action and a Reload Page action, and supports dark mode.

Added and updated tests for the affected hooks, pages, and components.

### 6. Batch 5 — Accessibility Improvements

Reviewed keyboard navigation, focus management, semantic structure, accessible labels, and focus indicators.

Implemented:

**Feed Tabs:**

- ArrowRight and ArrowLeft navigation with wrapping.
- Home and End keyboard navigation.
- Roving `tabIndex`.
- Appropriate tab and panel relationships.

**Post Actions Menu:**

- ArrowUp and ArrowDown navigation.
- Home and End navigation.
- Escape handling.
- Outside-pointer handling.
- Focus restoration after closing.

**Application Topbar:**

- Improved profile-menu keyboard navigation and focus handling.
- Improved sidebar-toggle focus restoration.

**Application Sidebar:**

- Mobile closed sidebar uses `aria-hidden` and `inert`.
- Opening the mobile sidebar moves focus to the first navigation link.
- Desktop sidebar behavior remains available.
- Added media-query handling for responsive behavior.

**Forms and Settings:**

- Added accessible labels for the profile-photo input.
- Added `aria-invalid` and `aria-describedby` relationships for image validation errors in Create Post, Create Comment, and Add Reply forms.

**Dialogs:**

- Reviewed native `<dialog>` behavior and accessibility.
- Added and expanded tests for Confirm, Edit Post, Edit Comment, Share Post, and Post Likes dialogs.

**Focus Indicators:**

Reviewed and improved visible focus indicators across interactive elements, including:

- CommentCard
- PostCard
- NotificationsPage
- PostDetailsPage
- CreatePostForm
- CreateCommentForm
- AddReplyForm
- FollowSuggestionsList

Accessibility-related code blocks include concise comments to identify their purpose.

### 7. Batch 6 — Responsive Design Review

Reviewed the application's pages and responsive behavior.

The manual browser review covered the application pages and responsive layouts.

Verified:

- No noticeable horizontal overflow during the reviewed tests.
- No noticeable clipped or overlapping content.
- Sidebar behavior on mobile.
- Post content and interactive controls remain usable.
- Page layouts remain visually usable across the tested screen sizes.

No additional responsive code changes were required during this final manual review.

### 8. Batch 7 — Dark Mode Review

Reviewed the application's dark-mode appearance across pages and interactive components.

Areas reviewed included:

- Login and Signup.
- Home and Explore.
- Profile and Settings.
- Post Actions Menu.
- Dialogs.
- ErrorBoundary and secondary status states.

The final manual review confirmed that the tested pages and components were visually usable in dark mode.

### 9. Automated Tests & Final Validation

The final test suite covers the application features and the Day 24 improvements.

**Final validation:**

- `npm run test:run` — Passed (347/347 tests across 54 test files).
- `npm run lint` — Passed.
- `npm run build` — Passed.
- `git diff --check` — Passed with no whitespace errors.

**Build note:**

The production build completed successfully.

The main JavaScript entry bundle remains significantly smaller after route-level code splitting.

The final build output included:

- Main JavaScript entry bundle: 250.60 kB.
- Gzipped main JavaScript entry bundle: 78.24 kB.
- Separate page and feature chunks.

**Vitest note:**

Vitest displayed an informational performance suggestion concerning repeated jsdom environment creation. It did not affect the test results, and no test configuration change was made.

### 10. Manual Browser Testing Results

The following manual checks were completed:

- Responsive page review — Passed.
- Keyboard focus indicators — Passed.
- Feed Tabs keyboard navigation — Passed.
- Post Actions Menu keyboard navigation — Passed.
- Dialog focus management and closing behavior — Passed.
- Mobile Sidebar behavior and focus restoration — Passed.
- Dark Mode visual review — Passed.

**Deferred manual test:**

- Error States and Retry behavior were not manually triggered because intentionally interrupting the API connection was not desirable.
- Error handling is covered by automated tests.
- A manual error-state test can be performed later using a safe test environment or controlled mock responses.

### 11. Git Status

- Day 24 Batch 2 commit: `80b3d56 perf(posts): narrow comment query invalidation`.
- Other Day 24 changes remain uncommitted.
- The final Day 24 working tree contains modified files and newly added tests and hooks.
- `git diff --check` completed without whitespace errors.
- LF/CRLF messages are Git line-ending warnings, not whitespace errors.
- No final Day 24 commit or push has been performed.

### 12. Day 24 Conclusion

Day 24's source-code review, implementation batches, automated validation, and planned manual browser checks have been completed.

The only intentionally deferred verification is manually triggering Error States and Retry behavior.

No additional performance optimization was introduced without profiling evidence.

No new dependencies were added.

Existing application behavior and the authoritative API contract were preserved.

---

## 4. Deferred Work

The following items are intentionally postponed:

- Further bundle optimization, if profiling identifies a need.
- Any refresh-token implementation unless supported by the API documentation.
- Dedicated Followers / Following list pages — pending a verified API endpoint.
- User Posts pagination — pending verified backend pagination behavior.
- Bio display — pending a confirmed API field.
- Reply editing, deletion, and Like functionality, pending verified API endpoints.
- Viewing users who liked a comment, unless a verified API endpoint becomes available.
- Native Web Share API integration (`navigator.share`), if needed in the future.

**Optimistic Like / Unlike (Optional / Deferred):**

- Implement a true Optimistic Update for Like / Unlike.
- Update relevant query caches before the API request completes.
- Keep snapshots of previous cache states.
- Roll back cache changes if the mutation fails.
- Add dedicated tests for optimistic behavior, successful mutations, and rollback.

**Important:** Optimistic Like / Unlike is optional future work. The current implementation updates relevant query data after successful API responses and invalidates the required queries.

---

## 5. Technical Debt

The following improvements were identified during the project review. They are recorded for future work and are not part of the current implementation unless explicitly addressed in a later milestone.

### P1 — Important Test Coverage

- Reassess remaining Like edge-case coverage: rapid Like / Unlike interactions, API failure scenarios, and non-negative likes count.
- Reassess Share and Likes Dialog coverage for empty states, clipboard fallback/failure, invalid links, and loading/error states.
- Reassess Bookmark coverage for empty pages, pagination failures, Bookmark-to-Saved navigation, unbookmark removal, and preserving existing data during loading or errors.
- Continue reviewing mutation hook tests whenever new mutation behavior is introduced.
- Add manual testing with a different user account for User Profile.
- Add further integration tests for Explore and Follow Suggestions if new behavior is introduced.
- Add manual browser testing for Notifications, including dropdown interactions, navigation, and unread badge updates.
- Consider safe manual verification of Error States and Retry behavior using controlled failures or a test environment.

### P2 — Maintainability & Consistency

- Deduplicate dialog Escape and focus-return behavior where appropriate.
- Align Likes Dialog and Saved Posts loading, error, and empty states.
- Review shared pagination logic for Likes and Bookmarks.
- Review API type organization and endpoint documentation.
- Reduce component responsibilities where appropriate.
- Standardize query keys.
- Continue reviewing accessibility: labels, pressed states, dialog semantics, and keyboard navigation.
- Revisit User Posts pagination if the API starts honoring pagination parameters.

**Note:** These items are deferred and should be addressed individually when needed. Day 24 already improved several related areas, so reassess each item before implementing it again.

---

## 6. Current Project Status

| Day    | Description                                                   | Status    |
| ------ | ------------------------------------------------------------- | --------- |
| Day 0  | Project Audit & Planning                                      | Completed |
| Day 1  | Project Foundation & Authentication Setup                     | Completed |
| Day 2  | Session Restoration, Protected Routes & Axios Interceptors    | Completed |
| Day 3  | App Layout, Navigation & Theme Management                     | Completed |
| Day 4  | Change Password, Profile Photo Upload, Settings & Auth Review | Completed |
| Day 5  | Home Feed & Posts Listing                                     | Completed |
| Day 6  | Pagination, Feed Tabs, Refresh & Image Filter                 | Completed |
| Day 7  | Frontend Search, Sorting & URL State                          | Completed |
| Day 8  | Create Post, Image Upload & Preview                           | Completed |
| Day 9  | Edit Post, Delete Post & Confirmation Dialogs                 | Completed |
| Day 10 | Post Details Page                                             | Completed |
| Day 11 | Like & Unlike Posts                                           | Completed |
| Day 12 | View Post Likes & Share Post                                  | Completed |
| Day 13 | Bookmarks & Saved Posts                                       | Completed |
| Day 14 | Buffer — Like & Bookmark Review                               | Completed |
| Day 15 | View Comments, Add Comment & Pagination                       | Completed |
| Day 16 | Edit Comment & Delete Comment                                 | Completed |
| Day 17 | Like & Unlike Comment                                         | Completed |
| Day 18 | View Replies, Add Reply & Reply Image Upload                  | Completed |
| Day 19 | My Profile, User Profile & User Posts                         | Completed |
| Day 20 | Follow / Unfollow & Profile Counts                            | Completed |
| Day 21 | Explore Page & Follow Suggestions                             | Completed |
| Day 22 | Notifications, Unread Count & Polling                         | Completed |
| Day 23 | Notification Actions, Dropdown & Notifications Page           | Completed |
| Day 24 | Performance, Accessibility & Responsive Review                | Completed |

**Latest milestone:** Day 24 — Performance, Accessibility & Responsive Review.

**Project status:** Days 0–24 are implemented and completed. Some optional and API-dependent work remains deferred.

### Latest Confirmed Validation

- Day 20 full test suite: 182/182 tests passed across 31 test files.
- Day 20 lint and build: Passed.
- Day 21 targeted ExplorePage tests: 11/11 passed.
- Day 21 full test suite: 207/207 tests passed across 35 test files.
- Day 21 lint and build: Passed.
- Day 22 full test suite: 219/219 tests passed across 39 test files.
- Day 22 lint: Passed.
- Day 22 production build: Passed.
- Day 23 full test suite: 262/262 tests passed across 43 test files.
- Day 23 lint: Passed.
- Day 23 production build: Passed.
- Day 24 Batch 1 lint and build: Passed.
- Day 24 Batch 2 targeted tests: 2/2 passed.
- Day 24 Batch 2 full test suite: 264/264 tests passed across 44 test files.
- Day 24 Batch 3 full test suite: 268/268 tests passed across 45 test files.
- Day 24 Batch 3 lint and build: Passed.
- Day 24 final full test suite: 347/347 tests passed across 54 test files.
- Day 24 final lint: Passed.
- Day 24 final production build: Passed.
- Day 24 final `git diff --check`: Passed with no whitespace errors.

### Build Notes

- Day 22 and Day 23 had a Vite chunk-size warning (>500 kB after minification).
- Day 24 Batch 1 introduced route-level code splitting.
- The main JavaScript entry bundle decreased from 657.79 kB to 247.45 kB in the initial comparison.
- The gzipped main entry bundle decreased from 191.53 kB to 77.59 kB in the initial comparison.
- The final build output reported a main JavaScript entry bundle of 250.60 kB (78.24 kB gzipped).
- Production builds completed successfully.

### Git Status

- Day 20 commits were pushed successfully.
- Day 21 commit and push status: Not confirmed.
- Day 22 commit and push status: Not confirmed.
- Day 23 commit and push status: Not confirmed.
- Day 24 Batch 2 commit: `80b3d56 perf(posts): narrow comment query invalidation`.
- Day 24 Batch 2 push status: Not confirmed.
- Remaining Day 24 changes are currently uncommitted.
- No final Day 24 commit or push has been performed.
- Working tree contains the Day 24 modified files and newly added test files and `src/shared/hooks/useDocumentTitle.ts`.
- Temporary zero-byte files created during previous terminal commands were removed.
- `git diff --check` reports no whitespace errors. Git may display LF/CRLF conversion warnings on Windows.

### Important Remaining API Limitations

- User Posts pagination parameters were tested but ignored by the API; the current implementation uses `useQuery`.
- The complete User Profile response for a different user has not yet been manually verified.
- No `bio` field was present in the tested profile responses.
- No dedicated Followers / Following list endpoint was found in the authoritative Postman collection.
- Additional Follow Suggestions pagination behavior has not been verified.
- No verified user-search or trending endpoint is available in the current API collection.
- The actual last-page `nextPage: null` behavior for Notifications has not been independently verified.

### API Source Rule

Continue using only the authoritative `Route Academy - Route Posts API` Postman collection and user-tested Postman responses.

Do not invent undocumented endpoints, parameters, request bodies, response shapes, pagination behavior, or authorization behavior.

If an API detail is not documented or verified, explicitly state that it is not available in the source rather than assuming its behavior.
