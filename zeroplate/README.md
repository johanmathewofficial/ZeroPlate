# ZeroPlate - Food Donation & Rescue Platform

ZeroPlate is a full-stack, mobile-responsive web application designed to reduce food waste in Kerala, India. It connects food donors with consumers in real-time using SMS notifications and AI-driven matching.

## Tech Stack
- Next.js 15 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- shadcn/ui
- Firebase (Auth, Firestore, Storage, Admin SDK)
- Google Maps JavaScript API
- Twilio API
- Gemini API (AI Nutrition Match)
- React Hook Form + Zod

## Getting Started

### 1. Prerequisites
Ensure you have Node.js 18+ installed.

### 2. Environment Variables
Create a `.env` or `.env.local` file in the root directory by copying `.env.example`:
```bash
cp .env.example .env.local
```
Fill in the actual API keys from your Firebase, Google Maps, Twilio, and Google Gemini consoles. Set an `ADMIN_PASSWORD` of your choosing.

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Features
- **Role-based Auth:** Distinct Donor and Consumer roles.
- **Location-based Discovery:** Google Maps integration with Haversine distance calculations.
- **Instant SMS Alerts:** Twilio integration alerts consumers within 5km of a new donation.
- **AI Matching:** Gemini 2.5 Flash analyzes dietary preferences to recommend the best food.
- **Real-time Chat:** Firebase `onSnapshot` powered messaging.
- **Gamified Leaderboard:** Tracking donor streaks, total kg, and badges.
- **Admin Panel:** Password-protected dashboard for monitoring platform activity.
