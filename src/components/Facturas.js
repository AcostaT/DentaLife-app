// src/components/Facturas.js
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { supabase } from "../utils/supabaseClient";
import { Download, Plus, Search, Trash2 } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export default function Facturas() {
  const [facturas, setFacturas] = useState([]);
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

  // Datos del modal
  const [selectedPatient, setSelectedPatient] = useState("");
  const [cedula, setCedula] = useState("");
  const [direccion, setDireccion] = useState("");
  const [invoiceItems, setInvoiceItems] = useState([{ description: "", quantity: 1, unit_price: 0 }]);
  const [status, setStatus] = useState("Pagada");

  // Cargar facturas
  const fetchFacturas = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("invoices")
      .select(`
        *,
        patients (*),
        invoice_items (*)
      `)
      .order("invoice_date", { ascending: false });

    if (!error) setFacturas(data || []);
    setLoading(false);
  };

  // Cargar pacientes
  const fetchPatients = async () => {
    const { data, error } = await supabase.from("patients").select("*");
    if (!error) setPatients(data || []);
  };

  useEffect(() => {
    fetchFacturas();
    fetchPatients();
  }, []);





// Guardar factura
const handleSaveInvoice = async () => {
  try {
    // Validaciones
    if (!selectedPatient || selectedPatient.trim() === "" || invoiceItems.length === 0) {
      alert("Selecciona un paciente y agrega al menos un ítem");
      return;
    }

    for (const item of invoiceItems) {
      if (!item.description.trim()) {
        alert("Todos los ítems deben tener descripción");
        return;
      }
      if (isNaN(item.quantity) || item.quantity <= 0) {
        alert("La cantidad debe ser mayor que 0");
        return;
      }
      if (isNaN(item.unit_price) || item.unit_price < 0) {
        alert("El precio unitario no puede ser negativo");
        return;
      }
    }

    const total = invoiceItems.reduce(
      (acc, item) => acc + item.quantity * item.unit_price,
      0
    );

    // Obtener último número de factura
    const { data: lastInvoice, error: lastInvoiceError } = await supabase
      .from("invoices")
      .select("invoice_number")
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (lastInvoiceError && lastInvoiceError.code !== "PGRST116") {
      console.error("Error obteniendo última factura:", lastInvoiceError);
    }

    let newInvoiceNumber = `${new Date().getFullYear()}-0001`;
    if (lastInvoice && lastInvoice.invoice_number) {
      const lastNum = parseInt(lastInvoice.invoice_number.split("-")[1], 10);
      newInvoiceNumber = `${new Date().getFullYear()}-${String(lastNum + 1).padStart(4, "0")}`;
    }

    // Insertar factura
    const { data: invoice, error: invoiceError } = await supabase
      .from("invoices")
      .insert([
        {
          patient_id: selectedPatient,
          invoice_number: newInvoiceNumber,
          status,
          total_amount: total,
          invoice_date: new Date().toISOString(),
          cedula: cedula.trim() || null,
          direccion: direccion.trim() || null,
        },
      ])
      .select()
      .single();

    if (invoiceError) throw invoiceError;

    // Insertar ítems
    const itemsWithInvoiceId = invoiceItems.map((item) => ({
      invoice_id: invoice.id,
      description: item.description.trim(),
      quantity: Number(item.quantity),
      unit_price: Number(item.unit_price),
    }));

    const { error: itemsError } = await supabase
      .from("invoice_items")
      .insert(itemsWithInvoiceId);

    if (itemsError) throw itemsError;

    alert("Factura creada con éxito");
    setShowAddModal(false);
    setInvoiceItems([{ description: "", quantity: 1, unit_price: 0 }]);
    setCedula("");
    setDireccion("");
    fetchFacturas();
  } catch (err) {
    console.error("Error al guardar factura:", err);
    alert(`Error al guardar factura: ${err.message || "Desconocido"}`);
  }
};

