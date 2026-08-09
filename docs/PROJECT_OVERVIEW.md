# Project Overview and Architecture Notes

## Project Overview
Manage Pro is designed to help teams manage their agile workflows through a clear hierarchy of work items. The application ensures that projects can be broken down into actionable user stories, which are further divided into specific tasks. The user interface provides a centralized dashboard for organization-wide monitoring and a Kanban board for task execution.

## Architecture Notes
The application follows a standard client-server architecture.

### Frontend
- Framework: React (built with Vite for rapid development and optimized builds).
- Language: TypeScript to ensure type safety and reduce runtime errors.
- Styling: Tailwind CSS for responsive and consistent user interface design without relying on heavy component libraries.
- State Management: React Hooks (useState, useEffect) are used to manage local state, modal visibility, and asynchronous data fetching.

### Backend
- Runtime: Node.js.
- Framework: Express.js for routing and handling HTTP requests.
- Database: SQLite, chosen for its zero-configuration setup, which is ideal for local development and rapid prototyping.
- ORM: Prisma is used as the Object-Relational Mapper to define the schema, manage migrations, and interact with the database using type-safe queries.

### Asynchronous Workflows
A background cron job (using the node-cron library) is integrated into the backend. It operates independently of the main thread, automatically querying the database at scheduled intervals to generate system reports. The frontend periodically polls the server to retrieve these reports, demonstrating a non-blocking background architecture.
