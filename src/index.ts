import "dotenv/config";
import express from "express";
import userRouter from "./routes/user.route.js";
import loginRouter from "./routes/login.js";
import pageRouter from "./routes/page.route.js";
import sectionRouter from "./routes/section.route.js";
import leadRouter from "./routes/lead.route.js";
import seoRouter from "./routes/seo.route.js";
import statRouter from "./routes/stat.route.js";
import publicRouter from "./routes/public.route.js";
import templateRouter from "./routes/template.route.js";
import { logger } from "./middleware/logger.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { success } from "./utils/response.js";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";

const app = express();

app.use(cors());
app.use(helmet());
app.use(compression());
app.use(morgan("dev"));
app.use(express.json());
app.use(logger);

app.get("/", (_req, res) => {
  success(res, { message: "Hello World" });
});

// Public visitor routes (no auth) — registered before authenticated routes
app.use("/p", publicRouter);

app.use("/users", userRouter);
app.use("/auth", loginRouter);
app.use("/pages", pageRouter);
app.use("/pages/:pageId/sections", sectionRouter);
app.use("/pages/:pageId/leads", leadRouter);
app.use("/pages/:pageId/seo", seoRouter);
app.use("/pages/:pageId/stats", statRouter);
app.use("/templates", templateRouter);

// Error handler must be registered after all routes
app.use(errorHandler);

const port = process.env.SERVER_PORT || 3000;

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}/`);
});
