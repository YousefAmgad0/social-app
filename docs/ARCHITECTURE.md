# Social App — Architecture

## 1. Project Overview

Social App is a React application built with TypeScript and Vite.

The project follows a feature-based folder structure. Each feature owns its related components, hooks, services, types, and state management where applicable.

### Main Technologies

- React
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
- Lucide React

## 2. Project Structure

```text
src/
├── app/
│   ├── components/
│   ├── config/
│   ├── pages/
│   ├── providers/
│   ├── router/
│   └── store/
│
├── assets/
│
├── features/
│   ├── auth/
│   │   ├── hooks/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── store/
│   │   ├── types/
│   │   └── queryKeys.ts
│   │
│   ├── bookmarks/
│   ├── comments/
│   ├── notifications/
│   ├── posts/
│   │   ├── pages/
│   │   └── queryKeys.ts
│   ├── profiles/
│   └── settings/
│
├── layouts/
│
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   └── types/
│
├── index.css
└── main.tsx
```

### Folder Responsibilities

- `app/`: Application-level setup, providers, routing, and global store.
- `features/`: Feature-specific functionality and business logic.
- `layouts/`: Shared page layouts.
- `shared/`: Reusable components, hooks, utilities, and types.
- `assets/`: Static assets used by the application.

## 3. State Management Strategy

The project separates client state from server state.

### Redux Toolkit — Client State

Redux is used for application state that is not server-owned.

Current slices:

- `authSlice`: Stores authentication status (`idle`, `authenticated`, or `unauthenticated`).
- `uiSlice`: Stores UI preferences, currently the selected theme.

The authentication token is stored separately in LocalStorage through `tokenStorage.ts`.

User profile data is not stored in Redux.

### TanStack Query — Server State

TanStack Query manages data received from the API.

Examples include:

- Current user profile.
- Posts and post details.
- Comments.
- Notifications.
- Bookmarks.
- Other API-owned data.

Server data should not be duplicated in Redux.

## 4. Query Keys

Query keys are organized in a separate file inside each feature.

Current files:

- `src/features/auth/queryKeys.ts`
- `src/features/posts/queryKeys.ts`

Example:

```ts
export const authQueryKeys = {
  all: ['auth'] as const,
  session: () => [...authQueryKeys.all, 'session'] as const,
}
```

Feature-specific query key files will be added when implementing their corresponding features.

After successful mutations, the preferred approach is to invalidate the relevant queries instead of manually updating cached server data, except when implementing Optimistic Updates.

## 5. Axios Configuration

The shared Axios instance is located at:

`src/shared/lib/axios.ts`

It uses the API base URL from:

`VITE_API_BASE_URL`

The Axios instance:

- Sends an `Accept: application/json` header.
- Uses a request interceptor to read the stored token.
- Adds the token as a Bearer Authorization header when available.

Authentication token operations are isolated in:

`src/features/auth/services/tokenStorage.ts`

Available operations:

- `getToken()`
- `setToken(token)`
- `removeToken()`

Response interceptor handling for unauthorized responses (`401`) is part of the authentication work scheduled for Day 2.

## 6. Authentication Architecture

Authentication-related code is organized under:

`src/features/auth/`

### Authentication Services

`authService.ts` currently provides:

- `signup()`
- `login()`
- `getMyProfile()`

These functions communicate with the backend through the shared Axios instance.

### Authentication State

`authSlice.ts` stores authentication status only.

It does not store the user profile or authentication token.

### Session and User Data

`useRestoreSession.ts` uses TanStack Query to request the current user's profile when a stored token exists.

The session query uses:

`authQueryKeys.session()`

`SessionInitializer.tsx` waits for the session restoration request before rendering its children when restoration is pending.

Authentication and protected-route behavior will be completed as part of Day 2.

## 7. Theme Strategy

The application supports:

- Light theme
- Dark theme

The selected theme is stored in Redux through `uiSlice.ts`.

Persistence is handled through LocalStorage using the key:

`theme`

The application applies the `dark` class to the root HTML element:

`document.documentElement`

Tailwind CSS v4 uses the following custom variant in `src/index.css`:

```css
@custom-variant dark (&:where(.dark, .dark *));
```

This allows Tailwind dark-mode utilities to respond to the root `dark` class.

## 8. Error Handling

### Error Boundary

