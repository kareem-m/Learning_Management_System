# Alexandria University LMS

A Learning Management System for Alexandria University, built as the Web Programming course project (Fall 2026).

Students can browse the course catalog, open a course to see its details, and enroll through their personal dashboard. The landing page is adapted from the provided Figma reference ("Premium Stays Website Template") and supports both light and dark themes. Authentication is role-based, with dedicated workspaces for students, instructors, and administrators.

## Features

- Responsive landing page with a persisted light/dark theme and mobile navigation
- Course catalog loaded from the API with instant search by title or code
- Course detail pages driven by the database, not hard-coded content
- Secure sign-in with bcrypt-hashed passwords and role detection from the email prefix
- Student dashboard: enrolled courses, completed courses, and available courses with one-click enrollment
- Instructor dashboard: assigned courses, class rosters, grading, and student removal
- Admin dashboard: create students, create instructors, and create courses with instructor assignment
- REST API with validation, meaningful error codes, and persistent MongoDB storage

## Pages and Dashboards

| Page                 | File                                 | Purpose                                                   |
| -------------------- | ------------------------------------ | --------------------------------------------------------- |
| Landing page         | `frontend/index.html`                | University overview, news, services, campus life, contact |
| Courses              | `frontend/courses.html`              | Browse and search all courses                             |
| Course details       | `frontend/course-details.html`       | Full information about a single course                    |
| Sign in              | `frontend/login.html`                | Authenticate and route to the correct dashboard           |
| Student dashboard    | `frontend/dashboard/student.html`    | My courses and available courses                          |
| Instructor dashboard | `frontend/dashboard/instructor.html` | My classes, students, and grades                          |
| Admin dashboard      | `frontend/dashboard/admin.html`      | Manage students, instructors, and courses                 |

## Tech Stack

| Layer          | Technologies                              |
| -------------- | ----------------------------------------- |
| Front end      | HTML, CSS, Vanilla JavaScript (Fetch API) |
| Back end       | Node.js, Express.js                       |
| Database       | MongoDB with Mongoose                     |
| Authentication | bcryptjs, sessionStorage                  |
| Tooling        | dotenv, cors, nodemon                     |

## Project Structure

```text
Learning_Management_System/
├── backend/
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Student.js
│   │   ├── Instructor.js
│   │   ├── Course.js
│   │   └── Enrollment.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── courses.js
│   │   ├── enrollments.js
│   │   ├── students.js
│   │   └── instructors.js
│   ├── data.js
│   ├── seed.js
│   ├── server.js
│   ├── package.json
│   └── .gitignore
├── frontend/
│   ├── css/
│   │   ├── dashboard/
│   │   └── ...
│   ├── js/
│   │   ├── dashboard/
│   │   └── main.js, courses.js, course-details.js, login.js
│   ├── dashboard/
│   │   ├── admin.html
│   │   ├── instructor.html
│   │   └── student.html
│   ├── images/
│   ├── webfonts/
│   ├── index.html
│   ├── courses.html
│   ├── course-details.html
│   └── login.html
└── docs/
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) with npm
- [MongoDB](https://www.mongodb.com/try/download/community) installed locally, or a MongoDB Atlas connection string

### Environment Variables

Create a `.env` file inside the `backend` folder:

```env
MONGO_URI=mongodb://127.0.0.1:27017/alexandria-lms
PORT=3000
```

Use your Atlas connection string instead of the local URI if you are using MongoDB Atlas.

### Run the Project

```bash
cd backend
npm install
npm run seed
npm run dev
```

Then open **http://localhost:3000**.

The Express server serves the frontend files directly, so no separate live server is needed. If you open the pages through a different port, change `const API_URL = "/api"` in the frontend JavaScript files to `"http://localhost:3000/api"`.

`npm run seed` clears the existing users and courses and inserts fresh sample data.

## Demo Accounts

All seeded accounts use the password `123456`. The role is detected from the email prefix: `ad.` for admin, `st.` for student, and `in.` for instructor.

| Role       | Email                     | Password |
| ---------- | ------------------------- | -------- |
| Admin      | `ad.mona@alexu.edu.eg`    | `123456` |
| Student    | `st.2024001@alexu.edu.eg` | `123456` |
| Instructor | `in.mohamed@alexu.edu.eg` | `123456` |

The seed creates 5 admins, 5 students, 5 instructors, and 5 courses.

## API Reference

Base URL: `http://localhost:3000/api`

