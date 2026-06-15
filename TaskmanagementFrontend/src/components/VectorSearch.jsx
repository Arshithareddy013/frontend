import React, { useState } from 'react';
import Layout from './Layout';
import { taskAPI } from '../services/api';
import toast from 'react-hot-toast';

const VectorSearch = () => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searched, setSearched] = useState(false);

    // Helper function to convert status number to string
    const getStatusText = (status) => {
        const statusMap = {
            1: 'PENDING',
            2: 'IN_PROGRESS',
            3: 'COMPLETED'
        };
        return statusMap[status] || 'PENDING';
    };

    // Helper function to convert priority number to string
    const getPriorityText = (priority) => {
        const priorityMap = {
            1: 'LOW',
            2: 'MEDIUM',
            3: 'HIGH',
            4: 'URGENT'
        };
        return priorityMap[priority] || 'MEDIUM';
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) {
            toast.error('Please enter a search query');
            return;
        }

        setLoading(true);
        setSearched(true);
        try {
            console.log("Searching for:", query);
            const response = await taskAPI.vectorSearch(query);
            console.log("Response:", response.data);
            
            if (response.data.code === 200) {
                const tasks = response.data.tasks || [];
                console.log("Tasks found:", tasks.length);
                setResults(tasks);
                if (tasks.length === 0) {
                    toast.info('No similar tasks found');
                } else {
                    toast.success(`Found ${tasks.length} similar tasks`);
                }
            } else {
                toast.error(response.data.message || 'Search failed');
            }
        } catch (error) {
            console.error('Search error:', error);
            toast.error('Failed to perform search');
        } finally {
            setLoading(false);
        }
    };

    const getSimilarityColor = (similarity) => {
        if (similarity > 0.7) return '#10b981';
        if (similarity > 0.5) return '#f59e0b';
        return '#6b7280';
    };

    return (
        <Layout>
            <div className="page-header">
                <h1>AI Vector Search</h1>
                <p>Search for tasks using natural language</p>
            </div>

            <div className="search-container">
                <form onSubmit={handleSearch} className="search-form">
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Describe what you're looking for... (e.g., 'urgent bug fixes' or 'client meeting notes')"
                        className="search-input"
                    />
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Searching...' : '🔍 Search'}
                    </button>
                </form>
            </div>

            {searched && (
                <div className="search-results">
                    <h2>Search Results ({results.length})</h2>
                    {results.length === 0 ? (
                        <div className="empty-state">
                            <p>No tasks found matching your query.</p>
                            <p>Try different keywords or create a new task!</p>
                        </div>
                    ) : (
                        <div className="tasks-grid">
                            {results.map(task => (
                                <div key={task._id || task.id} className="task-card result-card">
                                    <div className="task-card-header">
                                        <h3>{task.title}</h3>
                                        {task.similarity && (
                                            <span 
                                                className="similarity-badge"
                                                style={{ backgroundColor: getSimilarityColor(task.similarity) }}
                                            >
                                                {Math.round(task.similarity * 100)}% match
                                            </span>
                                        )}
                                    </div>
                                    <p className="task-description">{task.description || 'No description'}</p>
                                    <div className="task-meta">
                                        <span className="badge">
                                            {getStatusText(task.status)}
                                        </span>
                                        <span className="priority-badge">
                                            {getPriorityText(task.priority)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </Layout>
    );
};

export default VectorSearch;