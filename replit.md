# ExpenseTracker

## Overview

ExpenseTracker is a full-stack personal finance application for tracking daily expenses and income. Users can log transactions, categorize spending, manage recurring "mandatory" expenses (like rent, subscriptions), and view analytics through charts. The app features a modern fintech-inspired UI with both desktop sidebar and mobile bottom navigation layouts.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, bundled via Vite
- **Routing**: Wouter (lightweight client-side router)
- **State Management**: TanStack React Query for server state caching and synchronization
- **Styling**: Tailwind CSS with shadcn/ui component library (New York style variant)
- **Forms**: React Hook Form with Zod validation
- **Charts**: Recharts for pie and bar chart visualizations
- **Font Stack**: Plus Jakarta Sans (body) and Outfit (display headings)

### Backend Architecture
- **Runtime**: Node.js with Express.js
- **Language**: TypeScript (compiled with tsx for development, esbuild for production)
- **API Pattern**: RESTful JSON API with routes defined in `shared/routes.ts`
- **Validation**: Zod schemas shared between client and server via `@shared/*` imports

### Data Storage
- **Database**: PostgreSQL
- **ORM**: Drizzle ORM with drizzle-zod for schema-to-validation integration
- **Schema Location**: `shared/schema.ts` defines two tables:
  - `expenses`: Individual transactions (income or expense) with title, amount (stored in cents), date, category, type, icon, description, and optional timeSpent
  - `mandatoryExpenses`: Recurring monthly expenses with title, monthly amount, category, and icon
- **Migrations**: Managed via `drizzle-kit push` command

### API Structure
Routes are defined declaratively in `shared/routes.ts` with Zod schemas for input/output validation:
- `GET/POST /api/expenses` - List and create expenses
- `POST /api/expenses/bulk` - Bulk create expenses
- `GET/PUT/DELETE /api/expenses/:id` - Single expense operations
- `GET/POST /api/mandatoryExpenses` - Mandatory expense management
- `GET/PUT/DELETE /api/mandatoryExpenses/:id` - Single mandatory expense operations

### Build Process
- Development: Vite dev server with HMR, proxied through Express
- Production: Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- Key production dependencies are bundled to reduce cold start syscalls

## Authentication

The app uses a full multi-provider authentication system built with Passport.js:

### Auth Methods
- **Email/Password**: Register with name, email, and password (bcrypt hashed). Login with credentials.
- **Google OAuth**: Via `passport-google-oauth20`. Requires `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` env vars.
- **Facebook OAuth**: Via `passport-facebook`. Requires `FACEBOOK_APP_ID` and `FACEBOOK_APP_SECRET` env vars.
- **Phone OTP**: 6-digit OTP sent (mocked in dev — OTP returned in API response). Requires phone number. In production, integrate an SMS provider.

### Session Management
- Sessions stored in PostgreSQL via `connect-pg-simple` (table: `session`)
- Session cookie is 30-day persistent, httpOnly, secure in production
- `SESSION_SECRET` environment variable used for signing

### Auth API Routes
- `GET /api/auth/user` — Returns current user or 401
- `POST /api/auth/register` — Email/password registration
- `POST /api/auth/login` — Email/password login
- `POST /api/auth/logout` — Destroys session and clears cookie
- `POST /api/auth/phone/send-otp` — Generates and "sends" OTP (in dev: returns OTP in response)
- `POST /api/auth/phone/verify-otp` — Verifies OTP and logs user in
- `GET /api/auth/google` → `GET /api/auth/google/callback` — Google OAuth flow
- `GET /api/auth/facebook` → `GET /api/auth/facebook/callback` — Facebook OAuth flow

### Data Isolation
All expense and mandatory expense data is scoped to the authenticated user via `userId` foreign key. The API routes use a `requireAuth` middleware and automatically attach the logged-in user's ID to all created records.

### Frontend
- `client/src/hooks/use-auth.ts` — Auth hook exposing `user`, `isLoading`, `login`, `register`, `logout`, `sendOtp`, `verifyOtp`
- `client/src/pages/Login.tsx` — Login/signup page with tabs for Email and Phone, plus social buttons
- `client/src/App.tsx` — Protected routes redirect unauthenticated users to `/login`
- Sidebar shows user avatar, name, and sign-out dropdown

## External Dependencies

### Database
- PostgreSQL via `DATABASE_URL` environment variable
- Connection pooling through `pg` package

### UI Component Libraries
- shadcn/ui components (Radix UI primitives)
- Lucide React icons
- Embla Carousel for carousel functionality
- Vaul for drawer components
- cmdk for command palette

### Build Tools
- Vite with React plugin
- Replit-specific plugins for development (runtime error overlay, cartographer, dev banner)
- esbuild for production server bundling

### Date/Time
- date-fns for date formatting and manipulation