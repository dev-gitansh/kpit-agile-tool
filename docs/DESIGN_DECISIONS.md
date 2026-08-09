# Design Decisions and Tradeoffs

## Technology Choices

### SQLite vs. PostgreSQL/MySQL
SQLite was selected as the primary database for this assignment.
- Rationale: SQLite requires zero configuration, no external database servers, and no containerization (Docker). This allows for rapid prototyping and ensures the application is highly portable and easy for evaluators to run.
- Tradeoff: SQLite is not suitable for high-concurrency enterprise applications. In a production environment with heavy write loads, a migration to PostgreSQL would be necessary.

### Prisma ORM
Prisma was chosen over raw SQL queries.
- Rationale: Prisma provides complete type safety when combined with TypeScript. It simplifies relational operations (such as cascading deletes) and accelerates development through its readable schema definitions.

### React (Single Page Application) vs. Next.js
The frontend was built as a traditional React Single Page Application (SPA) using Vite.
- Rationale: The core requirement was to demonstrate frontend and backend communication. A separate React app and Express server clearly separates concerns and satisfies this requirement without introducing the complexity of Server-Side Rendering (SSR) found in Next.js.
- Tradeoff: Initial load times may be slightly slower than a statically generated site, and SEO optimization is limited. However, SEO is not a priority for an internal project management tool.

## Scope Management
Features such as user authentication and role-based access control (RBAC) were intentionally excluded.
- Rationale: Adding a full authentication system (e.g., JWT, session management, password hashing) would introduce significant scope creep and distract from the core requirement of demonstrating hierarchical data management and asynchronous workflows. Security was instead demonstrated through network-level protections.
