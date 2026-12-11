import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import { createServer } from "node:http";
import { allowedOrigins } from "./config/origins.js";
import { connectToSocket } from "./controllers/socketManager.js";
import userRoutes from "./routes/users.routes.js";

const app = express();
const server = createServer(app);
connectToSocket(server);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "40kb" }));
app.use(express.urlencoded({ extended: true }));

app.set("port", process.env.PORT || 3000);

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/v1/users", userRoutes);

app.use((req, res) => {
  res.status(404).json({ message: "Route not found." });
});

// Malformed JSON bodies and other request errors end up here.
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    message: status === 500 ? "Server error." : err.message,
  });
});

const start = async () => {
  try {
    const connectionDb = await mongoose.connect(
      process.env.MONGO_URI || "mongodb://localhost:27017/Zooom_db"
    );
    console.log(`Database connected: ${connectionDb.connection.host}`);
    server.listen(app.get("port"), () => {
      console.log(`Server is running on port ${app.get("port")}`);
    });
  } catch (error) {
    console.error("Could not connect to the database:", error.message);
    process.exit(1);
  }
};

start();
