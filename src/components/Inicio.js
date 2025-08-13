// src/components/Inicio.js
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '../utils/supabaseClient';
import {
  Calendar, Users, Package, TrendingUp, UserPlus, CalendarPlus, Bell
} from 'lucide-react';

const Inicio = ({ onViewChange, currentTheme = { textColor: 'default' } }) => {
  const [stats, setStats] = useState({
    citasHoy: 0,
    pacientesActivos: 0,
    inventarioBajo: 0,
    ingresosMes: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  // Notificaciones
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const bellRef = useRef(null);

  const textColors = [
    { value: 'default', class: 'text-white' },
    { value: 'dark', class: 'text-gray-800' },
    { value: 'light', class: 'text-white' },
    { value: 'blue', class: 'text-blue-500' },
    { value: 'green', class: 'text-green-500' },
  ];
  const currentTextColorClass = textColors.find(c => c.value === currentTheme?.textColor)?.class || 'text-white';

  // --------- Fetch dashboard data ----------
  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);

      // Citas hoy
      const todayStart = new Date();
      todayStart.setHours(0, 0, 0, 0);
      const todayEnd = new Date();
      todayEnd.setHours(23, 59, 59, 999);

      const { count: citasCount } = await supabase
        .from('appointments')
        .select('*', { count: 'exact', head: true })
        .gte('appointment_time', todayStart.toISOString())
        .lte('appointment_time', todayEnd.toISOString());

      // Pacientes activos
      const { count: pacientesCount } = await supabase
        .from('patients')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Activo');

      // Inventario bajo
      const { count: inventarioCount } = await supabase
        .from('materials')
        .select('*', { count: 'exact', head: true })
        .lt('quantity', 10);

      // Ingresos del mes
      const firstDayOfMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString().slice(0, 10);
      const { data: monthlyInvoices } = await supabase
        .from('invoices')
        .select('total_amount')
        .gte('invoice_date', firstDayOfMonth);

      const totalIngresos = monthlyInvoices
        ? monthlyInvoices.reduce((sum, inv) => sum + Number(inv.total_amount), 0)
        : 0;

      // Actividad reciente (últimas 2 citas)
      const { data: recentAppointments } = await supabase
        .from('appointments')
        .select('id, created_at, patients(name)')
        .order('created_at', { ascending: false })
        .limit(2);

      setStats({
        citasHoy: citasCount || 0,
        pacientesActivos: pacientesCount || 0,
        inventarioBajo: inventarioCount || 0,
        ingresosMes: totalIngresos,
      });
      setRecentActivities(recentAppointments || []);
      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  // --------- Load notifications & realtime ----------
  useEffect(() => {
    let channel;
    const loadAndSubscribe = async () => {
      // load latest notifications
      const { data, error } = await supabase
        .from('notifications')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      if (!error && data) setNotifications(data);

      // subscribe to new notifications (INSERT)
      channel = supabase
        .channel('realtime-notifications')
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'notifications' },
          (payload) => {
            setNotifications(prev => [payload.new, ...prev]);
          }
        )
        .subscribe();
    };

    loadAndSubscribe();

    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, []);

  // Cerrar dropdown si clicas afuera
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleNotifications = async () => {
    const newShow = !showNotifications;
    setShowNotifications(newShow);

    if (newShow) {
      // marcar no-leídas como leídas
      const idsToMark = notifications.filter(n => !n.read).map(n => n.id);
      if (idsToMark.length > 0) {
        const { error } = await supabase
          .from('notifications')
          .update({ read: true })
          .in('id', idsToMark);

        if (!error) {
          setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        } else {
          console.error('Error marcando notificaciones como leídas:', error);
        }
      }
    }
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const quickActions = [
    { title: 'Nueva Cita', icon: CalendarPlus, action: () => onViewChange('citas') },
    { title: 'Nuevo Paciente', icon: UserPlus, action: () => onViewChange('pacientes') },
  ];

  if (loading) {
    return <div className={`text-center ${currentTextColorClass}`}>Cargando datos del dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Encabezado */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className={`text-3xl font-bold ${currentTextColorClass}`}>
            ¡Bienvenido de vuelta! 👋
          </h1>
          <p className={`${currentTextColorClass} opacity-70`}>
            Aquí tienes un resumen de tu consultorio dental hoy.
          </p>
        </div>

        {/* zona de campana + fecha */}
        <div className="flex items-center gap-4 relative" ref={bellRef}>
          {/* campana */}
          <div className="relative cursor-pointer" onClick={toggleNotifications}>
            <Bell className={`w-6 h-6 ${currentTextColorClass}`} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs px-1 rounded-full">
                {unreadCount}
              </span>
            )}
          </div>

          {/* dropdown notificaciones */}
          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="absolute right-0 mt-10 w-80 bg-white rounded-xl shadow-lg p-4 border border-gray-200 z-50"
              >
                <h3 className="font-semibold text-gray-800 mb-3">Notificaciones</h3>
                {notifications.length > 0 ? (
                  <ul className="space-y-2 max-h-64 overflow-auto">
                    {notifications.map(n => (
                      <li
                        key={n.id}
                        className={`text-sm p-2 rounded-lg ${n.read ? 'bg-gray-50' : 'bg-gray-100'}`}
                      >
                        <p className="text-gray-800">{n.message}</p>
                        <span className="text-xs text-gray-500">
                          {new Date(n.created_at).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">No hay notificaciones.</p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* fecha y hora actual */}
<div className="text-right">
  <p className={`${currentTextColorClass} opacity-70`}>
    {new Date().toLocaleString('es-EC', {
      dateStyle: 'full',
      timeStyle: 'short',
      hour12: false
    })}
  </p>
</div>
</div>
      </div>

      {/* Tarjetas de resumen */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { icon: Calendar, label: 'Citas Hoy', value: stats.citasHoy, gradient: 'from-blue-400 to-blue-600' },
          { icon: Users, label: 'Pacientes Activos', value: stats.pacientesActivos, gradient: 'from-green-400 to-green-600' },
          { icon: Package, label: 'Inventario Bajo', value: stats.inventarioBajo, gradient: 'from-orange-400 to-orange-600' },
          { icon: TrendingUp, label: 'Ingresos Mes', value: `$${stats.ingresosMes.toLocaleString('es-EC', { minimumFractionDigits: 2 })}`, gradient: 'from-purple-400 to-purple-600' }
        ].map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            className="bg-white/5 backdrop-blur-md rounded-2xl p-5 shadow-xl border border-white/10 hover:shadow-2xl hover:scale-105 transition-transform duration-300"
          >
            <div className="flex items-center gap-4">
              <div className={`p-3 rounded-xl bg-gradient-to-br ${item.gradient} shadow-md`}>
                <item.icon className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className={`text-2xl font-bold ${currentTextColorClass}`}>{item.value}</p>
                <p className={`${currentTextColorClass} opacity-70`}>{item.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Acciones rápidas y actividad reciente */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Acciones rápidas */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/10"
        >
          <h2 className={`text-lg font-bold mb-4 ${currentTextColorClass}`}>⚡ Acciones Rápidas</h2>
          <div className="grid grid-cols-2 gap-4">
            {quickActions.map(action => {
              const Icon = action.icon;
              return (
                <motion.button
                  key={action.title}
                  onClick={action.action}
                  whileHover={{ scale: 1.03 }}
                  className="flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-white/10 to-white/5 p-4 rounded-xl font-semibold hover:from-white/20 hover:to-white/10 transition-all duration-300 shadow-md"
                >
                  <Icon className="w-8 h-8" />
                  <span className={`${currentTextColorClass}`}>{action.title}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>

        {/* Actividad reciente */}
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/5 backdrop-blur-md rounded-2xl p-6 shadow-xl border border-white/10"
        >
          <h2 className={`text-lg font-bold mb-4 ${currentTextColorClass}`}>🕒 Actividad Reciente</h2>
          <ul className={`space-y-3 ${currentTextColorClass}`}>
            {recentActivities.length > 0 ? (
              recentActivities.map(activity => (
                <li key={activity.id} className="p-3 bg-white/5 rounded-lg hover:bg-white/10 transition">
                  <span className="block font-medium">
                    Nueva cita con {activity.patients?.name || 'Paciente'}
                  </span>
                  <span className={`text-sm ${currentTextColorClass} opacity-50`}>
                    {new Date(activity.created_at).toLocaleTimeString('es-EC', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </li>
              ))
            ) : (
              <p className={`${currentTextColorClass} opacity-70`}>No hay actividad reciente.</p>
            )}
          </ul>
        </motion.div>
      </div>
    </div>
  );
};

export default Inicio;