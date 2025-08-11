# Project Name
Price Optimization Tool
A straightforward tool designed as a foundation for a highly scalable backend that supports AI integration, price optimization, and demand forecasting. 
---

## Table of Contents

- [Project Overview](#project-overview)  
- [Prerequisites](#prerequisites)  
- [Installation and Setup](#installation-and-setup)  
  - [Clone the Repository](#clone-the-repository)  
  - [Frontend Setup](#frontend-setup)  
  - [Backend Setup](#backend-setup)  
- [Running the Application](#running-the-application)  
- [Troubleshooting](#troubleshooting)  
- [Contact](#contact)  

---

## Project Overview

This tool is a complete solution for managing products while helping you understand the best pricing trends and forecast demand based on past sales and prices. It makes it easier to make smart decisions that boost sales and avoid having too much or too little stock.

It also comes with a strong security system featuring role-based access control, so you can safely manage who can see and do what within the app. This keeps your data protected while letting teams work together smoothly.

Built with scalability and AI integration in mind, the backend is ready to grow with your business, supporting future features like automated price optimization and smarter demand forecasting.

---

## Prerequisites

Before you begin, ensure you have met the following requirements:

- Node.js and npm installed ([Download Node.js](https://nodejs.org/))  
- A running PostgreSQL (or your DB) instance  
- Gmail account with an App Password configured (for email functionality)  
- Git installed to clone the repository

---

## Installation and Setup

### Clone the Repository

```bash
git clone <repository_url>
cd <repository_folder>

### Frontend Setup
npm install

- Open constants.ts in the frontend source folder.
- Find the constant BACKEND_URL.
- Set it to the URL where your backend will run, e.g., http://localhost:8000.

npm run dev

### Backend Setup
npm install

- Follow Google’s instructions to create an App Password.
- This password is required for the backend to send emails via Gmail.
- In the backend root directory, create a .env file with the following contents:

DB_NAME=<your_database_name>
DB_USER=<your_database_user>
DB_PASSWORD=<your_database_password>
DB_HOST=<your_database_host>
DB_PORT=<your_database_port>

EMAIL=<your_gmail_address>
PASSWORD=<your_gmail_app_password>

---

## Running the Application

- Make sure your database server is running.
- Start the backend and frontend servers concurrently in separate terminal windows.
- Access the frontend URL in your browser (default http://localhost:3000).

## Troubleshooting

- Database connection issues:
- Verify your .env DB credentials and ensure the database server is accessible.

- Email sending errors:
- Double-check your Gmail address and app password in .env.
- Make sure less secure app access is enabled if needed.

- Frontend not loading backend data:
- Confirm that the BACKEND_URL in constants.ts matches your backend URL.

- Port conflicts:
- Ensure ports 3000 (frontend) and 8000 (backend) are free or update configuration accordingly.

## Contact
For further assistance, please contact:
Tushar Rana — tusharrana1011@gmail.com