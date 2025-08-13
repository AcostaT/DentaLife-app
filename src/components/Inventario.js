import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  Calendar,
  DollarSign,
  Hash,
  FileText,
  Edit,
  Trash2,
  AlertTriangle,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

const Inventario = ({ currentTheme }) => { 
  const [materials, setMaterials] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('asc');
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState(null);

  const [newMaterial, setNewMaterial] = useState({
    name: '',
    expiration_date: '',
    quantity: '',
    cost: '',
    category: '',
    supplier: '',
    min_stock: ''
  });

  const categories = ['Anestésicos', 'Restaurativos', 'Protección', 'Instrumental', 'Limpieza', 'Radiología'];

  useEffect(() => {
    fetchMaterials();
  }, []);

  const fetchMaterials = async () => {
    const { data, error } = await supabase
      .from('materials')
      .select('*')
      .order('name', { ascending: true });
    if (error) {
      console.error('Error fetching materials:', error);
      alert('Error al cargar materiales: ' + error.message);
    } else {
      setMaterials(data);
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    const materialToInsert = {
      ...newMaterial,
      quantity: parseInt(newMaterial.quantity),
      cost: parseFloat(newMaterial.cost),
      min_stock: parseInt(newMaterial.min_stock)
    };
    const { data, error } = await supabase
      .from('materials')
      .insert([materialToInsert]);
    if (error) {
      console.error('Error adding material:', error);
      alert('Error al agregar material: ' + error.message);
    } else {
      alert('Material agregado con éxito.');
      setNewMaterial({
        name: '',
        expiration_date: '',
        quantity: '',
        cost: '',
        category: '',
        supplier: '',
        min_stock: ''
      });
      setShowAddModal(false);
      fetchMaterials(); 
    }
  };
  const handleOpenEditModal = (material) => {
  setEditingMaterial(material); // Guarda el material seleccionado en el estado
  setShowEditModal(true);      // Muestra el modal de edición
};
const handleUpdateMaterial = async (e) => {
  e.preventDefault();
  if (!editingMaterial) return;

  // Excluimos campos que no deben actualizarse
  const { id, created_at, updated_at, ...materialToUpdate } = editingMaterial;

  const { error } = await supabase
    .from('materials')
    .update({
      ...materialToUpdate,
      // Nos aseguramos de que los números se guarden como números
      quantity: parseInt(materialToUpdate.quantity),
      cost: parseFloat(materialToUpdate.cost),
      min_stock: parseInt(materialToUpdate.min_stock)
    })
    .eq('id', id);
    
  if (error) {
    alert('Error al actualizar el material: ' + error.message);
  } else {
    alert('Material actualizado con éxito.');
    setShowEditModal(false);
    setEditingMaterial(null);
    fetchMaterials();
  }
};
  const handleDeleteMaterial = async (id) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este material?')) {
      const { error } = await supabase
        .from('materials')
        .delete()
        .eq('id', id);
      if (error) {
        console.error('Error deleting material:', error);
        alert('Error al eliminar material: ' + error.message);
      } else {
        alert('Material eliminado con éxito.');
        fetchMaterials(); 
      }
    }
  };

  const filteredMaterials = materials
    .filter(material => 
      material.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
      (filterCategory === 'all' || material.category === filterCategory)
    )
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue) : bValue.localeCompare(aValue);
      }
      return sortOrder === 'asc' ? aValue - bValue : bValue - aValue;
    });

  const lowStockItems = materials.filter(material => material.quantity <= material.min_stock);
  const totalValue = materials.reduce((sum, material) => sum + (material.quantity * material.cost), 0);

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
            <Package className="w-8 h-8" />
            Inventario de Materiales
          </h1>
          <p className={`opacity-70 ${textColorClass}`}>Gestiona el stock de materiales dentales</p>
        </div>
        
        <motion.button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-green-600 hover:to-green-700 transition-all duration-300 flex items-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Plus className="w-5 h-5" />
          Agregar Material
        </motion.button>
      </motion.div>

      {/* --- NUEVO MODAL (SOLO PARA EDITAR) --- */}