// Eliminar factura
const handleDeleteInvoice = async (id) => {
  if (!window.confirm("¿Seguro que deseas eliminar esta factura?")) return;

  try {
    await supabase.from("invoice_items").delete().eq("invoice_id", id);
    const { error } = await supabase.from("invoices").delete().eq("id", id);

    if (error) throw error;

    alert("Factura eliminada");
    fetchFacturas();
  } catch (err) {
    console.error("Error al eliminar factura:", err);
    alert(`Error al eliminar factura: ${err.message || "Desconocido"}`);
  }
};


  // PDF
  const handleDownloadPDF = async (factura) => {
    const doc = new jsPDF();

    // Logo
    try {
      const logo = await fetch(
        "https://kiemucisznrkmsxttilr.supabase.co/storage/v1/object/public/logos/logo2.png"
      )
        .then((res) => res.blob())
        .then(
          (blob) =>
            new Promise((resolve) => {
              const reader = new FileReader();
              reader.onloadend = () => resolve(reader.result);
              reader.readAsDataURL(blob);
            })
        );
      doc.addImage(logo, "PNG", 14, 10, 60, 27);
    } catch {}

    // Encabezado
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text("Factura Odontológica", 80, 15);
    doc.setFontSize(12);
    doc.text("Od(a). Kevin Alexander Acosta Torres", 80, 22);
    doc.text("RUC: 1207738798001", 80, 28);
    doc.text("Dirección: 408 Crnel. Luis Vargas Torres. Milagro, Guayas", 80, 34);
    doc.text("Teléfono: (04)508-8300", 80, 40);
    doc.setFont("helvetica", "normal");
    doc.text(`Factura N°: ${factura.invoice_number || factura.id}`, 14, 55);

    // Datos cliente
    doc.setFont("helvetica", "bold");
    doc.text("Datos del Cliente:", 14, 65);
    doc.setFont("helvetica", "normal");
    doc.text(`Nombre: ${factura.patients?.name || "N/A"}`, 14, 71);
    doc.text(`Cédula/RUC: ${factura.cedula || "N/A"}`, 14, 77);
    doc.text(`Dirección: ${factura.direccion || "N/A"}`, 14, 83);
    doc.text(`Teléfono: ${factura.patients?.phone || "N/A"}`, 14, 89);
    doc.text(`Fecha: ${new Date(factura.invoice_date).toLocaleDateString("es-ES")}`, 14, 95);

    // Tabla
    const tableColumn = ["Descripción", "Cantidad", "Precio Unit.", "Subtotal"];
    const tableRows = factura.invoice_items.map((item) => [
      item.description,
      item.quantity,
      `$${Number(item.unit_price).toFixed(2)}`,
      `$${(item.quantity * item.unit_price).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: 105,
      head: [tableColumn],
      body: tableRows,
      theme: "striped",
      headStyles: { fillColor: [3, 105, 161] },
    });

    const finalY = doc.lastAutoTable.finalY || 130;
    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text("Total:", 140, finalY + 10);
    doc.text(`$${Number(factura.total_amount).toFixed(2)}`, 170, finalY + 10);

    doc.save(`Factura-${factura.invoice_number || factura.id}.pdf`);
  };

  // Filtrar facturas
  const filteredFacturas = facturas.filter((fact) => {
    const search = searchTerm.toLowerCase();
    return (
      fact.invoice_number?.toLowerCase().includes(search) ||
      fact.patients?.name?.toLowerCase().includes(search)
    );
  });

  return (
    <div className="p-6 space-y-8 text-black">
      <h1 className="text-3xl font-bold">Facturas</h1>

      {/* Buscar y botón */}
      <div className="flex justify-between items-center">
        <input
          type="text"
          placeholder="Buscar factura..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="border rounded px-3 py-2 text-black w-1/3"
        />
        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Crear Factura
        </button>
      </div>

      {/* Tabla facturas */}
      {loading ? (
        <p>Cargando facturas...</p>
      ) : (
        <table className="w-full text-sm bg-white shadow-md rounded-lg overflow-hidden">
          <thead className="bg-gray-100">
            <tr>
              <th className="px-6 py-4 text-left">N° Factura</th>
              <th className="px-6 py-4 text-left">Paciente</th>
              <th className="px-6 py-4 text-left">Fecha</th>
              <th className="px-6 py-4 text-left">Total</th>
              <th className="px-6 py-4 text-left">Estado</th>
              <th className="px-6 py-4 text-left">Acciones</th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence>
              {filteredFacturas.length === 0 ? (
                <tr>
                  <td colSpan="6" className="px-6 py-4 text-center text-gray-500">
                    No se encontraron facturas.
                  </td>
                </tr>
              ) : (
                filteredFacturas.map((fact) => (
                  <motion.tr key={fact.id} className="border-t hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium">{fact.invoice_number || fact.id}</td>
                    <td className="px-6 py-4">{fact.patients?.name}</td>
                    <td className="px-6 py-4 text-gray-600">
                      {new Date(fact.invoice_date).toLocaleDateString("es-ES")}
                    </td>
                    <td className="px-6 py-4 font-semibold">
                      ${Number(fact.total_amount).toFixed(2)}
                    </td>
                    <td className="px-6 py-4">{fact.status}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleDownloadPDF(fact)}
                          className="p-2 text-purple-600 hover:text-purple-800"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteInvoice(fact.id)}
                          className="p-2 text-red-600 hover:text-red-800"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </AnimatePresence>
          </tbody>
        </table>
      )}

      {/* Modal Crear Factura */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-start justify-center p-4">
          <div className="bg-white p-6 rounded-lg w-96">
            <h2 className="text-xl font-bold mb-4">Crear Factura</h2>

            <label className="block mb-2">Paciente</label>
            <select
              className="border rounded px-2 py-1 w-full mb-4"
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
            >
              <option value="">Seleccione...</option>
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>

            <label className="block mb-2">Cédula/RUC</label>
            <input
              type="text"
              className="border rounded px-2 py-1 w-full mb-4"
              value={cedula}
              onChange={(e) => setCedula(e.target.value)}
            />

            <label className="block mb-2">Dirección</label>
            <input
              type="text"
              className="border rounded px-2 py-1 w-full mb-4"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
            />

            <h3 className="font-bold">Ítems</h3>
            {invoiceItems.map((item, idx) => (
              <div key={idx} className="flex gap-2 mb-2">
                <input
                  type="text"
                  placeholder="Descripción"
                  value={item.description}
                  onChange={(e) =>
                    setInvoiceItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, description: e.target.value } : it))
                    )
                  }
                  className="border rounded px-2 py-1 w-1/2"
                />
                <input
                  type="number"
                  placeholder="Cant."
                  value={item.quantity}
                  onChange={(e) =>
                    setInvoiceItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, quantity: +e.target.value } : it))
                    )
                  }
                  className="border rounded px-2 py-1 w-1/4"
                />
                <input
                  type="number"
                  placeholder="Precio"
                  value={item.unit_price}
                  onChange={(e) =>
                    setInvoiceItems((prev) =>
                      prev.map((it, i) => (i === idx ? { ...it, unit_price: +e.target.value } : it))
                    )
                  }
                  className="border rounded px-2 py-1 w-1/4"
                />
              </div>
            ))}
            <button
              className="bg-green-500 text-white px-2 py-1 rounded mb-4"
              onClick={() =>
                setInvoiceItems((prev) => [...prev, { description: "", quantity: 1, unit_price: 0 }])
              }
            >
              + Agregar Ítem
            </button>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowAddModal(false)}
                className="bg-gray-400 text-white px-4 py-2 rounded"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveInvoice}
                className="bg-blue-500 text-white px-4 py-2 rounded"
              >
                Guardar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}