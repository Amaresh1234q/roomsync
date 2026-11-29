# RoomSync – Roommate & Flatmate Matching Platform

RoomSync is a full-stack roommate and flatmate matching application built using React, TypeScript, and Supabase. It helps users discover compatible people based on their location, budget, lifestyle, daily habits, interests, and accommodation preferences.

The platform includes profile onboarding, compatibility-based discovery, connection requests, real-time messaging, communities, and activity planning.

## Features

### 1. Authentication and Account Security
- Email and password authentication using Supabase Auth.
- Password strength validation.
- Client-side rate limiting after repeated failed login attempts.
- Persistent user sessions.
- Protected routes for authenticated users.

### 2. User Onboarding

RoomSync uses a six-step onboarding process to collect the information required for roommate matching.

| Step | Section | Information Collected |
|---|---|---|
| 1 | Basic Profile | Name, age, gender, bio, college, occupation, city, and profile picture |
| 2 | Accommodation | Roommate preferences, monthly budget, room type, furnishing, move-in date, and commute distance |
| 3 | Lifestyle | Sleep schedule, cleanliness, food habits, cooking frequency, work mode, noise tolerance, personal space, and guest preferences |
| 4 | Habits and Finances | Smoking, drinking, pets, AC usage, fitness habits, and expense-sharing preferences |
| 5 | Interests and Personality | Interests, personality type, communication style, and weekend preferences |
| 6 | Privacy Settings | Control the visibility of budget, habits, financial preferences, and age |

This information is used to calculate compatibility scores and help users find suitable roommates.

### 3. Compatibility Matching System

RoomSync uses a weighted scoring algorithm to calculate compatibility between users. The score ranges from 0 to 100 based on six matching dimensions.

| Matching Factor | Weight | Evaluation |
|---|---:|---|
| Location | 20% | City and preferred neighborhood |
| Budget | 15% | Difference between monthly rent budgets |
| Lifestyle | 20% | Cleanliness, food habits, and sleep schedule |
| Habits | 15% | Smoking and drinking preferences |
| Interests | 15% | Common interests and hobbies |
| Room Type | 15% | Preferred accommodation type |
| **Total** | **100%** | |

**Compatibility Levels**

- Exceptional: 92% and above
- Strong: 82%–91%
- Good: 70%–81%
- Moderate: Below 70%

The matching score helps users compare profiles and identify people with similar living preferences.

### 4. Roommate Discovery

Users can explore potential roommates through two discovery interfaces:

- **Grid View:** Displays user profiles with compatibility scores and relevant profile information.
- **Swipe View:** Provides a card-based interface with Like and Pass actions.

Additional discovery features include:
- Filter profiles by location and budget.
- Filter by preferred room type.
- Find vegetarian users.
- Find non-smoking users.
- View compatibility scores and matching highlights.

### 5. Connections

Users can send and manage connection requests to other profiles.

The connections section includes:
- Mutual Matches
- Connected Users
- Received Requests
- Sent Requests

Users can accept, decline, cancel, or remove connections.

### 6. Real-Time Messaging

RoomSync provides real-time communication using Supabase Realtime.

Features include:
- Direct messaging between connected users.
- Real-time message updates.
- Conversation list with last-message previews.
- Unread message counts.
- Online status indicators.
- Optimistic message updates.
- Sent, delivered, and read message states.

### 7. Communities and Activities

**Communities**
- Discover and join communities.
- Support for public and private groups.
- View community members.
- Community messaging.

**Activities**
- Create and join activities such as treks, sports, and game nights.
- Set activity dates and locations.
- Define maximum participant limits.
- Manage activity participation.

### 8. Profile and Settings

- Edit profile information after onboarding.
- Update lifestyle, accommodation, and personal preferences.
- Upload profile pictures using Supabase Storage.
- Manage profile privacy settings.
- Configure account and notification preferences.

## Technology Stack

| Category | Technologies |
|---|---|
| Frontend | React 19, TypeScript |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4, CSS Variables |
| State Management | Zustand |
| Routing | React Router v7 |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth |
| Real-Time Updates | Supabase Realtime |
| File Storage | Supabase Storage |
| Forms | React Hook Form, Zod |
| Animations | GSAP, Lenis |
| Icons | Lucide React |
| Notifications | Sonner |
| Code Quality | Oxlint |