`src/app/components/ErrorBoundary.tsx`

The Error Boundary catches rendering errors in its child component tree and displays a fallback UI with an option to reload the page.

### Not Found Page

`src/app/pages/NotFoundPage.tsx`

The application uses a wildcard route (`*`) to display the 404 page when a route does not match.

### Notifications

Sonner is configured through the `Toaster` component in `AppProviders.tsx`.

It will be used for user-facing success and error notifications.

## 9. Application Providers

`src/app/providers/AppProviders.tsx` combines the global providers:

- Redux Provider
- QueryClientProvider
- ErrorBoundary
- SessionInitializer
- Sonner Toaster

`src/main.tsx` wraps the application with React StrictMode and BrowserRouter.

## 10. TypeScript Standards

The application uses strict TypeScript mode.

The following compiler option is enabled:

```json
{
  "strict": true
}
```

Project rules:

- Avoid `any`.
- Define types for API responses.
- Type function parameters and return values where needed.
- Keep types close to the feature that owns them.
- Use shared types only when they are genuinely reusable.

## 11. Development Principles

The project follows these principles:

1. Keep each feature responsible for its own functionality.
2. Separate client state from server state.
3. Use TanStack Query for API data.
4. Keep API communication inside service functions.
5. Use query invalidation after mutations where appropriate.
6. Implement Optimistic Updates with rollback for Like, Bookmark, and Follow actions.
7. Include Loading, Error, and Empty states in features.
8. Build responsive and accessible interfaces from the beginning.
9. Avoid unnecessary abstractions and dependencies.
10. Follow the API's actual capabilities and response structures; do not assume unsupported endpoints or data.

---

**Note:** This document describes the current project architecture and the agreed implementation decisions. Features and integrations scheduled for later development days will be documented as they are implemented.

---

## Day 1 — Authentication (Signup, Login & Logout)

### 1. Overview

Day 1 implements the application's authentication flow:

- User registration (Signup).
- User login.
- Token storage.
- Fetching the authenticated user's profile.
- Client-side logout.
- Authentication form validation.
- Authentication success and error feedback.

The implementation uses:

- **React Hook Form** — Form state and submission handling.
- **Zod** — Form validation.
- **TanStack Query** — Authentication mutations and server-side profile data.
- **Redux Toolkit** — Client-side authentication status.
- **Axios** — HTTP requests to the backend.
- **Sonner** — Success and error notifications.
- **React Router** — Navigation after authentication actions.

### 2. Authentication API Endpoints

The application uses the approved Route Academy Posts API.

| Method | Endpoint              | Purpose                                   |
| ------ | --------------------- | ----------------------------------------- |
| POST   | `/users/signup`       | Create a new account                      |
| POST   | `/users/signin`       | Authenticate an existing user             |
| GET    | `/users/profile-data` | Retrieve the authenticated user's profile |

All endpoints use the configured Axios instance.

The profile endpoint requires a valid authentication token.

**Logout API:**

The approved API collection does not provide a logout endpoint. Therefore, logout is handled on the frontend by removing the locally stored token and clearing the authentication session from the Query Cache.

### 3. Authentication Types

Location: `src/features/auth/types/auth.types.ts`

The authentication types describe the data exchanged with the backend.

| Type                | Responsibility                                              |
| ------------------- | ----------------------------------------------------------- |
| `AuthUser`          | Basic user information returned by authentication endpoints |
| `ProfileUser`       | Full authenticated user profile, extending `AuthUser`       |
| `AuthResponse`      | Signup and login API response                               |
| `ProfileResponse`   | Current user profile API response                           |
| `LoginCredentials`  | Login form request data                                     |
| `SignupCredentials` | Signup form request data                                    |

The API response types follow the verified nested response structure.

The authentication response contains a token and basic user information. The full profile is retrieved separately through `/users/profile-data`.

### 4. Authentication Services

Location: `src/features/auth/services/authService.ts`

This file contains the functions responsible for communicating with the authentication API.

| Function         | Responsibility                                  |
| ---------------- | ----------------------------------------------- |
| `signup()`       | Sends registration data to `/users/signup`      |
| `login()`        | Sends login credentials to `/users/signin`      |
| `getMyProfile()` | Retrieves the authenticated user's full profile |

Keeping API requests in a dedicated service file separates network communication from UI components and React Query hooks.

