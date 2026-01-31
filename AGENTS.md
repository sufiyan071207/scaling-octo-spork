# Deployment Instructions for ShortsAuto

This project is a React + Firebase application designed to automate movie clipping and YouTube Shorts publishing.

## Prerequisites

1.  **Node.js 18+**
2.  **Firebase CLI**: `npm install -g firebase-tools`
3.  **Google Cloud Project** with Billing enabled.

## Environment Setup

### 1. Firebase Project

1.  Create a project at [console.firebase.google.com](https://console.firebase.google.com/).
2.  Enable **Authentication** (Google Provider).
3.  Enable **Firestore Database**.
4.  Enable **Storage**.
5.  Enable **Functions** (requires Blaze plan).
6.  Enable **Google Cloud Speech-to-Text API** in Google Cloud Console.
7.  Enable **YouTube Data API v3** in Google Cloud Console.

### 2. Local Configuration

1.  Login to Firebase: `firebase login`.
2.  Select your project: `firebase use --add`.
3.  Create a `.env` file in the root directory with your Firebase config keys:
    ```
    VITE_FIREBASE_API_KEY=...
    VITE_FIREBASE_AUTH_DOMAIN=...
    VITE_FIREBASE_PROJECT_ID=...
    VITE_FIREBASE_STORAGE_BUCKET=...
    VITE_FIREBASE_MESSAGING_SENDER_ID=...
    VITE_FIREBASE_APP_ID=...
    ```

### 3. Backend Configuration

1.  Create `functions/.env` for Cloud Functions environment variables:
    ```
    CLIENT_ID=your_google_oauth_client_id
    CLIENT_SECRET=your_google_oauth_client_secret
    REDIRECT_URL=your_oauth_redirect_url
    ```

## Deployment

### Manual Deployment

1.  Build the frontend:
    ```bash
    npm run build
    ```
2.  Deploy everything:
    ```bash
    firebase deploy
    ```

### CI/CD (GitHub Actions)

The repository relies on GitHub Actions for deployment.
You must set `FIREBASE_TOKEN` in GitHub Secrets.

## Video Processing Details

The video processing logic (`functions/video/processor.js`) relies on `fluent-ffmpeg`.
- The current implementation contains **mock logic** for trimming and speech-to-text to run in this sandbox without external binaries/APIs.
- **To enable real processing:**
    1. Uncomment the real implementation in `functions/video/processor.js`.
    2. Ensure `fluent-ffmpeg` and `@google-cloud/speech` are configured with valid credentials.

## YouTube Publishing

The `functions/youtube/uploader.js` contains logic to upload to YouTube.
- Currently mocked.
- To enable real uploads, implement the OAuth2 token retrieval mechanism using the user's stored refresh tokens.
