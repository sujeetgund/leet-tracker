# LeetTracker

A two-part productivity system that helps developers remember and revisit LeetCode problems using spaced repetition. 

The project consists of two components:
1. **Chrome Extension**: Injects directly into LeetCode to instantly log your solves, scrape problem topics, and extract your submitted code.
2. **Web Dashboard**: A beautiful, Wise-inspired Next.js app to visualize your progress, track your review queue, and analyze your historical solves with syntax highlighting.

---

## 🏗️ Repository Structure

- `/web` - Next.js 16 (App Router) web dashboard and API backend.
- `/extension` - Manifest V3 Chrome Extension.

---

## 💻 Tech Stack

### Web Dashboard
- **Framework**: Next.js 16 (App Router)
- **Database**: PostgreSQL (Neon) via Prisma ORM
- **Auth**: `@react-oauth/google` + custom JWT in HTTP-only cookies
- **Styling**: Tailwind CSS v4 with custom Wise-inspired design system
- **Components**: Base UI / Radix primitives

### Chrome Extension
- Vanilla JavaScript & CSS
- Strict DOM isolation techniques to prevent LeetCode style conflicts
- Manifest V3 architecture

---

## 🚀 Local Setup

### 1. Web Dashboard

Navigate to the `web/` directory and install dependencies:
```bash
cd web
pnpm install
```

Copy `.env.example` to `.env` and configure:
```env
DATABASE_URL="your-neon-postgres-url"
JWT_SECRET="your-secret-key-min-32-chars"
NEXT_PUBLIC_GOOGLE_CLIENT_ID="your-google-oauth-client-id"
```

Initialize the database schema:
```bash
pnpm dlx prisma db push
pnpm dlx prisma generate
```

Start the development server:
```bash
pnpm dev
```
The app will be available at `http://localhost:3000`.

### 2. Chrome Extension

1. Open Google Chrome and go to `chrome://extensions/`
2. Enable **Developer mode** (top right corner).
3. Click **Load unpacked**.
4. Select the `extension/` directory from this repository.
5. In your local web dashboard (`http://localhost:3000/settings`), copy your API Key.
6. Click the extension icon in Chrome, paste your API key, and link your account!

---

## 🏗️ Architecture Notes

- **Authentication**: 
  - The Web App authenticates users using Google OAuth, dropping a JWT stored in an `httpOnly` cookie.
  - The Chrome Extension securely proxies requests to the backend using an API key (`User.apiKey`) passed in the `Authorization: Bearer <key>` header to bypass complex CORS and cookie contexts.
- **Upsert Logic**: When a user logs the same URL twice, the backend intelligently updates the existing record (overwriting code and appending topics) instead of creating duplicate database rows.
- **Spaced Repetition**: Solves are automatically queued for review 10 days after completion by default.

---

## 🛠️ Important Commands (Web)

Run these from the `/web` directory:
- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm dlx prisma studio` - Open Prisma Studio to view database
- `pnpm dlx prisma db push` - Push schema changes to the database
