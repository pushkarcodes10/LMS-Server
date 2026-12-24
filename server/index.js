import env from "dotenv/config"
import express from "express"
import logger from "./logger.js";
import morgan from "morgan";
import { rateLimit } from "express-rate-limit"
import helmet from "helmet"
import mongoSanitize from "express-mongo-sanitize"
import hpp from "hpp"
import cookieParser from "cookie-parser";
import cors from "cors"
import healthRouter from "./routes/health.route.js";
import userRouter from "./routes/user.route.js";
import connectDB from "./database/db.js";

const app = express();

const PORT = process.env.PORT || 8000;
const MODE = process.env.NODE_ENV || "development";
const morganFormat = ":method :url :status :response-time ms";

const windowMs = 15 * 60 * 1000;

const limiter = rateLimit({
    windowMs,
    limit: 100,
    handler: (req, res) => {
        const resetTime = req.rateLimit.resetTime;
        const retryAfterSeconds = resetTime
            ? Math.max(0, Math.ceil((resetTime.getTime() - Date.now()) / 1000))
            : Math.ceil(windowMs / 1000);
        const retryAfterMinutes = Math.ceil(retryAfterSeconds / 60);

        res.set("Retry-After", String(retryAfterSeconds));
        res.status(429).json({
            status: "error",
            message: `Too many requests from this IP, please try again in ${retryAfterMinutes} minute(s).`,
            retryAfterSeconds,
            retryAfterMinutes,
        });
    },
});

app.use(helmet());

// CORS configuration
app.use(cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "HEAD", "OPTIONS"],
    allowedHeaders: [
        "Content-Type",
        "Authorization",
        "X-Requested-With",
        "device-remember-token",
        "Access-Control-Allow-Origin",
        "Origin",
        "Accept",
    ],
}));

if (MODE === "development") {
  app.use(
    morgan(morganFormat, {
      stream: {
        write: (message) => {
          const logObject = {
            method: message.split(" ")[0],
            url: message.split(" ")[1],
            status: message.split(" ")[2],
            responseTime: message.split(" ")[3],
          };
          logger.info(JSON.stringify(logObject));
        },
      },
    }),
  );
}

app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

app.use((req, res, next) => {
  if (req.query) {
    Object.defineProperty(req, 'query', {
      value: { ...req.query },
      writable: true,
      configurable: true,
      enumerable: true,
    });
  }
  next();
});

app.use(mongoSanitize());
app.use(hpp());
app.use("/api", limiter);

app.get('/', (req, res) => {
    res.send("Hello World");
});

//API Routes

app.use("/health", healthRouter);
app.use("/api/v1/user", userRouter);

app.use((req, res) => {
    res.status(404).json({
        status: "error",
        message: "Page not found !!!"
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        status: 'error',
        message: err.message || "Internal Server Error",
        ...(MODE === "development" && { stack: err.stack })
    });
});

await connectDB();

app.listen(PORT, () => {
    console.log(`App is running on http://localhost:${PORT} in ${MODE} mode`);
});
