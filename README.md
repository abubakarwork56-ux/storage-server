# Storage Server (Audio + Attachments)

Small upload server for EmailChat attachments and voice notes.

## Setup
1. Install deps:
   `npm install`
2. Copy env and edit:
   `copy .env.example .env`
3. Run:
   `npm start`

Server will run at `http://localhost:8787`.

## App Integration (optional)
In `app/app.js`:
- Set `STORAGE_MODE = "custom"`
- Set `CUSTOM_UPLOAD_URL = "http://localhost:8787/upload"`

If you set `UPLOAD_TOKEN` in `.env`, send it in the app by adding header `x-upload-token`.
Right now the app does not send a token, so keep it empty for demo use.

## Notes
- Files are stored in `storage-server/uploads/`
- URLs are returned by the upload endpoint and can be shared directly.
