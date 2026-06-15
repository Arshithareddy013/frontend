import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI } from '../services/api';
import Layout from './Layout';
import TaskCard from './TaskCard';
import TaskForm from './TaskForm';
import toast from 'react-hot-toast';

const TaskList = () => {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [filter, setFilter] = useState('ALL');
    const [error, setError] = useState(null);

    const isAdmin = user?.role === 1;
    const isManager = user?.role === 2;
    const canCreateTask = isAdmin || isManager;

    useEffect(() => {
        if (user?.id) {
            fetchTasks();
        }
    }, [user]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            setError(null);
            
            console.log("Fetching tasks for user ID:", user?.id);
            
            const response = await taskAPI.getTasksByUser(user?.id);
            
            if (response.data && response.data.code === 200) {
                const taskList = response.data.tasks || [];
                console.log("Tasks found:", taskList.length);
                setTasks(taskList);
                
                if (taskList.length === 0) {
                    toast('No tasks found. Create your first task!');
                }
            } else {
                setError(response.data?.message || 'Failed to fetch tasks');
                toast.error(response.data?.message || 'Failed to fetch tasks');
            }
        } catch (error) {
            console.error("Error fetching tasks:", error);
            setError(error.message);
            toast.error('Failed to load tasks');
        } finally {
            setLoading(false);
        }
    };

    const handleTaskCreated = () => {
        setShowForm(false);
        fetchTasks();
        toast.success('Task created successfully!');
    };

    const filteredTasks = filter === 'ALL' 
        ? tasks 
        : tasks.filter(task => task.status === filter);

    if (loading) {
        return (
            <Layout>
                <div style={{ textAlign: 'center', padding: '50px' }}>
                    <div className="spinner"></div>
                    <p>Loading tasks...</p>
                </div>
            </Layout>
        );
    }

    if (error) {
        return (
            <Layout>
                <div style={{ textAlign: 'center', padding: '50px', color: 'red' }}>
                    <p>Error: {error}</p>
                    <button className="btn btn-primary" onClick={fetchTasks}>Retry</button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="page-header">
                <div>
                    <h1>My Tasks</h1>
                    <p>Manage and track your tasks</p>
                </div>
                {canCreateTask && (
                    <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                        + New Task
                    </button>
                )}
            </div>

            {tasks.length > 0 && (
                <div className="filter-tabs">
                    <button onClick={() => setFilter('ALL')}>All ({tasks.length})</button>
                    <button onClick={() => setFilter('PENDING')}>
                        Pending ({tasks.filter(t => t.status === 'PENDING').length})
                    </button>
                    <button onClick={() => setFilter('IN_PROGRESS')}>
                        In Progress ({tasks.filter(t => t.status === 'IN_PROGRESS').length})
                    </button>
                    <button onClick={() => setFilter('COMPLETED')}>
                        Completed ({tasks.filter(t => t.status === 'COMPLETED').length})
                    </button>
                </div>
            )}

            <div className="tasks-grid">
                {filteredTasks.map(task => (
                    <TaskCard 
                        key={task.id} 
                        task={task} 
                        onRefresh={fetchTasks}
                    />
                ))}
                
                {filteredTasks.length === 0 && (
                    <div className="empty-state">
                        <div className="empty-icon">📋</div>
                        <h3>No tasks found</h3>
                        {canCreateTask ? (
                            <>
                                <p>Create your first task to get started</p>
                                <button className="btn btn-primary" onClick={() => setShowForm(true)}>
                                    Create New Task
                                </button>
                            </>
                        ) : (
                            <p>You have no tasks assigned. Contact your manager.</p>
                        )}
                    </div>
                )}
            </div>

            {showForm && canCreateTask && (
                <TaskForm 
                    onClose={() => setShowForm(false)}
                    onSuccess={handleTaskCreated}
                />
            )}
        </Layout>
    );
};

export default TaskList;