# TaskFlow — Task Management Application

## Requirements covered
- User authentication: registration and login
- Authorization: JWT-protected APIs; users can access only their own tasks
- CRUD: create, read, update and delete tasks
- Real-time updates: WebSockets (`ws`) refresh connected clients after task changes
- Responsive design: desktop, tablet and mobile layouts
- Persistent data: `data.json`
- REST API using Express

## Run in VS Code

1. Install Node.js.
2. Extract this folder and open it in VS Code.
3. Open the VS Code terminal in this folder.
4. Run:

```bash
npm install
npm start
```

5. Open `http://localhost:3000`

## Main API
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tasks`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`

## Project structure

task-management-project/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── data.json              # created automatically
├── package.json
├── server.js
└── README.md

## Note
This is suitable as a college/demo project. Before production deployment, move the secret to environment variables, use HTTPS, add stronger validation/rate limiting, and use a proper database such as PostgreSQL or MongoDB.
