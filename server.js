// server.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import connectDB, { sequelize } from "./config/db.js";

/* ============================================================
   ✅ MODELS IMPORT — sequelize.sync() se PEHLE zaroori
============================================================ */
import "./models/Job.js";
import "./models/Application.js";
import "./models/Admin.js";
import "./models/Contact.js";
import "./models/CV.js";

import authRoutes from "./routes/auth.js";
import jobRoutes from "./routes/jobs.js";
import applicationRoutes from "./routes/application.js";
import contactRoutes from "./routes/contactRoutes.js";
import cvRoutes from "./routes/cvRoutes.js";

import { errorHandler } from "./middlewares/errorHandler.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

/* ============================================================
   CORS CONFIG — Bypass for all origins
============================================================ */
app.use(
  cors({
    origin: "*", // ✅ Har domain allow
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "X-Requested-With",
      "Accept",
      "Origin",
    ],
    exposedHeaders: ["Authorization"],
    optionsSuccessStatus: 200,
  }),
);

/* ============================================================
   BODY PARSERS + STATIC
============================================================ */
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

/* ============================================================
   HEALTH / TEST ROUTES
============================================================ */
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "AHIOEP Backend API is running",
    timestamp: new Date().toISOString(),
  });
});

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Backend is running with MySQL!",
  });
});

/* ============================================================
   ✅ SEED ADMIN — (Yeh route production me bhi chalega ab)
============================================================ */
app.get("/api/seed-now", async (req, res) => {
  try {
    const Admin = (await import("./models/Admin.js")).default;
    const bcrypt = (await import("bcryptjs")).default;

    const username = (process.env.ADMIN_USERNAME || "admin")
      .toLowerCase()
      .trim();
    const email = (process.env.ADMIN_EMAIL || "admin@example.com")
      .toLowerCase()
      .trim();
    const password = process.env.ADMIN_PASSWORD || "MeraPassword123";

    const hashedPassword = await bcrypt.hash(password, 10);

    await Admin.destroy({ where: {}, truncate: true });

    await Admin.create({
      username,
      email,
      password: hashedPassword,
    });

    res.json({
      success: true,
      message: "Admin created/reset successfully!",
      username,
      email,
      password: password,
    });
  } catch (error) {
    console.error("Seed error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
});

/* ============================================================
   API ROUTES
============================================================ */
app.use("/api/auth", authRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/cv", cvRoutes);

/* ============================================================
   404 + ERROR HANDLER
============================================================ */
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.originalUrl}`,
  });
});

app.use(errorHandler);

/* ============================================================
   ✅ STARTUP — DB connect + sync + listen
============================================================ */
const startServer = async () => {
  try {
    await connectDB();

    await sequelize.sync({ alter: false });
    console.log("✅ All tables synced");

    // ✅ AUTO CREATE ADMIN (App start hote hi ban jayega)
    try {
      const Admin = (await import("./models/Admin.js")).default;
      const bcrypt = (await import("bcryptjs")).default;

      // ✅ FIX: Purane saare admins delete karein taake naya naya password set ho jaye
      await Admin.destroy({ where: {}, truncate: true });

      const hashedPassword = await bcrypt.hash("123456", 10);
      await Admin.create({
        username: "admin",
        email: "waqar321arshad@gmail.com",
        password: hashedPassword,
      });

      console.log("✅ Default Admin Created Successfully!");
    } catch (err) {
      console.log("⚠️ Admin creation check failed:", err.message);
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("❌ Startup error:", error);
    process.exit(1);
  }
};

startServer();
