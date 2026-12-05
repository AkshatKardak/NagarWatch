import dotenv from "dotenv";
import path from "path";

// Load .env first, then .env.local overrides (mirrors Next.js convention)
dotenv.config({ path: path.resolve(process.cwd(), ".env") });
dotenv.config({ path: path.resolve(process.cwd(), ".env.local"), override: true });

import express from "express";
import cors from "cors";
import helmet from "helmet";
import http from "http";
import morgan from "morgan";
import { connectDB } from "./config/db";
import { initSocket } from "./config/socket";
import { errorHandler } from "./middleware/errorHandler";
import { clerkAuth } from "./middleware/auth";
import complaintRoutes from "./routes/complaints";
import userRoutes from "./routes/users";
import wardRoutes from "./routes/wards";
import contractorRoutes from "./routes/contractors";
import aiRoutes from "./routes/ai";
import analyticsRoutes from "./routes/analytics";
import webhookRoutes from "./routes/webhooks";
import { initWorkers } from "./jobs/slaWorker";
import { initWeeklyEmailScheduler } from "./jobs/weeklyEmailScheduler";
import { startSLAChecker } from "./jobs/slaChecker";

// Import models to register schemas
import "./models/User";
import "./models/Complaint";
import "./models/Ward";
import "./models/Contractor";
import "./models/BlacklistedContractor";
import "./models/Notification";

const app = express();
const PORT = process.env.PORT || 3001;

const ALLOWED_ORIGINS = [
  "https://nagarwatch.netlify.app",
  "http://localhost:3000",
  "http://localhost:3001",
  "http://127.0.0.1:3000",
  "http://127.0.0.1:3001",
  process.env.CLIENT_URL?.replace(/\/$/, ""),
  process.env.FRONTEND_URL?.replace(/\/$/, ""),
].filter(Boolean) as string[];

export function isAllowedOrigin(origin: string | undefined): boolean {
  if (!origin) return true; // Allow non-browser requests (Postman, curl, webhooks)
  const normalized = origin.replace(/\/$/, "");
  if (ALLOWED_ORIGINS.includes(normalized)) return true;
  if (normalized.endsWith(".netlify.app")) return true; // All Netlify branch and preview domains
  if (normalized.endsWith(".vercel.app")) return true;
  if (normalized.endsWith(".onrender.com")) return true;
  return false;
}

// Middleware
app.use(
  cors({
    origin: (origin, callback) => {
      if (isAllowedOrigin(origin)) {
        callback(null, true);
      } else {
        console.warn(`[CORS Blocked] Origin not allowed: ${origin}`);
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With", "Accept", "Origin"],
  })
);
app.use(helmet());
app.use(morgan("dev"));

// ⚠️ Webhook route is registered before express.json()
app.use("/webhooks", webhookRoutes);
app.use("/api/webhooks", webhookRoutes);
app.use("/api/v1/webhooks", webhookRoutes);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Apply Clerk auth
app.use(clerkAuth);

// Routes (supporting direct, /api, and /api/v1 paths)
app.use("/complaints", complaintRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/v1/complaints", complaintRoutes);

app.use("/users", userRoutes);
app.use("/api/users", userRoutes);
app.use("/api/v1/users", userRoutes);

app.use("/wards", wardRoutes);
app.use("/api/wards", wardRoutes);
app.use("/api/v1/wards", wardRoutes);

app.use("/contractors", contractorRoutes);
app.use("/api/contractors", contractorRoutes);
app.use("/api/v1/contractors", contractorRoutes);

app.use("/ai", aiRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/v1/ai", aiRoutes);

// Direct translation & transcription aliases
app.use("/translation", aiRoutes);
app.use("/api/translation", aiRoutes);
app.use("/transcription", aiRoutes);
app.use("/api/transcription", aiRoutes);

app.use("/analytics", analyticsRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Error handler
app.use(errorHandler);

// Start server
const server = http.createServer(app);

async function bootstrap(): Promise<void> {
  await connectDB();
  initSocket(server);
  initWorkers();
  initWeeklyEmailScheduler();
  startSLAChecker();

  // Seed CPWD Government Contractors & Debarred Registry
  void import("./seeds/cpwdContractors.seed")
    .then((m) => m.seedCPWDContractors())
    .catch((err) => console.warn("CPWD contractor seeding skipped:", err?.message || err));

  void import("./seeds/cpwdDebarredContractors.seed")
    .then((m) => m.seedCPWDDebarredContractors())
    .catch((err) => console.warn("CPWD debarred seeding skipped:", err?.message || err));

  if (process.env.AUTO_SEED_DEMO === "true") {
    void (async () => {
      try {
        const [{ Ward }, { Complaint }, { runDemoSeed }] = await Promise.all([
          import("./models/Ward"),
          import("./models/Complaint"),
          import("./seeds/demoComplaints.seed"),
        ]);
        const [wards, complaints] = await Promise.all([
          Ward.countDocuments(),
          Complaint.countDocuments(),
        ]);
        if (wards === 0 && complaints === 0) {
          await runDemoSeed({ reset: false });
        }
      } catch (err: any) {
        console.warn("Demo seeding skipped:", err?.message || err);
      }
    })();
  }

  server.listen(PORT, () => {
    console.log(`NagarWatch server running on port ${PORT}`);
  });
}

if (process.env.NODE_ENV !== "test") {
  void bootstrap();
}

export default app;
