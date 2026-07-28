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
  <a href="#-getting-started">Getting Started</a> •
  <a href="#-api-reference">API</a> •
  <a href="#-contributing">Contributing</a>
</p>

---

## 📋 Table of Contents

- [About](#-about)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Screenshots](#-screenshots)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Setup](#database-setup)
  - [Running the Application](#running-the-application)
- [API Reference](#-api-reference)
- [Admin Panel](#-admin-panel)
- [Contributing](#-contributing)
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

```
digital-marketing-agency/
├── admin/                    # Admin panel
│   ├── css/                  # Admin styles (shared with frontend)
│   ├── js/                   # Admin JavaScript modules
│   │   ├── admin-commen.js   # Global utilities & auth
│   │   ├── login.js          # Login handler
│   │   ├── dashboard.js      # Dashboard analytics
│   │   ├── leads.js          # Lead management
│   │   ├── services.js       # Service CRUD
│   │   ├── portfolio.js      # Portfolio management
│   │   ├── blogs.js          # Blog management
│   │   ├── case-studies.js   # Case study management
│   │   ├── testimonials.js   # Testimonial management
│   │   ├── quotes.js         # Quote request handling
│   │   └── notifications.js  # Notification system
│   ├── pages/                # Admin page templates
│   └── index.html            # Admin login
│
├── backend/                  # REST API server
│   ├── config/               # Configuration
│   │   ├── db.js             # MongoDB connection
│   │   └── env.js            # Environment config
│   ├── controllers/          # Route handlers (12 controllers)
│   ├── middleware/            # Custom middleware
│   │   ├── authMiddleware.js  # JWT verification
│   │   ├── errorMiddleware.js # Error handling
│   │   ├── rateLimiter.js    # Rate limiting
│   │   └── upload.js         # Multer config
│   ├── models/               # Mongoose schemas (10 models)
│   ├── routes/               # API routes (12 route files)
│   ├── services/             # Business logic
│   │   ├── emailService.js   # Nodemailer
│   │   └── emailPoller.js    # IMAP polling
│   ├── utils/                # Utilities
│   │   ├── logger.js         # Audit logging
│   │   └── validation.js     # XSS-safe validation
│   ├── uploads/              # User uploaded files
│   ├── logs/                 # Application logs
│   ├── .env.example          # Environment template
│   ├── package.json          # Dependencies
│   └── server.js             # Entry point
│
├── database/                 # Database utilities
│   └── seed-data.json        # Sample data for seeding
│
├── frontend/                 # Public website
│   ├── css/                  # Stylesheets
│   │   ├── style.css         # Main styles
│   │   ├── variables.css     # CSS custom properties
│   │   ├── responsive.css    # Media queries
│   │   ├── animation.css     # Animations
│   │   ├── profile-cards.css # Team cards
│   │   └── admin.css         # Shared admin styles
│   ├── images/               # Static images
│   │   ├── logo.png          # Company logo
│   │   ├── about.png         # About section
│   │   └── ...               # Other assets
│   ├── js/                   # Client-side scripts (16 files)
│   ├── pages/                # HTML pages (14 pages)
│   └── index.html            # Landing page
│
├── .gitignore                # Git ignore rules
├── .vscode/                  # VS Code settings
└── README.md                 # This file
```

---

## 📸 Screenshots

> Add your screenshots to the `screenshots/` folder and reference them below.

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
   https://github.com/Khair-Ullah/NexGrowth-Digital-Agency.git
   cd digital-marketing-agency
   ```

2. **Install backend dependencies**
   ```bash
   cd backend
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration (see [Environment Variables](#environment-variables)).

### Environment Variables

Create a `.env` file in the `backend/` directory:

```env
# Server
PORT=5000

# MongoDB
MONGO_URI=mongodb://localhost:27017/agency_db

# JWT Authentication
JWT_SECRET=your_super_secret_key_here

# Gmail SMTP (for sending emails)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password

# Google reCAPTCHA Enterprise (optional)
GCP_PROJECT_ID=your_project_id
GCP_API_KEY=your_api_key
```

> ⚠️ **Security Warning:** Never commit your `.env` file. It is already included in `.gitignore`.

### Database Setup

1. **Start MongoDB**
   ```bash
   # If installed locally, MongoDB runs as a service
   # Or start manually:
   mongod --dbpath /path/to/data/directory
   ```

2. **Seed the database** (optional)
   ```bash
   # The seed data is in database/seed-data.json
   # You can import it via MongoDB Compass or mongosh:
   mongoimport --db agency_db --collection users --jsonArray database/seed-data.json
   ```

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
   - Default credentials: Check `database/seed-data.json` for seeded users

---

## 📡 API Reference

The backend API runs on `http://localhost:5000`.

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/login` | Admin login |
| POST | `/api/auth/register` | Register new admin |

### Services
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/services` | Get all services |
| GET | `/api/services/:id` | Get service by ID |
| POST | `/api/services` | Create service (auth) |
| PUT | `/api/services/:id` | Update service (auth) |
| DELETE | `/api/services/:id` | Delete service (auth) |

### Portfolio
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/portfolio` | Get all portfolio items |
| GET | `/api/portfolio/:id` | Get portfolio by ID |
| POST | `/api/portfolio` | Create portfolio (auth) |
| PUT | `/api/portfolio/:id` | Update portfolio (auth) |
| DELETE | `/api/portfolio/:id` | Delete portfolio (auth) |

### Blog
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/blogs` | Get all blogs |
| GET | `/api/blogs/:slug` | Get blog by slug |
| POST | `/api/blogs` | Create blog (auth) |
| PUT | `/api/blogs/:id` | Update blog (auth) |
| DELETE | `/api/blogs/:id` | Delete blog (auth) |

### Case Studies
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/case-studies` | Get all case studies |
| GET | `/api/case-studies/:slug` | Get case study by slug |
| POST | `/api/case-studies` | Create case study (auth) |
| PUT | `/api/case-studies/:id` | Update case study (auth) |
| DELETE | `/api/case-studies/:id` | Delete case study (auth) |

### Testimonials
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/testimonials` | Get all testimonials |
| POST | `/api/testimonials` | Create testimonial (auth) |
| PUT | `/api/testimonials/:id` | Update testimonial (auth) |
| DELETE | `/api/testimonials/:id` | Delete testimonial (auth) |

### Contact & Quotes
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/contact` | Submit contact form |
| GET | `/api/quotes` | Get all quotes (auth) |
| POST | `/api/quotes` | Submit quote request |

### Leads & Notifications
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/leads` | Get all leads (auth) |
| PUT | `/api/leads/:id` | Update lead status (auth) |
| GET | `/api/notifications` | Get notifications (auth) |

### Stats
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/stats` | Get dashboard statistics (auth) |

---

## 🔐 Admin Panel

The admin panel provides a complete content management interface:

- **Dashboard** — Overview with charts showing leads, quotes, and growth metrics
- **Leads** — View and manage incoming leads with status tracking
- **Services** — Full CRUD for service listings
- **Portfolio** — Manage portfolio items with images
- **Case Studies** — Create and edit case studies
- **Blogs** — Write and publish blog posts
- **Testimonials** — Manage client testimonials
- **Quotes** — Review and respond to quote requests
- **Notifications** — System notification management

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit** your changes
   ```bash
   git commit -m "Add amazing feature"
   ```
4. **Push** to the branch
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open** a Pull Request

### Commit Convention

Use clear, descriptive commit messages:
- `feat:` — New feature
- `fix:` — Bug fix
- `docs:` — Documentation changes
- `style:` — Code style changes
- `refactor:` — Code refactoring
- `test:` — Adding tests
- `chore:` — Maintenance tasks

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 📞 Contact

**Khair Ullah** — Founder & Developer

- 📧 Email: [ku332672@gmail.com](mailto:ku332672@gmail.com)
- 🔗 GitHub: [Khair-Ullah](https://https://github.com/Khair-Ullah)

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
