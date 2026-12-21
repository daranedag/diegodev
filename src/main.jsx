import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './vite-fonts.css';
import './index.css';
import './i18n'; // Importar configuración de i18n
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <AuthProvider>
            <App />
        </AuthProvider>
    </StrictMode>
);
