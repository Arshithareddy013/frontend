import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import Layout from './Layout';
import toast from 'react-hot-toast';

const UserList = () => {
    const { user } = useAuth();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalUsers, setTotalUsers] = useState(0);
    const [updatingRole, setUpdatingRole] = useState(null);

    const isAdmin = user?.role === 1;

    useEffect(() => {
        if (!isAdmin) {
            window.location.href = '/dashboard';
            return;
        }
        fetchUsers();
    }, [page]);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError(null);
            console.log("Fetching users - Page:", page);
            
            const response = await userAPI.getAllUsers(page, 10);
            console.log("Users API Response:", response.data);
            
            if (response.data && response.data.code === 200) {
                setUsers(response.data.users || []);
                setTotalPages(response.data.totalpages || 1);
                setTotalUsers(response.data.totalusers || 0);
            } else {
                setError(response.data?.message || "Failed to fetch users");
                toast.error(response.data?.message || "Failed to fetch users");
            }
        } catch (error) {
            console.error("Failed to fetch users:", error);
            setError(error.message);
            toast.error("Failed to load users");
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId, newRole) => {
        console.log(`Updating user ${userId} role to: ${newRole}`);
        setUpdatingRole(userId);
        
        try {
            const response = await userAPI.updateUserRole(userId, newRole);
            console.log("Role update response:", response.data);
            
            if (response.data.code === 200) {
                toast.success(`User role updated successfully`);
                fetchUsers(); // Refresh the list
            } else {
                toast.error(response.data.message || 'Failed to update role');
            }
        } catch (error) {
            console.error("Role update error:", error);
            toast.error('Failed to update role');
        } finally {
            setUpdatingRole(null);
        }
    };

    const handleDeleteUser = async (userId, userName) => {
        if (window.confirm(`Are you sure you want to delete user "${userName}"?`)) {
            try {
                const response = await userAPI.deleteUser(userId);
                if (response.data.code === 200) {
                    toast.success('User deleted successfully');
                    fetchUsers();
                } else {
                    toast.error(response.data.message || 'Failed to delete user');
                }
            } catch (error) {
                console.error("Delete user error:", error);
                toast.error('Failed to delete user');
            }
        }
    };

    if (loading) return <div className="spinner">Loading users...</div>;
    if (error) return <div className="error-message">Error: {error}</div>;

    return (
        <Layout>
            <div className="page-header">
                <h1>User Management</h1>
                <p>Total Users: {totalUsers}</p>
            </div>

            {users.length === 0 ? (
                <div className="empty-state">
                    <p>No users found</p>
                </div>
            ) : (
                <>
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Phone</th>
                                <th>Role</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.map(u => (
                                <tr key={u.id}>
                                    <td>{u.fullname || '-'}</td>
                                    <td>{u.email || '-'}</td>
                                    <td>{u.phone || '-'}</td>
                                    <td>
                                        <select 
                                            value={u.role} 
                                            onChange={(e) => handleRoleChange(u.id, parseInt(e.target.value))}
                                            className="role-select"
                                            disabled={u.id === user?.id || updatingRole === u.id}
                                        >
                                            <option value="1">Admin</option>
                                            <option value="2">Manager</option>
                                            <option value="3">User</option>
                                        </select>
                                    </td>
                                    <td>
                                        <span className={u.status === 1 ? 'badge-success' : 'badge-danger'}>
                                            {u.status === 1 ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td>
                                        <button 
                                            className="btn btn-sm btn-danger"
                                            onClick={() => handleDeleteUser(u.id, u.fullname)}
                                            disabled={u.id === user?.id}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="pagination">
                        <button 
                            disabled={page === 1} 
                            onClick={() => setPage(page - 1)}
                            className="btn btn-secondary"
                        >
                            Previous
                        </button>
                        <span>Page {page} of {totalPages}</span>
                        <button 
                            disabled={page === totalPages} 
                            onClick={() => setPage(page + 1)}
                            className="btn btn-secondary"
                        >
                            Next
                        </button>
                    </div>
                </>
            )}
        </Layout>
    );
};

export default UserList;