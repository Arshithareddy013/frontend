import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiUser, FiHome, FiCheckSquare, FiGrid, FiUsers, FiSearch } from 'react-icons/fi';

const Navbar = () => {
    const { user, logout, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    const isAdmin = user?.role === 1;
    const isManager = user?.role === 2;
    const isUser = user?.role === 3;

    if (!isAuthenticated) return null;

    return (
        <nav className="navbar">
            <div className="navbar-content">
                <Link to="/dashboard" className="logo">TaskFlow</Link>
                <div className="nav-links">
                    <Link to="/dashboard" className="nav-link">
                        <FiHome /> Dashboard
                    </Link>
                    <Link to="/tasks" className="nav-link">
                        <FiCheckSquare /> My Tasks
                    </Link>
                    <Link to="/vector-search" className="nav-link">
                        <FiSearch /> AI Search
                    </Link>
                    
                  
                    {/* Users - Only for Admin */}
                    {isAdmin && (
                        <Link to="/users" className="nav-link">
                            <FiUsers /> Users
                        </Link>
                    )}
                    
                    <div className="user-info">
                        <span className="role-badge">
                            {isAdmin ? '👑 Admin' : isManager ? '📋 Manager' : '👤 User'}
                        </span>
                        <span className="user-name">{user?.fullname}</span>
                        <button onClick={() => { logout(); navigate('/login'); }} className="btn btn-danger">
                            <FiLogOut /> Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;