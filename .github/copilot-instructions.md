# IntelliHire-AI — Frontend Development Guidelines

## Project Overview
React frontend for an AI-based Interview Bot with a guest interview flow and a Candidate portal. Recruiters manage assigned interviews from the admin dashboard.
- **Frontend**: React.js + TailwindCSS + Chart.js
- **Backend**: Express, MongoDB and Gemini

## Tech Stack
- Frontend runs on port 3000
- API calls go through `src/services/api.js`, configured via `REACT_APP_API_URL`
- Local API runs on port 3001

## Project Structure
- `/frontend` - React.js application
- /backend - Express API

## Development Rules
- Never hardcode API keys or credentials — `REACT_APP_*` values ship in the public bundle
- No OAuth / service-account credential files in the repo
- Keep all API access behind `src/services/api.js` rather than scattering base URLs
- Follow RESTful API conventions when adding calls
- Implement error handling for all API calls
- Use async/await for all asynchronous operations
