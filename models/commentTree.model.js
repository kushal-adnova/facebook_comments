import mongoose from "mongoose";

const CommentTreeSchema = new mongoose.Schema({
  post_id: { type: String, unique: true },
  comments: { type: [mongoose.Schema.Types.Mixed], default: [] },
});

export default mongoose.model("CommentTree", CommentTreeSchema);



