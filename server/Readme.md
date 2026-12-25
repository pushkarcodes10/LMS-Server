# LMS Payment Gateway

## For Non-Technical Readers

### Overview

LMS Payment Gateway is a backend service for an online learning platform. It provides the server-side capabilities required to register users, authenticate accounts, manage profiles, check application health, store course and purchase information, and integrate with Cloudinary and Razorpay.

The service acts as a secure bridge between the learning website and external services:

- MongoDB stores users, courses, purchases, lectures, and course progress.
- Cloudinary stores profile media and uploaded course content.
- Razorpay provides the payment infrastructure for course purchases.
- JWT authentication protects account-specific operations.

### What the System Supports

- User registration and sign-in
- Secure account sessions
- Profile viewing and updating
- Password changes and account deletion
- Profile image upload
- Course and lecture data structures
- Course purchase status tracking
- Razorpay order creation and payment signature verification
- Application and database health checks
- Request validation, rate limiting, and security headers

### How Users Interact with the Service

1. A user creates an account or signs in through the learning website.
2. The server creates a secure session and returns the account information.
3. The user can view or update a profile and change their password.
4. The website retrieves course and purchase information through the backend.
5. When a course is purchased, Razorpay creates and processes the payment.
6. The backend verifies the payment signature and records the purchase result.

### Current Payment Status

The project contains a Razorpay controller that creates payment orders and verifies Razorpay signatures. This controller is not currently registered in `index.js`, so the payment endpoints are not exposed until a Razorpay route is connected to the Express application.

## For Technical Readers

### Technology Stack

- Node.js
- Express 5
- MongoDB with Mongoose
- JWT authentication
- Razorpay SDK
- Cloudinary SDK
- Multer
- bcrypt
- express-validator
- Helmet
- CORS
- express-rate-limit
- express-mongo-sanitize
- hpp
- Winston and Morgan

### Project Structure

```text
server/
|-- index.js                 Application entry point and middleware setup
|-- controllers/
|   |-- health.controller.js  Database and server health checks
|   |-- razorpay.controller.js Payment order and verification logic
|   `-- user.controller.js    Authentication and profile operations
|-- database/
|   `-- db.js                 MongoDB connection and retry handling
|-- middleware/
|   |-- auth.middleware.js    JWT cookie authentication
|   |-- error.middleware.js   Error wrappers and custom API errors
|   `-- validation-middleware.js Request validation rules
|-- models/
|   |-- course.model.js
|   |-- courseProgress.js
|   |-- coursePurchase.model.js
|   |-- lecture.model.js
|   `-- user.model.js
|-- routes/
|   |-- health.route.js
|   `-- user.route.js
|-- utils/
|   |-- cloudinary.js         Cloudinary upload and deletion helpers
|   |-- generateToken.js      JWT generation and cookie response
|   `-- multer.js             Local upload configuration
|-- logger.js                 Winston logging configuration
`-- package.json
```

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB instance or MongoDB Atlas
- A Cloudinary account for media storage
- A Razorpay account for payment integration

### Installation

Clone the repository and install the server dependencies:

```bash
git clone https://github.com/pushkarcodes10/LMS-Server.git
cd LMS-Server/server
npm install
```

### Environment Configuration

Create a `.env` file inside the `server` directory:

```dotenv
PORT=8000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/lms-payment-gateway
SECRET_KEY=replace-with-a-long-random-secret
CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

RAZORPAY_KEY_ID=your-razorpay-key-id
RAZORPAY_KEY_SECRET=your-razorpay-key-secret
```

Environment variable reference:

| Variable | Required | Purpose |
|---|---:|---|
| `PORT` | No | Server port; defaults to `8000` |
| `NODE_ENV` | No | Runtime mode; defaults to `development` |
| `MONGO_URI` | Yes | MongoDB connection string |
| `SECRET_KEY` | Yes | Signs and verifies JWT session tokens |
| `CLIENT_URL` | No | Allowed CORS origin; defaults to `http://localhost:5173` |
| `CLOUDINARY_CLOUD_NAME` | For media | Cloudinary account name |
| `CLOUDINARY_API_KEY` | For media | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For media | Cloudinary API secret |
| `RAZORPAY_KEY_ID` | For payments | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | For payments | Razorpay secret and signature verification key |

