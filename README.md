# FillVoice

**Speak it. We’ll fill it.**

FillVoice is an inclusive scholarship-application assistant for students in India. It turns a natural spoken or typed introduction into individual application details, notices what is still missing, and asks for just one detail at a time.

## The problem

Scholarship forms can be long, intimidating, and hard to complete when every detail has to be entered manually. Students may know their information but not know where each answer belongs, and language or microphone barriers can make form-filling even harder.

## The solution

Tell FillVoice what you know in your own words. Its local, deterministic extraction rules map details such as a name, city, college, course, and study year to their matching fields. It then identifies the next unanswered required field, accepts a spoken or typed answer, and lets students correct details naturally before review.

## Features

- Extracts structured application fields from English, simple Indian English, and common Hinglish phrases.
- Supports information in natural sentence order, partial answers, and corrections such as “Actually, my family income is four lakh, not three lakh.”
- Asks one missing-field question at a time and accepts typed answers if speech input is unavailable.
- Uses the browser-native Web Speech API and speech synthesis where supported, with English (India) as the recognition language. Speech handling follows the browser’s own implementation and privacy settings.
- Includes a prominent **Run Demo** action that fills the exact sample introduction, including Arya Rinke, Nagpur, Cummins College, B.Tech Electronics and Telecommunication Engineering, and Final Year, then asks for the phone number, income, and category one at a time.
- Validates Indian mobile numbers and normalizes common income amounts into Indian rupee formatting.
- Shows an editable review and confirmation state after all required fields are complete.
- Runs locally with no account, API key, or external AI service.

## Tech stack

- React 19 + TypeScript
- Vite
- Lucide React icons
- Browser Web Speech API (optional; typing works without it)
- Docker Compose + Nginx for containerized deployment

## Install and run locally

Requirements: Node.js 20.19+ (Node 24 recommended) and pnpm.

```bash
pnpm install
pnpm dev
```

Open `http://localhost:3000`.

To create the production static bundle:

```bash
pnpm build
```

To run the parser test suite:

```bash
pnpm test
```

## Run with Docker

Docker and the Docker Compose plugin are required.

```bash
docker compose up --build
```

Then open `http://localhost:3000`. Compose builds the Vite production bundle and serves the actual FillVoice app through Nginx on port 3000. Stop it with `Ctrl+C` (or `docker compose down` in a local terminal).

## Voice and Demo Mode

Choose **Start speaking** and grant microphone access when prompted. FillVoice uses the browser’s built-in `SpeechRecognition`/`webkitSpeechRecognition` with English (India) as the default language, then maps recognized text into structured fields locally. Speech processing is provided by the browser and may vary by browser and device. Press the speaker button beside the current question to hear the bilingual question using browser `SpeechSynthesis`.

If speech recognition is unsupported, permission is declined, or a microphone is missing, a clear status message appears and the typed-answer box remains available. Choose **Run Demo** to populate the sample details and reveal the first missing-field question without a microphone.

## No secrets required

The core app makes no API requests and reads no environment variables. `.env.example` is included to make that explicit; FillVoice starts without an `.env` file and without OpenAI, Gemini, Google, or other credentials.

## Project structure

```text
src/
  App.tsx
  main.tsx
  types.ts
  styles.css
  components/
    ApplicationForm.tsx
    DemoMode.tsx
    FieldCard.tsx
    MissingFieldQuestion.tsx
    ReviewSection.tsx
    VoiceAssistant.tsx
  lib/
    extract-fields.ts
    speech.ts
 tests/
  extract-fields.test.ts
index.html
vite.config.ts
Dockerfile
docker-compose.yml
nginx.conf
```

- **Continuous Voice Conversation** — Start the conversation once and FillVoice automatically listens, understands the response, updates the application, and asks for the next missing field.
- **Natural Voice Corrections** — Users can correct previously entered information naturally, such as changing an incorrect family-income value.
- **Scholarship Matching** — After completing the application, FillVoice can surface potentially relevant scholarship opportunities based on the collected profile information.
- **Voice Scholarship Q&A** — Users can ask questions about matched scholarships using voice and get contextual answers based on the available scholarship information.

## Privacy note

The prototype keeps application details in React memory for the current browser session and does not send form data to a backend. Reloading or starting over clears the session data. Speech recognition is performed by the browser, so microphone and transcript handling follow that browser’s privacy settings. Typing is always available as an alternative.
