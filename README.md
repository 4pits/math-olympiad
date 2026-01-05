# MathOlympus 🏆

A competitive math practice app for students in Grades 3-6, featuring AI-generated questions at Math Kangaroo, MOEMS, and AMC 8 difficulty levels.

**Live Demo**: [https://math-olympiad-821458201951.us-central1.run.app](https://math-olympiad-821458201951.us-central1.run.app)

![MathOlympus Screenshot](https://via.placeholder.com/800x400?text=MathOlympus+App)

## Features

### 🎯 Grade-Appropriate Questions
- **Grades 3-4**: Math Kangaroo & MOEMS level problems
- **Grades 5-6**: AMC 8 & IMC competition-level problems
- AI-generated questions using Google Gemini API

### 📚 Practice & Timed Modes
- **Practice Mode**: Auto-shows explanations after each answer for learning
- **Timed Mode**: Race against the clock with bonus stars

### 👤 User Progress Tracking
- Google Sign-In authentication
- Persistent login sessions
- Personal dashboard showing:
  - Average score
  - Questions completed
  - Progress through 50 sets
  - Recent activity

### 🛡️ Admin Dashboard
- View all user activity
- Track sessions and questions attempted
- Filter by grade level
- Search users

## Tech Stack

- **Frontend**: React, TypeScript, Vite
- **Styling**: Tailwind CSS
- **AI**: Google Gemini API
- **Auth**: Google OAuth 2.0
- **Hosting**: Google Cloud Run

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/4pits/math-olympiad.git
cd math-olympiad

# Install dependencies
npm install
cd server && npm install && cd ..

# Create environment file
echo "GEMINI_API_KEY=your_api_key_here" > .env
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Production Build

```bash
npm run build
```

## Deployment

### Docker

```bash
docker build -t math-olympiad .
docker run -p 3000:3000 -e GEMINI_API_KEY=your_key math-olympiad
```

### Google Cloud Run

```bash
# Build and push image
gcloud builds submit --tag gcr.io/YOUR_PROJECT/math-olympiad

# Deploy
gcloud run deploy math-olympiad \
  --image gcr.io/YOUR_PROJECT/math-olympiad \
  --platform managed \
  --region us-central1 \
  --port 3000 \
  --allow-unauthenticated \
  --set-env-vars GEMINI_API_KEY=your_key
```

## Configuration

### Admin Access

Edit `components/AdminDashboard.tsx` to add admin emails:

```typescript
const ADMIN_EMAILS = [
  'your-email@gmail.com',
  'another-admin@example.com'
];
```

### Questions Per Set

Edit `components/QuizMode.tsx` line 37:

```typescript
await generateQuestionsForSet(set.id, 20, config.topic, config.gradeLevel)
//                                    ^^ change this number
```

## Project Structure

```
├── App.tsx                 # Main application component
├── components/
│   ├── AdminDashboard.tsx  # Admin user monitoring
│   ├── Dashboard.tsx       # Main quiz selection grid
│   ├── GradeLevelSelector.tsx
│   ├── Header.tsx          # Navigation & user info
│   ├── LoginRequiredModal.tsx
│   ├── QuizMode.tsx        # Quiz gameplay logic
│   └── UserDashboard.tsx   # User progress stats
├── services/
│   └── gemini.ts           # AI question generation
├── types.ts                # TypeScript definitions
└── server/
    └── server.js           # Express API proxy
```

## License

MIT

## Author

Built with ❤️ by CentralParkAI
