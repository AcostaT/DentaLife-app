// src/components/HistoriaClinica.js (Versión Final 100% Completa)

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Stethoscope, User, HeartPulse, Search, Bone, History, Plus, Edit, Download, Check, Trash2 
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

// --- SUB-COMPONENTE PARA DIBUJAR UN DIENTE ---
const ToothSVG = ({ toothNumber, conditions, onSurfaceClick }) => {
  const surfaces = {
    v: conditions?.vestibular_color,
    m: conditions?.mesial_color,
    d: conditions?.distal_color,
    p: conditions?.palatal_lingual_color,
    o: conditions?.occlusal_incisal_color,
  };
  const Surface = ({ path, surfaceKey, color }) => (
    <path
      d={path}
      fill={color || 'white'}
      stroke="#6b7280"
      strokeWidth="1.5"
      className="transition-all duration-150 hover:stroke-blue-500 hover:stroke-2 opacity-90 hover:opacity-100"
      onClick={() => onSurfaceClick(toothNumber, surfaceKey)}
    />
  );
  return (
    <div className="relative flex flex-col items-center">
      <span className="font-semibold text-sm mb-1">{toothNumber}</span>
      <svg viewBox="0 0 100 100" className="w-16 h-16 cursor-pointer">
        <g>
          <Surface path="M 32 32 H 68 V 68 H 32 Z" surfaceKey="occlusal_incisal" color={surfaces.o} />
          <Surface path="M 32 10 H 68 L 68 32 H 32 Z" surfaceKey="vestibular" color={surfaces.v} />
          <Surface path="M 32 68 H 68 L 68 90 H 32 Z" surfaceKey="palatal_lingual" color={surfaces.p} />
          <Surface path="M 10 32 H 32 V 68 H 10 Z" surfaceKey="mesial" color={surfaces.m} />
          <Surface path="M 68 32 H 90 V 68 H 68 Z" surfaceKey="distal" color={surfaces.d} />
        </g>
      </svg>
    </div>
  );
};

