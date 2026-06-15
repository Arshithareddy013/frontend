import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import Layout from './Layout';

const DebugTasks = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTasks();
    }, []);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            console.log("Fetching tasks for user:", user);
            
            const response = await taskAPI.getTasksByUser(user?.id);
            console.log("Full response:", response);
            
            if (response.data && response.data.code === 200) {
                setTasks(response.data.tasks || []);
                setError(null);
            } else {
                setError(response.data?.message || "Failed to fetch tasks");
            }
        } catch (err) {
            console.error("Error fetching tasks:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="spinner">Loading...</div>;
    if (error) return <div className="error">Error: {error}</div>;

    return (
        <Layout>
            <h1>Debug - Tasks in Database</h1>
            <p>User ID: {user?.id}</p>
            <p>Total Tasks Found: {tasks.length}</p>
            
            {tasks.length === 0 ? (
                <div className="empty-state">
                    <p>No tasks found in database!</p>
                    <button onClick={fetchTasks} className="btn btn-primary">Refresh</button>
                </div>
            ) : (
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Title</th>
                            <th>Status</th>
                            <th>Priority</th>
                            <th>Assigned To</th>
                        </tr>
                    </thead>
                    <tbody>
                        {tasks.map(task => (
                            <tr key={task.id}>
                                <td>{task.id}</td>
                                <td>{task.title}</td>
                                <td>{task.status}</td>
                                <td>{task.priority}</td>
                                <td>{task.assignedTo}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </Layout>
    );
};

export default DebugTasks;