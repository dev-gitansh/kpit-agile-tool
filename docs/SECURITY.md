# Security Considerations

While user authentication was intentionally excluded to manage project scope, proactive measures were taken to secure the backend API against common vulnerabilities.

## Implemented Security Measures

### API Rate Limiting
The application uses the `express-rate-limit` middleware to protect the database and server from Denial of Service (DoS) and brute-force attacks.
- Configuration: API endpoints are restricted to a maximum of 100 requests per 15-minute window per IP address. If this limit is exceeded, the server automatically rejects subsequent requests with a 429 status code.

### HTTP Header Protection
The application utilizes the `helmet` package to automatically set secure HTTP response headers.
- Protection: This mitigates several common web vulnerabilities, including Cross-Site Scripting (XSS), Clickjacking, and MIME-type sniffing.
- Note: The `crossOriginResourcePolicy` was explicitly configured to allow the React frontend to communicate with the Express backend across different local development ports without triggering browser security blocks.

### Protection Against Injection
By using Prisma ORM instead of raw SQL queries, the application is inherently protected against SQL Injection attacks. Prisma automatically sanitizes and parameterizes all database inputs. Furthermore, React automatically escapes string variables in the frontend, preventing Cross-Site Scripting (XSS) when rendering user-generated content.