### 5. Token Storage

Location: `src/features/auth/services/tokenStorage.ts`

This file centralizes token storage operations.

Its responsibilities include:

- `setToken()` — Save the authentication token.
- `getToken()` — Retrieve the stored token.
- `removeToken()` — Remove the stored token.

The Axios request interceptor uses the stored token to attach the Bearer authorization header to authenticated requests.

The token is stored separately from Redux state.

### 6. Authentication Mutations

#### 6.1 Login Mutation

Location: `src/features/auth/hooks/useLogin.ts`

The `useLogin()` custom hook manages the login process using TanStack Query's `useMutation`.

**Login Flow:**

1. Receive the user's login credentials.
2. Call `login()` to authenticate with the backend.
3. Save the returned token using `setToken()`.
4. Call `getMyProfile()` to retrieve the full user profile.
5. Store the profile in TanStack Query Cache using `authQueryKeys.session()`.
6. Update Redux authentication status to `authenticated`.

If an error occurs:

- Remove the stored token.
- Update Redux authentication status to `unauthenticated`.

The full profile remains server state and is stored in TanStack Query, not Redux.

#### 6.2 Signup Mutation

Location: `src/features/auth/hooks/useSignup.ts`

The `useSignup()` custom hook manages account registration.

**Signup Flow:**

1. Receive the registration form data.
2. Call `signup()` to create the account.
3. Save the returned authentication token.
4. Retrieve the full user profile using `getMyProfile()`.
5. Store the profile in TanStack Query Cache.
6. Update Redux authentication status to `authenticated`.

Error handling follows the same approach as the login mutation.

#### 6.3 Logout Hook

Location: `src/features/auth/hooks/useLogout.ts`

The `useLogout()` hook handles frontend logout.

**Logout Flow:**

1. Remove the stored authentication token.
2. Remove the authenticated session query from TanStack Query Cache.
3. Update Redux authentication status to `unauthenticated`.
4. Navigate to `/login` using React Router.

No backend logout request is made because the approved API does not provide a logout endpoint.

### 7. Authentication State Management

Location: `src/features/auth/store/authSlice.ts`

Redux stores only the authentication status.

The authentication status uses three possible values:

| Status            | Meaning                                           |
| ----------------- | ------------------------------------------------- |
| `idle`            | Authentication status has not been determined yet |
| `authenticated`   | The user is authenticated                         |
| `unauthenticated` | The user is not authenticated                     |

The full user profile is not stored in Redux.

Instead:

- Redux manages client-side authentication status.
- TanStack Query manages the authenticated user's profile.
- Token Storage manages the authentication token.

This separation follows the project's client-state and server-state architecture.

### 8. Authentication Query Keys

Location: `src/features/auth/queryKeys.ts`

Authentication queries use a centralized Query Keys definition.

```ts
export const authQueryKeys = {
  all: ['auth'] as const,
  session: () => [...authQueryKeys.all, 'session'] as const,
}
```

`authQueryKeys.session()` identifies the current authenticated user's profile in TanStack Query Cache.

This provides a consistent query key for accessing and managing session-related server data.

### 9. Form Validation

Validation is implemented using Zod and integrated with React Hook Form.

#### 9.1 Login Schema

Location: `src/features/auth/schemas/loginSchema.ts`

Login validation includes:

- Email is required.
- Email must have a valid email format.
- Password is required.

#### 9.2 Signup Schema

Location: `src/features/auth/schemas/signupSchema.ts`

Signup validation includes:

| Field         | Validation                                                                |
| ------------- | ------------------------------------------------------------------------- |
| `name`        | Required                                                                  |
| `username`    | 3–30 characters; lowercase English letters, numbers, and underscores only |
| `email`       | Required and valid email format                                           |
| `dateOfBirth` | Required                                                                  |
| `gender`      | Required                                                                  |
| `password`    | Must satisfy the backend password pattern                                 |
| `rePassword`  | Required and must match `password`                                        |

**Username Pattern:**

```regex
^[a-z0-9_]{3,30}$
```

**Password Pattern:**

```regex
^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$
```

The password must contain:

- At least one uppercase letter.
- At least one lowercase letter.
- At least one number.
- At least one allowed special character.
- At least 8 characters.

These validation rules were aligned with the actual validation errors returned by the backend.

