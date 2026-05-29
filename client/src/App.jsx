// App.jsx
import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './router'; // Correct default import
import { CartProvider } from './context/CartContext';
import './styles.css';

function App() {
  return (
    
    <BrowserRouter>
      <CartProvider>
        <AppRouter />
      </CartProvider>
    </BrowserRouter>
  );
}

export default App;
