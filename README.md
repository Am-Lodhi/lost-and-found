# Lost and Found

A small community lost-and-found board built with Node.js, MongoDB, and browser-native JavaScript. Users can post lost or found item reports, attach a photo, and submit a claim on an open found item. Administrators can review reports and claims and update item status.

## Requirements

- Node.js 20.19+
- MongoDB (local, Docker, or a hosted MongoDB service)

The only application dependency is the official MongoDB Node.js driver.

## Run locally

1. Copy `.env.example` to `.env` and set `MONGODB_URI`, `MONGODB_DATABASE`, and a long random `ADMIN_TOKEN`.
2. Start MongoDB locally.
3. Install and start the app:

   ```sh
   npm install
   npm start
   ```

4. Open `http://localhost:3000`. The admin interface is at `http://localhost:3000/admin`.

The admin token is sent to the server as a bearer token. Do not expose it in public client code or commit it to source control.

## Run with Docker Compose

Copy `.env.example` to `.env` and set a long random `ADMIN_TOKEN`, then run:

```sh
docker compose up --build
```

The application listens on port 3000. Compose runs MongoDB separately and persists its data in a named volume on that machine. A fresh clone starts with an empty database; this setup does not automatically restore a `mongodump`.

To run only the application container and connect to an existing MongoDB instance, set `MONGODB_URI`, `MONGODB_DATABASE`, and `ADMIN_TOKEN` in `.env`, then run:

```sh
docker compose -f compose.external-db.yaml up --build
```

This is useful for a hosted MongoDB cluster or a MongoDB server on another machine. The standard `compose.yaml` always starts its own MongoDB container.

## Cloud deployment

Deploy the container from the included `Dockerfile` to a container platform. Configure `MONGODB_URI` with a private/secured MongoDB Atlas connection string (or other managed MongoDB URI), `MONGODB_DATABASE`, `PORT` as required by the platform, and a strong `ADMIN_TOKEN` using the platform's secret manager. Restrict database network access to the application, enable HTTPS at the platform ingress, and configure health monitoring against the app endpoint before making it public.

## Data and limits

- Reports and claim requests are stored in the MongoDB `items` collection.
- Photos are stored as data URLs in MongoDB documents, limited to 5 MB each, and served separately so report listings stay small.
- The public API returns at most 100 reports and does not expose reporter email addresses.
- The admin API returns at most 200 reports and requires `ADMIN_TOKEN`.
- Report statuses: `open`, `matched`, `returned`, and `closed`.
