import mongoose from "mongoose";

const MAX_RETRIES = 3
const RETRY_INTERVAL = 5000;

class DatabaseConnection{
    constructor() {
        this.retryCount = 0
        this.isConnected = false

        //configurate mongoose settings
        mongoose.set('strictQuery', true);

        mongoose.connection.on("connected", () => {
            console.log("✅ MONGODB CONNECTED SUCCESSFULLY");
            this.isConnected = true
        })
        
        mongoose.connection.on("error", (err) => {
            console.error("❌ MONGODB CONNECTION ERROR:", err);
            this.isConnected = false
        })
        
        mongoose.connection.on("⚠️ disconnected", () => {
            console.log("MONGODB DISCONNECTED");
            this.isConnected = false
            // TODO: attempt a connection
        })
    }

    async connect() {
        if(!process.env.MONGO_URI) {
            throw new Error("Mongodb URI is not defined in environment variables");
        }
    }
    
}