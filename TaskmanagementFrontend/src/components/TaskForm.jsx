import React, { useState } from 'react';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';

const TaskForm = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        priority: 'MEDIUM',
        due_date: ''
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title.trim()) {
            toast.error('Title is required');
            return;
        }
        
        setLoading(true);
        
        const taskData = {
            title: formData.title,
            description: formData.description || '',
            priority: formData.priority,
            status: "PENDING",
            assignedTo: 1,
            createdBy: 1
        };
        
        if (formData.due_date) {
            taskData.dueDate = formData.due_date;
        }
        
        try {
            const response = await taskAPI.createTask(taskData);
            if (response.data && response.data.code === 200) {
                toast.success('Task created successfully!');
                onSuccess();
                onClose();
            } else {
                toast.error(response.data?.message || 'Failed to create task');
            }
        } catch (error) {
            toast.error('Failed to create task');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Create New Task</h2>
                    <button type="button" onClick={onClose} className="close-btn">✕</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Title *</label>
                        <input type="text" name="title" className="form-control" onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea name="description" className="form-control" rows="3" onChange={handleChange} />
                    </div>
                    <div className="form-row">
                        <div className="form-group">
                            <label className="form-label">Priority</label>
                            <select name="priority" className="form-control" onChange={handleChange}>
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                                <option value="URGENT">Urgent</option>
                            </select>
                        </div>
                        <div className="form-group">
                            <label className="form-label">Due Date</label>
                            <input type="datetime-local" name="due_date" className="form-control" onChange={handleChange} />
                        </div>
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Task'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default TaskForm;