import React, { useEffect, useState } from "react";
import { Modal } from "../Modal";
import { Input } from "../Input";
import Loader from "../Loader";
import { MessageSquare, Send, User } from "lucide-react";
import api from "../../api/axios";
import { toast } from "sonner";
import { formatDate } from "../../utils/dateUtils";

export const TaskCommentsModal = ({ open, onCancel, task }) => {
  const [comments, setComments] = useState([]);
  const [comment, setComment] = useState("");

  const [loading, setLoading] = useState(false);
  const [commentLoading, setCommentLoading] = useState(false);

  const fetchComments = async () => {
    if (!task?._id) return;

    setLoading(true);

    try {
      const response = await api.get(`/task/my/${task._id}/comments`);

      if (response.data.success) {
        setComments(response.data.data);
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to fetch comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!open || !task?._id) return;

    setComment("");
    setComments([]);

    fetchComments();
  }, [open, task?._id]);

  const handleAddComment = async () => {
    const trimmedComment = comment.trim();

    if (!trimmedComment) {
      toast.error("Please enter a comment");
      return;
    }

    setCommentLoading(true);

    try {
      const response = await api.post(`/task/my/${task._id}/comment`, {
        comment: trimmedComment,
      });

      if (response.data.success) {
        toast.success(response.data.message || "Comment added successfully");

        setComment("");

        await fetchComments();
      }
    } catch (error) {
      console.error(error);

      toast.error(error.response?.data?.message || "Failed to add comment");
    } finally {
      setCommentLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onCancel={onCancel}
      onOpenChange={(isOpen) => {
        if (!isOpen) {
          onCancel();
        }
      }}
      onConfirm={handleAddComment}
      loading={commentLoading}
      title={
        <div className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-primary" />
          <span>Task Comments</span>
        </div>
      }
      confirmText="Add Comment"
      size="lg"
    >
      <div className="space-y-5">
        {/* Task Information */}
        <div className="rounded-lg border border-border bg-muted/30 p-4">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {task?.taskCode}
          </p>

          <h3 className="mt-1 text-base font-semibold text-foreground">
            {task?.title}
          </h3>
        </div>

        {/* Comments */}
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h4 className="text-sm font-semibold text-foreground">Comments</h4>

            <span className="text-xs text-muted-foreground">
              {comments.length} {comments.length === 1 ? "comment" : "comments"}
            </span>
          </div>

          <div className="max-h-80 overflow-y-auto rounded-lg border border-border bg-background p-4">
            {loading ? (
              <div className="flex h-40 items-center justify-center">
                <Loader />
              </div>
            ) : comments.length === 0 ? (
              <div className="flex h-40 flex-col items-center justify-center text-center">
                <MessageSquare className="mb-3 h-10 w-10 text-muted-foreground" />

                <p className="text-sm font-medium text-foreground">
                  No comments yet
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  Add the first comment for this task.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {comments.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-lg border border-border bg-card p-4"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-full bg-primary/10 p-2">
                          <User className="h-4 w-4 text-primary" />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-foreground">
                            {item.employee?.firstName || ""}{" "}
                            {item.employee?.lastName || ""}
                          </p>

                          <p className="text-xs text-muted-foreground">
                            {item.employee?.employeeCode || ""}
                          </p>
                        </div>
                      </div>

                      <span className="text-xs text-muted-foreground">
                        {formatDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                      {item.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Add Comment */}
        <Input
          isTextarea
          label="Add Comment"
          name="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Write your comment"
          rows={4}
          maxLength={2000}
          leftIcon={<MessageSquare className="h-4 w-4" />}
        />
      </div>
    </Modal>
  );
};
