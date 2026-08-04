<p align="center">
  <img src="frontend/images/logo.png" alt="NexGrowth Logo" width="200"/>
</p>

<h1 align="center">NexGrowth Digital Agency</h1>

<p align="center">
  A full-stack digital marketing agency platform built with Node.js, Express, MongoDB, and vanilla JavaScript.
</p>

<p align="center">
  <a href="#-features">Features</a> •
  <a href="#-tech-stack">Tech Stack</a> •
  <a href="#-project-structure">Structure</a> •
  <a href="#-screenshots">Screenshots</a> •
  <a href="#-demo">Demo</a> •
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-license">License</a>
</p>

---


## 📋 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)
- [Demo](#-demo)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Running the Application](#running-the-application)
- [License](#-license)
- [Contact](#-contact)

---

## 📖 About

**NexGrowth Digital Agency** is a comprehensive full-stack web application designed for digital marketing agencies. It provides a complete solution for managing services, portfolios, case studies, blogs, testimonials, client inquiries, and quote requests — all backed by a secure admin panel with real-time analytics.

The platform consists of three main components:

- **Frontend** — Public-facing website for clients and visitors
- **Admin Panel** — Dashboard for managing all content and leads
- **Backend API** — RESTful API powering the entire application

---

## ✨ Features

### Frontend
- 🏠 Responsive landing page with hero section and parallax effects
- 📄 Dynamic service pages with detailed descriptions
- 💼 Portfolio showcase with filtering and detail views
- 📊 Case studies with in-depth project breakdowns
- 📝 Blog section with rich content
- ⭐ Client testimonials display
- 💰 Interactive quote calculator
- 📞 Contact form with reCAPTCHA protection
- 📱 Fully responsive design (mobile, tablet, desktop)

### Admin Panel
- 🔐 Secure JWT-based authentication
- 📊 Dashboard with analytics charts (Chart.js)
- 👥 Lead management and tracking
- 🛠️ Service CRUD operations
- 💼 Portfolio management
- 📝 Blog post management
- 📊 Case study management
- ⭐ Testimonial management
- 💬 Quote request handling
- 🔔 Notification system

### Backend
- 🚀 Express.js RESTful API
- 🗄️ MongoDB with Mongoose ODM
- 🔑 JWT authentication & authorization
- 📧 Email service (Nodemailer + IMAP polling)
- 📁 File uploads with Multer (image-only, 5MB limit)
- 🛡️ Rate limiting & XSS protection
- 📝 Audit logging system
- ✅ Input validation with express-validator

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Node.js** | Runtime environment |
| **Express.js** | Web framework |
| **MongoDB** | Database |
| **Mongoose** | ODM for MongoDB |
| **JWT** | Authentication |
| **bcryptjs** | Password hashing |
| **Nodemailer** | Email sending |
| **IMAPFlow** | Email receiving/polling |
| **Multer** | File uploads |
| **express-validator** | Input validation |
| **reCAPTCHA Enterprise** | Bot protection |

### Frontend & Admin
| Technology | Purpose |
|------------|---------|
| **HTML5** | Markup |
| **CSS3** | Styling with CSS variables |
| **Vanilla JavaScript** | Client-side logic |
| **Chart.js** | Admin dashboard charts |
| **Font Awesome** | Icons |
| **Google Fonts** | Typography (Poppins) |

### Development Tools
| Tool | Purpose |
|------|---------|
| **nodemon** | Auto-restart server on changes |
| **VS Code Live Server** | Frontend dev server |
| **Git** | Version control |

---

## 📁 Project Structure

> **Note:** The detailed project structure is intentionally omitted to protect the internal file organization. The project is split into three main components:

- **`backend/`** — Express.js REST API, database models, and business logic
- **`frontend/`** — Public-facing marketing website
- **`admin/`** — Admin dashboard for managing content and leads

---

## 🎥 Demo

Watch the full walkthrough of the application here:

<p align="center">
  <a href="https://www.awesomescreenshot.com/video/55222428?key=9e24f30fcd2a0a024675505a68418d9c">
    <img src="https://img.shields.io/badge/▶_Watch_the_Demo-000000?style=for-the-badge&logo=google-chrome&logoColor=white" alt="Watch Demo"/>
  </a>
</p>

---

## 📸 Screenshots

### Homepage
![Homepage](screenshots/homepage.png)
![Homepage](screenshots/homepage1.png)
![Homepage](screenshots/homepage2.png)
![Homepage](screenshots/homepage3.png)
![Homepage](screenshots/homepage4.png)

### Services Page
![Services](screenshots/services.png)


### Admin Dashboard
![Admin Dashboard](screenshots/admin_dashboard.png)

### Admin Login
![Admin Login](screenshots/admin-login.png)

### Contact Form
![Contact](screenshots/contact.png)

### Quote Calculator
![Quote Calculator](screenshots/quote-calculator.png)

> **Note:** Place your screenshots in a `screenshots/` directory at the project root. Recommended size: 1280x720 or larger.

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:

- **Node.js** (v16 or higher) — [Download](https://nodejs.org/)
- **MongoDB** (v5 or higher) — [Download](https://www.mongodb.com/try/download/community)
- **npm** (comes with Node.js)
- **Git** — [Download](https://git-scm.com/)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Khair-Ullah/NexGrowth-Digital-Agency.git
   cd digital-marketing-agency
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

> **Note:** This is a closed-source/private project. The `.env` configuration, database setup, and internal credentials are intentionally not included in this repository.

### Running the Application

1. **Start the backend server**
   ```bash
   cd backend
   npm run dev     # Development mode (with nodemon)
   # or
   npm start       # Production mode
   ```

2. **Open the frontend**
   - Open `frontend/index.html` with VS Code Live Server (port 5501)
   - Or simply double-click the file to open in browser

3. **Access the admin panel**
   - Open `admin/index.html` with VS Code Live Server

---

## ⚖️ License

**© 2026 NexGrowth Digital Agency. All rights reserved.**

This is a proprietary, private project. No part of this repository may be copied, reproduced, modified, or redistributed without explicit written permission from the owner.

---

## 📞 Contact

**Khair Ullah** — Founder & Developer

- 📧 Email: [ku332672@gmail.com](mailto:ku332672@gmail.com)
- 🔗 GitHub: [Khair-Ullah](https://github.com/Khair-Ullah)

**Haseen Ullah** — Co-Founder

---

## 🙏 Acknowledgments

- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [MongoDB](https://www.mongodb.com/)
- [Chart.js](https://www.chartjs.org/)
- [Font Awesome](https://fontawesome.com/)
- [Google Fonts](https://fonts.google.com/)
- [Unsplash](https://unsplash.com/) — Stock photography

---

<p align="center">
  Made with ❤️ by <b>NexGrowth Digital Agency</b>
</p>
