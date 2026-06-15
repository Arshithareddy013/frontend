import React from 'react';
import { useAuth } from '../context/AuthContext';
import Layout from './Layout';

const UserProfile = () => {
    const { user } = useAuth();

    return (
        <Layout>
            <h1>My Profile</h1>
            <div className="profile-card">
                <div className="profile-info">
                    <div className="info-row">
                        <strong>Full Name:</strong> <span>{user?.fullname}</span>
                    </div>
                    <div className="info-row">
                        <strong>Email:</strong> <span>{user?.email}</span>
                    </div>
                    <div className="info-row">
                        <strong>Phone:</strong> <span>{user?.phone}</span>
                    </div>
                    <div className="info-row">
                        <strong>Role:</strong> <span>{user?.role === 1 ? 'Admin' : user?.role === 2 ? 'Manager' : 'User'}</span>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default UserProfile;