# Overload - Workout Tracking PWA

A modern, AI-powered workout tracking Progressive Web App built with Next.js 14, Convex, and Clerk authentication.

## Features

- **Dashboard** - Overview of recent workouts and stats
- **Workouts** - Track and manage all your workout sessions
- **Templates** - Pre-built workout templates (Push/Pull/Legs, Full Body)
- **AI Planner** - Generate custom workout plans using Google Gemini AI
- **Feature Requests** - Community-driven feature voting system
- **Real-time Updates** - Powered by Convex for instant data synchronization

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React, TypeScript, Tailwind CSS
- **UI Components**: shadcn/ui, Framer Motion
- **Backend**: Convex (real-time database)
- **Authentication**: Clerk
- **AI**: Google Gemini API

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm, yarn, pnpm, or bun package manager

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd overload
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
   - Copy `.env.example` to `.env.local`
   - Fill in your API keys and configuration:
     - **Clerk**: Sign up at [clerk.com](https://clerk.com) and create an application
     - **Convex**: Sign up at [convex.dev](https://convex.dev) and create a project
     - **Gemini AI**: Get an API key from [Google AI Studio](https://makersuite.google.com/app/apikey)

4. Start the Convex development server:
```bash
npx convex dev
```

5. In another terminal, start the Next.js development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Environment Variables

Create a `.env.local` file with the following variables (see `.env.example`):

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard
CLERK_ISSUER_URL=your_clerk_issuer_url

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Convex Database
CONVEX_DEPLOYMENT=your_convex_deployment
NEXT_PUBLIC_CONVEX_URL=your_convex_url
```

## Deployment

### Vercel (Recommended)

1. Push your code to a Git repository (GitHub, GitLab, Bitbucket)

2. Deploy Convex:
```bash
npx convex deploy
```

3. Import your project to [Vercel](https://vercel.com/new)

4. Configure environment variables in Vercel:
   - Go to Project Settings → Environment Variables
   - Add all variables from `.env.example`
   - **Important**: Use production values for Clerk and Convex

5. Configure Clerk:
   - In Clerk Dashboard, add your Vercel production URL to allowed origins
   - Create a JWT template named `convex` (if not already created)

6. Deploy!

### Other Platforms

The app can be deployed to any platform that supports Next.js 14:
- AWS Amplify
- Netlify
- Railway
- Render

Make sure to:
1. Deploy your Convex backend first (`npx convex deploy`)
2. Set all environment variables on your hosting platform
3. Update Clerk allowed origins with your production domain

## Project Structure

```
app/
├── api/generate-workout/   # Gemini AI endpoint
├── dashboard/              # Main dashboard page
├── workouts/               # Workouts list page
├── templates/              # Workout templates page
├── planner/                # AI workout generator
├── features/               # Feature requests page
├── sign-in/                # Clerk sign-in page
├── sign-up/                # Clerk sign-up page
└── layout.tsx              # Root layout

components/
├── workout-card.tsx        # Workout display card
├── workout-detail-dialog.tsx  # Workout view/edit dialog
├── add-workout-sheet.tsx   # New workout form
├── bottom-nav.tsx          # Mobile navigation
└── ui/                     # shadcn/ui components

convex/
├── workouts.ts             # Workout CRUD operations
├── featureRequests.ts      # Feature voting system
├── users.ts                # User synchronization
└── schema.ts               # Database schema
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npx convex dev` - Start Convex development
- `npx convex deploy` - Deploy Convex to production
- `npx tsc --noEmit` - Type check without building

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Convex Documentation](https://docs.convex.dev)
- [Clerk Documentation](https://clerk.com/docs)
- [Google Gemini API](https://ai.google.dev/docs)

## License

MIT
