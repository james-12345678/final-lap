import React, { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useFollowUpHub } from '@/hooks/use-followup-hub';

const FollowUpHubConnector: React.FC = () => {
  const { user } = useAuth();
  const [token, setToken] = useState<string | null>(null);

  // Monitor for token in localStorage
  useEffect(() => {
    const checkToken = () => {
      const storedToken = localStorage.getItem('auth_token');
      setToken(storedToken);
    };

    // Check on mount
    checkToken();

    // Listen for storage changes (e.g., from other tabs)
    window.addEventListener('storage', checkToken);

    // Custom event for token updates
    const handleTokenUpdate = () => {
      checkToken();
    };
    window.addEventListener('authTokenUpdated', handleTokenUpdate);

    return () => {
      window.removeEventListener('storage', checkToken);
      window.removeEventListener('authTokenUpdated', handleTokenUpdate);
    };
  }, []);

  // Establish SignalR connection when user is authenticated and has token
  useFollowUpHub(!!user && !!token, token);

  // This component doesn't render anything
  return null;
};

export default FollowUpHubConnector;
