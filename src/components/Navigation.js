// src/components/Navigation.js

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Home, Calendar, Users, Package, FileText, Settings, LogOut, Menu, X, User, 
  Scan, Receipt, Stethoscope, Palette, Type 
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';
import toast from 'react-hot-toast';

const Navigation = ({ currentView, onViewChange, currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [selectedBgColor, setSelectedBgColor] = useState(localStorage.getItem('themeBgColor') || 'default');
  const [selectedTextColor, setSelectedTextColor] = useState(localStorage.getItem('themeTextColor') || 'default');

  const backgroundColors = [
    { value: 'default', gradient: 'from-indigo-900 via-purple-900 to-pink-800' },
    { value: 'blue-light', gradient: 'from-blue-100 via-blue-200 to-blue-300' },
    { value: 'green-soft', gradient: 'from-green-100 via-green-200 to-green-300' },
    { value: 'gray-neutral', gradient: 'from-gray-100 to-gray-200' },
    { value: 'purple-vibrant', gradient: 'from-purple-500 to-pink-500' },
  ];

  const textColors = [
    { value: 'default', class: 'text-white' },
    { value: 'dark', class: 'text-gray-800' },
    { value: 'light', class: 'text-white' },
    { value: 'blue', class: 'text-blue-500' },
    { value: 'green', class: 'text-green-500' },
  ];

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session) setUserEmail(session.user.email);
    };
    fetchUser();
  }, []);
  
  const applyTheme = (bgColor, textColor) => {
    onThemeChange({ bgColor, textColor });
    setSelectedBgColor(bgColor);
    setSelectedTextColor(textColor);
  };

  const handleNavigation = (viewId) => {
    onViewChange(viewId);
    setIsOpen(false);
  };

  const handleLogout = async () => {
    setShowConfigModal(false);
    const { error } = await supabase.auth.signOut();
    if (error) toast.error('❌ Error al cerrar sesión');
    else toast.success('👋 ¡Hasta pronto!');
  };

  const handleOpenConfig = () => {
    setShowUserMenu(false);
    setShowConfigModal(true);
  };

  const getTextColorClass = () => {
    return textColors.find(c => c.value === currentTheme.textColor)?.class || 'text-white';
  };
  const textColorClass = getTextColorClass();

  const menuItems = [
    { id: 'inicio', label: 'Inicio', icon: Home },
    { id: 'citas', label: 'Citas', icon: Calendar },
    { id: 'pacientes', label: 'Pacientes', icon: Users },
    { id: 'historia_clinica', label: 'Historia Clínica', icon: Stethoscope },
    { id: 'inventario', label: 'Inventario', icon: Package },
    { id: 'radiografias', label: 'Radiografías', icon: Scan },
    { id: 'facturas', label: 'Facturas', icon: Receipt },
    { id: 'reportes', label: 'Reportes', icon: FileText },
  ];

  return (
    <>
      <motion.button
        className="lg:hidden fixed top-4 left-4 z-50 p-3 bg-white/20 backdrop-blur-md rounded-xl border border-white/20 text-white"
        onClick={() => setIsOpen(!isOpen)}
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      <motion.nav
        className={`fixed left-0 top-0 h-full w-80 bg-white/10 backdrop-blur-xl border-r border-white/20 z-40 transform transition-transform duration-300 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
        initial={{ x: -320 }}
        animate={{ x: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <div className="flex flex-col h-full">
          {/* ... Header y Navigation Items ... */}
          <motion.div className="p-6 border-b border-white/20">
             <div className="flex items-center gap-3">
               <motion.div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center">
                 <span className="text-white font-bold text-xl">🦷</span>
               </motion.div>
               <div>
                 <h1 className={`text-xl font-bold ${textColorClass}`}>DentaLife</h1>
                 <p className={`text-sm opacity-70 ${textColorClass}`}>Sistema de Gestión</p>
               </div>
             </div>
          </motion.div>
          <div className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <motion.button key={item.id} onClick={() => handleNavigation(item.id)}
                  className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                    isActive ? 'bg-white/20 shadow-lg text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${textColorClass}`} />
                  <span className={`font-medium ${textColorClass}`}>{item.label}</span>
                  {isActive && <motion.div className="ml-auto w-2 h-2 bg-white rounded-full" layoutId="activeIndicator" />}
                </motion.button>
              );
            })}
          </div>
          {/* User Section */}
          <div className="p-4 border-t border-white/20">
            <div className="relative">
              <motion.button onClick={() => setShowUserMenu(!showUserMenu)} className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/10 hover:bg-white/20">
                <div className="w-10 h-10 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center">
                  <User className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1 text-left">
                  <p className={`font-medium text-sm truncate ${textColorClass}`}>{userEmail || 'Cargando...'}</p>
                  <p className={`text-xs opacity-70 ${textColorClass}`}>Administrador</p>
                </div>
                <Settings className={`w-4 h-4 ${textColorClass}`} />
              </motion.button>
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div className="absolute bottom-full left-0 right-0 mb-2 bg-white/20 backdrop-blur-xl rounded-xl border overflow-hidden">
                    <button onClick={handleOpenConfig} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-white/10">
                      <Settings className={`w-4 h-4 ${textColorClass}`} />
                      <span className={`text-sm ${textColorClass}`}>Configuración</span>
                    </button>
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-300 hover:bg-red-500/20">
                      <LogOut className="w-4 h-4" />
                      <span className="text-sm">Cerrar Sesión</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* LA CLAVE: EL MODAL AHORA ESTÁ *DENTRO* DE LA NAVEGACIÓN PRINCIPAL */}
        <AnimatePresence>
          {showConfigModal && (
            <div
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setShowConfigModal(false)}
            >
              <motion.div
                className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border max-w-md w-full text-gray-800"
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
              >
                {/* ... Contenido del modal de configuración ... */}
                <div className="text-center">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Settings className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold mb-2">Configuración</h3>
                  <div className="bg-gray-100 rounded-xl p-4 mb-6 border">
                    <p className="text-gray-600 text-sm mb-1">Usuario actual:</p>
                    <p className="font-semibold text-lg truncate">{userEmail}</p>
                  </div>

                  <div className="mb-6 text-left">
                    <h4 className="font-semibold mb-3 flex items-center gap-2 justify-center"><Palette className="w-5 h-5"/> Color de Fondo</h4>
                    <div className="grid grid-cols-5 gap-2">
                      {backgroundColors.map(color => (
                        <motion.button key={color.value} type="button"
                          className={`w-full h-10 rounded-lg ${color.gradient} border-2 ${selectedBgColor === color.value ? 'border-blue-500' : 'border-transparent'}`}
                          onClick={() => applyTheme(color.value, selectedTextColor)}
                        ></motion.button>
                      ))}
                    </div>
                  </div>
                  <div className="mb-6 text-left">
                    <h4 className="font-semibold mb-3 flex items-center gap-2 justify-center"><Type className="w-5 h-5"/> Color de Texto</h4>
                    <div className="grid grid-cols-5 gap-2">
                      {textColors.map(color => (
                        <motion.button key={color.value} type="button"
                          className={`w-full h-10 rounded-lg flex items-center justify-center border-2 ${selectedTextColor === color.value ? 'border-blue-500' : 'border-gray-300'} bg-gray-100`}
                          onClick={() => applyTheme(selectedBgColor, color.value)}
                        >
                          <span className={`${color.class} font-medium`}>Aa</span>
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <motion.button onClick={handleLogout} className="w-full bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-xl font-semibold">
                    Cerrar Sesión
                  </motion.button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </motion.nav>
    </>
  );
};

export default Navigation;