import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { fetchComments, fetchAdAccountComments } from "./services/facebook.service.js";

dotenv.config();

const app = express();

// Connect MongoDB
mongoose
  .connect(process.env.MONGO_CONN_URL)
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error("MongoDB Error:", err));


app.get("/fetch-comments/:postId", async (req, res) => {
  const commentsTree = await fetchComments(req.params.postId);
  res.json({ total: commentsTree.length, comments: commentsTree });
});

app.get("/fetch-ad-comments/:adAccountId", async (req, res) => {
  const comments = await fetchAdAccountComments(req.params.adAccountId);
  res.json({ total: comments.length, comments });
});

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
