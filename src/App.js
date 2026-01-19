import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNetworkStatus, useLocalStorage } from './hooks/useCustom';
import { initTranslations, t, setLanguage } from './locales/i18n';
import { Header, DataManagementCard, NetworkStatusBanner } from './components/UI';
import './App.css';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8009';

function App() {
  const [language, setLanguageState] = useLocalStorage('language', 'en');
  const [theme, setTheme] = useLocalStorage('theme', 'light');
  const [loading, setLoading] = useState(true);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [calculationResults, setCalculationResults] = useState(null);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const { isOnline, connectionQuality } = useNetworkStatus(20000);

  // Initialize translations on startup
  useEffect(() => {
    initTranslations();
    setLanguage(language);
    setLoading(false);
  }, []);

  // Update language when it changes
  useEffect(() => {
    setLanguage(language);
  }, [language]);

  // Force re-render by using language in render
  const getTranslation = (key) => {
    setLanguage(language);
    return t(key);
  };

  const handleLanguageChange = (newLang) => {
    setLanguageState(newLang);
  };

  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
  };

  const handleDownloadTemplate = async (schemaType) => {
    try {
      const schemaMap = { 'A': 'schema_a', 'B': 'schema_b' };
      const response = await axios.get(
        `${API_BASE_URL}/template/${schemaMap[schemaType]}`,
        { responseType: 'blob' }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `template_${schemaType}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
      
      setSuccessMessage(`Template downloaded successfully!`);
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Failed to download template');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);
    formData.append('schema_type', 'schema_a');

    try {
      const response = await axios.post(`${API_BASE_URL}/upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      setUploadedFile(file.name);
      setSuccessMessage(t('messages.file_uploaded_success'));
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleCalculateCommission = async () => {
    if (!uploadedFile) {
      setError('Please upload a file first');
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/calculate/commission`);
      setCalculationResults(response.data.results);
      setSuccessMessage(t('messages.calculation_unavailable'));
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Calculation failed');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleCalculateTax = async () => {
    if (!uploadedFile) {
      setError('Please upload a file first');
      return;
    }

    try {
      const response = await axios.post(`${API_BASE_URL}/calculate/tax`);
      setCalculationResults(response.data.results);
      setSuccessMessage('Tax calculation completed successfully');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err) {
      setError('Tax calculation failed');
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleDownloadResults = async () => {
    if (!calculationResults) {
      setError('No results to download');
      return;
    }

    try {
      const timestamp = new Date().toISOString().split('T')[0];
      const csv = convertToCSV(calculationResults);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `processed_payroll_${timestamp}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentElement.removeChild(link);
    } catch (err) {
      setError('Download failed');
    }
  };

  const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csv = [
      headers.join(','),
      ...data.map(row => headers.map(h => JSON.stringify(row[h])).join(','))
    ].join('\n');
    
    return csv;
  };

  if (loading) {
    return <div style={loadingStyle}>Loading...</div>;
  }

  const bgColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
  const textColor = theme === 'dark' ? '#ffffff' : '#000000';

  return (
    <div style={{ backgroundColor: bgColor, color: textColor, minHeight: '100vh' }}>
      <NetworkStatusBanner isOnline={isOnline} quality={connectionQuality} theme={theme} />
      <Header 
        title={getTranslation('titles.app_title')}
        language={language}
        onLanguageChange={handleLanguageChange}
        theme={theme}
        onThemeChange={handleThemeChange}
      />

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px' }}>
        {error && <div style={alertStyle('error')}>{error}</div>}
        {successMessage && <div style={alertStyle('success')}>{successMessage}</div>}

        <DataManagementCard title={getTranslation('titles.data_management')} theme={theme}>
          <div style={actionGroupStyle}>
            <button 
              onClick={() => handleDownloadTemplate('A')}
              style={buttonStyle(theme, false)}
              disabled={!isOnline}
            >
              {getTranslation('buttons.download_template')} A
            </button>
            <button 
              onClick={() => handleDownloadTemplate('B')}
              style={buttonStyle(theme, false)}
              disabled={!isOnline}
            >
              {getTranslation('buttons.download_template')} B
            </button>
          </div>
          
          <div style={actionGroupStyle}>
            <label style={labelStyle}>
              {getTranslation('buttons.upload_file')}:
              <input 
                type="file" 
                accept=".csv"
                onChange={handleFileUpload}
                disabled={!isOnline}
                style={{ marginLeft: '10px' }}
              />
            </label>
            {uploadedFile && <p>✓ {uploadedFile}</p>}
          </div>
        </DataManagementCard>

        <DataManagementCard title={getTranslation('titles.calculations')} theme={theme}>
          <div style={actionGroupStyle}>
            <button 
              onClick={handleCalculateCommission}
              style={buttonStyle(theme, !uploadedFile || !isOnline)}
              disabled={!uploadedFile || !isOnline}
            >
              {getTranslation('buttons.calculate_commission')}
            </button>
            <button 
              onClick={handleCalculateTax}
              style={buttonStyle(theme, !uploadedFile || !isOnline)}
              disabled={!uploadedFile || !isOnline}
            >
              {getTranslation('buttons.calculate_tax')}
            </button>
          </div>
        </DataManagementCard>

        {calculationResults && (
          <DataManagementCard title={getTranslation('titles.results')} theme={theme}>
            <button 
              onClick={handleDownloadResults}
              style={buttonStyle(theme, false)}
            >
              {getTranslation('buttons.download_results')}
            </button>
            <div style={{ marginTop: '15px', maxHeight: '300px', overflowY: 'auto' }}>
              <pre style={{ fontSize: '12px' }}>
                {JSON.stringify(calculationResults, null, 2)}
              </pre>
            </div>
          </DataManagementCard>
        )}
      </div>
    </div>
  );
}

// Styling utilities
const loadingStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  height: '100vh',
  fontSize: '18px'
};

const alertStyle = (type) => ({
  padding: '15px',
  margin: '15px',
  borderRadius: '4px',
  backgroundColor: type === 'error' ? '#ffebee' : '#e8f5e9',
  color: type === 'error' ? '#c62828' : '#2e7d32',
  border: `1px solid ${type === 'error' ? '#ef5350' : '#66bb6a'}`
});

const actionGroupStyle = {
  marginBottom: '15px'
};

const labelStyle = {
  display: 'flex',
  alignItems: 'center',
  fontSize: '14px',
  marginBottom: '10px'
};

const buttonStyle = (theme, disabled) => ({
  padding: '10px 20px',
  marginRight: '10px',
  marginBottom: '10px',
  backgroundColor: disabled ? '#ccc' : (theme === 'dark' ? '#1976d2' : '#1976d2'),
  color: '#fff',
  border: 'none',
  borderRadius: '4px',
  cursor: disabled ? 'not-allowed' : 'pointer',
  fontSize: '14px',
  opacity: disabled ? 0.6 : 1
});

export default App;
