# PokeDev AI

<p align="center">
  <strong>TRAIN. CODE. EVOLVE.</strong>
</p>

<p align="center">
  An AI-powered debugging assistant and gamified developer learning companion.
</p>

<p align="center">
  [Live Demo](https://poke-dev-ai.vercel.app/) · [GitHub Repository](https://github.com/OmBaisane/PokeDev-AI)
</p>

---

## Overview

PokeDev AI is an AI-powered developer companion designed to help developers understand errors, improve their coding skills, and build consistent learning habits.

It combines an AI debugging assistant with a gamified learning and progression system.

Developers can analyze code, practice coding challenges, complete learning milestones, earn XP, unlock achievements, and evolve their Pokémon companion as they progress.

The platform is designed for beginner and intermediate developers, with support for JavaScript, TypeScript, and Python workflows.

## Features

### AI Debug Lab

- AI-powered code analysis and debugging assistance.
- Understand errors and receive explanations.
- Support for JavaScript, TypeScript, and Python.
- Save and revisit previous analyses through history.

### Coding Challenges

- Practice coding through challenges.
- Beginner, intermediate, and advanced difficulty levels.
- Earn XP through completed challenges.

### Developer Progression

- XP and level progression system.
- Pokémon companion evolution.
- Learning milestones and rewards.
- Progress tracking across activities.

### Quests

- Complete developer learning activities.
- Track weekly quest progress.
- Claim XP rewards for completed quests.

### Achievements and Badges

- Unlock achievements through development activities.
- Track achievement progress.
- Explore different achievement rarities.

### Developer Stats

- View development activity.
- Explore language and challenge statistics.
- Track XP distribution and recent activity.

### Pokémon Companions

Choose one of three elemental starter companions:

| Element | Starter |
| ------- | ------- |
| Fire    | Pyronix |
| Water   | Aquavex |
| Grass   | Thornyx |

Each starter has its own visual identity and evolution stages.

### Themes and Design

- Obsidian Aurora Gold visual identity.
- Selectable Fire, Water, and Grass elemental themes.
- Responsive dashboard experience.
- Custom Pokémon artwork and evolution animations.

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4

### Backend and Database

- Next.js App Router and API Routes
- MongoDB
- Mongoose

### AI Integration

- Groq SDK
- `openai/gpt-oss-20b`

### Authentication and Security

- Argon2 password hashing
- HTTP-only session cookies
- Hashed session tokens
- Zod request validation
- Upstash Redis rate limiting

## Project Structure

```text
PokeDev-AI/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   └── register/
│   ├── actions/
│   ├── api/
│   ├── dashboard/
│   ├── privacy/
│   ├── terms/
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── auth/
│   ├── dashboard/
│   ├── landing/
│   └── layout/
├── hooks/
├── lib/
│   ├── ai/
│   ├── auth/
│   ├── challenges/
│   ├── db/
│   ├── pokemon/
│   ├── progression/
│   └── validations/
├── models/
├── public/
│   ├── branding/
│   ├── images/
│   └── PWA icons, favicon, manifest and OG image
├── .env.example
├── next.config.ts
├── package.json
└── tsconfig.json
```

## Getting Started

### Prerequisites

Before running the project, make sure you have:

- Node.js and npm installed.
- A MongoDB database connection.
- A Groq API key.
- An Upstash Redis database.

### 1. Clone the Repository

```bash
git clone https://github.com/OmBaisane/PokeDev-AI.git
cd PokeDev-AI
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the project root.

Use `.env.example` as the reference:

```env
# MongoDB
MONGODB_URI="your_mongodb_atlas_connection_string"

# Groq AI
GROQ_API_KEY="your_groq_api_key"

# Application URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"

# Upstash Redis
UPSTASH_REDIS_REST_URL="your_redis_rest_url"
UPSTASH_REDIS_REST_TOKEN="your_redis_rest_token"
```

Replace all placeholder values with your actual credentials.

**Important:**

- Never commit `.env.local` or expose API keys.
- Use your actual HTTPS application URL in production.
- Configure all required environment variables in your deployment platform.

### 4. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command         | Description                  |
| --------------- | ---------------------------- |
| `npm run dev`   | Start the development server |
| `npm run build` | Create a production build    |
| `npm run start` | Start the production server  |
| `npm run lint`  | Run ESLint                   |

Additional project checks:

```bash
npx tsc --noEmit
git diff --check
```

## Production Build

Create and run a production build locally:

```bash
npm run build
npm run start
```

The production application runs on the configured Next.js port, normally `3000`.

## Deployment

PokeDev AI is deployed on Vercel:

https://poke-dev-ai.vercel.app/

For deployment on a compatible hosting platform:

1. Import the GitHub repository.
2. Configure all required environment variables.
3. Verify MongoDB connectivity.
4. Verify Groq API access.
5. Verify Upstash Redis connectivity.
6. Set `NEXT_PUBLIC_APP_URL` to the production HTTPS URL.
7. Deploy and test authentication, AI analysis, and progression features.

Never expose server-side credentials in client-side code.

## Security

PokeDev AI provides email-independent account registration and login. Email verification and password-reset functionality are not included in this showcase release.

Security measures include:

- Password hashing with Argon2.
- HTTP-only authentication cookies.
- Hashed session tokens.
- Registration and login rate limiting.
- Request validation using Zod.
- Rate limiting using Upstash Redis.
- Session-based authentication checks for protected functionality.

PokeDev AI is an educational portfolio project and should not be treated as a security-certified production service.

## Project Status

PokeDev AI has completed its core development milestones, including:

- AI debugging functionality.
- Authentication and account management.
- Analysis history.
- XP and Pokémon evolution system.
- Learning milestones.
- Achievements and badges.
- Quests and rewards.
- Developer statistics.
- Dashboard customization and navigation.
- Responsive UI and accessibility improvements.
- API security and performance improvements.

The project is undergoing its final quality assurance and release-readiness review.

## License

No open-source license has been specified yet.
