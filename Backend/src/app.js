import express from "express";
import userRouter from "./routes/user.router.js";
import categoryRoutes from "./routes/category.router.js";
import itemRoutes from "./routes/item.router.js";
import notificationRoutes from "./routes/notification.router.js";
import claimRoutes from "./routes/claim.router.js";

import cors from "cors";
const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    Credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(express.static("public"));

app.use("/api/v1/user", userRouter);

app.use("/api/v1/items", itemRoutes);

app.use("/api/v1/categories", categoryRoutes);
app.use("/api/v1/claims", claimRoutes);

app.use("/api/v1/notifications", notificationRoutes);

export { app };
