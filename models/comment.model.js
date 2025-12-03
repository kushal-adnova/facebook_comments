import mongoose from "mongoose";

const CommentSchema = new mongoose.Schema({
  comment_id: String,
  post_id: String,
  // null for top-level comments, set to parent comment_id for replies
  parent_comment_id: { type: String, default: null },
  message: String,
  from: {
    id: String,
    name: String,
  },
  created_time: Date,
});

export default mongoose.model("Comment", CommentSchema);
