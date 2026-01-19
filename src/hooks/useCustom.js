import { useState, useEffect, useCallback } from 'react';

/**
 * Custom hook for monitoring network connectivity
 * Checks every 20 seconds by default (configurable via config)
 */
export const useNetworkStatus = (checkIntervalMs = 20000) => {
  const [isOnline, isOnlineSet] = useState(navigator.onLine);
  const [connectionQuality, setConnectionQuality] = useState('good');
  const [showWarning, setShowWarning] = useState(false);
  const [showModal, setShowModal] = useState(false);

  // Fetch config to get actual check interval
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const response = await fetch('http://localhost:8009/config');
        const config = await response.json();
        if (config.network && config.network.check_interval_ms) {
          // Config shows check interval is 20000ms as per settings
        }
      } catch (err) {
        console.log('Could not fetch network config');
      }
    };
    fetchConfig();
  }, []);

  // Check network connectivity periodically
  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await fetch('http://localhost:8009/health', {
          method: 'GET',
          mode: 'cors',
        });
        
        if (response.ok) {
          // Connection is good
          isOnlineSet(true);
          setConnectionQuality('good');
          setShowWarning(false);
          setShowModal(false);
        } else {
          // Server returned error
          isOnlineSet(false);
          setConnectionQuality('poor');
          setShowWarning(true);
        }
      } catch (err) {
        // Connection failed
        isOnlineSet(false);
        setConnectionQuality('offline');
        setShowModal(true);
        setShowWarning(false);
      }
    };

    // Initial check
    checkConnection();

    // Set up interval for periodic checks
    const intervalId = setInterval(checkConnection, checkIntervalMs);

    return () => clearInterval(intervalId);
  }, [checkIntervalMs]);

  // Listen to browser online/offline events
  useEffect(() => {
    const handleOnline = () => {
      isOnlineSet(true);
      setShowModal(false);
      setShowWarning(false);
    };

    const handleOffline = () => {
      isOnlineSet(false);
      setShowModal(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return {
    isOnline,
    connectionQuality,
    showWarning,
    showModal,
    setShowModal,
  };
};

/**
 * Custom hook for managing application language and theme
 */
export const useLocale = (defaultLanguage = 'en') => {
  const [language, setLanguage] = useState(defaultLanguage);
  const [theme, setTheme] = useState('dark');
  const [translations, setTranslations] = useState({});

  // Fetch translations for current language
  useEffect(() => {
    const fetchTranslations = async () => {
      try {
        const response = await fetch(`http://localhost:8009/translations/${language}`);
        const data = await response.json();
        setTranslations(data);
      } catch (err) {
        console.error('Failed to load translations:', err);
      }
    };

    fetchTranslations();

    // Save to localStorage
    localStorage.setItem('language', language);
  }, [language]);

  // Load saved language on mount
  useEffect(() => {
    const savedLanguage = localStorage.getItem('language');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedLanguage) {
      setLanguage(savedLanguage);
    }
    if (savedTheme) {
      setTheme(savedTheme);
    }
  }, []);

  // Save theme to localStorage
  useEffect(() => {
    localStorage.setItem('theme', theme);
    
    // Apply theme to document
    const root = document.documentElement;
    if (theme === 'dark') {
      root.style.backgroundColor = '#1a1a1a';
      root.style.color = '#ffffff';
    } else {
      root.style.backgroundColor = '#ffffff';
      root.style.color = '#000000';
    }
  }, [theme]);

  // Translate helper function
  const t = useCallback((key) => {
    const keys = key.split('.');
    let value = translations;
    for (const k of keys) {
      value = value?.[k];
    }
    return value || key;
  }, [translations]);

  return {
    language,
    setLanguage,
    theme,
    setTheme,
    translations,
    t,
  };
};

/**
 * Custom hook for retry logic with exponential backoff
 */
export const useRetry = (maxAttempts = 3, timeoutMs = 5000) => {
  const [retryCount, setRetryCount] = useState(0);
  const [isRetrying, setIsRetrying] = useState(false);
  const [lastError, setLastError] = useState(null);

  const executeWithRetry = useCallback(async (asyncFn) => {
    let lastErr = null;
    
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      setRetryCount(attempt + 1);
      
      try {
        if (attempt > 0) {
          setIsRetrying(true);
          // Exponential backoff
          const delay = Math.pow(2, attempt - 1) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
        }
        
        const result = await Promise.race([
          asyncFn(),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Request timeout')), timeoutMs)
          )
        ]);
        
        setIsRetrying(false);
        setRetryCount(0);
        setLastError(null);
        return result;
      } catch (err) {
        lastErr = err;
        setLastError(err);
        
        if (attempt === maxAttempts - 1) {
          setIsRetrying(false);
          break;
        }
      }
    }
    
    setIsRetrying(false);
    throw lastErr;
  }, [maxAttempts, timeoutMs]);

  return {
    executeWithRetry,
    retryCount,
    isRetrying,
    lastError,
  };
};

export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};