const HistoriaClinica = ({ currentTheme }) => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [medicalHistory, setMedicalHistory] = useState(null);
  const [odontograms, setOdontograms] = useState([]);
  const [clinicalEvolutions, setClinicalEvolutions] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDeciduous, setIsDeciduous] = useState(false);
  const [selectedCondition, setSelectedCondition] = useState('caries');
  const [showMedicalHistoryModal, setShowMedicalHistoryModal] = useState(false);
  const [formDataMedicalHistory, setFormDataMedicalHistory] = useState({});
  const [showClinicalEvolutionModal, setShowClinicalEvolutionModal] = useState(false);
  const [formDataClinicalEvolution, setFormDataClinicalEvolution] = useState({});
  const [editingEvolution, setEditingEvolution] = useState(null);

  const toothConditions = [
    { id: 'caries', name: 'Caries', hex: '#FF0000' }, { id: 'restored', name: 'Restauración', hex: '#00FF00' },
    { id: 'missing', name: 'Ausente', hex: '#808080' }, { id: 'endodontics', name: 'Endodoncia', hex: '#0000FF' },
    { id: 'fracture', name: 'Fractura', hex: '#FFA500' }, { id: 'implant', name: 'Implante', hex: '#800080' },
    { id: 'healthy', name: 'Sano (Borrar)', hex: '#FFFFFF' },
  ];
  const permanentTeeth = {
    upperRight: ['18', '17', '16', '15', '14', '13', '12', '11'], upperLeft: ['21', '22', '23', '24', '25', '26', '27', '28'],
    lowerRight: ['48', '47', '46', '45', '44', '43', '42', '41'], lowerLeft: ['31', '32', '33', '34', '35', '36', '37', '38'],
  };
  const deciduousTeeth = {
    upperRight: ['55', '54', '53', '52', '51'], upperLeft: ['61', '62', '63', '64', '65'],
    lowerRight: ['85', '84', '83', '82', '81'], lowerLeft: ['71', '72', '73', '74', '75'],
  };

  useEffect(() => { fetchPatients(); }, []);
  useEffect(() => {
    if (selectedPatient) {
      fetchMedicalHistory(selectedPatient.id);
      fetchOdontograms(selectedPatient.id);
      fetchClinicalEvolutions(selectedPatient.id);
    } else {
      setMedicalHistory(null);
      setOdontograms([]);
      setClinicalEvolutions([]);
    }
  }, [selectedPatient]);

  const fetchPatients = async () => {
    const { data, error } = await supabase.from('patients').select('*').order('name', { ascending: true });
    if (error) console.error('Error fetching patients:', error);
    else setPatients(data || []);
  };
  const fetchMedicalHistory = async (patientId) => {
    const { data, error } = await supabase.from('medical_history').select('*').eq('patient_id', patientId).order('created_at', { ascending: false }).limit(1).single();
    if (error && error.code !== 'PGRST116') console.error('Error fetching medical history:', error);
    else setMedicalHistory(data);
  };
  const fetchOdontograms = async (patientId) => {
    const { data, error } = await supabase.from('odontograms').select('*').eq('patient_id', patientId);
    if (error) console.error('Error fetching odontograms:', error);
    else setOdontograms(data || []);
  };
  const fetchClinicalEvolutions = async (patientId) => {
    const { data, error } = await supabase.from('clinical_evolution').select('*').eq('patient_id', patientId).order('created_at', { ascending: false });
    if (error) console.error('Error fetching clinical evolutions:', error);
    else setClinicalEvolutions(data || []);
  };
  const handleSurfaceClick = async (toothNumber, surfaceKey) => {
    if (!selectedPatient || !selectedCondition) return;
    const toothType = isDeciduous ? 'deciduous' : 'permanent';
    const conditionData = toothConditions.find(c => c.id === selectedCondition);
    const colorToApply = conditionData.hex === '#FFFFFF' ? null : conditionData.hex;
    const existingToothEntry = odontograms.find(t => t.tooth_number === toothNumber && t.tooth_type === toothType);
    const isMissing = conditionData.id === 'missing';
    const updateData = {
      patient_id: selectedPatient.id,
      tooth_number: toothNumber,
      tooth_type: toothType,
      vestibular_color: isMissing ? colorToApply : existingToothEntry?.vestibular_color,
      mesial_color: isMissing ? colorToApply : existingToothEntry?.mesial_color,
      distal_color: isMissing ? colorToApply : existingToothEntry?.distal_color,
      palatal_lingual_color: isMissing ? colorToApply : existingToothEntry?.palatal_lingual_color,
      occlusal_incisal_color: isMissing ? colorToApply : existingToothEntry?.occlusal_incisal_color,
    };
    if (!isMissing) {
      updateData[`${surfaceKey}_color`] = colorToApply;
    }
    const { error } = existingToothEntry
      ? await supabase.from('odontograms').update(updateData).eq('id', existingToothEntry.id)
      : await supabase.from('odontograms').insert([updateData]);
    if (error) alert('Error al guardar: ' + error.message);
    else fetchOdontograms(selectedPatient.id);
  };
  const handleOpenMedicalHistoryModal = () => {
    const initialData = { antecedents: '', allergies: '', reason_for_consultation: '', blood_pressure: '', spo2: '', pulse: '', temperature: '', weight: '', stomatognathic_exam: '' };
    setFormDataMedicalHistory(medicalHistory || initialData);
    setShowMedicalHistoryModal(true);
  };
  const handleSaveMedicalHistory = async (e) => {
    e.preventDefault();
    if (!selectedPatient) return;
    const { patient_id, created_at, updated_at, id, ...historyData } = formDataMedicalHistory;
    const { error } = medicalHistory
      ? await supabase.from('medical_history').update(historyData).eq('id', medicalHistory.id)
      : await supabase.from('medical_history').insert([{ ...historyData, patient_id: selectedPatient.id }]);
    if (error) { alert('Error al guardar: ' + error.message); }
    else {
      alert('Historia Médica guardada.');
      setShowMedicalHistoryModal(false);
      fetchMedicalHistory(selectedPatient.id);
    }
  };
  const handleOpenEvolutionModal = (evolution = null) => {
    setEditingEvolution(evolution);
    const initialData = { diagnosis: '', procedures: '', prescription: '', evolution_notes: '' };
    setFormDataClinicalEvolution(evolution || initialData);
    setShowClinicalEvolutionModal(true);
  };
  const handleSaveClinicalEvolution = async (e) => {
    e.preventDefault();
    const { patient_id, created_at, updated_at, id, ...evolutionData } = formDataClinicalEvolution;
    const { error } = editingEvolution
      ? await supabase.from('clinical_evolution').update(evolutionData).eq('id', editingEvolution.id)
      : await supabase.from('clinical_evolution').insert([{ ...evolutionData, patient_id: selectedPatient.id }]);
    if (error) { alert('Error al guardar: ' + error.message); }
    else {
      alert('Evolución guardada.');
      setShowClinicalEvolutionModal(false);
      fetchClinicalEvolutions(selectedPatient.id);
    }
  };
  const handleDeleteClinicalEvolution = async (id) => {
    if (window.confirm('¿Seguro?')) {
        const { error } = await supabase.from('clinical_evolution').delete().eq('id', id);
        if (error) alert('Error: ' + error.message);
        else fetchClinicalEvolutions(selectedPatient.id);
    }
  };
  const getTextColorClass = () => {
    switch (currentTheme.textColor) {
      case 'dark': return 'text-gray-900';
      default: return 'text-white';
    }
  };
  const textColorClass = getTextColorClass();
  const filteredPatients = patients.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const renderQuadrant = (teeth) => (
    <div className={`flex flex-wrap items-start gap-3 justify-center`}>
      {teeth.map(toothNumber => (<ToothSVG key={toothNumber} toothNumber={toothNumber} conditions={odontograms.find(t => t.tooth_number === toothNumber)} onSurfaceClick={handleSurfaceClick} />))}
    </div>
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-3xl font-bold mb-2 flex items-center gap-3 ${textColorClass}`}><Stethoscope className="w-8 h-8" /> Historia Clínica</h1>
          <p className={`opacity-70 ${textColorClass}`}>Gestiona el historial médico y dental de tus pacientes</p>
        </div>
      </motion.div>

      {/* Selector de Pacientes */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <h2 className={`text-xl font-bold mb-4 ${textColorClass}`}>Seleccionar Paciente</h2>
        <div className="relative mb-4">
          <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${textColorClass} opacity-50`} />
          <input type="text" placeholder="Buscar paciente..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder-white/50 focus:outline-none ${textColorClass}`} />
        </div>
        <select className={`w-full px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none ${textColorClass}`} onChange={(e) => setSelectedPatient(patients.find(p => p.id === e.target.value))} value={selectedPatient ? selectedPatient.id : ''}>
          <option value="">-- Seleccionar Paciente --</option>
          {filteredPatients.map(patient => (<option key={patient.id} value={patient.id}>{patient.name}</option>))}
        </select>
      </motion.div>

      {selectedPatient && (
        <motion.div className="space-y-8">
          {/* Medical History */}
          <motion.div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex justify-between items-center mb-4">
                <h2 className={`text-xl font-bold flex items-center gap-2 ${textColorClass}`}><HeartPulse className="w-5 h-5" /> Historia Médica</h2>
                <motion.button onClick={handleOpenMedicalHistoryModal} className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg text-sm font-semibold">
                    {medicalHistory ? <Edit className="w-4 h-4 inline-block mr-1" /> : <Plus className="w-4 h-4 inline-block mr-1" />}
                    {medicalHistory ? 'Editar' : 'Agregar'}
                </motion.button>
            </div>
            {medicalHistory ? (
                <div className={`space-y-2 text-sm ${textColorClass} opacity-80`}>
                    <p><strong>Antecedentes:</strong> {medicalHistory.antecedents || 'N/A'}</p>
                    <p><strong>Alergias:</strong> {medicalHistory.allergies || 'N/A'}</p>
                    <p><strong>Motivo de Consulta:</strong> {medicalHistory.reason_for_consultation || 'N/A'}</p>
                </div>
            ) : (<p className={`text-sm ${textColorClass} opacity-70`}>No hay historial médico registrado.</p>)}
          </motion.div>

          {/* Odontograma con Paleta */}
          <motion.div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex justify-between items-center mb-6">
              <h2 className={`text-xl font-bold flex items-center gap-2 ${textColorClass}`}><Bone className="w-5 h-5" /> Odontograma</h2>
              <div className="flex gap-2">
                <button onClick={() => setIsDeciduous(false)} className={`px-4 py-2 rounded-xl font-medium ${!isDeciduous ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70'}`}>Permanente</button>
                <button onClick={() => setIsDeciduous(true)} className={`px-4 py-2 rounded-xl font-medium ${isDeciduous ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70'}`}>Deciduo</button>
              </div>
            </div>
            <div className="flex flex-col lg:flex-row gap-6">
              <div className="lg:w-1/4">
                <h3 className={`font-bold mb-4 ${textColorClass}`}>Condiciones</h3>
                <div className="grid grid-cols-2 gap-2">
                  {toothConditions.map(condition => (
                    <button key={condition.id} onClick={() => setSelectedCondition(condition.id)} className={`p-2 rounded-lg border-2 flex flex-col items-center justify-center transition-all ${selectedCondition === condition.id ? 'border-blue-400 bg-blue-500/30' : 'border-transparent bg-white/10 hover:bg-white/20'}`}>
                      <div className="w-6 h-6 rounded-full border border-gray-400 mb-1" style={{ backgroundColor: condition.hex }}></div>
                      <span className={`text-xs font-medium ${textColorClass}`}>{condition.name}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className={`flex-1 space-y-6 overflow-x-auto p-2 ${textColorClass}`}>
                {isDeciduous ? (
                    <><div className="flex justify-center gap-x-2 gap-y-4 flex-wrap">{renderQuadrant(deciduousTeeth.upperRight)}{renderQuadrant(deciduousTeeth.upperLeft)}</div><div className="flex justify-center gap-x-2 gap-y-4 flex-wrap mt-8">{renderQuadrant(deciduousTeeth.lowerRight)}{renderQuadrant(deciduousTeeth.lowerLeft)}</div></>
                ) : (
                    <><div className="flex justify-center gap-x-2 gap-y-4 flex-wrap">{renderQuadrant(permanentTeeth.upperRight)}{renderQuadrant(permanentTeeth.upperLeft)}</div><div className="flex justify-center gap-x-2 gap-y-4 flex-wrap mt-8">{renderQuadrant(permanentTeeth.lowerRight)}{renderQuadrant(permanentTeeth.lowerLeft)}</div></>
                )}
              </div>
            </div>
          </motion.div>

          {/* Clinical Evolution */}
          <motion.div className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
            <div className="flex justify-between items-center mb-4">
              <h2 className={`text-xl font-bold flex items-center gap-2 ${textColorClass}`}><History className="w-5 h-5" /> Evolución Clínica</h2>
              <motion.button onClick={() => handleOpenEvolutionModal()} className="bg-blue-500/20 text-blue-300 px-4 py-2 rounded-lg text-sm font-semibold">
                <Plus className="w-4 h-4 inline-block mr-1" /> Nueva Evolución
              </motion.button>
            </div>
            <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
              {clinicalEvolutions.length > 0 ? (
                clinicalEvolutions.map(evolution => (
                  <div key={evolution.id} className="bg-white/10 p-4 rounded-xl border border-white/10">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className={`text-sm font-semibold ${textColorClass}`}>{new Date(evolution.created_at).toLocaleDateString('es-ES', {dateStyle: 'long'})}</p>
                            <p className={`text-sm ${textColorClass} opacity-80 mt-2`}><strong>Diagnóstico:</strong> {evolution.diagnosis}</p>
                        </div>
                        <div className="flex gap-2 flex-shrink-0">
                            <motion.button onClick={() => handleOpenEvolutionModal(evolution)} className="p-2 bg-white/10 text-white/70 rounded-md"><Edit className="w-4 h-4" /></motion.button>
                            <motion.button onClick={() => handleDeleteClinicalEvolution(evolution.id)} className="p-2 bg-red-500/20 text-red-300 rounded-md"><Trash2 className="w-4 h-4" /></motion.button>
                        </div>
                    </div>
                  </div>
                ))
              ) : (<p className={`text-sm ${textColorClass} opacity-70`}>No hay registros de evolución.</p>)}
            </div>
          </motion.div>
        </motion.div>
      )}

      {/* Modales */}
      <AnimatePresence>
        {showMedicalHistoryModal && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowMedicalHistoryModal(false)}>
            <motion.div className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">{medicalHistory ? 'Editar Historia Médica' : 'Agregar Historia Médica'}</h2>
              <form onSubmit={handleSaveMedicalHistory} className="space-y-4">
                <div><label className="block text-gray-700 text-sm font-medium mb-2">Antecedentes</label><textarea value={formDataMedicalHistory.antecedents || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, antecedents: e.target.value})} rows="3" className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                <div><label className="block text-gray-700 text-sm font-medium mb-2">Alergias</label><input type="text" value={formDataMedicalHistory.allergies || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, allergies: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                <div><label className="block text-gray-700 text-sm font-medium mb-2">Motivo de Consulta</label><input type="text" value={formDataMedicalHistory.reason_for_consultation || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, reason_for_consultation: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div><label className="block text-gray-700 text-sm font-medium mb-2">Presión Arterial</label><input type="text" value={formDataMedicalHistory.blood_pressure || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, blood_pressure: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                  <div><label className="block text-gray-700 text-sm font-medium mb-2">SPO2</label><input type="text" value={formDataMedicalHistory.spo2 || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, spo2: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                  <div><label className="block text-gray-700 text-sm font-medium mb-2">Pulso</label><input type="text" value={formDataMedicalHistory.pulse || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, pulse: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                  <div><label className="block text-gray-700 text-sm font-medium mb-2">Temperatura</label><input type="text" value={formDataMedicalHistory.temperature || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, temperature: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                  <div><label className="block text-gray-700 text-sm font-medium mb-2">Peso</label><input type="text" value={formDataMedicalHistory.weight || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, weight: e.target.value})} className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                </div>
                <div><label className="block text-gray-700 text-sm font-medium mb-2">Examen Estomatognático</label><textarea value={formDataMedicalHistory.stomatognathic_exam || ''} onChange={(e) => setFormDataMedicalHistory({...formDataMedicalHistory, stomatognathic_exam: e.target.value})} rows="3" className="w-full px-4 py-2 bg-gray-100 border rounded-xl text-gray-900" /></div>
                <div className="flex gap-4 pt-4">
                  <motion.button type="button" onClick={() => setShowMedicalHistoryModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold">Cancelar</motion.button>
                  <motion.button type="submit" className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-semibold">Guardar</motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {showClinicalEvolutionModal && (
          <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={() => setShowClinicalEvolutionModal(false)}>
            <motion.div className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h2 className="text-2xl font-bold text-gray-800 mb-6">{editingEvolution ? 'Editar Evolución' : 'Nueva Evolución'}</h2>
              <form onSubmit={handleSaveClinicalEvolution} className="space-y-4">
                <div><label className="block text-gray-700 text-sm font-medium">Diagnóstico</label><textarea value={formDataClinicalEvolution.diagnosis || ''} onChange={(e) => setFormDataClinicalEvolution({...formDataClinicalEvolution, diagnosis: e.target.value})} rows="2" className="w-full px-4 py-2 bg-gray-100 border rounded-xl" /></div>
                <div><label className="block text-gray-700 text-sm font-medium">Procedimientos</label><textarea value={formDataClinicalEvolution.procedures || ''} onChange={(e) => setFormDataClinicalEvolution({...formDataClinicalEvolution, procedures: e.target.value})} rows="2" className="w-full px-4 py-2 bg-gray-100 border rounded-xl" /></div>
                <div><label className="block text-gray-700 text-sm font-medium">Prescripción</label><textarea value={formDataClinicalEvolution.prescription || ''} onChange={(e) => setFormDataClinicalEvolution({...formDataClinicalEvolution, prescription: e.target.value})} rows="2" className="w-full px-4 py-2 bg-gray-100 border rounded-xl" /></div>
                <div><label className="block text-gray-700 text-sm font-medium">Notas de Evolución</label><textarea value={formDataClinicalEvolution.evolution_notes || ''} onChange={(e) => setFormDataClinicalEvolution({...formDataClinicalEvolution, evolution_notes: e.target.value})} rows="3" className="w-full px-4 py-2 bg-gray-100 border rounded-xl" /></div>
                <div className="flex gap-4 pt-4">
                  <motion.button type="button" onClick={() => setShowClinicalEvolutionModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold">Cancelar</motion.button>
                  <motion.button type="submit" className="flex-1 bg-blue-500 text-white py-3 rounded-xl font-semibold">Guardar</motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HistoriaClinica;