Do not commit `.env` or production credentials to source control.

### Running the Server

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The server listens on `http://localhost:8000` unless `PORT` is changed.

### API Routes

Base URL:

```text
http://localhost:8000
```

#### Health

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `GET` | `/health` | Not required | Reports server and MongoDB health |

#### User

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/v1/user/sign-up` | Not required | Creates a user account |
| `POST` | `/api/v1/user/sign-in` | Not required | Signs in a user |
| `POST` | `/api/v1/user/sign-out` | Not required | Clears the session cookie |
| `GET` | `/api/v1/user/profile` | Required | Retrieves the current user profile |
| `PATCH` | `/api/v1/user/profile` | Required | Updates profile details or avatar |
| `PATCH` | `/api/v1/user/change-password` | Required | Changes the current password |
| `DELETE` | `/api/v1/user/account` | Required | Deletes the current account |

All routes under `/api` are subject to a 100-request-per-15-minute rate limit per IP address.

### Authentication

After sign-in or sign-up, the server:

1. Creates a signed JWT containing the user ID.
2. Stores the JWT in an HTTP-only cookie named `token`.
3. Returns the token and user data in the response.
4. Protects account routes with `isAuthenticated`.

In production, configure secure cookie behavior, HTTPS, and an appropriate CORS origin according to the deployment environment.

### Payment Flow

The Razorpay controller supports this flow:

1. Look up the requested course.
2. Create a pending course purchase.
3. Create a Razorpay order in INR.
4. Record the Razorpay order ID on the purchase.
5. Send the Razorpay order and course details to the client.
6. Receive the order ID, payment ID, and Razorpay signature from the client.
7. Generate the expected HMAC SHA-256 signature.
8. Mark the purchase as completed only when the signatures match.

For the payment endpoints to be available, mount a Razorpay route in `index.js` and connect `createRazorpayOrder` and `verifyPayment` with the appropriate authentication middleware.

### Media Uploads

Profile avatar uploads use Multer with the local `uploads/` destination. The controller uploads the file to Cloudinary and stores the resulting secure URL on the user profile.

Configure file type and size restrictions at the application boundary before exposing media uploads publicly.

### Security Features

- Password hashing with bcrypt
- HTTP-only JWT session cookie
- Strict same-site cookie policy
- Helmet security headers
- CORS allowlist configuration
- Request body limits
- Express-validator request validation
- MongoDB query sanitization
- HTTP parameter pollution protection
- IP-based API rate limiting
- JWT verification for protected routes

### Database Behavior

The database module attempts to connect up to three times and waits five seconds between retries. It also handles MongoDB connected, disconnected, and application termination events.

The health endpoint reports:

- Database connection status
- Mongoose ready-state text
- Server uptime
- Process memory usage
- Request timestamp

### Logging

Winston writes application logs to:

- The console
- `app.log`

Morgan logs HTTP request method, URL, status, and response time during development.

### Available Scripts

| Command | Purpose |
|---|---|
| `npm start` | Starts the server with Node.js |
| `npm run dev` | Starts the server with Nodemon |

### Recommended Before Production

- Register and test the Razorpay routes.
- Add server-side authorization for course and payment operations.
- Enforce HTTPS and set secure cookies.
- Restrict CORS to trusted frontend origins.
- Move secrets to a managed secret store.
- Add automated tests for authentication, validation, payments, and database operations.
- Add webhook handling for authoritative Razorpay payment events.
- Add upload file limits and MIME-type validation.
- Configure centralized production logging and monitoring.

### License

The `package.json` identifies the package license as ISC.