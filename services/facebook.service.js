import axios from "axios";
import CommentTree from "../models/commentTree.model.js";

async function saveCommentTree(comment, postId, parentCommentId = null, collected = []) {
  collected.push({
    id: comment.id,
    post_id: postId,
    parent_comment_id: parentCommentId,
    message: comment.message,
    from: comment.from,
    created_time: comment.created_time,
  });
  if (comment.comments && Array.isArray(comment.comments.data)) {
    for (const reply of comment.comments.data) {
      await saveCommentTree(reply, postId, comment.id, collected);
    }
  }
}

function buildCommentTree(comments) {
  const byId = new Map();
  comments.forEach((c) => {
    byId.set(c.id, { ...c, replies: [] });
  });

  const roots = [];

  byId.forEach((comment) => {
    if (comment.parent_comment_id) {
      const parent = byId.get(comment.parent_comment_id);
      if (parent) {
        parent.replies.push(comment);
      } else {
        roots.push(comment);
      }
    } else {
      roots.push(comment);
    }
  });

  return roots;
}

export async function fetchComments(postId) {
  try {
    const url = `https://graph.facebook.com/v23.0/${postId}/comments`;

    const { data } = await axios.get(url, {
      params: {
        access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
        fields:
          "id,message,from,created_time,comments{id,message,from,created_time,parent{id}}",
        limit: 100,
      },
    });

    const all = [];

    if (data.data) {
      for (const comment of data.data) {
        await saveCommentTree(comment, postId, null, all);
      }
    }
    const tree = buildCommentTree(all);
    await CommentTree.updateOne(
      { post_id: postId },
      { post_id: postId, comments: tree },
      { upsert: true }
    );

    return tree;
  } catch (err) {
    console.error("Facebook API Error (comments):", err.response?.data || err.message);
    return [];
  }
}

// 1) Call the ads endpoint on an ad account to get object_story_ids
// 2) For each story/post, call fetchComments to store its comments in MongoDB
export async function fetchAdAccountComments(adAccountId) {
  try {
    const url = `https://graph.facebook.com/v23.0/act_${adAccountId}/ads`;

    const { data } = await axios.get(url, {
      params: {
        access_token: process.env.FACEBOOK_PAGE_ACCESS_TOKEN,
        // Same as your curl: creative{effective_object_story_id, object_story_id}
        fields: "creative{effective_object_story_id,object_story_id}",
        limit: 100,
      },
    });

    const allComments = [];

    if (data.data) {
      for (const ad of data.data) {
        const creative = ad.creative || {};
        const storyId =
          creative.effective_object_story_id || creative.object_story_id;

        if (!storyId) continue;

        // This will fetch comments from:
        //   https://graph.facebook.com/v23.0/{storyId}/comments
        // and insert them into MongoDB via Comment model.
        const comments = await fetchComments(storyId);

        // Keep an in-memory list to return in the API response
        allComments.push(
          ...comments.map((c) => ({
            ...c,
            post_id: storyId,
          }))
        );
      }
    }

    return allComments;
  } catch (err) {
    console.error(
      "Facebook API Error (ads/object_story_id):",
      err.response?.data || err.message
    );
    return [];
  }
}
