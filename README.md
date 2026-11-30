# ASHA Voice Record

A voice-first assistant that helps ASHA and Anganwadi workers create digital health records by speaking, in Marathi, Hindi or English.

## Problem

ASHA workers spend more time writing records than caring for people. A ten-minute home visit can take much longer to document in registers and mobile forms. Details like blood pressure, pregnancy stage and iron tablet use are recorded late, incompletely or wrongly.

## Solution

The worker speaks, and the app asks one question at a time:

1. Name
2. Gender
3. Age
4. Pregnancy status (females only), then pregnancy months if yes
5. Blood pressure
6. Visit type
7. Follow-up needed and date
8. Notes

The app reads the record back, and it is saved only after the worker confirms by voice or button.

## Features

- Voice input in Marathi, Hindi and English, including mixed language
- Guided question flow that skips pregnancy questions for male patients
- Spoken number understanding, for example "150 over 100"
- Live transcript and record preview while speaking
- Review screen with edit for each field
- Warning banner when blood pressure crosses a configurable limit, for review by a healthcare professional
- Offline storage with a queued sync
- Dashboard with visits, pending follow-ups, missed visits, and daily and weekly summaries

The app never diagnoses or suggests medicines.

## Tech stack

React, TypeScript, Vite, Web Speech API (recognition and synthesis), local storage, Vitest

## Run locally

    git clone https://github.com/Rohit2-ai/ASHA-Recorder.git
    cd ASHA-Recorder
    npm install
    npm run dev

Open http://localhost:5173 in Google Chrome and allow microphone access.

## Test and build

    npm run test
    npm run build

## Privacy

All health data stays on the device in this prototype. No API keys or secrets are used.

## Team

Built for the Scaler Build for Bharat hackathon with Wispr Flow.
