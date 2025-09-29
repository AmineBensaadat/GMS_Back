import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import membersRoutes from "./routes/membersRoutes.js";
import subscriptionsRoutes from "./routes/subscriptionsRoutes.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/members", membersRoutes);
app.use('/api/subscriptions', subscriptionsRoutes); // Add this line


const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
