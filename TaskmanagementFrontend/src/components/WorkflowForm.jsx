import React, { useState } from 'react';
import { workflowAPI } from '../services/api';
import toast from 'react-hot-toast';

const WorkflowForm = ({ onClose, onSuccess, userId }) => {
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        owner_id: userId
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            await workflowAPI.createWorkflow(formData);
            toast.success('Workflow created successfully!');
            onSuccess();
        } catch (error) {
            toast.error('Failed to create workflow');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content">
                <div className="modal-header">
                    <h2>Create New Workflow</h2>
                    <button onClick={onClose} className="close-btn">✕</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Name *</label>
                        <input type="text" name="name" className="form-control" onChange={handleChange} required />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Description</label>
                        <textarea name="description" className="form-control" rows="3" onChange={handleChange} />
                    </div>
                    <div className="modal-footer">
                        <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Workflow'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default WorkflowForm;