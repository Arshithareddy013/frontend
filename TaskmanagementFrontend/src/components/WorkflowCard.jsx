import React from 'react';

const WorkflowCard = ({ workflow, onDelete }) => {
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
            <div className="workflow-info">
                <h3>{workflow.name}</h3>
                <p>{workflow.description || 'No description'}</p>
                <div className="workflow-meta">
                    <span className={`status-badge ${getStatusColor(workflow.status)}`}>
                        {workflow.status || 'DRAFT'}
                    </span>
                    <span>Created: {new Date(workflow.created_at).toLocaleDateString()}</span>
                </div>
            </div>
            <button className="delete-workflow" onClick={() => onDelete(workflow.id)}>🗑️</button>
        </div>
    );
};

export default WorkflowCard;