The allowed gender values have not yet been fully verified, so the frontend currently validates that the field is not empty without restricting it to an assumed list of values.

### 10. Authentication Pages

#### Login Page

Location: `src/features/auth/pages/LoginPage.tsx`

Responsibilities:

- Display the login form.
- Manage form submission using React Hook Form.
- Validate input using `loginSchema`.
- Execute the login mutation.
- Display success and error notifications.
- Navigate to the Home page after successful login.
- Provide a link to the Signup page.

#### Signup Page

Location: `src/features/auth/pages/SignupPage.tsx`

Responsibilities:

- Display the registration form.
- Manage form submission using React Hook Form.
- Validate input using `signupSchema`.
- Execute the signup mutation.
- Display success and error notifications.
- Navigate to the Home page after successful registration.
- Provide a link to the Login page.

### 11. Routing Integration

Location: `src/app/router/AppRouter.tsx`

The following routes are configured:

| Route     | Page         | Layout              |
| --------- | ------------ | ------------------- |
| `/login`  | LoginPage    | AuthLayout          |
| `/signup` | SignupPage   | AuthLayout          |
| `/`       | HomePage     | MainLayout          |
| `*`       | NotFoundPage | No dedicated layout |

Login and Signup share `AuthLayout` because they belong to the same authentication section.

### 12. Logout UI Integration

Location: `src/features/posts/pages/HomePage.tsx`

A temporary Logout button was added to the Home page for Day 1 authentication testing.

The page reads the Redux authentication status using `useAppSelector()`.

- If the status is `authenticated`, the Logout button is displayed.
- Otherwise, the Get Started link is displayed.

The Logout button calls the `logout()` function provided by `useLogout()`.

This is a temporary UI implementation. The final application navigation and layout will be implemented in Day 3.

### 13. Authentication Flow Summary

#### Signup

```text
Signup Page
    |
    v
React Hook Form + Zod
    |
    v
useSignup()
    |
    v
POST /users/signup
    |
    v
Save Token
    |
    v
GET /users/profile-data
    |
    v
Store Profile in TanStack Query
    |
    v
Update Redux Auth Status
    |
    v
Navigate to Home
```

#### Login

```text
Login Page
    |
    v
React Hook Form + Zod
    |
    v
useLogin()
    |
    v
POST /users/signin
    |
    v
Save Token
    |
    v
GET /users/profile-data
    |
    v
Store Profile in TanStack Query
    |
    v
Update Redux Auth Status
    |
    v
Navigate to Home
```

#### Logout

```text
Logout Button
    |
    v
useLogout()
    |
    v
Remove Token
    |
    v
Remove Session Query
    |
    v
Update Redux Auth Status
    |
    v
Navigate to Login
```

### 14. User Feedback and Loading States

Authentication forms use mutation state to provide feedback.

- Submit buttons are disabled while requests are pending.
- Button labels change during submission.
- Sonner displays success notifications.
- Sonner displays error notifications.
- Zod validation errors are displayed next to their corresponding fields.

### 15. Testing and Verification

The Day 1 authentication flow was manually tested in the browser.

| Test                           | Result |
| ------------------------------ | ------ |
| Open Signup page               | Passed |
| Validate empty Signup form     | Passed |
| Create a new account           | Passed |
| Store authentication token     | Passed |
| Retrieve authenticated profile | Passed |
| Navigate to Home after Signup  | Passed |
| Logout                         | Passed |
| Navigate to Login after Logout | Passed |
| Login with the created account | Passed |
| Navigate to Home after Login   | Passed |

Production build was also verified successfully using:

```bash
npm run build
```

TypeScript compilation and Vite production build completed successfully.

**Build Note:** Vite currently reports a JavaScript chunk-size warning because the main bundle exceeds 500 kB after minification. This is a warning, not a build failure. Performance optimization is scheduled for Day 24.

### 16. Day 1 Completion

Day 1 is completed.

Implemented features:

- Signup.
- Login.
- Logout.
- Token storage.
- Authenticated profile retrieval.
- Login and Signup validation.
- Authentication success and error feedback.
- Authentication routing.
- Basic authentication UI integration.

**Deferred to Day 2:**

- Session restoration after page refresh.
- Protected routes.
- Axios response interceptor for handling `401 Unauthorized` responses.

These features are intentionally excluded from Day 1 and will be implemented in their scheduled phase.
