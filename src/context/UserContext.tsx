import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { api } from '../api/axios';

interface UserProfile {
  id: number;
  email: string;
  name: string;
  full_name?: string;
  age?: number;
  height?: number;
  weight?: number;
  gender?: string;
  activity_level?: string;
  fitness_goal?: string;
  target_weight?: number;
  onboarding_completed: boolean;
}

interface UserContextType {
  user: UserProfile | null;
  loading: boolean;
  refreshUser: () => Promise<void>;
  logout: () => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUser = async () => {
    try {
      const token = localStorage.getItem('token');
      const userId = localStorage.getItem('userId');
      
      if (!token || !userId) {
        setLoading(false);
        return;
      }

      // Set userId header for all requests
      api.defaults.headers.common['x-user-id'] = userId;
      
      const response = await api.get('/profile');
      setUser(response.data);
    } catch (error) {
      console.error('Failed to fetch user:', error);
      // If error, clear auth data
      localStorage.removeItem('token');
      localStorage.removeItem('userId');
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const refreshUser = async () => {
    await fetchUser();
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    delete api.defaults.headers.common['x-user-id'];
    setUser(null);
    window.location.href = '/';
  };

  return (
    <UserContext.Provider value={{ user, loading, refreshUser, logout }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUser must be used within UserProvider');
  }
  return context;
};