<AnimatePresence>
  {showEditModal && editingMaterial && (
    <motion.div
      className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={() => setShowEditModal(false)}
    >
      <motion.div
        className="bg-white/90 backdrop-blur-xl rounded-2xl p-8 border border-gray-200 max-w-2xl w-full max-h-[90vh] overflow-y-auto" 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
          <Edit className="w-6 h-6" />
          Editar Material
        </h2>
        
        <form onSubmit={handleUpdateMaterial} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Nombre del Material</label>
              <input type="text" required value={editingMaterial.name} onChange={(e) => setEditingMaterial({...editingMaterial, name: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Categoría</label>
              <select required value={editingMaterial.category} onChange={(e) => setEditingMaterial({...editingMaterial, category: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl">
                <option value="">Seleccionar categoría</option>
                {categories.map(category => (<option key={category} value={category}>{category}</option>))}
              </select>
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Fecha de Vencimiento</label>
              <input type="date" value={editingMaterial.expiration_date} onChange={(e) => setEditingMaterial({...editingMaterial, expiration_date: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Cantidad</label>
              <input type="number" required min="0" value={editingMaterial.quantity} onChange={(e) => setEditingMaterial({...editingMaterial, quantity: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Costo Unitario</label>
              <input type="number" required min="0" step="0.01" value={editingMaterial.cost} onChange={(e) => setEditingMaterial({...editingMaterial, cost: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
            </div>
            
            <div>
              <label className="block text-gray-700 text-sm font-medium mb-2">Stock Mínimo</label>
              <input type="number" required min="0" value={editingMaterial.min_stock} onChange={(e) => setEditingMaterial({...editingMaterial, min_stock: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
            </div>
          </div>
          
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2">Proveedor</label>
            <input type="text" value={editingMaterial.supplier} onChange={(e) => setEditingMaterial({...editingMaterial, supplier: e.target.value})} className="w-full px-4 py-3 bg-gray-100 border rounded-xl"/>
          </div>
          
          <div className="flex gap-4 pt-4">
            <motion.button type="button" onClick={() => setShowEditModal(false)} className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-xl font-semibold">Cancelar</motion.button>
            <motion.button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-xl font-semibold">Guardar Cambios</motion.button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  )}
</AnimatePresence>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-blue-600">
              <Package className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <h3 className={`text-2xl font-bold mb-1 ${textColorClass}`}>{materials.length}</h3>
          <p className={`text-sm ${textColorClass} opacity-70`}>Total de Materiales</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <TrendingDown className="w-5 h-5 text-red-400" />
          </div>
          <h3 className={`text-2xl font-bold mb-1 ${textColorClass}`}>{lowStockItems.length}</h3>
          <p className={`text-sm ${textColorClass} opacity-70`}>Stock Bajo</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 rounded-xl bg-gradient-to-r from-purple-500 to-purple-600">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <h3 className={`text-2xl font-bold mb-1 ${textColorClass}`}>${totalValue.toLocaleString()}</h3>
          <p className={`text-sm ${textColorClass} opacity-70`}>Valor Total</p>
        </motion.div>
      </div>

      {/* Filters and Search */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20"
      >
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 ${textColorClass} opacity-50`} />
            <input
              type="text"
              placeholder="Buscar materiales..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-xl placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
            />
          </div>
          
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className={`px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
          >
            <option value="all">Todas las categorías</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>

          <select
            value={`${sortBy}-${sortOrder}`}
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
            }}
            className={`px-4 py-3 bg-white/10 border border-white/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${textColorClass}`}
          >
            <option value="name-asc">Nombre A-Z</option>
            <option value="name-desc">Nombre Z-A</option>
            <option value="quantity-asc">Cantidad Menor</option>
            <option value="quantity-desc">Cantidad Mayor</option>
            <option value="cost-asc">Costo Menor</option>
            <option value="cost-desc">Costo Mayor</option>
          </select>
        </div>
      </motion.div>

      {/* Materials Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-white/20 backdrop-blur-xl rounded-2xl border border-white/20 overflow-hidden"
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/10">
              <tr>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Material</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Categoría</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Fecha Expedición</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Cantidad</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Costo Unit.</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Total</th>
                <th className={`px-6 py-4 text-left font-semibold ${textColorClass}`}>Acciones</th>
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {filteredMaterials.length === 0 ? (
                  <tr className="border-t border-white/10">
                    <td colSpan="7" className={`px-6 py-4 text-center ${textColorClass} opacity-70`}>No se encontraron materiales.</td>
                  </tr>
                ) : (
                  filteredMaterials.map((material, index) => (
                    <motion.tr
                      key={material.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05 }}
                      className="border-t border-white/10 hover:bg-white/10 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <div>
                          <p className={`font-medium ${textColorClass}`}>{material.name}</p>
                          <p className={`text-sm ${textColorClass} opacity-60`}>{material.supplier}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-blue-500/20 text-blue-300 rounded-lg text-sm">
                          {material.category}
                        </span>
                      </td>
                      <td className={`px-6 py-4 ${textColorClass} opacity-70`}>
                        {material.expiration_date ? new Date(material.expiration_date).toLocaleDateString('es-ES') : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${textColorClass}`}>{material.quantity}</span>
                          {material.quantity <= material.min_stock && (
                            <AlertTriangle className="w-4 h-4 text-orange-400" />
                          )}
                        </div>
                      </td>
                      <td className={`px-6 py-4 ${textColorClass} opacity-70`}>
                        ${material.cost.toFixed(2)}
                      </td>
                      <td className={`px-6 py-4 font-medium ${textColorClass}`}>
                        ${(material.quantity * material.cost).toFixed(2)}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <motion.button
                            className="p-2 bg-blue-500/20 text-blue-300 rounded-lg hover:bg-blue-500/30 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => handleOpenEditModal(material)}
                          >
                            <Edit className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            onClick={() => handleDeleteMaterial(material.id)}
                            className="p-2 bg-red-500/20 text-red-300 rounded-lg hover:bg-red-500/30 transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                          >
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </td>
                    </motion.tr>
                  ))
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      </motion.div>

      {/* Add Material Modal */}
      <AnimatePresence>
        {showAddModal && (
          <motion.div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAddModal(false)}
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
                Agregar Nuevo Material
              </h2>
              
              <form onSubmit={handleAddMaterial} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Nombre del Material
                    </label>
                    <input
                      type="text"
                      required
                      value={newMaterial.name}
                      onChange={(e) => setNewMaterial({...newMaterial, name: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="Ej: Anestesia Local"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Categoría
                    </label>
                    <select
                      required
                      value={newMaterial.category}
                      onChange={(e) => setNewMaterial({...newMaterial, category: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    >
                      <option value="">Seleccionar categoría</option>
                      {categories.map(category => (
                        <option key={category} value={category}>{category}</option>
                      ))}
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Fecha de Expedición
                    </label>
                    <input
                      type="date"
                      required
                      value={newMaterial.expiration_date}
                      onChange={(e) => setNewMaterial({...newMaterial, expiration_date: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Cantidad
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newMaterial.quantity}
                      onChange={(e) => setNewMaterial({...newMaterial, quantity: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="0"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Costo Unitario
                    </label>
                    <input
                      type="number"
                      required
                      min="0"
                      step="0.01"
                      value={newMaterial.cost}
                      onChange={(e) => setNewMaterial({...newMaterial, cost: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="0.00"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-gray-700 text-sm font-medium mb-2">
                      Stock Mínimo
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={newMaterial.min_stock}
                      onChange={(e) => setNewMaterial({...newMaterial, min_stock: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                      placeholder="0"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-gray-700 text-sm font-medium mb-2">
                    Proveedor
                  </label>
                  <input
                    type="text"
                    required
                    value={newMaterial.supplier}
                    onChange={(e) => setNewMaterial({...newMaterial, supplier: e.target.value})}
                    className="w-full px-4 py-3 bg-gray-100 border border-gray-200 rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50"
                    placeholder="Nombre del proveedor"
                  />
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
                    Guardar Material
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

export default Inventario;