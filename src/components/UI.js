import React from 'react';
import { t, setLanguage } from '../locales/i18n';

export const Header = ({ title, language, onLanguageChange, theme, onThemeChange }) => {
  // Ensure language is synced
  setLanguage(language);
  
  return (
    <header style={headerStyle(theme)}>
      <div className="header-content">
        <h1>{title}</h1>
        <div className="header-controls">
          <select 
            value={language} 
            onChange={(e) => onLanguageChange(e.target.value)}
            style={selectStyle}
          >
            <option value="en">English</option>
            <option value="zh-TW">繁體中文</option>
          </select>
          <button 
            onClick={() => onThemeChange(theme === 'dark' ? 'light' : 'dark')}
            style={buttonStyle(theme)}
          >
            {theme === 'dark' ? '☀️ ' + t('labels.light') : '🌙 ' + t('labels.dark')}
          </button>
        </div>
      </div>
    </header>
  );
};

export const DataManagementCard = ({ title, children, theme }) => {
  return (
    <div style={cardStyle(theme)}>
      <h2>{title}</h2>
      {children}
    </div>
  );
};

export const NetworkStatusBanner = ({ isOnline, quality, theme }) => {
  if (isOnline && quality === 'good') return null;

  let message = t('messages.network_unstable');
  if (!isOnline) message = t('messages.no_internet');

  return (
    <div style={bannerStyle(!isOnline, theme)}>
      {message}
    </div>
  );
};

// Styling utilities
const headerStyle = (theme) => ({
  padding: '20px',
  backgroundColor: theme === 'dark' ? '#1a1a1a' : '#ffffff',
  color: theme === 'dark' ? '#ffffff' : '#000000',
  borderBottom: '1px solid ' + (theme === 'dark' ? '#333' : '#ddd'),
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
});

const cardStyle = (theme) => ({
  backgroundColor: theme === 'dark' ? '#2a2a2a' : '#f5f5f5',
  color: theme === 'dark' ? '#ffffff' : '#000000',
  padding: '20px',
  margin: '15px',
  borderRadius: '8px',
  boxShadow: '0 2px 4px ' + (theme === 'dark' ? 'rgba(0,0,0,0.5)' : 'rgba(0,0,0,0.1)')
});

const bannerStyle = (isOffline, theme) => ({
  padding: '15px',
  backgroundColor: isOffline ? '#d32f2f' : '#f57c00',
  color: '#ffffff',
  textAlign: 'center',
  fontWeight: 'bold',
  position: 'sticky',
  top: 0,
  zIndex: 1000
});

const selectStyle = {
  padding: '8px 12px',
  marginRight: '10px',
  borderRadius: '4px',
  border: '1px solid #ccc',
  fontSize: '14px',
  cursor: 'pointer'
};

const buttonStyle = (theme) => ({
  padding: '8px 15px',
  backgroundColor: theme === 'dark' ? '#333' : '#e0e0e0',
  color: theme === 'dark' ? '#fff' : '#000',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
  fontSize: '14px'
});
