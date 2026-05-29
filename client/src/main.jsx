import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { AuthProvider } from './context/AuthContext';
import './App.css'; // Basic global styles
import './styles.css'; // Global styles
import './clothing-theme.css';
import './styles/store-pages.css';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  
    <AuthProvider>
      <App />
    </AuthProvider>
  
);