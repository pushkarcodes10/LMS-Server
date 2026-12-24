import mongoose from "mongoose";

const MAX_RETRIES = 3;
const RETRY_INTERVAL = 5000;

class DatabaseConnection {
  constructor() {
    this.retryCount = 0;
    this.isConnected = false;
    this.isReconnecting = false;

    mongoose.set("strictQuery", true);

    mongoose.connection.on("connected", () => {
      console.log("✅ MONGODB CONNECTED SUCCESSFULLY");
      this.isConnected = true;
      this.retryCount = 0;
    });

    mongoose.connection.on("error", (err) => {
      console.error("❌ MONGODB CONNECTION ERROR:", err);
      this.isConnected = false;
    });

    mongoose.connection.on("disconnected", () => {
      console.log("⚠️ MONGODB DISCONNECTED");
      this.isConnected = false;
      this.handleDisconnection();
    });

    process.on("SIGTERM", this.handleAppTermination.bind(this));
  }

  async connect() {
    try {
      if (!process.env.MONGO_URI) {
        throw new Error("MongoDB URI is not defined in environment variables");
      }

      const connectionOptions = {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 45000,
        family: 4,
      };

      if (process.env.NODE_ENV === "development") {
        mongoose.set("debug", true);
      }

      await mongoose.connect(process.env.MONGO_URI, connectionOptions);

      this.retryCount = 0;
    } catch (error) {
      console.error("MongoDB Connection Error:", error.message);
      await this.handleConnectionError();
    }
  }

  async handleConnectionError() {
    if (this.retryCount < MAX_RETRIES) {
      this.retryCount++;

      console.log(
        `Retrying Connection... Attempt ${this.retryCount} of ${MAX_RETRIES}`,
      );

      await new Promise((resolve) => setTimeout(resolve, RETRY_INTERVAL));

      return this.connect();
    } else {
      console.error(
        `Failed to connect to MongoDB after ${MAX_RETRIES} attempts`,
      );

      process.exit(1);
    }
  }

  async handleDisconnection() {
    if (this.isReconnecting) return;

    this.isReconnecting = true;

    try {
      console.log("Attempting to reconnect to MongoDB...");
      await this.connect();
    } finally {
      this.isReconnecting = false;
    }
  }

  async handleAppTermination() {
    try {
      await mongoose.connection.close();

      console.log("MongoDB connection closed successfully.");

      process.exit(0);
    } catch (error) {
      console.error("Error during database disconnection:", error);

      process.exit(1);
    }
  }

  getConnectionStatus() {
    return {
      isConnected: mongoose.connection.readyState === 1,
      readyState: mongoose.connection.readyState,
      host: mongoose.connection.host,
      name: mongoose.connection.name,
    };
  }
}

const dbConnection = new DatabaseConnection();

export default dbConnection.connect.bind(dbConnection);

export const getDBStatus = dbConnection.getConnectionStatus.bind(dbConnection);