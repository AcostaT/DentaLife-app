// src/App.js

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Toaster } from 'react-hot-toast';

// 1. --- Importaciones para la autenticación ---
import { supabase } from './utils/supabaseClient';
import Login from './components/Login';

// Importaciones de tus componentes de vista (sin cambios)
import Navigation from './components/Navigation';
import Inicio from './components/Inicio';
import Citas from './components/Citas';
import Pacientes from './components/Pacientes';
import Inventario from './components/Inventario';
import Radiografias from './components/Radiografias';
import Facturas from './components/Facturas';
import Reportes from './components/Reportes';
import HistoriaClinica from './components/HistoriaClinica';

const App = () => {
  // 2. --- Estados para la autenticación ---
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);

  // Tus estados existentes (sin cambios)
  const [currentView, setCurrentView] = useState('inicio');
  const [theme, setTheme] = useState({
    bgColor: localStorage.getItem('themeBgColor') || 'default',
    textColor: localStorage.getItem('themeTextColor') || 'default',
  });

  // 3. --- useEffect para manejar la sesión ---
  useEffect(() => {
    // Comprueba si ya existe una sesión activa
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false); // Termina de cargar cuando se obtiene la sesión
    });

    // Escucha cambios en la autenticación (inicios y cierres de sesión)
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    // Limpia el listener cuando el componente se desmonta
    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // Tu useEffect para el tema (sin cambios)
  useEffect(() => {
    const savedBgColor = localStorage.getItem('themeBgColor') || 'default';
    const savedTextColor = localStorage.getItem('themeTextColor') || 'default';
    setTheme({ bgColor: savedBgColor, textColor: savedTextColor });
  }, []);

  // Tus funciones existentes (sin cambios)
  const handleThemeChange = (newTheme) => {
    setTheme(newTheme);
  };

  // ESTA ES LA FUNCIÓN CORREGIDA
const renderView = () => {
  switch (currentView) {
    case 'inicio':
      // Inicio ahora solo necesita saber la vista y el tema actual
      return <Inicio onViewChange={setCurrentView} currentTheme={theme} />;
    case 'citas':
      return <Citas currentTheme={theme} />;
    case 'pacientes':
      return <Pacientes currentTheme={theme} />;
    case 'inventario':
      return <Inventario currentTheme={theme} />;
    case 'radiografias':
      return <Radiografias currentTheme={theme} />;
    case 'facturas':
      return <Facturas currentTheme={theme} />;
    case 'historia_clinica':
      return <HistoriaClinica currentTheme={theme} />;
    case 'reportes':
      return <Reportes currentTheme={theme} />;
    default:
      return <Inicio onViewChange={setCurrentView} currentTheme={theme} />;
  }
};

  const getBgClass = () => {
    switch (theme.bgColor) {
      case 'default':
        return 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800';
      case 'blue-light':
        return 'bg-gradient-to-br from-blue-100 via-blue-200 to-blue-300';
      case 'green-soft':
        return 'bg-gradient-to-br from-green-100 via-green-200 to-green-300';
      case 'gray-neutral':
        return 'bg-gradient-to-br from-gray-100 to-gray-200';
      case 'purple-vibrant':
        return 'bg-gradient-to-br from-purple-500 to-pink-500';
      default:
        return 'bg-gradient-to-br from-indigo-900 via-purple-900 to-pink-800';
    }
  };

  // Muestra un mensaje mientras se verifica la sesión
  if (loading) {
    return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Cargando...</div>;
  }

  // 4. --- Renderizado condicional ---
  return (
    <>
      <Toaster position="top-right" />
      {!session ? (
        // SI NO HAY SESIÓN, muestra la pantalla de Login
        <Login onLogin={setSession} />
      ) : (
        // SI HAY SESIÓN, muestra tu aplicación principal (tu código original)
        <div className={`min-h-screen ${getBgClass()}`}>
          <Navigation
            currentView={currentView}
            onViewChange={setCurrentView}
            currentTheme={theme}
            onThemeChange={handleThemeChange}
          />
<main className="lg:ml-80 min-h-screen p-4">
  <div className="w-full h-full bg-black/10 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
    <motion.div
      key={currentView}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      transition={{ duration: 0.3 }}
    >
      {renderView()}
    </motion.div>
  </div>
</main>
        </div>
      )}
    </>
  );
};

export default App;