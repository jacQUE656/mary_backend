import "dotenv/config";
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import chatRoutes from "./routes/chat.js";

const app = express();
app.use(cors());
app.use(express.json());

app.get("/health", (_, res) => res.json({ status: "MARY is awake" }));
app.use("/auth", authRoutes);
app.use("/chat", chatRoutes);

const port = process.env.PORT || 4000;
app.listen(port, () => console.log("MARY backend running on port", port));
