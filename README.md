# My Backend API (MERN Stack)

A secure, scalable, and production-ready RESTful API built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** following the **MVC (Model-View-Controller)** architecture.

---

## Features

- **MVC Architecture:** Clean folder structure separating models, controllers, routes, and middlewares.
- **Security Best Practices:**
  - Secured HTTP headers using `helmet`
  - Cross-Origin Resource Sharing (`cors`) configured
  - Request body payload limited to `10kb` to prevent DoS attacks
  - Environment variables managed safely with `dotenv`
- **Database Integration:** Connected to **MongoDB Atlas** via Mongoose.
- **RESTful API:** Ready for CRUD operations, authentication, and frontend integration.

---

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (Mongoose ODM)
- **Security & Utilities:** Helmet, CORS, Dotenv
- **Development Tool:** Nodemon

---

## Folder Structure

```text
my-backend/
├── controllers/      # Route logic and request handlers
├── models/           # Mongoose database schemas & models
├── routes/           # API route definitions
├── middlewares/      # Custom middlewares (auth, error handling)
├── .env              # Environment variables (ignored in Git)
├── .gitignore        # Files and folders to ignore in Git
├── package.json      # Project metadata and dependencies
└── server.js         # Entry point of the application
