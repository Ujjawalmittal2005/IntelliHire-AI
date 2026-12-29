# IntelliHire-AI

Practice a technical interview for a chosen job role, type or dictate answers, and review feedback from Gemini. The app saves each graded answer in MongoDB. After the final submission, it shows the total percentage and generates a PDF with a question-by-question review.

**Local development guide** · [Backend setup and API](backend/README.md) · [Scoring](#how-scoring-works) · [Troubleshooting](#troubleshooting)

## Run locally

Use two terminals, both starting in the project root. These commands use PowerShell. The development environment uses Node.js 22.15.1 and npm 10.9.2. Install MongoDB locally or use a MongoDB connection URI. Live interviews require a Gemini project with available quota.

| Component | Local address | Main dependencies |
| --- | --- | --- |
| Browser app | [localhost:3000](http://localhost:3000) | React 18, React Router, Tailwind CSS, Axios |
| API | [localhost:3001/api/health](http://localhost:3001/api/health) | Express, Mongoose, Google Generative AI SDK |
| Voice, video and PDF | Browser | Web Speech API, MediaPipe, jsPDF |

### 1. Start the backend

On a fresh checkout, follow [Backend configuration](backend/README.md#configuration) first. It covers the database, Gemini credentials and deployment manifest. Keep existing local configuration files when restarting a configured workspace.

```powershell
Set-Location backend
npm.cmd ci
$env:PORT = "3001"
npm.cmd start
```

Use `npm.cmd ci` for a clean dependency install. Skip it on routine restarts when dependencies are already installed. The port override lasts for the current terminal. Setting `PORT=3001` in `backend/.env` also works.

### 2. Start the frontend

In the second terminal, set this line in `frontend/.env`. Create the file if missing.

```dotenv
REACT_APP_API_URL=http://localhost:3001/api
```

```powershell
Set-Location frontend
npm.cmd ci
npm.cmd start
```

Open [the app](http://localhost:3000). The API URL must include `/api`. Without an override, the API and React development server both default to port 3000. Restart the affected process after editing an environment file. Keep API keys and database credentials out of `frontend/.env` because React embeds its configuration in the browser bundle.

### 3. Verify the installation

From another PowerShell terminal, check the API process.

```powershell
Invoke-RestMethod http://localhost:3001/api/health
```

Look for `success = True` and a separate MongoDB connection confirmation in the backend terminal. The health endpoint only confirms that Express responds. Follow the [backend checks](backend/README.md#verify-the-setup) to verify the configuration. A live interview consumes Gemini requests.

## Use the app

### Practice on your own

1. Open [Start interview](http://localhost:3000/interview). Enter your name, email, target role and difficulty.
2. The server chooses 15 to 20 questions. Read the first prompt or use **Read Question Aloud**.
3. Type an answer or use **Record**, speak, then select **Stop**. Review the transcript before submitting. Voice support depends on the browser and microphone permissions.
4. Select **Submit Answer**. Wait for the evaluation and save confirmation. When scoring fails, stay on the page to keep your draft.
5. Review the marks and comments. Select **Next Question** when ready. Stopping a recording does not submit the answer.
6. Submit the last answer to see the final percentage. Use **Download PDF** to save another copy or **View Detailed Report** to read the review in the browser.

Keep the guest interview tab open. Refreshing it can discard the current draft and session context. Save the PDF before leaving the completion screen to retain your submitted answers.

### Run an assigned interview

| User | Where to go | What to do |
| --- | --- | --- |
| Admin | [Admin login](http://localhost:3000/admin-login) → [Dashboard](http://localhost:3000/admin/dashboard) | Create a session, configure the role and skills, copy the access code and review progress. |
| Candidate | [Candidate login](http://localhost:3000/candidate-login) → [Dashboard](http://localhost:3000/candidate/dashboard) | Register or sign in, redeem the access code and open the assigned interview. |
| Candidate | [Profile](http://localhost:3000/candidate/profile) · [Reports](http://localhost:3000/candidate/reports) | Manage profile details and browse available report records. |

Admin sessions accept 3 to 20 questions and a configured duration of 5 to 180 minutes. Defaults are 10 questions and 30 minutes. The code expires after seven days and binds to the first candidate who redeems it. The stored duration is session metadata. The interview page does not enforce a countdown for it.

An assigned candidate can reopen an unexpired session at `/interview?session=<sessionId>`. The app restores saved answers and resumes at the first unanswered question. An unsent draft is local to the page. See [local test accounts](backend/README.md#local-test-accounts) for admin setup.

### Camera and tab monitoring

The camera option uses MediaPipe to estimate face presence, eye contact, engagement and posture. While monitoring is active, ten seconds of missing face detection, missing eye contact or another person in view can end an interview. The page also ends an active interview on the third tab switch, independently of camera use.

Camera estimates can be wrong. They do not contribute to technical marks. Use a stable camera position and good lighting. Switching to another tab to troubleshoot can count as a tab switch.

## How scoring works

Gemini evaluates each answer against the current question, job role and difficulty. It identifies required concepts, assigns each a weight from 1 to 10, and gives each 0 to 100 percent credit with an explanation. The backend validates those values and calculates the mark.

```text
weighted credit = sum(weight × credit) / sum(weight)
question mark   = round(weighted credit), from 0 through 100 inclusive
test percentage = 100 × sum(question marks) / (100 × graded question count)
```

For example, two requirements with weights 2 and 3 and credits of 80% and 40% earn **56 marks**. A missing concept loses credit according to its importance. The rubric asks Gemini to accept equivalent solutions and concise answers, ignoring grammar, length and repetition.

- **Claim accuracy** describes how accurate the relevant claims were.
- **Coverage** describes how much of the requested task the candidate attempted.
- **Feedback** explains each requirement, the evidence, the credit awarded and what to improve.

Neither diagnostic percentage adds bonus points. The model generates the criteria during evaluation, so equivalent answers can receive different marks. The system has no published human-calibrated fairness benchmark. Treat marks as practice feedback and review consequential decisions with a person.

## Final report

The browser generates a multi-page A4 PDF after the last answer is saved. It includes the candidate, role, difficulty, date, total marks, percentage, per-question score bars, average accuracy and coverage, and a detailed review of each submitted answer. When marks differ it also identifies the highest and lowest marks and a question to review first.

For marks of 78, 56, 91, 43 and 87, the report shows **355 / 500 = 71%**. Each question carries 100 marks. Zero credit on every requirement earns 0, and full credit on every requirement earns 100.

The detailed route is `/interview/:interviewId/report`. A report opened from the completion screen includes the answers held in the browser. The API's generated report omits raw answer text. The candidate reports list reads separately stored report records, so it may not list every completed interview.

## Project map

| Path | Responsibility |
| --- | --- |
| [frontend/src/App.js](frontend/src/App.js) | Browser routes and authentication providers |
| [CandidateInterview.js](frontend/src/pages/CandidateInterview.js) | Interview state, speech, monitoring, submission and completion |
| [api.js](frontend/src/services/api.js) | Axios client and interview requests |
| [mediapipe.service.js](frontend/src/services/mediapipe.service.js) | Camera processing and behaviour estimates |
| [interviewReport.js](frontend/src/services/interviewReport.js) | Percentage calculation and PDF layout |
| [InterviewReport.js](frontend/src/pages/InterviewReport.js) | On-screen report and download |
| [backend/server.js](backend/server.js) | Express setup, CORS and routes |
| [interview.controller.js](backend/controllers/interview.controller.js) | Session access, question order and saving answers |
| [gemini.adapter.js](backend/services/providers/gemini.adapter.js) | Generation and grading prompts |
| [scoring.service.js](backend/services/scoring.service.js) | Rubric validation and weighted marks |

## Tests and build

Run these commands from the repository root with dependencies installed. The automated tests use sample data and do not require live Gemini calls.

```powershell
node backend/services/scoring.test.js
node backend/services/auth.test.js
Set-Location frontend
npm.cmd test -- --watch=false --runInBand CandidateInterview.test.js interviewReport.test.js
npm.cmd run build
```

The tests cover mark boundaries, partial credit, report averages, retrying a failed answer, manual progression, resumed answers and multi-page PDF content. The production React build goes to `frontend/build`. Starting the API is a separate step.

## Troubleshooting

| Symptom | What to check |
| --- | --- |
| React asks to use another port | Keep React on 3000 and the API on 3001. Check both environment files and restart the servers. |
| API health succeeds but answers fail | Check MongoDB connectivity, deployment configuration, Gemini model access and quota. |
| “Scoring is temporarily unavailable” | Stay on the question. The API could not obtain a valid evaluation. Repeated clicks can produce multiple alerts. See [scoring failures](backend/README.md#scoring-failures). |
| Recording is unavailable | Allow microphone access or type the answer. Stop recording before submitting. |
| Camera does not start | Check permission, camera availability and browser support. Try the local address or an HTTPS deployment. |
| PDF did not download | Allow downloads for the site and select **Download PDF** on the completion screen. |
| Candidate and admin sessions conflict | Use separate browser profiles. Both authentication contexts set the same Axios authorization header. |

## Data and deployment

The backend sends interview content to Gemini and saves candidate details, answers, evaluations and available behaviour metrics in MongoDB. Downloaded reports may contain private answers. Use sample data for development and keep reports, environment files and signed manifests private.

This project is designed for local practice. Review the [authentication and deployment limitations](backend/README.md#deployment-limitations) before exposing it to other users.
