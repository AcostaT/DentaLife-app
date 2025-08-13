import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ClipboardList, 
  Plus, 
  Edit, 
  Trash2, 
  Download, 
  Search,
  FileText,
  Calendar,
  User
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

const Evolucion = ({ currentTheme }) => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [clinicalEvolutions, setClinicalEvolutions] = useState([]);
  const [showFormModal, setShowFormModal] = useState(false);
  const [editingEvolution, setEditingEvolution] = useState(null);
  const [formData, setFormData] = useState({
    diagnosis: '',
    procedures: '',
    prescription: '',
    evolution_notes: ''
  });
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchPatients();
  }, []);

  useEffect(() => {
    if (selectedPatient) {
      fetchClinicalEvolutions(selectedPatient.id);
    } else {
      setClinicalEvolutions([]);
    }
  }, [selectedPatient]);

  const fetchPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('id, name')
      .order('name', { ascending: true });
    if (error) {
      console.error('Error fetching patients:', error);
    } else {
      setPatients(data);
    }
  };

  const fetchClinicalEvolutions = async (patientId) => {
    const { data, error } = await supabase
      .from('clinical_evolution')
      .select('*')
      .eq('patient_id', patientId)
      .order('created_at', { ascending: false });
    if (error) {
      console.error('Error fetching clinical evolutions:', error);
      setClinicalEvolutions([]);
    } else {
      setClinicalEvolutions(data);
    }
  };

  const handleAddEditEvolution = (evolution = null) => {
    setEditingEvolution(evolution);
    setFormData(evolution || {
      diagnosis: '',
      procedures: '',
      prescription: '',
      evolution_notes: ''
    });
    setShowFormModal(true);
  };

  const handleSaveEvolution = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;

    let result;
    if (editingEvolution) {
      result = await supabase
        .from('clinical_evolution')
        .update(formData)
        .eq('id', editingEvolution.id);
    } else {
      result = await supabase
        .from('clinical_evolution')
        .insert([{ ...formData, patient_id: selectedPatient.id }]);
    }

    if (result.error) {
      console.error('Error saving evolution:', result.error);
      alert('Error al guardar la evolución.');
    } else {
      alert('Evolución guardada con éxito.');
      setShowFormModal(false);
      setEditingEvolution(null);
      fetchClinicalEvolutions(selectedPatient.id);
    }
  };

  const handleDeleteEvolution = async (id) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta evolución?')) {
      return;
    }
    const { error } = await supabase
      .from('clinical_evolution')
      .delete()
      .eq('id', id);
    if (error) {
      console.error('Error deleting evolution:', error);
      alert('Error al eliminar la evolución.');
    } else {
      alert('Evolución eliminada con éxito.');
      fetchClinicalEvolutions(selectedPatient.id);
    }
  };

  const handleDownloadPDF = () => {
    alert('Generando PDF de la evolución... (Simulación)');
    console.log('Descargando PDF para:', selectedPatient.name, clinicalEvolutions);
    // Aquí iría la lógica para generar un PDF con los datos del paciente y la evolución
  };

  const getTextColorClass = () => {
    switch (currentTheme.textColor) {
      case 'default': return 'text-white';
      case 'dark': return 'text-gray-900';
      case 'light': return 'text-white';
      case 'blue': return 'text-blue-500';
      case 'green': return 'text-green-500';
      default: return 'text-white';
    }
  };
  const textColorClass = getTextColorClass();

  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <ClipboardList className="w-8 h-8" />
            Diagnóstico, Procedimientos y Evolución
          </h1>
          <p className={`opacity-70 ${textColorClass}`}>Registra el progreso y tratamiento de tus pacientes</p>
        </div>
        
        <div className="flex gap-3">
          <motion.button
            onClick={() => handleAddEditEvolution()}
            className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!selectedPatient}
          >
            <Plus className="w-5 h-5" />
            Nueva Evolución
          </motion.button>
          <motion.button
            onClick={handleDownloadPDF}
            className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-600 hover:to-purple-700 transition-all duration-300 flex items-center gap-2"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={!selectedPatient || clinicalEvolutions.length === 0}
          >
            <Download className="w-5 h-5" />
            Descargar PDF
          </motion.button>
        </div>
      </motion.div>

      {/* Patient Selector */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
      >
        <h2 className={`text-xl font-bold mb-4 ${textColorClass}`}>Seleccionar Paciente</h2>
        <div className="relative mb-4">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${textColorClass} opacity-50`} />
          <input
            type="text"
            placeholder="Buscar paciente..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-48 overflow-y-auto custom-scrollbar">
          {filteredPatients.map(patient => (
            <motion.button
              key={patient.id}
              onClick={() => setSelectedPatient(patient)}
              className={`px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
                selectedPatient && selectedPatient.id === patient.id
                  ? 'bg-blue-500 text-white shadow-md'
                  : 'bg-white/10 text-white/70 hover:bg-white/20'
              }`}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {patient.name}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {/* Clinical Evolutions List */}
      {selectedPatient && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
        >
          <h2 className={`text-xl font-bold mb-4 ${textColorClass}`}>
            Evoluciones de {selectedPatient.name}
          </h2>
          {clinicalEvolutions.length === 0 ? (
            <p className={`text-center py-4 ${textColorClass} opacity-70`}>No hay evoluciones registradas para este paciente.</p>
          ) : (
            <div className="space-y-4">
              {clinicalEvolutions.map((evolution, index) => (
                <motion.div
                  key={evolution.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white/10 rounded-xl p-4 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="flex-1">
                    <p className={`font-semibold text-lg ${textColorClass} flex items-center gap-2`}>
                      <Calendar className="w-5 h-5" /> {new Date(evolution.created_at).toLocaleDateString('es-ES')}
                    </p>
                    <p className={`text-sm ${textColorClass} opacity-80 mt-2`}>
                      <strong>Diagnóstico:</strong> {evolution.diagnosis || 'N/A'}
                    </p>
                    <p className={`text-sm ${textColorClass} opacity-80`}>
                      <strong>Procedimientos:</strong> {evolution.procedures || 'N/A'}
                    </p>
                    <p className={`text-sm ${textColorClass} opacity-80`}>
                      <strong>Prescripción:</strong> {evolution.prescription || 'N/A'}
                    </p>
                    <p className={`text-sm ${textColorClass} opacity-80`}>
                      <strong>Notas de Evolución:</strong> {evolution.evolution_notes || 'N/A'}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <motion.button
                      onClick={() => handleAddEditEvolution(evolution)}
                      className="p-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Edit className="w-4 h-4" />
                    </motion.button>
                    <motion.button
                      onClick={() => handleDeleteEvolution(evolution.id)}
                      className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* Form Modal */}
      <AnimatePresence>
        {showFormModal && selectedPatient && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowFormModal(false)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-3xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {editingEvolution ? 'Editar' : 'Nueva'} Evolución para {selectedPatient.name}
              </h2>
              <form onSubmit={handleSaveEvolution} className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Diagnóstico</label>
                  <textarea
                    value={formData.diagnosis}
                    onChange={(e) => setFormData({...formData, diagnosis: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Diagnóstico del paciente..."
                  ></textarea>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Procedimientos</label>
                  <textarea
                    value={formData.procedures}
                    onChange={(e) => setFormData({...formData, procedures: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Procedimientos realizados..."
                  ></textarea>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Prescripción</label>
                  <textarea
                    value={formData.prescription}
                    onChange={(e) => setFormData({...formData, prescription: e.target.value})}
                    rows="2"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Medicamentos o indicaciones..."
                  ></textarea>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Notas de Evolución</label>
                  <textarea
                    value={formData.evolution_notes}
                    onChange={(e) => setFormData({...formData, evolution_notes: e.target.value})}
                    rows="4"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Notas de seguimiento y evolución del caso..."
                  ></textarea>
                </div>
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowFormModal(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 px-6 rounded-xl font-semibold hover:bg-gray-300 transition-all duration-300"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-6 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    Guardar Evolución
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

export default Evolucion;