## Database Structure

RoomSync uses PostgreSQL through Supabase to store user profiles, preferences, connections, messages, and community information.

| Table | Purpose |
|---|---|
| `profiles` | Stores user identity, profile, and accommodation details |
| `lifestyle_habits` | Stores lifestyle and daily routine preferences |
| `financial_preferences` | Stores budget and expense-sharing preferences |
| `user_interests` | Stores user interests and hobbies |
| `personality_social` | Stores personality and social preferences |
| `connections` | Manages connection requests and matching status |
| `conversations` | Stores conversation information |
| `messages` | Stores direct messages |
| `activities` | Stores created activities and events |
| `activity_participants` | Manages activity participants |
| `communities` | Stores community information |
| `community_members` | Manages community memberships |
| `community_messages` | Stores community chat messages |
| `notifications` | Stores user notifications |

Supabase Storage is used for profile image uploads through the `avatars` bucket.

## Project Structure

```text
Room-mate/
├── public/
│   ├── favicon.svg
│   ├── icons.svg
│   └── videos/
│
├── src/
│   ├── components/
│   │   ├── animations/
│   │   ├── auth/
│   │   ├── intro/
│   │   ├── layout/
│   │   └── ui/
│   │
│   ├── hooks/
│   │   └── useLenis.ts
│   │
│   ├── lib/
│   │   ├── supabase.ts
│   │   ├── matching.ts
│   │   ├── passwordSecurity.ts
│   │   ├── rateLimiter.ts
│   │   └── utils.ts
│   │
│   ├── pages/
│   │   ├── auth/
│   │   ├── dashboard/
│   │   ├── discovery/
│   │   ├── messaging/
│   │   ├── activities/
│   │   ├── communities/
│   │   ├── connections/
│   │   ├── notifications/
│   │   ├── onboarding/
│   │   ├── profile/
│   │   └── settings/
│   │
│   ├── stores/
│   │   ├── authStore.ts
│   │   ├── profileStore.ts
│   │   ├── uiStore.ts
│   │   ├── chatStore.ts
│   │   ├── connectionStore.ts
│   │   ├── communityStore.ts
│   │   ├── activityStore.ts
│   │   └── notificationStore.ts
│   │
│   ├── styles/
│   │   └── globals.css
│   │
│   ├── types/
│   │   └── index.ts
│   │
│   ├── App.tsx
│   └── main.tsx
│
├── supabase/
│   └── schema.sql
│
├── .env.example
├── .oxlintrc.json
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm 9 or later
- A Supabase account

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Room-mate
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Configure the Database

1. Open your Supabase project.
2. Navigate to the SQL Editor.
3. Open `supabase/schema.sql` from the project.
4. Execute the SQL script to create the required database tables, policies, and indexes.

### 5. Start the Development Server

```bash
npm run dev
```

Open the local development URL displayed in the terminal.

### 6. Build for Production

```bash
npm run build
```

The production build is generated in the `dist/` directory.

To preview the production build locally:

```bash
npm run preview
```

### 7. Run Linting

```bash
npm run lint
```

## Security

- Supabase Auth handles user authentication.
- Row Level Security policies are configured through the database schema.
- Client-side rate limiting helps restrict repeated failed login attempts.
- Password validation checks password strength.
- Environment variables are used for Supabase project configuration.

## Responsive Design

RoomSync is designed to work across desktop, tablet, and mobile screens.

- **Desktop:** Sidebar navigation, profile discovery grid, and dashboard layout.
- **Tablet:** Collapsible navigation and adjusted profile grids.
- **Mobile:** Bottom navigation, single-column discovery, and swipe-based profile browsing.

## Deployment

The application can be deployed using platforms such as Vercel, Netlify, or Cloudflare Pages.

| Setting | Value |
|---|---|
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Environment Variables | `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` |

Configure the environment variables in the hosting platform before deploying.

## License

MIT License.