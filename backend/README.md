# IntelliHire-AI API

Express serves the React app's interview requests on `http://localhost:3001/api`. MongoDB stores sessions and graded answers. Gemini generates technical questions and evaluates responses. The browser handles recording, text-to-speech, camera analysis and PDF creation.

[Project guide](../README.md) · [Configuration](#configuration) · [Verify the setup](#verify-the-setup) · [API reference](#api-reference) · [Scoring failures](#scoring-failures)

## Configuration

Run the following commands from `backend/` in PowerShell. Use Node.js 22 and npm. For a clean install, run `npm.cmd ci`. Keep an existing working `.env` and `.deploy/manifest.json`. The steps below describe a fresh setup.

### 1. Set the environment

Create `backend/.env` with the following settings. Replace every placeholder with your own value. The repository's `.env.example` includes legacy variable names and does not supply all live integration settings.

```dotenv
PORT=3001
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ai-interview-bot
JWT_SECRET=<unique-random-auth-secret>
JWT_EXPIRES_IN=7d
PROVIDER=gemini
SECRET_SOURCE=vault
VAULT_PREFIX=VAULT
VAULT__gemini__apiKey=<your-gemini-api-key>
VAULT__gemini__model=<model-id-enabled-for-your-project>
DEPLOY_SECRET=<separate-random-deployment-secret>
INTEGRATIONS_ENABLED=1
```

Use a local MongoDB instance or substitute your own connection string. To generate a random value locally, run the following command separately for each secret. Keep the output private.

```powershell
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

| Setting | Runtime behaviour |
| --- | --- |
| `PORT` | Express defaults to 3000. Use 3001 here to leave 3000 for React. |
| `MONGODB_URI` | The listener can start without a database. Saving, resuming and grading interviews require a working connection. |
| `JWT_SECRET` | Used by the token helper, password hashing and stored access-code encryption. Changing it affects existing logins and codes. |
| `JWT_EXPIRES_IN` | Sets the signed session lifetime. Read [deployment limitations](#deployment-limitations) before relying on expiry. |
| `SECRET_SOURCE` and `VAULT_PREFIX` | The resolver reads namespaced environment variables. The default prefix is `VAULT`. No separate vault server is required. |
| `VAULT__gemini__apiKey` and `VAULT__gemini__model` | Use double underscores and preserve case. The resolver ignores flat `GEMINI_API_KEY` and `GEMINI_MODEL` values. Choose a model accessible to your Gemini project. |
| `DEPLOY_SECRET` | Must match the secret used to sign the local deployment manifest. |
| `INTEGRATIONS_ENABLED` | The literal value `1` enables the integration switch when the manifest verifies. |
| `FEATURE_AIQUESTIONGENERATION` and `FEATURE_AIANSWERSCORING` | Optional overrides. Either set to `false` disables that operation. |

The frontend uses `REACT_APP_API_URL=http://localhost:3001/api` in `frontend/.env`. The API permits browser origins on localhost ports 3000, 3001 and 3002. For hosted deployments, set `FRONTEND_URL` on the API to the frontend origin, such as `https://interview.example.com`, without a path. Set `REACT_APP_API_URL` at frontend build time to the hosted API URL including `/api`. See [server.js](server.js) for the CORS configuration.

### 2. Prepare the deployment manifest

For an environment authorized to make live provider requests, copy the template once. Keep the service identifier and set the manifest tier to `production` for live integrations. The manifest tier and `NODE_ENV` are distinct settings. The signer reads its secret from the process environment, so the command below loads `.env` explicitly.

```powershell
if (-not (Test-Path .deploy/manifest.json)) {
    Copy-Item .deploy/manifest.example.json .deploy/manifest.json
}
node -r dotenv/config -e "if (!process.env.DEPLOY_SECRET) throw Error('Set DEPLOY_SECRET first'); require('./scripts/sign-manifest.js')"
```

Re-sign after changing the deployment secret, service or tier. Restart the API after changing the manifest or credentials. Keep `.env` and `.deploy/manifest.json` out of source control. The runtime caches its manifest decision for the life of the process.

With a missing or invalid manifest the app stays in sandbox mode. The UI and health route can still load. Guest generation and Gemini answer scoring require live integrations. Redeeming an admin session can fall back to local questions if generation fails, but live grading is still required.

### 3. Start Express

```powershell
npm.cmd start
```

Use `npm.cmd run dev` for nodemon during development. Start React separately using the [project instructions](../README.md#run-locally).

## Verify the setup

In a second PowerShell terminal inside `backend/`, run these checks.

```powershell
Invoke-RestMethod http://localhost:3001/api/health
node -r dotenv/config -e "const f=require('./config/features'); const g=require('./config/secrets').gemini(); console.log({live:require('./config/runtime').isLive(),generation:f.enabled('aiQuestionGeneration'),scoring:f.enabled('aiAnswerScoring'),keyPresent:Boolean(g.apiKey),model:g.model})"
node services/scoring.test.js
node services/auth.test.js
```

1. Look for a successful HTTP response and a MongoDB connection confirmation in the server log.
2. Expect `live`, `generation`, `scoring` and `keyPresent` to be true for a configured live environment. The check prints the model identifier and keeps the key private.
3. The local scoring tests exercise the math, validation and report summaries. They do not call Gemini.
4. For an end-to-end check, start a practice interview with sample data and submit one answer. Confirm feedback, **Answer saved** and **Next Question**. This writes to MongoDB and uses provider quota.

The startup banner lists declared capabilities. `npm.cmd run verify` currently contains placeholder checks. Neither proves the database, credentials, model or quota are usable.

## Local test accounts

On an isolated development database, `node scripts/seed-users.js` creates a demo admin and candidate when their email addresses are absent. Set DEV_ADMIN_EMAIL, DEV_ADMIN_PASSWORD, DEV_CANDIDATE_EMAIL and DEV_CANDIDATE_PASSWORD privately in the backend environment. Review [the seed script](scripts/seed-users.js) and confirm the target database before running it. Clear the demo settings after use. It leaves matching accounts unchanged. Avoid seeding a shared or production database.

Use `/admin-login` for the admin and `/candidate-login` for candidates. Use separate browser profiles when testing both roles. Candidates can also register from the login page. The candidate portal uses `/api/candidate/login`.

## API reference

All paths below are relative to `/api`. Send JSON unless an endpoint specifies multipart data. For authenticated requests, set `Authorization: Bearer <token>`. A typical success response wraps its payload in `{ "success": true, "data": ... }`. Error responses usually contain `success: false` and a message.

### Interview lifecycle

| Method and path | Purpose |
| --- | --- |
| `GET /health` | Express liveness and timestamp |
| `POST /interview/start` | Start guest practice and return the first question |
| `POST /interview/admin/sessions` | Create an interview and return an access code. Requires an admin token. |
| `GET /interview/admin/sessions` | List sessions for the admin, including status, expiry and current average |
| `POST /interview/redeem` | Redeem an access code with a signed-in candidate account |
| `GET /interview/session/:id` | Restore the assigned candidate's session, saved answers and next prompt |
| `POST /interview/:id/answer` | Evaluate and save the current answer. Assigned sessions require the matching candidate. |
| `GET /interview/:id/report` | Build a summary from saved grades or return an existing report record |
| `GET /interview/candidate/:candidateId/reports` | List separately stored report records for a candidate |
| `GET /interview/report/:id` | Resolve a report record ID to the associated interview report |
| `GET /interview/:id/status` | Returns the authenticated interview status. |

### Example guest interview

The following example makes live requests and creates a session. Run it only when you intend to use provider quota. To continue the same session, retain `$session.interviewId`.

```powershell
$api = "http://localhost:3001/api"
$details = @{
    candidateName = "Example Candidate"
    candidateEmail = "candidate@example.test"
    jobRole = "Frontend Developer"
    difficulty = "medium"
}
$start = Invoke-RestMethod -Method Post -Uri "$api/interview/start" -ContentType "application/json" -Body ($details | ConvertTo-Json)
$session = $start.data
$session.question
$answer = @{
    questionNumber = $session.questionNumber
    textAnswer = Read-Host "Your answer"
}
$result = Invoke-RestMethod -Method Post -Uri "$api/interview/$($session.interviewId)/answer" -ContentType "application/json" -Headers @{ Authorization = "Bearer $($session.guestToken)" } -Body ($answer | ConvertTo-Json)
$result.data.evaluation
$result.data.nextQuestion
```

The browser keeps the guest token in session storage. Send it as a bearer token for guest answers, reports and status. The first response includes `interviewId`, `totalQuestions`, `questionNumber` and `question`. A guest interview requests 15 to 20 questions. Difficulty options in the UI are `easy`, `medium` and `hard`.

The answer endpoint expects a positive integer `questionNumber` and nonblank `textAnswer`. Optional camera fields are `engagementScore`, `confidenceScore`, `eyeContactPercent`, `postureScore` and `overallBehaviorScore`. The response includes `evaluation`, `questionNumber`, `hasMoreQuestions`, `interviewCompleted`, `nextQuestion` and `questionsRemaining`.

### Assigned sessions

Example body for `POST /interview/admin/sessions`:

```json
{
  "jobRole": "Frontend Developer",
  "jobDescription": "Build accessible web interfaces",
  "requiredSkills": ["JavaScript", "React"],
  "experienceLevel": "mid",
  "difficulty": "medium",
  "numberOfQuestions": 10,
  "durationMinutes": 30
}
```

The API limits question counts to 3–20 and duration settings to 5–180 minutes. Session codes contain ten hexadecimal characters and expire after seven days. Redeem using `{ "accessCode": "<code>" }`. The first redemption assigns the session to the candidate. Use the returned interview ID with `GET /interview/session/:id` to recover progress.

### Other route groups

| Prefix | Routes |
| --- | --- |
| `/auth` | `POST /register`, `POST /login`, `POST /admin-login`, `GET /me` |
| `/candidate` | `POST /register`, `POST /login`, `GET /:email`, `GET /:candidateId/interviews`, `PUT /profile`, `POST /resume` |
| `/scheduling` | `GET /available-slots`, `POST /schedule`, `PUT /:id/reschedule`, `POST /:id/send-reminder`, `GET /scheduled`, `DELETE /:id` |
| `/jobs` | `GET /recommendations`, `POST /recommendations/:candidateId`, `POST /match-score`, `POST /generate-description` |
| `/insights` | `GET /overview`, `GET /performance-trends`, `GET /job-role-comparison`, `GET /conversion-rate`, `GET /candidate-analytics/:candidateId` |

Resume uploads use multipart field `resume` for PDF or DOCX files. Some secondary routes return demo data or placeholders. For example, the candidate interview-history endpoint currently returns an empty list.

## Evaluation and persistence

1. [Interview controller](controllers/interview.controller.js) loads the stored prompt, checks the session owner where required, and verifies that the answer targets the first unanswered question.
2. [Gemini adapter](services/providers/gemini.adapter.js) requests a rubric with up to ten requirements. Each includes a weight, credit percentage and reason. The response also includes claim accuracy, coverage and feedback.
3. [Scoring service](services/scoring.service.js) validates the rubric, rounds the weighted average once and returns a mark from 0 to 100 inclusive. Camera metrics are recorded separately. See the [worked scoring example](../README.md#how-scoring-works).
4. The controller prepares the next question. If the stored sequence runs out, it requests an adaptive question before saving.
5. A conditional MongoDB update checks the current answer count and session status before appending the answer. Concurrent duplicate submissions cannot both append at the same position. The final update marks the session completed.
6. [Report builder](services/reportGenerator.service.js) calculates averages from saved grades and omits raw answer text. [Browser PDF generation](../frontend/src/services/interviewReport.js) can include answers from the active interview or the authenticated session history. The API does not serve a generated PDF file.

## Scoring failures

| Signal | Meaning and next step |
| --- | --- |
| `400` | Check role, access-code format, question number and answer text for the operation. |
| `401` or `403` | Verify the signed-in account, bearer token and session assignment. |
| `404` | Check the interview or report ID, code expiry, assignment and MongoDB connectivity. |
| `409` | The submitted question is no longer active. Check for an already saved answer or a second open tab. |
| `429` during redemption | Too many code attempts. Wait 15 minutes before retrying. |
| `503` during answer submission | The scorer failed or returned an invalid rubric. The server does not save a guessed mark. Keep the draft open. |
| `500` during generation or saving | Inspect backend logs and confirm model access, database connectivity and provider availability. |

A Gemini quota error can surface as a generic `503` in the UI. Check provider usage, the project associated with the key and the model's quota window. Repeated submissions can create repeated alerts. For a daily project quota, wait for the reset or use a project with available quota. Changing keys within the same exhausted project may have no effect.

When replacing credentials, update `VAULT__gemini__apiKey` privately, restart the backend and verify using sample data. Keep credentials out of screenshots, issue reports and logs.

## Deployment limitations

Signed sessions expire and are scoped to a role. Candidate registration and login use bcrypt for new passwords. Legacy password hashes require the original secret for migration on login. A changed secret invalidates existing sessions and can prevent old accounts from signing in. Set up a fresh test account and a new admin in an isolated database when changing environments. Scheduling and insights require administrator access. The server rate limits login and interview requests per IP in memory. Monitor provider quotas separately and review access controls before handling real applicant data.

Review CORS, retention of interview answers, resume handling, third-party processing and browser monitoring with whoever operates the service. Use human review for decisions that affect candidates.
