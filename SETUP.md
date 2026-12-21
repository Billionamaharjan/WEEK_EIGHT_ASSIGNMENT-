# Setup: MongoDB Atlas and environment variables

## 1. MongoDB Atlas
1. Create a free account at https://cloud.mongodb.com and create a **free (M0) cluster**.
2. **Database Access** → *Add New Database User* → choose a username and password (password authentication).
3. **Network Access** → *Add IP Address* → add your current IP (use `0.0.0.0/0` only for short-lived testing).
4. **Clusters** → *Connect* → *Drivers* → copy the connection string, then add a database name (`taskmanager`) before the `?`.
   The `users` and `tasks` collections are created automatically on first write.

## 2. Backend environment (`backend/.env`)
Copy `backend/.env.example` to `backend/.env` and fill in:

| Variable | Example (placeholder) | Purpose |
|---|---|---|
| `PORT` | `5000` | API port |
| `MONGODB_URI` | `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/taskmanager?retryWrites=true&w=majority` | Atlas connection string |
| `JWT_SECRET` | `replace-with-a-long-random-string` | Signs JWTs. Generate: `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `JWT_EXPIRES_IN` | `1d` | Token lifetime |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed CORS origin (comma-separate several) |

URL-encode special characters in the database password (e.g. `@` → `%40`).

## 3. Frontend environment (optional, `frontend/.env`)
`VITE_API_URL=http://localhost:5000/api` (this is already the default).
