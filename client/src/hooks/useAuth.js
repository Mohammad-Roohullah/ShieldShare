import { useAuth as useAuthContext } from '../context/AuthContext';

export const useAuth = () => {
  const { user, login, logout, loading, theme, toggleTheme } = useAuthContext();
  
  return {
    user,
    login,
    logout,
    loading,
    theme,
    toggleTheme,
    isAuthenticated: !!user
  };
};
