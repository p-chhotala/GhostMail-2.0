# GhostMail

GhostMail is a temporary, disposable email service built with a Node.js/Express backend and a vanilla JavaScript frontend. It provides users with a fast and easy way to generate temporary email addresses to protect their privacy and avoid spam.

## Features

- **Generate Temporary Emails:** Instantly generate a temporary email address ending in `@grr.la`.
- **Live Inbox:** Automatically checks and fetches new emails every 10 seconds via polling.
- **Read Emails:** View the subject, sender, and full HTML content of incoming emails securely.
- **Backend Proxy:** Uses an Express server to proxy requests, hiding the API keys and endpoints from the client side.

## Tech Stack

- **Frontend:** HTML, CSS, Vanilla JavaScript
- **Backend:** Node.js, Express.js
- **API Provider:** [Privatix Temp-Mail API](https://rapidapi.com/privatix/api/temp-mail) via RapidAPI

## Setup and Installation

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **API Configuration:**
   The backend relies on the Privatix Temp-Mail API through RapidAPI. Ensure your RapidAPI key has an active subscription to this API for fetching messages to work correctly. The key is configured within `server.js`.

3. **Start the Server:**
   ```bash
   npm run dev
   ```
   Or run the server file directly:
   ```bash
   node server.js
   ```

4. **Access the App:**
   Open your browser and navigate to `http://localhost:3000`. The server will automatically redirect you to the `/ghostmail/` interface.

## How it Works

1. **Address Generation (`/ghostmail/script.js`):** Generates a random, unique email username locally and pairs it with the `@grr.la` domain.
2. **Backend Proxy (`server.js`):** Acts as a secure intermediary to RapidAPI. It receives the email address, computes its MD5 hash (required by the Temp-Mail API specifications), and fetches the inbox data. 
3. **Continuous Polling:** The frontend checks the backend for new messages every 10 seconds to keep the inbox updated seamlessly.

## License

MIT
