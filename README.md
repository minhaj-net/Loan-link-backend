# LoanLink Backend Server

The backend server for the LoanLink application, designed to manage loan processes, user authentication, and payments. It acts as the bridge between the frontend application, the MongoDB database, and the Stripe payment gateway.


## 📋 Purpose
The purpose of this server is to provide a secure and robust API for:
-   **User Management**: Handling user registration, authentication, and role management (Borrowers, Admins).
-   **Loan Management**: Creating, viewing, updating, and deleting loan packages.
-   **Application Processing**: Managing the workflow of loan applications from submission to approval or rejection.
-   **Financial Transactions**: Securely processing application fees via Stripe.

## ✨ Key Features

### 👤 User & Role Management
-   **Authentication**: Secure user registration.
-   **Role-Based Access Control**:
    -   **Borrowers**: can apply for loans and view their application history.
    -   **Admins**: can manage users, approve/reject loans, and manage loan packages.
-   **Admin Controls**: Admin dashboard APIS for managing user roles and statuses.

### 🏦 Loan Operations
-   **Loan Packages**: CRUD operations for admin to manage available loan types.
-   **Application Workflow**:
    -   Users can submit loan applications.
    -   Admins can view all pending applications.
    -   Admins can approve or reject applications with feedback.

### 💳 Payment Integration
-   **Stripe Integration**: Secure processing of application fees.
-   **Payment Status Tracking**: Verifies payments and updates application status in the database automatically.

## 🛠️ Technologies & NPM Packages

This project is built using **Node.js** and **Express.js**.

| Package | Purpose |
| :--- | :--- |
| **express** | Fast, unopinionated, minimalist web framework for Node.js. |
| **mongodb** | The official MongoDB driver for Node.js to interact with the database. |
| **stripe** | Official Stripe API library for handling payments. |
| **cors** | Middleware to enable Cross-Origin Resource Sharing. |
| **dotenv** | Module to load environment variables from a `.env` file. |

## ⚙️ Setup & Installation
1.  **Environment Variables**:
    Create a `.env` file in the root directory and add:
    ```env
    DATABASE_USER=your_db_user
    DATABASE_PASS=your_db_pass
    STRIPE_SECRET_KEY=your_stripe_secret_key
    ```
2.  **Run the server**:
    ```bash
    npm start
    # or for development
    npm run dev
    ```

## 📝 API Endpoints Overview

-   `GET /`: Health check.
-   `POST /user`: Register/Update user.
-   `GET /all-loans`: Get all loan packages.
-   `POST /application-loan`: Submit a loan application.
-   `POST /create-checkout-session`: Initiate Stripe payment.
