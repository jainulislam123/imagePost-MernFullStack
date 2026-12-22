const express = require("express");
const cookieParser = require("cookie-parser");

const postRoutes = require("./routes/post.routes");
const authroutes = require("./routes/auth.routes");
const cors = require("cors");
const app = express();
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true,
  }),
);
app.use(express.json());
app.use(cookieParser());
app.use("/api/auth", authroutes);
app.use("/api/post", postRoutes);
module.exports = app;
