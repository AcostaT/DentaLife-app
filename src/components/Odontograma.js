// src/components/Odontograma.js (Versión Mejorada)

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Tooth, Search, Check, Download, Trash2 } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

// --- SUB-COMPONENTE PARA DIBUJAR UN DIENTE CON SVG ---
// Este componente crea una representación visual más realista de un diente.
const ToothSVG = ({ toothNumber, conditions, onSurfaceClick, isUpper }) => {
  const surfaces = {
    vestibular: conditions?.vestibular_color,
    mesial: conditions?.mesial_color,
    distal: conditions?.distal_color,
    palatal_lingual: conditions?.palatal_lingual_color,
    occlusal_incisal: conditions?.occlusal_incisal_color,
  };

  const toothPath = "M50 10 C 20 10, 20 40, 50 40 S 80 10, 50 10 Z";
  const rootPath = isUpper 
    ? "M50 40 C 40 60, 60 60, 50 40 Z"
    : "M50 40 C 40 60, 60 60, 50 40 Z"; // Simplificado, se puede mejorar con más raíces

  return (
    <div className="relative flex flex-col items-center">
      <span className="font-semibold text-sm mb-1">{toothNumber}</span>
      <svg viewBox="0 0 100 100" className="w-16 h-16 cursor-pointer group">
        {/* Raíz */}
        <path d={rootPath} fill="#F0E6D6" stroke="#D3C5B3" strokeWidth="2" />
        
        {/* Corona (diente principal) */}
        <g>
          {/* Superficie Oclusal/Incisal (Centro) */}
          <path 
            d="M50 25 C 40 25, 40 35, 50 35 S 60 25, 50 25 Z" 
            fill={surfaces.occlusal_incisal || 'white'} 
            stroke="#A0A0A0" 
            strokeWidth="1.5"
            onClick={() => onSurfaceClick(toothNumber, 'occlusal_incisal')}
            className="transition-opacity duration-200 opacity-80 group-hover:opacity-100"
          />
          {/* Superficie Vestibular (Arriba) */}
          <path 
            d="M50 10 C 30 10, 30 25, 50 25 S 70 10, 50 10 Z" 
            fill={surfaces.vestibular || 'white'} 
            stroke="#A0A0A0" 
            strokeWidth="1.5"
            onClick={() => onSurfaceClick(toothNumber, 'vestibular')}
            className="transition-opacity duration-200 opacity-80 group-hover:opacity-100"
          />
          {/* Superficie Palatal/Lingual (Abajo) */}
          <path 
            d="M50 35 C 30 35, 30 40, 50 40 S 70 35, 50 35 Z" 
            fill={surfaces.palatal_lingual || 'white'} 
            stroke="#A0A0A0" 
            strokeWidth="1.5"
            onClick={() => onSurfaceClick(toothNumber, 'palatal_lingual')}
            className="transition-opacity duration-200 opacity-80 group-hover:opacity-100"
          />
          {/* Superficie Mesial (Izquierda) */}
          <path 
            d="M30 25 C 20 15, 20 35, 30 25 Z" 
            fill={surfaces.mesial || 'white'} 
            stroke="#A0A0A0" 
            strokeWidth="1.5"
            onClick={() => onSurfaceClick(toothNumber, 'mesial')}
            className="transition-opacity duration-200 opacity-80 group-hover:opacity-100"
          />
          {/* Superficie Distal (Derecha) */}
          <path 
            d="M70 25 C 80 15, 80 35, 70 25 Z" 
            fill={surfaces.distal || 'white'} 
            stroke="#A0A0A0" 
            strokeWidth="1.5"
            onClick={() => onSurfaceClick(toothNumber, 'distal')}
            className="transition-opacity duration-200 opacity-80 group-hover:opacity-100"
          />
        </g>
      </svg>
    </div>
  );
};

