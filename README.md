# Task Management System – Node.js & MongoDB

A REST API to create, read, update, delete, filter, search and sort tasks. College Milestone Project 3.

## Objectives
- Build a REST API with Node.js and Express.js.
- Store data permanently in MongoDB using Mongoose.
- Apply validation, error handling and an MVC-style structure.

## Features
- Create, view, update and delete tasks
- Filter by status and priority, search by title
- Sort by creation date or due date
- Task statistics
- JSON responses with proper HTTP status codes

## Technologies
Node.js, Express.js, MongoDB Atlas, Mongoose, dotenv, Nodemon, Postman, Git and GitHub

## Folder structure
```
task-management-system/
├── config/db.js
├── models/taskModel.js
├── controllers/taskController.js
├── routes/taskRoutes.js
├── middleware/errorMiddleware.js
├── postman/TaskManagement.postman_collection.json
├── server.js
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Installation
```bash
npm install
```

## Environment variables
Copy `.env.example` to `.env` and fill in your values.

| Variable | Meaning |
| --- | --- |
| PORT | Server port (3000 locally; Render sets its own) |
| MONGO_URI | MongoDB Atlas connection string |

Never commit `.env`.

## MongoDB connection setup
1. Create a free cluster at MongoDB Atlas.
2. Under **Database Access**, add a database user with a password (read and write access).
3. Under **Network Access**, add your current IP address.
4. Click **Connect → Drivers**, copy the connection string, put in your username and password, and add `/taskdb` before the `?`.

Special characters in the password must be URL-encoded (for example `@` becomes `%40`).

## Run
```bash
npm run dev    # development, restarts on changes
npm start      # production
```

## API endpoints
| Method | Endpoint | Description |
| --- | --- | --- |
| GET | / | Server status |
| POST | /api/tasks | Create a task |
| GET | /api/tasks | List tasks (filter, search, sort) |
| GET | /api/tasks/stats | Task statistics |
| GET | /api/tasks/:id | Get one task |
| PATCH | /api/tasks/:id | Update a task |
| DELETE | /api/tasks/:id | Delete a task |

### Query parameters for GET /api/tasks
| Parameter | Values |
| --- | --- |
| status | Pending, In Progress, Completed |
| priority | Low, Medium, High |
| search | Any text; case-insensitive match on title |
| sort | `latest` (default), `oldest`, `dueDateAsc`, `dueDateDesc` |

Tasks without a due date are listed last when sorting by due date. Parameters can be combined:
```
/api/tasks?status=Pending&priority=High&search=assignment&sort=dueDateAsc
```

## Example request bodies
Create:
```json
{
  "title": "Complete DBMS assignment",
  "description": "Unit 3 questions",
  "status": "Pending",
  "priority": "High",
  "dueDate": "2026-12-20"
}
```
Only `title` is required. Update (send only what changes):
```json
{ "status": "Completed" }
```

## Example responses
201 Created:
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "_id": "665f1c2a9b1e8a0012a3b4c5",
    "title": "Complete DBMS assignment",
    "description": "Unit 3 questions",
    "status": "Pending",
    "priority": "High",
    "dueDate": "2026-12-20T00:00:00.000Z",
    "createdAt": "2026-12-14T05:00:00.000Z",
    "updatedAt": "2026-12-14T05:00:00.000Z",
    "__v": 0
  }
}
```
List (`GET /api/tasks`):
```json
{ "success": true, "message": "Tasks retrieved successfully", "count": 1, "data": [ { "title": "Complete DBMS assignment" } ] }
```
(each item has all the task fields)

Get, update and delete return the same shape as create, with these messages: "Task retrieved successfully", "Task updated successfully", "Task deleted successfully".

Statistics:
```json
{
  "success": true,
  "message": "Task statistics retrieved successfully",
  "data": { "total": 3, "pending": 1, "inProgress": 1, "completed": 1 }
}
```
Error:
```json
{ "success": false, "message": "Task not found" }
```

## Error handling and status codes
| Code | When |
| --- | --- |
| 200 | Successful request |
| 201 | Task created |
| 400 | Missing or empty title, invalid status, priority, date, sort, ID or JSON |
| 404 | Task or route not found |
| 500 | Unexpected server or database error |

## Postman testing
1. In Postman, click **Import** and select `postman/TaskManagement.postman_collection.json`.
2. Start the server.
3. Run the requests from top to bottom. "Create task" saves the new task ID automatically.
4. To export: click the **⋯** next to the collection → **Export** → Collection v2.1 → save it in the `postman` folder.

## Deployment (Render + MongoDB Atlas)
1. Push the project to GitHub.
2. In Render, choose **New → Web Service** and connect the repository.
3. Runtime: Node. Build command: `npm install`. Start command: `npm start`.
4. Under **Environment**, add `MONGO_URI`. Do not add PORT.
5. In Render, open the service's **Connect → Outbound** tab and add those IP ranges in Atlas **Network Access**. This is safer than allowing `0.0.0.0/0`.
6. Deploy, then open the Render URL. It should show "Task Management API is running".
7. In Postman, change the `baseUrl` collection variable to the Render URL and run the requests again.

## Links
- GitHub repository: `<add your repository link>`
- Live API: `<add your Render URL>`

## AI usage note
AI assisted with coding guidance, debugging and documentation. I reviewed and understood the implementation.
