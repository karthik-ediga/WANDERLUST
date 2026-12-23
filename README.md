# 🌍 Wanderlust

Wanderlust is a full-stack Airbnb-style listings web app built with **Node.js**, **Express**, **MongoDB**, and **EJS**. Users can browse property listings, filter/search by destination or category, sign up and log in, create their own listings with images, and leave reviews and ratings on listings.

## ✨ Features

- **Browse listings** — view all property listings on a home/index page
- **Listing details** — see full details for an individual listing, including images, price, location, and reviews
- **Create / Edit / Delete listings** — logged-in users can create new listings (with image upload), and only the listing **owner** can edit or delete it
- **Category filtering** — filter listings by category (Mountains, Beach, Castles, Camping, Farms, Lake, and more)
- **Search** — search for a listing by destination/title
- **Reviews & ratings** — logged-in users can post a rating + comment on a listing; only the review's **author** can delete it
- **Reservations** — logged-in guests can book available dates instantly; overlapping dates and guest-capacity limits are enforced, and guests can cancel before check-in
- **My trips** — view reservation dates, guest count, and price breakdown; bookings are confirmed without collecting online payment
- **Authentication** — signup, login, and logout using Passport local strategy, with session-backed auth
- **Flash messages** — success/error feedback shown across pages
- **Image uploads** — listing images are uploaded and stored via **Cloudinary** (using Multer)
- **Static pages** — Privacy Policy and Terms & Conditions pages

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Runtime | Node.js (v22.13.0) |
| Web framework | Express.js |
| Templating | EJS + `ejs-mate` (layouts) |
| Database | MongoDB with Mongoose (MongoDB Atlas) |
| Authentication | Passport.js (`passport-local`, `passport-local-mongoose`), `express-session`, `connect-mongo` |
| Validation | Joi |
| File / image uploads | Multer + Cloudinary (`multer-storage-cloudinary`) |
| Flash messages | `connect-flash` |
| Other | `method-override`, `dotenv` |

## 📁 Project Structure

```
WANDERLUST/
├── app.js                 # App entry point — express setup, session, passport, routes
├── cloudConfig.js         # Cloudinary + Multer storage configuration
├── middleware.js          # Auth, ownership, and Joi validation middleware
├── schema.js               # Joi validation schemas for listings & reviews
├── controllers/            # Route handler logic
│   ├── listings.js
│   ├── reviews.js
│   ├── users.js
│   ├── filter.js
│   ├── search.js
│   ├── privacy.js
│   └── terms.js
├── routes/                 # Express routers
│   ├── listing.js
│   ├── review.js
│   ├── user.js
│   ├── filter.js
│   ├── search.js
│   ├── privacy.js
│   └── terms.js
├── models/                 # Mongoose schemas
│   ├── listing.js
│   ├── review.js
│   └── user.js
├── init/                   # Database seed script + sample data
│   ├── index.js
│   └── data.js
├── views/                  # EJS templates
│   ├── layouts/
│   ├── includes/
│   ├── listings/
│   ├── users/
│   ├── home.ejs
│   ├── error.ejs
│   ├── privacy.ejs
│   └── terms.ejs
├── public/                 # Static assets (CSS, client-side JS)
├── utils/                  # Error handling & async wrapper helpers
└── package.json
```

## ⚙️ Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) v22.13.0 (or compatible)
- A [MongoDB Atlas](https://www.mongodb.com/atlas) cluster (or a local MongoDB instance)
- A [Cloudinary](https://cloudinary.com/) account (for image uploads)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/karthik-ediga/WANDERLUST.git
   cd WANDERLUST
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**

   Create a `.env` file in the project root with the following values:
   ```env
   ATLASDB_URL=your_mongodb_connection_string
   SECRET=your_session_secret
   CLOUD_NAME=your_cloudinary_cloud_name
   CLOUD_API_KEY=your_cloudinary_api_key
   CLOUD_API_SECRET=your_cloudinary_api_secret
   ```

4. **(Optional) Seed the database**

   Populate MongoDB with sample listings:
   ```bash
   node init/index.js
   ```
   > Note: the seed script assigns a hardcoded `owner` ID to each sample listing — update this value in `init/index.js` to match a real user's ID in your database if you want the "owner" permissions to work on the seeded listings.

5. **Run the app**
   ```bash
   node app.js
   ```
   The server starts on **http://localhost:8080**.

## 🗺️ Key Routes

| Method | Route | Description |
|---|---|---|
| GET | `/listings` | View all listings |
| GET | `/listings/new` | Form to create a new listing *(auth required)* |
| POST | `/listings` | Create a new listing *(auth required)* |
| GET | `/listings/:id` | View a single listing |
| GET | `/listings/:id/edit` | Form to edit a listing *(owner only)* |
| PUT | `/listings/:id` | Update a listing *(owner only)* |
| DELETE | `/listings/:id` | Delete a listing *(owner only)* |
| POST | `/listings/:id/bookings` | Reserve available dates *(login required)* |
| GET | `/bookings` | View your reservations *(login required)* |
| POST | `/bookings/:bookingId/cancel` | Cancel a reservation before check-in *(guest only)* |
| POST | `/listings/:id/reviews` | Add a review *(auth required)* |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete a review *(author only)* |
| GET | `/filter?category=` | Filter listings by category |
| GET | `/search?dest=` | Search listings by destination |
| GET / POST | `/signup` | Register a new account |
| GET / POST | `/login` | Log in |
| GET | `/logout` | Log out |
| GET | `/privacy` | Privacy policy page |
| GET | `/terms` | Terms & conditions page |

## 📌 Notes

- No test suite is currently configured (`npm test` is a placeholder).
- This README was generated from an inspection of the repository's source code, since the project did not previously include one.

## 📄 License

ISC
