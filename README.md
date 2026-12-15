# Library Management System API

A RESTful backend API for managing library operations, built with
**Node.js**, **Express.js**, **MongoDB**, and **Mongoose**. The system
is designed to support role-based access for Admins, Librarians, and
Members.

> **Project status:** Update the endpoint table below to match the
> routes implemented in your project before submitting. The paths shown
> are a suggested REST API structure, not confirmation that every
> endpoint is already implemented.

## Features

-   JWT-based user registration and login
-   Role-based authorization: `Admin`, `Librarian`, and `Member`
-   Book management: create, view, update, delete, search, filter, and
    paginate
-   Member management: add, view, update, and deactivate members
-   Borrowing and returning books
-   Book availability and borrowing-limit checks
-   Overdue tracking and fine calculation
-   Centralized validation and error handling
-   MongoDB database integration using Mongoose

## Tech Stack

-   Node.js
-   Express.js
-   MongoDB Atlas / MongoDB
-   Mongoose
-   JSON Web Token (JWT)
-   dotenv
-   cors

## Prerequisites

Install the following before running the project:

-   Node.js (LTS version recommended)
-   npm
-   A MongoDB database/Atlas cluster
-   Hoppscotch for API testing: https://hoppscotch.io/

## Installation

1.  Clone the repository:

    ``` bash
    git clone <YOUR_GITHUB_REPOSITORY_URL>
    ```

2.  Open the project directory:

    ``` bash
    cd <PROJECT_FOLDER>
    ```

3.  Install dependencies:

    ``` bash
    npm install
    ```

4.  Create a `.env` file in the project root:

    ``` env
    PORT=5000
    MONGO_URI=your_mongodb_connection_string
    JWT_SECRET=replace_with_a_long_random_secret
    ```

    Replace the MongoDB URI with your own connection string. Do not
    commit `.env` to GitHub.

5.  Start the development server:

    ``` bash
    npm run dev
    ```

    If your project does not have a `dev` script, add the appropriate
    script to `package.json` or start the entry file with Node.

6.  Open the base URL:

    ``` text
    http://localhost:5000/
    ```

    Health-check endpoint:

    ``` text
    http://localhost:5000/api/health
    ```

## Environment Variables

  Variable       Description                       Example
  -------------- --------------------------------- ---------------------
  `PORT`         Port used by the Express server   `5000`
  `MONGO_URI`    MongoDB connection string         `mongodb+srv://...`
  `JWT_SECRET`   Secret used to sign JWTs          Keep this private

Never publish database credentials, JWT secrets, or other private
environment values.

## Suggested Project Structure

Your actual folder and file names may differ. Keep the structure
consistent with the code in your repository.

