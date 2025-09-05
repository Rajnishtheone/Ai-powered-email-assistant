# AI-Powered Communication Assistant

This repository contains an end-to-end prototype for an AI-powered support email assistant.

Features:
- Filter support-related emails by keywords
- Sentiment analysis & urgency detection
- Information extraction (phone, alternate email)
- Draft AI responses using OpenAI (configurable)
- Simple React dashboard to review emails, edit responses, and mark resolved

## Quickstart (local)

### Prerequisites
- Node.js 18+ and npm
- (Optional) OpenAI API key

### Backend
```bash
cd backend
cp .env.example .env
# set OPENAI_API_KEY in .env if you want real AI replies
npm install
npm run seed     # seeds backend/src/db/db.json with sample emails from uploaded CSV
npm start
```

Backend will run at http://localhost:4000

### Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend will run at http://localhost:5173 (Vite default)

### Docker (optional)
```bash
docker-compose up --build
```

## Notes for submission
- Include a short demo video showing: filtering, sentiment labels, auto-draft responses, editing a response, marking resolved.
- Provide non-AI architecture doc (short) as requested in the hackathon.
# Ai-powered-email-assistant
