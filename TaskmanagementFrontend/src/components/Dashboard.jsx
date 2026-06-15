import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskAPI, workflowAPI, userAPI } from '../services/api';
import Layout from './Layout';

const Dashboard = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalTasks: 0,
        completedTasks: 0,
        pendingTasks: 0,
        inProgressTasks: 0,
        totalWorkflows: 0,
        totalUsers: 0
    });
    const [recentTasks, setRecentTasks] = useState([]);
    const [recentUsers, setRecentUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    const isAdmin = user?.role === 1;
    const isManager = user?.role === 2;
    const isUser = user?.role === 3;

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch user's tasks
            const tasksRes = await taskAPI.getTasksByUser(user?.id);
            const tasks = tasksRes.data.tasks || [];
            
            setStats(prev => ({
                ...prev,
                totalTasks: tasks.length,
                completedTasks: tasks.filter(t => t.status === 'COMPLETED').length,
                pendingTasks: tasks.filter(t => t.status === 'PENDING').length,
                inProgressTasks: tasks.filter(t => t.status === 'IN_PROGRESS').length
            }));
            setRecentTasks(tasks.slice(0, 5));

            // Admin and Manager can see workflows
            if (isAdmin || isManager) {
                const workflowsRes = await workflowAPI.getWorkflowsByOwner(user?.id);
                const workflows = workflowsRes.data.workflows || [];
                setStats(prev => ({ ...prev, totalWorkflows: workflows.length }));
            }

            // Only Admin can see all users
            if (isAdmin) {
                const usersRes = await userAPI.getAllUsers(1, 5);
                const users = usersRes.data.users || [];
                setStats(prev => ({ ...prev, totalUsers: usersRes.data.totalpages || 0 }));
                setRecentUsers(users.slice(0, 5));
            }

        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="spinner"></div>;

    return (
        <Layout>
            <div className="welcome-section">
                <h1>Welcome, {user?.fullname}!</h1>
                <p className="role-badge">
                    Role: {isAdmin ? 'Administrator' : isManager ? 'Manager' : 'User'}
                </p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>My Tasks</h3>
                    <div className="stat-value">{stats.totalTasks}</div>
                </div>
                <div className="stat-card">
                    <h3>Completed</h3>
                    <div className="stat-value">{stats.completedTasks}</div>
                </div>
                <div className="stat-card">
                    <h3>In Progress</h3>
                    <div className="stat-value">{stats.inProgressTasks}</div>
                </div>
                
                {/* Admin extra stats */}
                {isAdmin && (
                    <>
                        <div className="stat-card">
                            <h3>Total Users</h3>
                            <div className="stat-value">{stats.totalUsers}</div>
                        </div>
                        <div className="stat-card">
                            <h3>Workflows</h3>
                            <div className="stat-value">{stats.totalWorkflows}</div>
                        </div>
                    </>
                )}
                
                {/* Manager extra stats */}
                {isManager && (
                    <div className="stat-card">
                        <h3>Workflows</h3>
                        <div className="stat-value">{stats.totalWorkflows}</div>
                    </div>
                )}
            </div>

            {/* Recent Tasks - Everyone sees */}
            <div className="recent-section">
                <h2>My Recent Tasks</h2>
                {recentTasks.length === 0 ? (
                    <div className="empty-state-small">
                        <p>No tasks assigned to you yet.</p>
                        {isAdmin || isManager ? (
                            <p>Click "Create New Task" to assign tasks to users.</p>
                        ) : (
                            <p>Contact your manager to get tasks assigned.</p>
                        )}
                    </div>
                ) : (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Title</th>
                                <th>Status</th>
                                <th>Priority</th>
                                <th>Due Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentTasks.map(task => (
                                <tr key={task.id}>
                                    <td>{task.title}</td>
                                    <td>
                                        <span className={`badge badge-${task.status?.toLowerCase()}`}>
                                            {task.status}
                                        </span>
                                    </td>
                                    <td>
                                        <span className={`priority-${task.priority?.toLowerCase()}`}>
                                            {task.priority}
                                        </span>
                                    </td>
                                    <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '-'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>

            {/* Recent Users - Admin only */}
            {isAdmin && recentUsers.length > 0 && (
                <div className="recent-section">
                    <h2>Recent Users</h2>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Role</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentUsers.map(u => (
                                <tr key={u.id}>
                                    <td>{u.fullname}</td>
                                    <td>{u.email}</td>
                                    <td>{u.role === 1 ? 'Admin' : u.role === 2 ? 'Manager' : 'User'}</td>
                                    <td>{u.status === 1 ? 'Active' : 'Inactive'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Quick Actions - Only for Admin and Manager */}
            {(isAdmin || isManager) && (
                <div className="quick-actions">
                    <h2>Quick Actions</h2>
                    <div className="action-buttons">
                        <button className="btn btn-primary" onClick={() => window.location.href = '/tasks'}>
                            Create New Task
                        </button>
                        <button className="btn btn-secondary" onClick={() => window.location.href = '/vector-search'}>
                            AI Search
                        </button>
                     
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default Dashboard;