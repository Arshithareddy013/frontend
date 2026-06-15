import React, { useState, useEffect } from 'react';
import { taskAPI, commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const TaskCard = ({ task, onRefresh }) => {
    const { user } = useAuth();
    const [showComments, setShowComments] = useState(false);
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState('');
    const [loading, setLoading] = useState(false);
    const [updatingStatus, setUpdatingStatus] = useState(false);
    const [editingCommentId, setEditingCommentId] = useState(null);
    const [editCommentText, setEditCommentText] = useState('');

    const isAdmin = user?.role === 1;
    const isManager = user?.role === 2;
    const canDeleteTask = isAdmin || isManager;

    const getStatusColor = (status) => {
        switch(status) {
            case 'COMPLETED': return 'badge-success';
            case 'IN_PROGRESS': return 'badge-warning';
            case 'PENDING': return 'badge-info';
            case 'BLOCKED': return 'badge-danger';
            default: return 'badge-secondary';
        }
    };

    const getPriorityColor = (priority) => {
        switch(priority) {
            case 'URGENT': return 'priority-urgent';
            case 'HIGH': return 'priority-high';
            case 'MEDIUM': return 'priority-medium';
            case 'LOW': return 'priority-low';
            default: return 'priority-medium';
        }
    };

    const fetchComments = async () => {
        try {
            const response = await commentAPI.getCommentsByTask(task.id);
            if (response.data.code === 200) {
                setComments(response.data.comments || []);
            }
        } catch (error) {
            console.error('Failed to fetch comments:', error);
        }
    };

    const addComment = async () => {
        if (!newComment.trim()) return;
        
        setLoading(true);
        try {
            const response = await commentAPI.addComment(
                task.id, 
                newComment, 
                user?.fullname || 'User'
            );
            if (response.data.code === 200) {
                toast.success('Comment added');
                setNewComment('');
                fetchComments();
            } else {
                toast.error(response.data.message || 'Failed to add comment');
            }
        } catch (error) {
            toast.error('Failed to add comment');
        } finally {
            setLoading(false);
        }
    };

    const startEditComment = (comment) => {
        setEditingCommentId(comment._id || comment.id);
        setEditCommentText(comment.comment);
    };

    const saveEditComment = async (commentId) => {
        if (!editCommentText.trim()) {
            toast.error('Comment cannot be empty');
            return;
        }
        
        try {
            const response = await commentAPI.updateComment(commentId, editCommentText);
            if (response.data.code === 200) {
                toast.success('Comment updated');
                setEditingCommentId(null);
                setEditCommentText('');
                fetchComments();
            } else {
                toast.error(response.data.message || 'Failed to update comment');
            }
        } catch (error) {
            toast.error('Failed to update comment');
        }
    };

    const cancelEditComment = () => {
        setEditingCommentId(null);
        setEditCommentText('');
    };

    const likeComment = async (commentId) => {
        try {
            const response = await commentAPI.likeComment(commentId);
            if (response.data.code === 200) {
                fetchComments();
            }
        } catch (error) {
            toast.error('Failed to like comment');
        }
    };

    const deleteComment = async (commentId) => {
        if (window.confirm('Are you sure you want to delete this comment?')) {
            try {
                const response = await commentAPI.deleteComment(commentId);
                if (response.data.code === 200) {
                    toast.success('Comment deleted');
                    fetchComments();
                }
            } catch (error) {
                toast.error('Failed to delete comment');
            }
        }
    };

    const updateStatus = async (newStatus) => {
        setUpdatingStatus(true);
        try {
            console.log(`🔄 Updating task ${task.id} to: ${newStatus}`);
            
            const response = await taskAPI.updateTaskStatus(task.id, newStatus);
            console.log("📥 Status update response:", response.data);
            
            if (response.data && response.data.code === 200) {
                toast.success(`Task marked as ${newStatus}`);
                onRefresh();
            } else {
                toast.error(response.data?.message || 'Failed to update status');
            }
        } catch (error) {
            console.error("❌ Status update error:", error);
            toast.error('Failed to update status');
        } finally {
            setUpdatingStatus(false);
        }
    };

    // DELETE TASK FUNCTION
    const handleDeleteTask = async () => {
        if (window.confirm(`Are you sure you want to delete task "${task.title}"?`)) {
            try {
                const response = await taskAPI.deleteTask(task.id);
                if (response.data.code === 200) {
                    toast.success('Task deleted successfully');
                    onRefresh();
                } else {
                    toast.error(response.data.message || 'Failed to delete task');
                }
            } catch (error) {
                console.error("Delete task error:", error);
                toast.error('Failed to delete task');
            }
        }
    };

    useEffect(() => {
        if (showComments) {
            fetchComments();
        }
    }, [showComments]);

    return (
        <div className="task-card">
            <div className="task-card-header">
                <h3>{task.title}</h3>
                <div className="task-card-buttons">
                    <button 
                        className="btn-comment" 
                        onClick={() => setShowComments(!showComments)}
                    >
                        💬 Comments ({comments.length})
                    </button>
                    {canDeleteTask && (
                        <button 
                            className="btn-delete-task"
                            onClick={handleDeleteTask}
                            title="Delete Task"
                        >
                            🗑️
                        </button>
                    )}
                </div>
            </div>
            <p className="task-description">{task.description || 'No description'}</p>
            
            <div className="task-meta">
                <span className={`badge ${getStatusColor(task.status)}`}>
                    {task.status || 'PENDING'}
                </span>
                <span className={`priority-badge ${getPriorityColor(task.priority)}`}>
                    {task.priority || 'MEDIUM'}
                </span>
                {task.dueDate && (
                    <span>Due: {new Date(task.dueDate).toLocaleDateString()}</span>
                )}
            </div>

            <div className="task-actions">
                <select 
                    onChange={(e) => updateStatus(e.target.value)} 
                    value={task.status || 'PENDING'}
                    disabled={updatingStatus}
                    className="status-select"
                >
                    <option value="PENDING">Pending</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="BLOCKED">Blocked</option>
                </select>
            </div>

            {showComments && (
                <div className="comments-section">
                    <div className="comments-list">
                        {comments.length === 0 && (
                            <p className="no-comments">No comments yet. Be the first to comment!</p>
                        )}
                        {comments.map(comment => {
                            const commentId = comment._id || comment.id;
                            const isEditing = editingCommentId === commentId;
                            
                            return (
                                <div key={commentId} className="comment-item">
                                    <div className="comment-header">
                                        <strong>{comment.userName}</strong>
                                        <small>{new Date(comment.createdat || comment.createdAt).toLocaleString()}</small>
                                    </div>
                                    
                                    {isEditing ? (
                                        <div className="comment-edit">
                                            <textarea
                                                value={editCommentText}
                                                onChange={(e) => setEditCommentText(e.target.value)}
                                                className="comment-edit-input"
                                                rows="2"
                                            />
                                            <div className="comment-edit-buttons">
                                                <button onClick={() => saveEditComment(commentId)} className="btn-save">
                                                    💾 Save
                                                </button>
                                                <button onClick={cancelEditComment} className="btn-cancel">
                                                    ❌ Cancel
                                                </button>
                                            </div>
                                        </div>
                                    ) : (
                                        <p className="comment-text">{comment.comment}</p>
                                    )}
                                    
                                    <div className="comment-actions">
                                        <button 
                                            className="like-btn"
                                            onClick={() => likeComment(commentId)}
                                        >
                                            ❤️ {comment.likes || 0}
                                        </button>
                                        {(comment.userId === user?.id || user?.role === 1) && !isEditing && (
                                            <>
                                                <button 
                                                    className="edit-btn"
                                                    onClick={() => startEditComment(comment)}
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button 
                                                    className="delete-comment-btn"
                                                    onClick={() => deleteComment(commentId)}
                                                >
                                                    🗑️ Delete
                                                </button>
                                            </>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                    <div className="add-comment">
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Write a comment..."
                            rows="2"
                        />
                        <button onClick={addComment} disabled={loading}>
                            {loading ? 'Posting...' : 'Post Comment'}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default TaskCard;