### Authentication

| Method | Endpoint          | Description                                    |
| ------ | ----------------- | ---------------------------------------------- |
| POST   | `/api/auth/login` | Sign in and return the user's role and profile |

### Courses

| Method | Endpoint           | Description                                 |
| ------ | ------------------ | ------------------------------------------- |
| GET    | `/api/courses`     | List all courses                            |
| GET    | `/api/courses/:id` | Get a single course by ID                   |
| POST   | `/api/courses`     | Create a course and resolve its instructor  |
| PUT    | `/api/courses/:id` | Update an existing course                   |
| DELETE | `/api/courses/:id` | Delete a course and its related enrollments |

### Enrollments

| Method | Endpoint           | Description                              |
| ------ | ------------------ | ---------------------------------------- |
| GET    | `/api/enrollments` | List all enrollments with course details |
| POST   | `/api/enrollments` | Enroll a student in a course             |

### Students

| Method | Endpoint                               | Description                          |
| ------ | -------------------------------------- | ------------------------------------ |
| GET    | `/api/students`                        | List all students without passwords  |
| POST   | `/api/students`                        | Create a student with an `st.` email |
| GET    | `/api/students/:studentId/enrollments` | Get a student's courses and grades   |

### Instructors

| Method | Endpoint                                                         | Description                               |
| ------ | ---------------------------------------------------------------- | ----------------------------------------- |
| GET    | `/api/instructors`                                               | List all instructors without passwords    |
| POST   | `/api/instructors`                                               | Create an instructor with an `in.` email  |
| GET    | `/api/instructors/:instructorId/courses`                         | Get the courses assigned to an instructor |
| GET    | `/api/instructors/:instructorId/courses/:courseId/enrollments`   | Get the roster of one assigned course     |
| PATCH  | `/api/instructors/:instructorId/enrollments/:enrollmentId/grade` | Save a grade between 0 and 100            |
| DELETE | `/api/instructors/:instructorId/enrollments/:enrollmentId`       | Remove a student from a course            |

### Error Responses

| Status | Meaning                                                              |
| ------ | -------------------------------------------------------------------- |
| `400`  | Missing or invalid data, invalid ID, invalid grade, duplicate record |
| `401`  | Invalid email or password                                            |
| `403`  | Instructor is not assigned to that course                            |
| `404`  | Requested resource was not found                                     |
| `500`  | Unexpected server error                                              |

## Database Models

| Model      | Fields                                                                  |
| ---------- | ----------------------------------------------------------------------- |
| Admin      | `id`, `name`, `email`, `password`, `phoneNumber`                        |
| Student    | `id`, `name`, `email`, `password`, `phoneNumber`, `level`, `department` |
| Instructor | `id`, `name`, `email`, `password`, `phoneNumber`                        |
| Course     | `title`, `code`, `description`, `instructorId`, `instructor`, `credits` |
| Enrollment | `student`, `course`, `status`, `grade`                                  |

Passwords are stored as bcrypt hashes. An index prevents a student from enrolling in the same course twice.

## Team Members

| Name                                 | Student ID | Main Contribution                       |
| ------------------------------------ | ---------- | --------------------------------------- |
| Kareem Mohamed Abdelghany Elramady   | 2406247728 | Dashboards and Project Management       |
| Mohamed Ahmed Mohamed Saleh          | 2406248869 | Courses and course detail pages         |
| Youssef Hamada Khamis Mohamed        | 2406245171 | Backend routes and database models      |
| Youssef Abdulmonem Mohamed Elkermany | 2406249130 | Login and Authentication                |
| Mona Abdelwahab Hamdy Abdelwahab     | 2402242852 | Course details page and API integration |
| Moataz Khaled Fouad                  | 2406241915 | Landing page and light/dark theme       |
| Hager Ibrahim Mahmoud                | 2402249537 | Backend routes and database models      |

## Screenshots

### Landing Page — Light

![Landing page in light mode](docs/screenshots/landing-light.png)

### Landing Page — Dark

![Landing page in dark mode](docs/screenshots/landing-dark.png)

### Courses

![Courses page](docs/screenshots/courses.png)

### Student Dashboard

![Student dashboard](docs/screenshots/student-dashboard.png)

### Instructor Dashboard

![Instructor dashboard](docs/screenshots/instructor-dashboard.png)

### Admin Dashboard

![Admin dashboard](docs/screenshots/admin-dashboard.png)