// --- COMPONENTE PRINCIPAL DEL ODONTOGRAMA ---
const Odontograma = ({ currentTheme }) => {
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [odontogramData, setOdontogramData] = useState([]);
  const [isDeciduous, setIsDeciduous] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTooth, setEditingTooth] = useState(null);
  const [selectedColor, setSelectedColor] = useState('#FF0000');
  const [notes, setNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const toothColors = [
    { name: 'Caries', hex: '#FF0000' },
    { name: 'Restauración', hex: '#00FF00' },
    { name: 'Ausente', hex: '#808080' },
    { name: 'Endodoncia', hex: '#0000FF' },
    { name: 'Fractura', hex: '#FFA500' },
    { name: 'Implante', hex: '#800080' },
    { name: 'Sano', hex: '#FFFFFF' },
  ];

  const permanentTeeth = {
    upperRight: ['18', '17', '16', '15', '14', '13', '12', '11'],
    upperLeft:  ['21', '22', '23', '24', '25', '26', '27', '28'],
    lowerRight: ['48', '47', '46', '45', '44', '43', '42', '41'],
    lowerLeft:  ['31', '32', '33', '34', '35', '36', '37', '38'],
  };

  const deciduousTeeth = {
    upperRight: ['55', '54', '53', '52', '51'],
    upperLeft:  ['61', '62', '63', '64', '65'],
    lowerRight: ['85', '84', '83', '82', '81'],
    lowerLeft:  ['71', '72', '73', '74', '75'],
  };

  useEffect(() => { /* ... sin cambios ... */ }, []);
  useEffect(() => { /* ... sin cambios ... */ }, [selectedPatient, isDeciduous]);

  const fetchPatients = async () => { /* ... sin cambios ... */ };
  const fetchOdontogramData = async (patientId, deciduous) => { /* ... sin cambios ... */ };
  const handleSaveToothCondition = async () => { /* ... sin cambios ... */ };
  const handleDeleteOdontogram = async () => { /* ... sin cambios ... */ };
  const handleDownloadPDF = () => { /* ... sin cambios ... */ };
  const getTextColorClass = () => { /* ... sin cambios ... */ };
  const textColorClass = getTextColorClass();
  
  const handleSurfaceClick = (toothNumber, surface) => {
    setEditingTooth({ toothNumber, surface });
    const currentTooth = odontogramData.find(t => t.tooth_number === toothNumber);
    const currentSurfaceColor = currentTooth ? currentTooth[`${surface}_color`] : null;
    setNotes(currentTooth?.notes || '');
    setSelectedColor(currentSurfaceColor || '#FF0000');
    setShowEditModal(true);
  };
  
  const filteredPatients = patients.filter(p =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const renderQuadrant = (teeth, isUpper) => (
    <div className={`flex ${isUpper ? 'flex-row-reverse' : 'flex-row-reverse justify-end'} items-end gap-1`}>
      {teeth.map(toothNumber => (
        <ToothSVG
          key={toothNumber}
          toothNumber={toothNumber}
          conditions={odontogramData.find(t => t.tooth_number === toothNumber)}
          onSurfaceClick={handleSurfaceClick}
          isUpper={isUpper}
        />
      ))}
    </div>
  );

  return (
    <div className="p-6 space-y-8">
      {/* Header y Selector de Paciente (sin cambios) */}
      <motion.div /* ... */ > {/* ... */ } </motion.div>
      <motion.div /* ... */ > {/* ... */ } </motion.div>

      {/* Odontograma Display */}
      {selectedPatient && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
        >
          {/* Controles del Odontograma */}
          <div className="flex justify-between items-center mb-6">
            <h2 className={`text-xl font-bold ${textColorClass}`}>Odontograma de {selectedPatient.name}</h2>
            <div className="flex gap-2">
              <button onClick={() => setIsDeciduous(false)} className={`px-4 py-2 rounded-xl font-medium ${!isDeciduous ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70'}`}>Permanente</button>
              <button onClick={() => setIsDeciduous(true)} className={`px-4 py-2 rounded-xl font-medium ${isDeciduous ? 'bg-blue-500 text-white' : 'bg-white/10 text-white/70'}`}>Deciduo</button>
              <button onClick={handleDeleteOdontogram} className="bg-red-500/20 text-red-300 px-4 py-2 rounded-xl flex items-center gap-2"><Trash2 className="w-4 h-4" /> Eliminar</button>
            </div>
          </div>

          {/* Dientes */}
          <div className={`space-y-4 ${textColorClass}`}>
            {isDeciduous ? (
              <>
                <div className="flex justify-between">
                  {renderQuadrant(deciduousTeeth.upperRight, true)}
                  {renderQuadrant(deciduousTeeth.upperLeft.slice().reverse(), true)}
                </div>
                <div className="flex justify-between mt-8">
                  {renderQuadrant(deciduousTeeth.lowerRight, false)}
                  {renderQuadrant(deciduousTeeth.lowerLeft.slice().reverse(), false)}
                </div>
              </>
            ) : (
              <>
                <div className="flex justify-between">
                  {renderQuadrant(permanentTeeth.upperRight, true)}
                  {renderQuadrant(permanentTeeth.upperLeft.slice().reverse(), true)}
                </div>
                <div className="flex justify-between mt-8">
                  {renderQuadrant(permanentTeeth.lowerRight, false)}
                  {renderQuadrant(permanentTeeth.lowerLeft.slice().reverse(), false)}
                </div>
              </>
            )}
          </div>
          
          {/* Leyenda y Notas (sin cambios) */}
          <div className={`mt-8 p-4 rounded-xl bg-white/10 border border-white/10`}>
            {/* ... */}
          </div>
        </motion.div>
      )}

      {/* Edit Tooth Modal (sin cambios) */}
      <AnimatePresence>
        {showEditModal && editingTooth && (
          <motion.div /* ... */ >
            {/* ... */}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Odontograma;