# Database Schema

The database is built using SQLite and managed via Prisma ORM. It strictly enforces a hierarchical data model to support agile project management.

## Models

### Project
The top-level entity representing a major initiative or product.
- id (Int): Primary Key, Auto-increment.
- name (String): Title of the project.
- description (String): Brief overview of the project goals.
- dueDate (String, Optional): Target completion date.
- stories (UserStory[]): One-to-many relationship with UserStory.

### UserStory
Represents a functional requirement or epic, serving as a container for actionable tasks.
- id (Int): Primary Key, Auto-increment.
- title (String): Summary of the requirement.
- description (String): Detailed context or acceptance criteria.
- status (String): Default is "Active".
- projectId (Int): Foreign Key linking to Project.
- project (Project): Relational reference with "onDelete: Cascade".
- tasks (Task[]): One-to-many relationship with Task.

### Task
The lowest level of work item, representing an individual unit of execution.
- id (Int): Primary Key, Auto-increment.
- title (String): Description of the work to be done.
- status (String): Tracks progress. Default is "Todo". Other values include "In Progress" and "Done".
- type (String): Categorizes the work. Default is "Feature". Can also be "Bug".
- assignedTo (String, Optional): The individual responsible for the work.
- assignedBy (String, Optional): The individual who created or delegated the task.
- userStoryId (Int): Foreign Key linking to UserStory.
- userStory (UserStory): Relational reference with "onDelete: Cascade".

## Relational Integrity
The schema utilizes cascading deletes. If a Project is deleted, all of its User Stories and their respective Tasks are automatically removed from the database to prevent orphaned records and maintain data integrity.
