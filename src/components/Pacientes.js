import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Plus, 
  Search, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  Edit, 
  Trash2,
  FileText,
  HeartPulse,
  ClipboardList
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

const Pacientes = ({ currentTheme }) => { 
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newPatient, setNewPatient] = useState({
    name: '',
    email: '',
    phone: '',
    date_of_birth: '',
    last_visit: '',
    status: 'Activo',
    history: '',
    allergies: ''
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('*')
      .order('name', { ascending: true });
    if (error) {
      console.error('Error fetching patients:', error);
      alert('Error al cargar pacientes: ' + error.message);
    } else {
      setPatients(data);
    }
  };

  const handleAddPatient = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('patients')
      .insert([newPatient]);
    if (error) {
      console.error('Error adding patient:', error);
      alert('Error al agregar paciente: ' + error.message); 
    } else {
      alert('Paciente agregado con éxito.'); 
      setNewPatient({
        name: '',
        email: '',
        phone: '',
        date_of_birth: '',
        last_visit: '',
        status: 'Activo',
        history: '',
        allergies: ''
      });
      setShowAddModal(false);
      fetchPatients(); 
    }
  };

  const handleDeletePatient = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este paciente?')) {
      const { error } = await supabase
        .from('patients')
        .delete()
        .eq('id', id);
      if (error) {
        console.error('Error deleting patient:', error);
        alert('Error al eliminar paciente: ' + error.message); 
      } else {
        alert('Paciente eliminado con éxito.'); 
        fetchPatients(); 
        setSelectedPatient(null); 
      }
    }
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (patient.phone && patient.phone.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getTextColorClass = () => {
    switch (currentTheme.textColor) {
      case 'default':
        return 'text-white';
      case 'dark':
        return 'text-gray-900';
      case 'light':
        return 'text-white';
      case 'blue':
        return 'text-blue-500';
      case 'green':
        return 'text-green-500';
      default:
        return 'text-white';
    }
  };

  const textColorClass = getTextColorClass();

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className={`text-3xl font-bold mb-2 flex items-center gap-3 ${textColorClass}`}>
            <Users className="w-8 h-8" />
            Gestión de Pacientes
          </h1>
          <p className={`opacity-70 ${textColorClass}`}>Administra la información de tus pacientes</p>
        </div>
        
        <motion.button
          onClick={() => setShowAddModal(true)}
          className="bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-300"
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          Nuevo Paciente
        </motion.button>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
      >
        <div className="relative">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${textColorClass} opacity-50`} />
          <input
            type="text"
            placeholder="Buscar paciente por nombre, email o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
          />
        </div>
      </motion.div>

      {/* Patients List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredPatients.length === 0 ? (
          <p className={`text-center py-4 col-span-full ${textColorClass} opacity-70`}>No se encontraron pacientes.</p>
        ) : (
          filteredPatients.map((patient, index) => (
            <motion.div
              key={patient.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 + 0.4 }}
              className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20 cursor-pointer hover:bg-white/30 transition-all duration-300 card-hover"
              onClick={() => setSelectedPatient(patient)}
            >
              <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-xl font-bold">
                  {patient.name.charAt(0)}
                </div>
                <div>
                  <h3 className={`text-xl font-bold ${textColorClass}`}>{patient.name}</h3>
                  <p className={`text-sm ${textColorClass} opacity-70`}>{patient.email}</p>
                </div>
              </div>
              <div className={`space-y-2 text-sm ${textColorClass} opacity-80`}>
                <p className="flex items-center gap-2"><Phone className="w-4 h-4" /> {patient.phone}</p>
                <p className="flex items-center gap-2"><Calendar className="w-4 h-4" /> Última visita: {patient.last_visit}</p>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  patient.status === 'Activo' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                }`}>
                  {patient.status}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Patient Detail Modal */}
      <AnimatePresence>
        {selectedPatient && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedPatient(null)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-3xl w-full max-h-[90vh] min-h-[50vh] flex flex-col" 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-800">{selectedPatient.name}</h2>
                <div className="flex gap-3">
                  <motion.button
                    className="p-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => alert('Funcionalidad de edición de paciente pendiente.')}
                  >
                    <Edit className="w-5 h-5" />
                  </motion.button>
                  <motion.button
                    onClick={() => handleDeletePatient(selectedPatient.id)}
                    className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2"><User className="w-5 h-5" /> Información Personal</h3>
                  <p className="text-gray-700 text-sm mb-2"><strong>Email:</strong> {selectedPatient.email}</p>
                  <p className="text-gray-700 text-sm mb-2"><strong>Teléfono:</strong> {selectedPatient.phone}</p>
                  <p className="text-gray-700 text-sm mb-2"><strong>Fecha de Nacimiento:</strong> {selectedPatient.date_of_birth}</p>
                  <p className="text-gray-700 text-sm mb-2"><strong>Última Visita:</strong> {selectedPatient.last_visit}</p>
                  <p className="text-gray-700 text-sm"><strong>Estado:</strong> <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                    selectedPatient.status === 'Activo' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300'
                  }`}>{selectedPatient.status}</span></p>
                </div>

                <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2"><HeartPulse className="w-5 h-5" /> Historial Médico</h3>
                  <p className="text-gray-700 text-sm mb-2"><strong>Alergias:</strong> {selectedPatient.allergies || 'Ninguna'}</p>
                  <p className="text-gray-700 text-sm"><strong>Historial General:</strong> {selectedPatient.history}</p>
                </div>
              </div>

              <div className="bg-gray-100 rounded-xl p-4 border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2"><ClipboardList className="w-5 h-5" /> Tratamientos Realizados</h3>
                <p className="text-gray-700 text-sm">Funcionalidad de tratamientos por paciente pendiente.</p>
              </div>

              <div className="mt-6 text-right">
                <motion.button
                  onClick={() => setSelectedPatient(null)}
                  className="bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-300"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Cerrar
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Patient Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddModal(false)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-2xl w-full max-h-[90vh] min-h-[50vh] flex flex-col" 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Plus className="w-6 h-6" />
                Agregar Nuevo Paciente
              </h2>
              
              <form onSubmit={handleAddPatient} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Nombre Completo
                    </label>
                    <input
                      type="text"
                      required
                      value={newPatient.name}
                      onChange={(e) => setNewPatient({...newPatient, name: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="Ej: Juan Pérez"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={newPatient.email}
                      onChange={(e) => setNewPatient({...newPatient, email: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="ejemplo@dominio.com"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Teléfono
                    </label>
                    <input
                      type="tel"
                      required
                      value={newPatient.phone}
                      onChange={(e) => setNewPatient({...newPatient, phone: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="555-1234"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Fecha de Nacimiento
                    </label>
                    <input
                      type="date"
                      required
                      value={newPatient.date_of_birth}
                      onChange={(e) => setNewPatient({...newPatient, date_of_birth: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Última Visita
                    </label>
                    <input
                      type="date"
                      value={newPatient.last_visit}
                      onChange={(e) => setNewPatient({...newPatient, last_visit: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Estado
                    </label>
                    <select
                      value={newPatient.status}
                      onChange={(e) => setNewPatient({...newPatient, status: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      <option value="Activo">Activo</option>
                      <option value="Inactivo">Inactivo</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Alergias
                  </label>
                  <input
                    type="text"
                    value={newPatient.allergies}
                    onChange={(e) => setNewPatient({...newPatient, allergies: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Ej: Penicilina, Látex"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Historial Dental Breve
                  </label>
                  <textarea
                    value={newPatient.history}
                    onChange={(e) => setNewPatient({...newPatient, history: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Breve historial médico o dental relevante..."
                  ></textarea>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowAddModal(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-300"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Agregar Paciente
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Pacientes;