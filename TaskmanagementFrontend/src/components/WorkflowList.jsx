import React from 'react';
import { FiTrash2, FiFolder } from 'react-icons/fi';

const WorkflowCard = ({ workflow, onDelete, isAdmin }) => {
    const getStatusColor = (status) => {
        switch(status) {
            case 'ACTIVE': return 'status-active';
            case 'COMPLETED': return 'status-completed';
            case 'ARCHIVED': return 'status-archived';
            default: return 'status-draft';
        }
    };

    return (
        <div className="workflow-card">
            <div className="workflow-icon">
                <FiFolder />
            </div>
            <div className="workflow-info">
                <h3>{workflow.name}</h3>
                <p>{workflow.description || 'No description'}</p>
                <div className="workflow-meta">
                    <span className={`status-badge ${getStatusColor(workflow.status)}`}>
                        {workflow.status || 'DRAFT'}
                    </span>
                    <span className="created-date">
                        Created: {new Date(workflow.created_at).toLocaleDateString()}
                    </span>
                </div>
            </div>
            {/* Only show delete button for Admin */}
            {isAdmin && (
                <button className="delete-workflow" onClick={() => onDelete(workflow.id)}>
                    <FiTrash2 />
                </button>
            )}
        </div>
    );
};

export default WorkflowCard;