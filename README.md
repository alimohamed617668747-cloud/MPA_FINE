<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Port Fine and Violation Management System

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/334efbc2-5257-43a9-83f3-64d60293b27f

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` to the connection string for your Atlas `Cluster0`.
3. Run the app:
   `npm run dev`

## Where the data is stored

The permanent application data is stored at **Cluster0 > FINE_MPA > Ali Mohamed**:

- `Ali Mohamed`: every violation, warning, fine, payment, appeal, evidence record, audit log, and notification is stored as its own readable MongoDB document. Fields such as `recordType`, `recordId`, `violatorName`, `amount`, and `status` appear directly in Atlas instead of being hidden inside one `data` object.
- `staterevisions`: a recovery revision created for every successful save.

The browser also keeps a local cache for offline resilience, but MongoDB is the authoritative copy. In MongoDB Atlas, open **Database > Browse Collections > Cluster0 > FINE_MPA > Ali Mohamed**. Download a JSON safety copy from `/api/backup`.

For production, use an Atlas replica set, enable Continuous Cloud Backup / Point-in-Time Restore, require TLS, restrict Network Access to the server IP, and create a database user limited to this database. Never commit `.env`.
