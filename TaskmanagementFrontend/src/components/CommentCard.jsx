import React, { useState } from 'react';
import { commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const CommentCard = ({ comment, onCommentUpdated }) => {
    const { user } = useAuth();
    const [isEditing, setIsEditing] = useState(false);
    const [editText, setEditText] = useState(comment.comment);
    const [updating, setUpdating] = useState(false);

    const canEdit = comment.userId === user?.id || user?.role === 1;
    const canDelete = comment.userId === user?.id || user?.role === 1;

    const handleEdit = async () => {
        if (!editText.trim()) {
            toast.error('Comment cannot be empty');
            return;
        }
        
        setUpdating(true);
        try {
            await commentAPI.updateComment(comment._id, editText);
            toast.success('Comment updated');
            setIsEditing(false);
            onCommentUpdated();
        } catch (error) {
            toast.error('Failed to update comment');
        } finally {
            setUpdating(false);
        }
    };

    const handleDelete = async () => {
        if (window.confirm('Are you sure you want to delete this comment?')) {
            setUpdating(true);
            try {
                await commentAPI.deleteComment(comment._id);
                toast.success('Comment deleted');
                onCommentUpdated();
            } catch (error) {
                toast.error('Failed to delete comment');
            } finally {
                setUpdating(false);
            }
        }
    };

    const handleLike = async () => {
        try {
            await commentAPI.likeComment(comment._id);
            onCommentUpdated();
        } catch (error) {
            toast.error('Failed to like comment');
        }
    };

    return (
        <div className="comment-item">
            <div className="comment-header">
                <strong>{comment.userName}</strong>
                <small>{new Date(comment.createdat).toLocaleString()}</small>
            </div>
            
            {isEditing ? (
                <div className="comment-edit">
                    <textarea
                        value={editText}
                        onChange={(e) => setEditText(e.target.value)}
                        className="comment-edit-input"
                        rows="2"
                    />
                    <div className="comment-edit-buttons">
                        <button onClick={handleEdit} disabled={updating} className="btn-save">
                            💾 Save
                        </button>
                        <button onClick={() => setIsEditing(false)} className="btn-cancel">
                            ❌ Cancel
                        </button>
                    </div>
                </div>
            ) : (
                <p className="comment-text">{comment.comment}</p>
            )}
            
            <div className="comment-actions">
                <button onClick={handleLike} className="like-btn">
                    ❤️ {comment.likes || 0}
                </button>
                {canEdit && !isEditing && (
                    <button onClick={() => setIsEditing(true)} className="edit-btn">
                        ✏️ Edit
                    </button>
                )}
                {canDelete && (
                    <button onClick={handleDelete} className="delete-comment-btn" disabled={updating}>
                        🗑️ Delete
                    </button>
                )}
            </div>
        </div>
    );
};

export default CommentCard;