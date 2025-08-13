// src/components/Citas.js

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Calendar, Plus, Clock, Stethoscope, Edit, Trash2 } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { es } from 'date-fns/locale';

const Citas = ({ currentTheme }) => { 
  const [appointments, setAppointments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [formData, setFormData] = useState({
    patient_id: '',
    appointment_time: '',
    treatment_description: '',
    status: 'Pendiente'
  });
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    fetchAppointments();
    fetchPatients();
  }, []);

  const fetchAppointments = async () => {
    const { data, error } = await supabase
      .from('appointments')
      .select(`*, patients(name)`)
      .order('appointment_time', { ascending: true });
    if (!error) setAppointments(data);
  };

  const fetchPatients = async () => {
    const { data, error } = await supabase
      .from('patients')
      .select('id, name')
      .order('name');
    if (!error) setPatients(data);
  };

  const handleAddNew = () => {
    setEditingAppointment(null);
    setFormData({
      patient_id: '',
      appointment_time: '',
      treatment_description: '',
      status: 'Pendiente'
    });
    setShowModal(true);
  };

  const handleEdit = (appointment) => {
    setEditingAppointment(appointment);
    setFormData({
      patient_id: appointment.patient_id,
      appointment_time: new Date(appointment.appointment_time)
        .toISOString()
        .slice(0, 16),
      treatment_description: appointment.treatment_description,
      status: appointment.status
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const submissionData = { ...formData };
    submissionData.appointment_time = new Date(formData.appointment_time).toISOString();

    let error;
    if (editingAppointment) {
      ({ error } = await supabase
        .from('appointments')
        .update(submissionData)
        .eq('id', editingAppointment.id));
    } else {
      ({ error } = await supabase
        .from('appointments')
        .insert([submissionData]));
    }

    if (error) alert('Error: ' + error.message);
    else {
      alert(editingAppointment ? 'Cita actualizada con éxito.' : 'Cita agregada con éxito.');
      setShowModal(false);
      fetchAppointments();
    }
  };

  // 🔹 Función para eliminar una cita
  const handleDeleteAppointment = async (id) => {
    if (!window.confirm('¿Estás seguro de que quieres eliminar esta cita?')) return;
    const { error } = await supabase
      .from('appointments')
      .delete()
      .eq('id', id);
    if (error) {
      alert('Error eliminando cita: ' + error.message);
    } else {
      alert('Cita eliminada con éxito.');
      fetchAppointments();
    }
  };

  const getTextColorClass = () => {
    switch (currentTheme.textColor) {
      case 'dark': return 'text-gray-900';
      case 'blue': return 'text-blue-500';
      case 'green': return 'text-green-500';
      default: return 'text-white';
    }
  };

  const textColorClass = getTextColorClass();
  const appointmentDays = appointments.map(app => new Date(app.appointment_time));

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
            <Calendar className="w-8 h-8" />
            Gestión de Citas
          </h1>
          <p className={`opacity-70 ${textColorClass}`}>
            Administra tus citas y agenda diaria
          </p>
        </div>
        <motion.button
          onClick={handleAddNew}
          className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-blue-600 hover:to-blue-700 transition-all duration-300 flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          Nueva Cita
        </motion.button>
      </motion.div>

      {/* Lista de Próximas Citas */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
      >
        <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 ${textColorClass}`}>
          <Clock className="w-5 h-5" />
          Próximas Citas
        </h2>
        <div className="space-y-4">
          {appointments.length === 0 ? (
            <p className={`text-center py-4 ${textColorClass} opacity-70`}>
              No hay citas programadas.
            </p>
          ) : (
            appointments.map((appointment, index) => (
              <motion.div
                key={appointment.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 + 0.3 }}
                className="bg-white/10 rounded-xl p-4 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-full bg-blue-500/20 text-blue-300">
                    <Calendar className="w-5 h-5" />
                  </div>
                  <div>
                    <p className={`font-semibold text-lg ${textColorClass}`}>
                      {appointment.patients?.name || 'Paciente Desconocido'}
                    </p>
                    <p
                      className={`text-sm flex items-center gap-1 opacity-70 ${textColorClass}`}
                    >
                      <Clock className="w-4 h-4" />{' '}
                      {new Date(appointment.appointment_time).toLocaleString('es-ES', {
                        dateStyle: 'short',
                        timeStyle: 'short'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col md:flex-row md:items-center gap-3">
                  <span className="px-3 py-1 rounded-full text-sm font-medium bg-purple-500/20 text-purple-300 flex items-center gap-1">
                    <Stethoscope className="w-4 h-4" />{' '}
                    {appointment.treatment_description || 'Sin descripción'}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium ${
                      appointment.status === 'Confirmada'
                        ? 'bg-green-500/20 text-green-300'
                        : 'bg-yellow-500/20 text-yellow-300'
                    }`}
                  >
                    {appointment.status}
                  </span>
                  <motion.button
                    onClick={() => handleEdit(appointment)}
                    className="bg-white/10 text-white/70 px-4 py-2 rounded-lg hover:bg-white/20"
                  >
                    <Edit className="w-4 h-4" />
                  </motion.button>
                  <motion.button
                    onClick={() => handleDeleteAppointment(appointment.id)}
                    className="bg-white/10 text-white/70 px-4 py-2 rounded-lg hover:bg-white/20"
                  >
                    <Trash2 className="w-4 h-4" />
                  </motion.button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </motion.div>

      {/* Vista de Calendario */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
      >
        <h2 className={`text-xl font-bold mb-4 text-center ${textColorClass}`}>
          Vista de Calendario
        </h2>
        <div className="flex justify-center">
          <DayPicker
            mode="single"
            selected={selectedDate}
            onSelect={setSelectedDate}
            locale={es}
            modifiers={{ scheduled: appointmentDays }}
            modifiersStyles={{
              scheduled: { color: '#86efac', fontWeight: 'bold' }
            }}
            className={`p-4 ${textColorClass}`}
          />
        </div>
      </motion.div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="text-2xl font-bold text-gray-800 mb-6">
                {editingAppointment ? 'Editar Cita' : 'Nueva Cita'}
              </h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Paciente
                  </label>
                  <select
                    required
                    value={formData.patient_id}
                    onChange={(e) =>
                      setFormData({ ...formData, patient_id: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900"
                  >
                    <option value="">Seleccionar Paciente</option>
                    {patients.map((patient) => (
                      <option key={patient.id} value={patient.id}>
                        {patient.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Fecha y Hora
                  </label>
                  <input
                    type="datetime-local"
                    required
                    value={formData.appointment_time}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        appointment_time: e.target.value
                      })
                    }
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900"
                  />
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Descripción del Tratamiento
                  </label>
                  <textarea
                    value={formData.treatment_description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        treatment_description: e.target.value
                      })
                    }
                    rows="3"
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900"
                  ></textarea>
                </div>
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Estado
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) =>
                      setFormData({ ...formData, status: e.target.value })
                    }
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="Confirmada">Confirmada</option>
                    <option value="Completada">Completada</option>
                    <option value="Cancelada">Cancelada</option>
                  </select>
                </div>
                <div className="flex gap-4 pt-4">
                  <motion.button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-300"
                  >
                    Cancelar
                  </motion.button>
                  <motion.button
                    type="submit"
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold"
                  >
                    Guardar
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

export default Citas;