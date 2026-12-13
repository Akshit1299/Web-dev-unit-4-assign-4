# Secure Connect (Web Dev III - Lab 4)

Run:

    npm install
    npm start

API: http://localhost:5000    Chat page: open the same address in a browser.

| Method | Route | Access |
|---|---|---|
| POST | /api/auth/signup | public |
| POST | /api/auth/login | public |
| POST | /api/auth/logout | public |
| GET | /api/auth/profile | logged in |
| GET, POST | /api/notes | logged in |
| GET, PUT, DELETE | /api/notes/:id | owner only |
| GET | /api/admin/users | admin only |

Data is stored in data.json. Settings are in .env.
