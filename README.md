# 🏡 Airbnb Clone (Full Stack Capstone)

A fully responsive, full-stack listings and booking platform built with **React (Vite)**, **Node.js/Express**, **MongoDB**, **JWT Authentication**, and **Leaflet Maps**.  
Designed and structured around the **Sapphire IQ Full Stack Development Advanced Student Project** 5-module roadmap.

---

## ✨ Features

- **Module 1 — Backend Foundation**
  - Complete Mongoose data models for `User`, `Listing`, `Booking`, and `Review`.
  - RESTful CRUD APIs with search & filter query parameters (`location`, `maxPrice`, `guests`, `category`).
  - JWT-based authentication with role-based access control (`guest` vs. `host`).
- **Module 2 — Responsive Listings & Search**
  - Mobile-first responsive CSS Grid (1 / 2 / 3 / 4 columns across breakpoints).
  - Live API-connected search bar, category filter chips, loading states, and empty states.
  - Lazy-loaded listing images for faster initial page load.
- **Module 3 — End-to-End Booking Flow**
  - Interactive booking widget with automatic night & total price calculation.
  - Server-side **date overlap validation** to prevent double bookings (`existing.checkIn < new.checkOut && existing.checkOut > new.checkIn`).
- **Module 4 — Maps, Reviews & Host Dashboard**
  - Interactive map view powered by **Leaflet & OpenStreetMap**.
  - Star-rating review system with automatic MongoDB aggregation (`averageRating` and `reviewCount`).
  - Dedicated **Host Dashboard** to publish and manage property listings.
- **Module 5 — Deployment & Polish**
  - Clean separation of development and production environment variables.
  - Ready for deployment on **Render** (backend) and **Vercel/Netlify** (frontend).

---

## 🛠️ Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React (Vite), React Router DOM, Axios, Leaflet, Responsive CSS |
| **Backend** | Node.js (v18+), Express.js, JWT, bcryptjs, CORS, dotenv |
| **Database** | MongoDB (Mongoose ODM) |
| **Maps** | Leaflet / React-Leaflet (OpenStreetMap tiles) |
| **Deployment** | Render (API), Vercel / Netlify (Client), MongoDB Atlas |

---

## 📂 Project Structure

```text
airbnb-clone/
├── server/                 # Node.js + Express + MongoDB
│   ├── config/db.js        # MongoDB connection
│   ├── middleware/auth.js  # JWT & role-based middleware
│   ├── models/             # User, Listing, Booking, Review schemas
│   ├── routes/             # auth, listings, bookings, reviews APIs
│   ├── .env                # Backend environment variables
│   ├── server.js           # Express app entry point
│   └── package.json
└── client/                 # React (Vite) Frontend
    ├── src/
    │   ├── api/axios.js    # Axios instance with JWT interceptor
    │   ├── components/     # Navbar, ListingCard, MapView, BookingWidget
    │   ├── pages/          # Home, ListingDetail, HostDashboard, Auth
    │   ├── App.jsx         # Routes & auth state
    │   ├── index.css       # Mobile-first responsive styles
    │   └── main.jsx
    ├── .env                # Frontend environment variables
    └── package.json
```

---

## 🚀 Getting Started Locally

### Prerequisites
- **Node.js** v18+
- **MongoDB** (local instance or MongoDB Atlas URI)
- **Git**

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/airbnb-clone.git
cd airbnb-clone
```

### 2. Setup the Backend (`server/`)
```bash
cd server
npm install
```

Create a `server/.env` file:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/airbnb_clone
JWT_SECRET=your_super_secret_jwt_key_change_in_prod
CLIENT_URL=http://localhost:5173
```

Start the backend server:
```bash
npx nodemon server.js
```
The API will run at `http://localhost:5000`. Verify via `http://localhost:5000/api/health`.

### 3. Setup the Frontend (`client/`)
Open a new terminal:
```bash
cd client
npm install
```

Create a `client/.env` file:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the Vite dev server:
```bash
npm run dev
```
The app will run at `http://localhost:5173`.

---

## 📡 API Reference

### Auth (`/api/auth`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new `guest` or `host` | Public |
| `POST` | `/api/auth/login` | Login and receive JWT token | Public |

### Listings (`/api/listings`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/listings` | Fetch listings (supports `?location=&maxPrice=&guests=&category=`) | Public |
| `GET` | `/api/listings/:id` | Get single listing details | Public |
| `GET` | `/api/listings/my/listings` | Get listings owned by logged-in host | Host |
| `POST` | `/api/listings` | Create a new listing | Host |
| `DELETE` | `/api/listings/:id` | Delete a host's own listing | Host |

### Bookings (`/api/bookings`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/bookings/listing/:listingId` | Fetch confirmed booking dates | Public |
| `POST` | `/api/bookings` | Create a booking (with overlap validation) | User |

### Reviews (`/api/reviews`)
| Method | Endpoint | Description | Auth |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/reviews/listing/:listingId` | Get all reviews for a listing | Public |
| `POST` | `/api/reviews` | Submit a review & recalculate listing rating | User |

---

## 🔁 Commit History / Reviewer Roadmap

This repository is organized with clear, conventional commits matching each project module:
1. `chore(server): initialize express server and mongodb connection`
2. `feat(models): add User, Listing, Booking, and Review mongoose schemas`
3. `feat(auth): implement JWT authentication routes and middleware`
4. `feat(api): add CRUD routes for listings with search and filters`
5. `feat(bookings): implement booking API with overlap validation and review aggregation`
6. `chore(client): scaffold react vite app with responsive css and axios`
7. `feat(ui): build responsive navbar, listing card, and home search page`
8. `feat(booking-ui): add MapView, BookingWidget, and ListingDetail with reviews`
9. `feat(roles): add Auth page, HostDashboard, and wire up App routes`
10. `chore(deploy): add gitignore, deployment configs, and final polish`

---

## 🌐 Deployment Guide

### Backend on Render
1. Create a new **Web Service** pointing to your GitHub repo.
2. Set **Root Directory** to `server`.
3. **Build Command:** `npm install`
4. **Start Command:** `node server.js`
5. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your deployed frontend URL).

### Frontend on Vercel / Netlify
1. Import your GitHub repo and set **Root Directory** to `client`.
2. **Build Command:** `npm run build`
3. **Output Directory:** `dist`
4. Add Environment Variable: `VITE_API_URL` = `https://<your-render-app>.onrender.com/api`.

---

## 📄 License
Built as a student capstone project following the **Sapphire IQ Full Stack Development** curriculum.