``` text
library-management-system/
├── config/
│   └── db.js
├── controllers/
│   ├── authController.js
│   ├── bookController.js
│   ├── memberController.js
│   └── borrowController.js
├── middlewares/
│   ├── authMiddleware.js
│   ├── roleMiddleware.js
│   └── errorMiddleware.js
├── models/
│   ├── User.js
│   ├── Book.js
│   ├── Member.js
│   └── Borrow.js
├── routes/
│   ├── authRoutes.js
│   ├── bookRoutes.js
│   ├── memberRoutes.js
│   └── borrowRoutes.js
├── .env
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## API Base URL

Local development:

``` text
http://localhost:5000
```

All request and response bodies use JSON unless an endpoint specifies
otherwise.

## API Endpoints

The following is a suggested endpoint design based on the assignment
requirements. Confirm the paths and permissions against your implemented
Express routes before publishing API documentation.

### 1. Authentication

  Method   Endpoint               Purpose
  -------- ---------------------- --------------------------------------
  POST     `/api/auth/register`   Register a user
  POST     `/api/auth/login`      Login and receive a JWT
  GET      `/api/auth/profile`    Get the authenticated user's profile

### 2. Books

  -----------------------------------------------------------------------
  Method                  Endpoint                Purpose
  ----------------------- ----------------------- -----------------------
  GET                     `/api/books`            List books; support
                                                  search, filters, and
                                                  pagination

  GET                     `/api/books/:id`        Get a book by ID

  POST                    `/api/books`            Add a book

  PUT                     `/api/books/:id`        Update a book

  DELETE                  `/api/books/:id`        Delete a book
  -----------------------------------------------------------------------

Suggested query parameters for `GET /api/books`:

``` text
/api/books?search=javascript&page=1&limit=10
/api/books?title=javascript
/api/books?author=John
/api/books?category=Programming
```

Only use query parameters that your implementation supports.

### 3. Members

  Method   Endpoint                        Purpose
  -------- ------------------------------- ---------------------
  POST     `/api/members`                  Add a member
  GET      `/api/members`                  List members
  GET      `/api/members/:id`              Get a member by ID
  PUT      `/api/members/:id`              Update a member
  PATCH    `/api/members/:id/deactivate`   Deactivate a member

### 4. Borrowing and Returns

  Method   Endpoint                   Purpose
  -------- -------------------------- --------------------------------
  POST     `/api/borrow`              Borrow a book
  PUT      `/api/borrow/:id/return`   Return a borrowed book
  GET      `/api/borrow/history`      View borrowing history
  GET      `/api/borrow/overdue`      View overdue borrowing records

### 5. System

  Method   Endpoint        Purpose
  -------- --------------- -------------------------------
  GET      `/`             Check that the API is running
  GET      `/api/health`   Health check

## Authentication

For protected routes, send the JWT in the request header:

``` http
Authorization: Bearer YOUR_JWT_TOKEN
```

Example JSON login request (adjust the fields to match your validation
rules):

``` json
{
  "email": "member@example.com",
  "password": "YourPassword123"
}
```

The login response should provide a token if authentication succeeds.
Use that token in the `Authorization` header for protected endpoints.

## Role-Based Access

The application uses three intended roles:

-   **Admin:** administrative access to manage library users, books, and
    operations.
-   **Librarian:** manages books, members, and borrowing/return
    operations according to assigned permissions.
-   **Member:** accesses permitted member functions, such as viewing
    books and personal borrowing history.

The exact permissions must match the authorization middleware
implemented in the project.

## Testing with Hoppscotch

This project can be tested using Hoppscotch instead of Postman.

1.  Start the API using `npm run dev`.

2.  Open https://hoppscotch.io/.

3.  Select the HTTP method and enter the endpoint URL.

4.  For JSON requests, select **Body → JSON** and enter the request
    payload.

5.  For protected endpoints, add the header:

    ``` text
    Authorization: Bearer YOUR_JWT_TOKEN
    ```

6.  Click **Send** and inspect the HTTP status code and JSON response.

### Basic checks available in the current server setup

**Health check**

``` http
GET http://localhost:5000/api/health
```

Expected response:

``` json
{
  "success": true,
  "message": "Server is healthy"
}
```

**Root route**

``` http
GET http://localhost:5000/
```

Expected response:

``` json
{
  "success": true,
  "message": "Library Management System API is running"
}
```

**Unknown route**

``` http
GET http://localhost:5000/api/invalid
```

Expected status: `404 Not Found`

Expected response:

``` json
{
  "success": false,
  "message": "Route not found"
}
```

## HTTP Status Codes

Use appropriate status codes consistently:

  Status                        Meaning
  ----------------------------- --------------------------------------------
  `200 OK`                      Request completed successfully
  `201 Created`                 Resource created successfully
  `400 Bad Request`             Invalid request data
  `401 Unauthorized`            Authentication is missing or invalid
  `403 Forbidden`               User does not have permission
  `404 Not Found`               Requested resource or route does not exist
  `409 Conflict`                Resource conflicts with existing data
  `500 Internal Server Error`   Unexpected server-side error

## Error Response Format

Use a consistent JSON response format throughout the API. Example:

``` json
{
  "success": false,
  "message": "Validation failed"
}
```

The actual error message and any validation details should reflect the
error handler implemented in the project.

## Security and Best Practices

-   Keep `.env` out of version control.
-   Store passwords as secure hashes; never store plain-text passwords.
-   Use JWT authentication and role-based authorization for protected
    routes.
-   Validate and sanitize incoming request data.
-   Use suitable HTTP status codes.
-   Handle database and server errors consistently.
-   Do not expose passwords, tokens, or database credentials in API
    responses or logs.
-   Restrict MongoDB network access to trusted IP addresses where
    practical.

## GitHub Submission

Before submitting:

1.  Confirm the project runs locally.

2.  Confirm MongoDB connects successfully.

3.  Test implemented endpoints using Hoppscotch.

4.  Remove secrets and `.env` from the repository.

5.  Ensure `.gitignore` includes at least:

    ``` gitignore
    node_modules/
    .env
    ```

6.  Push the project to GitHub.

7.  Add the actual GitHub repository URL and API
    documentation/collection link to your submission.

**GitHub Repository:** `<ADD_YOUR_REPOSITORY_LINK>`

**API Documentation:** `<ADD_YOUR_API_DOCUMENTATION_LINK>`

## Author

**Name:** Hunaina\
**Project:** Library Management System API\
**Organization:** Skill Spectrum --- Backend Internship

------------------------------------------------------------------------

*This README describes the project requirements and a suggested API
design. Update the endpoint list, permissions, request fields, and
scripts to reflect the final implemented code before submission.*
