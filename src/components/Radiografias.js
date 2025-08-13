import React, { useState, useEffect } from 'react'; // Agregado useEffect
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scan, 
  Plus, 
  Search, 
  Upload, 
  Eye, 
  Trash2, 
  Calendar, 
  User,
  Tag
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

const Radiografias = ({ currentTheme }) => { 
  const [radiografias, setRadiografias] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRadiografia, setSelectedRadiografia] = useState(null);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [newRadiografia, setNewRadiografia] = useState({
    patient_id: '', 
    radiograph_date: '',
    radiograph_type: '',
    image_url: '',
    notes: ''
  });
  const [patients, setPatients] = useState([]); 

  useEffect(() => {
    fetchRadiografias();
    fetchPatients();
  }, []);

  const fetchRadiografias = async () => {
    const { data, error } = await supabase
      .from('radiographs')
      .select(`
        *,
        patients (
          name
        )
      `)
      .order('radiograph_date', { ascending: false });
    if (error) {
      console.error('Error fetching radiographs:', error);
      alert('Error al cargar radiografías: ' + error.message);
    } else {
      setRadiografias(data);
    }
  };

  const fetchPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('id, name')
      .order('name', { ascending: true });
    if (error) {
      console.error('Error fetching patients:', error);
      alert('Error al cargar pacientes: ' + error.message);
    } else {
      setPatients(data);
    }
  };

  const handleUploadRadiografia = async (e) => {
    e.preventDefault();
    const { data, error } = await supabase
      .from('radiographs')
      .insert([newRadiografia]);
    if (error) {
      console.error('Error uploading radiograph:', error);
      alert('Error al subir radiografía: ' + error.message);
    } else {
      alert('Radiografía subida con éxito.');
      setNewRadiografia({
        patient_id: '',
        radiograph_date: '',
        radiograph_type: '',
        image_url: '',
        notes: ''
      });
      setShowUploadModal(false);
      fetchRadiografias();
    }
  };

  const handleDeleteRadiografia = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta radiografía?')) {
      const { error } = await supabase
        .from('radiographs')
        .delete()
        .eq('id', id);
      if (error) {
        console.error('Error deleting radiograph:', error);
        alert('Error al eliminar radiografía: ' + error.message);
      } else {
        alert('Radiografía eliminada con éxito.');
        fetchRadiografias();
        setSelectedRadiografia(null);
      }
    }
  };

  const filteredRadiografias = radiografias.filter(rad =>
    (rad.patients?.name && rad.patients.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
    rad.radiograph_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (rad.notes && rad.notes.toLowerCase().includes(searchTerm.toLowerCase()))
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
            <Scan className="w-8 h-8" />
            Gestión de Radiografías
          </h1>
          <p className={`opacity-70 ${textColorClass}`}>Visualiza y administra las imágenes radiográficas de tus pacientes</p>
        </div>
        
        <motion.button
          onClick={() => setShowUploadModal(true)}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          Subir Radiografía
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
            placeholder="Buscar radiografías por paciente o tipo..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
          />
        </div>
      </motion.div>

      {/* Radiografías Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        {filteredRadiografias.length === 0 ? (
          <p className={`text-white/70 text-center py-4 col-span-full ${textColorClass} opacity-70`}>No se encontraron radiografías.</p>
        ) : (
          filteredRadiografias.map((rad, index) => (
            <motion.div
              key={rad.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 + 0.4 }}
              className="bg-white/20 backdrop-blur-xl rounded-2xl p-4 border border-white/20 cursor-pointer hover:bg-white/30 transition-all duration-300 card-hover"
              onClick={() => setSelectedRadiografia(rad)}
            >
              <img src={rad.image_url || 'https://via.placeholder.com/600x400/ADD8E6/000000?text=No_Image'} alt={`Radiografía de ${rad.patients?.name || 'N/A'}`} className="w-full h-48 object-cover rounded-xl mb-4 border border-white/10" />
              <div className={`space-y-2 text-sm ${textColorClass} opacity-80`}>
                <h3 className={`text-xl font-bold flex items-center gap-2 ${textColorClass}`}><User className="w-5 h-5" /> {rad.patients?.name || 'N/A'}</h3>
                <p className="flex items-center gap-2"><Calendar className="w-4 h-4" /> {new Date(rad.radiograph_date).toLocaleDateString('es-ES')}</p>
                <p className="flex items-center gap-2"><Tag className="w-4 h-4" /> Tipo: {rad.radiograph_type}</p>
              </div>
            </motion.div>
          ))
        )}
      </motion.div>

      {/* Radiografía Detail Modal */}
      <AnimatePresence>
        {selectedRadiografia && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedRadiografia(null)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-4xl w-full max-h-[90vh] overflow-y-auto" 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-gray-800">Radiografía de {selectedRadiografia.patients?.name || 'N/A'}</h2>
                <div className="flex gap-3">
                  <motion.button
                    className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => handleDeleteRadiografia(selectedRadiografia.id)}
                  >
                    <Trash2 className="w-5 h-5" />
                  </motion.button>
                </div>
              </div>

              <img src={selectedRadiografia.image_url || 'https://via.placeholder.com/600x400/ADD8E6/000000?text=No_Image'} alt={`Radiografía de ${selectedRadiografia.patients?.name || 'N/A'}`} className="w-full rounded-xl mb-6 border border-gray-200" /> 
              
              <div className="space-y-4 text-gray-700"> 
                <p><strong>Fecha:</strong> {new Date(selectedRadiografia.radiograph_date).toLocaleDateString('es-ES')}</p>
                <p><strong>Tipo:</strong> {selectedRadiografia.radiograph_type}</p>
                <p><strong>Notas:</strong> {selectedRadiografia.notes || 'Sin notas adicionales.'}</p>
              </div>

              <div className="mt-6 text-right">
                <motion.button
                  onClick={() => setSelectedRadiografia(null)}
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

      {/* Upload Radiografía Modal */}
      <AnimatePresence>
        {showUploadModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowUploadModal(false)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto" 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Plus className="w-6 h-6" />
                Subir Nueva Radiografía
              </h2>
              
              <form onSubmit={handleUploadRadiografia} className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">Paciente</label>
                  <select
                    required
                    value={newRadiografia.patient_id}
                    onChange={(e) => setNewRadiografia({...newRadiografia, patient_id: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="">Seleccionar Paciente</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>{patient.name}</option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Fecha de la Radiografía
                  </label>
                  <input
                    type="date"
                    required
                    value={newRadiografia.radiograph_date}
                    onChange={(e) => setNewRadiografia({...newRadiografia, radiograph_date: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Tipo de Radiografía
                  </label>
                  <select
                    required
                    value={newRadiografia.radiograph_type}
                    onChange={(e) => setNewRadiografia({...newRadiografia, radiograph_type: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                  >
                    <option value="">Seleccionar Tipo</option>
                    <option value="Panorámica">Panorámica</option>
                    <option value="Periapical">Periapical</option>
                    <option value="Bitewing">Bitewing</option>
                    <option value="Oclusal">Oclusal</option>
                    <option value="Cefalométrica">Cefalométrica</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    URL de la Imagen
                  </label>
                  <input
                    type="url"
                    value={newRadiografia.image_url}
                    onChange={(e) => setNewRadiografia({...newRadiografia, image_url: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="https://ejemplo.com/radiografia.jpg"
                  />
                </div>

                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Notas
                  </label>
                  <textarea
                    value={newRadiografia.notes}
                    onChange={(e) => setNewRadiografia({...newRadiografia, notes: e.target.value})}
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Observaciones sobre la radiografía..."
                  ></textarea>
                </div>
                
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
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
                    Subir Radiografía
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

export default Radiografias;