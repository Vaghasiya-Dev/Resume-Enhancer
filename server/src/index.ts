import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files from storage directory
app.use("/storage", express.static(path.join(process.cwd(), "storage")));

app.get("/health", (req, res) => res.json({ status: "ok" }));

// register routes
import apiRouter from "./routes";
import { queueWorker } from "./services/queueWorker";
app.use("/api", apiRouter);

const port = process.env.PORT || 4000;
app.listen(port, () => {
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${port}`);
  queueWorker.start();
});
