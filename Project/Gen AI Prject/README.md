<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# KLH AI Campus Assistant

KLH AI is a campus assistant for academic regulations, examinations, hostel life,
placements, and campus resources.

View your app in AI Studio: https://ai.studio/apps/279f60e0-d309-4eba-a612-3123c5071ad7

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Create a `.env` file in the project root and add:
   `GEMINI_API_KEY=your_key_here`
   `GEMINI_MODEL=gemini-2.5-flash`
3. Check configuration:
   `npm run dev`
   Then open `http://localhost:3000/api/readiness`.
4. Open the application at `http://localhost:3000`.

The current sign-in and conversation history are browser-local demo features.
They are not production authentication or server-side persistence.
