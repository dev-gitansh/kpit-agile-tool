# Future Improvements

Given more time, the following features and architectural improvements would be implemented to transition this application from a prototype to a production-ready enterprise tool.

## 1. Authentication and Authorization
- Implement a robust authentication system using JSON Web Tokens (JWT) or OAuth2.
- Introduce Role-Based Access Control (RBAC) so that users are assigned roles (e.g., Admin, Project Manager, Developer) with strict permissions regarding who can create, edit, or delete projects and tasks.

## 2. Real-Time Collaboration
- Replace the current HTTP polling mechanism with WebSockets (e.g., Socket.io).
- This would allow multiple team members to view the Kanban board simultaneously and see tasks move between columns in real-time without needing to refresh or poll the server.

## 3. Database Migration
- Migrate from SQLite to PostgreSQL to support high concurrency, better data integrity constraints, and regular automated backups.

## 4. Advanced Agile Features
- Introduce "Sprints" to group user stories by time-boxed iterations.
- Add advanced reporting metrics, such as automated Burndown Charts and velocity tracking, to provide deeper insights into team productivity.

## 5. Drag-and-Drop Interface
- Integrate a library such as `dnd-kit` to allow users to intuitively click and drag tasks between the Todo, In Progress, and Done columns on the Kanban board.
