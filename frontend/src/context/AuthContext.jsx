import React, { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
        setLoading(false);
    }, []);

    const login = async (email, password) => {
        const response = await api.post('/auth/login', { email, password });
        localStorage.setItem('user', JSON.stringify(response.data));
        setUser(response.data);
    };

    const register = async (name, email, password) => {
        const response = await api.post('/auth/register', { name, email, password });
        localStorage.setItem('user', JSON.stringify(response.data));
        setUser(response.data);
    };

    const logout = () => {
        localStorage.removeItem('user');
        setUser(null);
    };

    const updateContextUser = (newData) => {
        const updatedUser = { ...user, ...newData };
        localStorage.setItem('user', JSON.stringify(updatedUser));
        setUser(updatedUser);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, updateContextUser }}>
            {children}
        </AuthContext.Provider>
    );
};
