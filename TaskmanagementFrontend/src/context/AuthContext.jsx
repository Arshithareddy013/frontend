import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI, userAPI } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            // Clean token on load
            let cleanToken = token;
            if (cleanToken.includes(',')) {
                cleanToken = cleanToken.split(',')[0].trim();
            }
            if (cleanToken !== token) {
                localStorage.setItem('token', cleanToken);
            }
            loadUser();
        } else {
            setLoading(false);
            setIsAuthenticated(false);
        }
    }, []);

    const loadUser = async () => {
        try {
            const response = await userAPI.getProfile();
            console.log("=== LOAD USER RESPONSE ===");
            console.log("Full response:", response.data);
            
            if (response.data.code === 200 && response.data.user) {
                console.log("User object from API:", response.data.user);
                console.log("User ID:", response.data.user.id);
                console.log("User ID type:", typeof response.data.user.id);
                console.log("User fullname:", response.data.user.fullname);
                console.log("User role:", response.data.user.role);
                
                setUser(response.data.user);
                setIsAuthenticated(true);
                localStorage.setItem('user', JSON.stringify(response.data.user));
            } else {
                console.warn("No user data in response");
                localStorage.removeItem('token');
                setIsAuthenticated(false);
            }
        } catch (error) {
            console.error('Failed to load user:', error);
            localStorage.removeItem('token');
            setIsAuthenticated(false);
        } finally {
            setLoading(false);
        }
    };

    const signup = async (userData) => {
        try {
            const response = await authAPI.signup(userData);
            console.log("Signup response:", response.data);
            
            if (response.data.code === 200) {
                toast.success('Registration successful! Please login.');
                return { success: true };
            } else {
                toast.error(response.data.message || 'Registration failed');
                return { success: false, message: response.data.message };
            }
        } catch (error) {
            console.error("Signup error:", error);
            toast.error('Registration failed');
            return { success: false, message: error.message };
        }
    };

    const signin = async (credentials) => {
        try {
            console.log("Signin called with:", credentials);
            const response = await authAPI.signin(credentials);
            console.log("Signin response:", response.data);
            
            if (response.data && response.data.jwt) {
                let token = response.data.jwt;
                // Clean token - remove any commas
                if (token.includes(',')) {
                    token = token.split(',')[0].trim();
                }
                localStorage.setItem('token', token);
                console.log("Token saved to localStorage");
                
                // Load user profile
                try {
                    const profileResponse = await userAPI.getProfile();
                    console.log("Profile response:", profileResponse.data);
                    
                    if (profileResponse.data.code === 200 && profileResponse.data.user) {
                        console.log("User loaded from profile:", profileResponse.data.user);
                        console.log("User ID from profile:", profileResponse.data.user.id);
                        setUser(profileResponse.data.user);
                        setIsAuthenticated(true);
                        localStorage.setItem('user', JSON.stringify(profileResponse.data.user));
                    } else {
                        console.warn("Profile response had no user data, using fallback");
                        const basicUser = {
                            id: 1,
                            fullname: credentials.username,
                            email: credentials.username + "@temp.com",
                            role: 3
                        };
                        setUser(basicUser);
                        setIsAuthenticated(true);
                        localStorage.setItem('user', JSON.stringify(basicUser));
                    }
                } catch (profileError) {
                    console.warn("Could not load profile, but login is still valid", profileError);
                    const basicUser = {
                        id: 1,
                        fullname: credentials.username,
                        email: credentials.username + "@temp.com",
                        role: 3
                    };
                    setUser(basicUser);
                    setIsAuthenticated(true);
                    localStorage.setItem('user', JSON.stringify(basicUser));
                }
                
                toast.success('Login successful!');
                return { success: true };
            } else {
                toast.error(response.data?.message || 'Invalid credentials');
                return { success: false, message: response.data?.message };
            }
        } catch (error) {
            console.error("Signin error:", error);
            toast.error('Login failed. Please check your credentials.');
            return { success: false, message: error.message };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setIsAuthenticated(false);
        toast.success('Logged out successfully');
    };

    return (
        <AuthContext.Provider value={{ 
            user, 
            loading, 
            signup, 
            signin, 
            logout, 
            isAuthenticated 
        }}>
            {children}
        </AuthContext.Provider>
    );
};