import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, PieChart, LineChart, FileText, DollarSign, Users, Calendar, Download } from 'lucide-react';
import { supabase } from '../utils/supabaseClient';

// Importaciones para Gráficos y PDF
import { Bar, Pie, Line } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, PointElement, LineElement, Title, Tooltip, Legend);

const Reportes = ({ currentTheme }) => { 
  const [reportData, setReportData] = useState({
    totalPatients: 0,
    totalAppointments: 0,
    totalMaterials: 0,
    totalRevenue: 0,
    totalCost: 0
  });
  const [currentReport, setCurrentReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);

  useEffect(() => {
    fetchSummaryData();
  }, []);

  const fetchSummaryData = async () => {
    const { count: patientsCount } = await supabase.from('patients').select('*', { count: 'exact', head: true });
    const { count: appointmentsCount } = await supabase.from('appointments').select('*', { count: 'exact', head: true });
    const { data: materials } = await supabase.from('materials').select('quantity, cost');
    const { data: invoices } = await supabase.from('invoices').select('total_amount');
    
    const totalRevenue = invoices ? invoices.reduce((sum, inv) => sum + (inv.total_amount || 0), 0) : 0;
    const totalCost = materials ? materials.reduce((sum, mat) => sum + (mat.quantity * mat.cost), 0) : 0;

    setReportData({
      totalPatients: patientsCount || 0,
      totalAppointments: appointmentsCount || 0,
      totalMaterials: materials?.length || 0,
      totalRevenue: totalRevenue,
      totalCost: totalCost
    });
  };

  const generateReportData = async (reportName) => {
    let labels = [], datasets = [], isTable = false, tableData = {}, type = '';
    switch(reportName) {
      case 'Ingresos por Mes': {
        type = 'BarChart';
        const { data, error } = await supabase.from('invoices').select('invoice_date, total_amount');
        if (error) throw error;
        const monthlyRevenue = (data || []).reduce((acc, inv) => {
          const month = new Date(inv.invoice_date).toLocaleString('es-ES', { month: 'short' });
          acc[month] = (acc[month] || 0) + inv.total_amount;
          return acc;
        }, {});
        labels = Object.keys(monthlyRevenue);
        datasets = [{ label: 'Ingresos ($)', data: Object.values(monthlyRevenue), backgroundColor: 'rgba(54, 162, 235, 0.6)' }];
        break;
      }
      case 'Gastos Detallados': {
        type = 'PieChart';
        const { data, error } = await supabase.from('materials').select('category, cost, quantity');
        if (error) throw error;
        const costByCategory = (data || []).reduce((acc, mat) => {
          const category = mat.category || 'Sin Categoría';
          acc[category] = (acc[category] || 0) + (mat.cost * mat.quantity);
          return acc;
        }, {});
        labels = Object.keys(costByCategory);
        datasets = [{ label: 'Costo ($)', data: Object.values(costByCategory), backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'] }];
        break;
      }
      case 'Balance General': {
        type = 'Table';
        isTable = true;
        const balance = reportData.totalRevenue - reportData.totalCost;
        tableData = {
          head: ['Concepto', 'Monto'],
          body: [
            ['Ingresos Totales', `$${reportData.totalRevenue.toFixed(2)}`],
            ['Costos de Inventario (Valor Actual)', `$${reportData.totalCost.toFixed(2)}`],
            ['Balance', `$${balance.toFixed(2)}`],
          ]
        };
        break;
      }
      case 'Pacientes por Edad': {
        type = 'BarChart';
        const { data, error } = await supabase.from('patients').select('date_of_birth');
        if (error) throw error;
        const ageGroups = { '0-18': 0, '19-35': 0, '36-60': 0, '60+': 0 };
        (data || []).forEach(p => {
            if (!p.date_of_birth) return;
            const age = new Date().getFullYear() - new Date(p.date_of_birth).getFullYear();
            if (age <= 18) ageGroups['0-18']++;
            else if (age <= 35) ageGroups['19-35']++;
            else if (age <= 60) ageGroups['36-60']++;
            else ageGroups['60+']++;
        });
        labels = Object.keys(ageGroups);
        datasets = [{ label: 'Nº de Pacientes', data: Object.values(ageGroups), backgroundColor: 'rgba(75, 192, 192, 0.6)' }];
        break;
      }
      case 'Nuevos Pacientes por Mes': {
        type = 'LineChart';
        const { data, error } = await supabase.from('patients').select('created_at');
        if (error) throw error;
        const newPatients = (data || []).reduce((acc, p) => {
            const month = new Date(p.created_at).toLocaleString('es-ES', { month: 'short' });
            acc[month] = (acc[month] || 0) + 1;
            return acc;
        }, {});
        labels = Object.keys(newPatients);
        datasets = [{ label: 'Nuevos Pacientes', data: Object.values(newPatients), borderColor: 'rgb(139, 92, 246)', backgroundColor: 'rgba(139, 92, 246, 0.5)' }];
        break;
      }
      case 'Tratamientos Más Frecuentes': {
        type = 'PieChart';
        const { data, error } = await supabase.from('appointments').select('treatment_description');
        if (error) throw error;
        const treatmentsCount = (data || []).reduce((acc, app) => {
            const treatment = app.treatment_description || 'No especificado';
            if(treatment.trim() === '') return acc;
            acc[treatment] = (acc[treatment] || 0) + 1;
            return acc;
        }, {});
        labels = Object.keys(treatmentsCount);
        datasets = [{ label: 'Cantidad', data: Object.values(treatmentsCount), backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'] }];
        break;
      }
      case 'Citas por Día': {
        type = 'BarChart';
        const { data, error } = await supabase.from('appointments').select('appointment_time');
        if (error) throw error;
        const daysOfWeek = { 'Domingo': 0, 'Lunes': 0, 'Martes': 0, 'Miércoles': 0, 'Jueves': 0, 'Viernes': 0, 'Sábado': 0 };
        const dayNames = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
        (data || []).forEach(app => {
            const dayIndex = new Date(app.appointment_time).getDay();
            daysOfWeek[dayNames[dayIndex]]++;
        });
        labels = dayNames;
        datasets = [{ label: 'Nº de Citas', data: dayNames.map(day => daysOfWeek[day]), backgroundColor: 'rgba(255, 159, 64, 0.6)' }];
        break;
      }
      case 'Estado de Citas': {
        type = 'PieChart';
        const { data, error } = await supabase.from('appointments').select('status');
        if (error) throw error;
        const statusCounts = (data || []).reduce((acc, app) => {
          acc[app.status] = (acc[app.status] || 0) + 1;
          return acc;
        }, {});
        labels = Object.keys(statusCounts);
        datasets = [{ label: 'Cantidad de Citas', data: Object.values(statusCounts), backgroundColor: ['rgba(75, 192, 192, 0.6)', 'rgba(255, 206, 86, 0.6)', 'rgba(255, 99, 132, 0.6)'] }];
        break;
      }
      case 'Rendimiento de Agenda': {
        type = 'LineChart';
        const { data, error } = await supabase.from('appointments').select('appointment_time');
        if (error) throw error;
        const appointmentsPerMonth = (data || []).reduce((acc, app) => {
            const month = new Date(app.appointment_time).toLocaleString('es-ES', { month: 'short', year: 'numeric' });
            acc[month] = (acc[month] || 0) + 1;
            return acc;
        }, {});
        labels = Object.keys(appointmentsPerMonth);
        datasets = [{ label: 'Nº de Citas', data: Object.values(appointmentsPerMonth), borderColor: 'rgb(255, 99, 132)', backgroundColor: 'rgba(255, 99, 132, 0.5)' }];
        break;
      }
      default: throw new Error(`Reporte '${reportName}' no implementado.`);
    }
    return { name: reportName, type, isTable, chartData: { labels, datasets }, tableData };
  }
  
  const handleGenerateReport = async (reportName, reportType) => {
    setLoadingReport(true);
    setCurrentReport(null);
    try {
      const reportResult = await generateReportData(reportName);
      reportResult.type = reportType;
      setCurrentReport(reportResult);
    } catch (error) {
      alert(`No se pudo generar el reporte: ${error.message}`);
    } finally {
      setLoadingReport(false);
    }
  };
  
  const handleExportAllReports = async () => {
    alert("Iniciando la generación del PDF. Esto puede tardar unos segundos...");
    setLoadingReport(true);
    const doc = new jsPDF();
    
    doc.setFontSize(22);
    doc.text("Reporte General del Consultorio", 105, 20, { align: 'center' });
    doc.setFontSize(12);
    doc.text(`Fecha de generación: ${new Date().toLocaleDateString('es-ES')}`, 105, 30, { align: 'center' });

    let isFirstPage = true;

    for (const category of reportCategories) {
      for (const report of category.reports) {
        if (!isFirstPage) doc.addPage();
        isFirstPage = false;
        
        doc.setFontSize(16);
        doc.text(report.name, 14, 20);

        try {
          const { chartData, tableData, isTable, type } = await generateReportData(report.name);
          if (isTable) {
            doc.autoTable({ startY: 30, head: tableData.head, body: tableData.body, theme: 'grid' });
          } else {
            const chartCanvas = document.createElement('canvas');
            chartCanvas.width = 1000;
            chartCanvas.height = 500;
            
            new ChartJS(chartCanvas.getContext('2d'), {
              type: type.replace('Chart', '').toLowerCase(),
              data: chartData,
              options: { 
                animation: false, 
                responsive: true, 
                maintainAspectRatio: true,
                plugins: { legend: { labels: { color: 'black' } } },
                scales: { x: { ticks: { color: 'black' } }, y: { ticks: { color: 'black' } } }
              }
            });
            await new Promise(resolve => setTimeout(resolve, 500));
            const imgData = chartCanvas.toDataURL('image/png');
            doc.addImage(imgData, 'PNG', 15, 40, 180, 90);
          }
        } catch (e) {
            doc.setFontSize(10);
            doc.setTextColor(150);
            doc.text(`No se pudo generar el reporte "${report.name}".`, 14, 40);
        }
      }
    }

    doc.save(`ReporteGeneral-${new Date().toISOString().slice(0, 10)}.pdf`);
    setLoadingReport(false);
  };

  const reportCategories = [
    { title: 'Financieros', icon: DollarSign, description: 'Análisis de ingresos y rentabilidad.', reports: [
        { name: 'Ingresos por Mes', type: 'BarChart', icon: BarChart },
        { name: 'Gastos Detallados', type: 'PieChart', icon: PieChart },
        { name: 'Balance General', type: 'Table', icon: FileText }
    ]},
    { title: 'Pacientes', icon: Users, description: 'Demografía, nuevos pacientes y tratamientos.', reports: [
        { name: 'Pacientes por Edad', type: 'BarChart', icon: BarChart },
        { name: 'Nuevos Pacientes por Mes', type: 'LineChart', icon: LineChart },
        { name: 'Tratamientos Más Frecuentes', type: 'PieChart', icon: PieChart }
    ]},
    { title: 'Citas', icon: Calendar, description: 'Ocupación de agenda y rendimiento.', reports: [
        { name: 'Citas por Día', type: 'BarChart', icon: BarChart },
        { name: 'Estado de Citas', type: 'PieChart', icon: PieChart },
        { name: 'Rendimiento de Agenda', type: 'LineChart', icon: LineChart }
    ]}
  ];
  
  const getTextColorClass = () => {
    switch (currentTheme.textColor) {
      case 'dark': return 'text-gray-900';
      default: return 'text-white';
    }
  };
  const textColorClass = getTextColorClass();
  const chartOptions = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { labels: { color: textColorClass === 'text-white' ? 'white' : 'black' } } },
    scales: {
        x: { ticks: { color: textColorClass === 'text-white' ? 'white' : 'black' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
        y: { ticks: { color: textColorClass === 'text-white' ? 'white' : 'black' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
    }
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className={`text-3xl font-bold mb-2 flex items-center gap-3 ${textColorClass}`}><FileText className="w-8 h-8" /> Generador de Reportes</h1>
          <p className={`opacity-70 ${textColorClass}`}>Obtén información valiosa de tu consultorio</p>
        </div>
        <motion.button onClick={handleExportAllReports} className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-xl font-semibold flex items-center gap-2">
          <Download className="w-5 h-5" /> Exportar Todos
        </motion.button>
      </motion.div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className={`text-sm mb-2 ${textColorClass} opacity-70`}>Total Pacientes</h3>
          <p className={`text-3xl font-bold ${textColorClass}`}>{reportData.totalPatients}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className={`text-sm mb-2 ${textColorClass} opacity-70`}>Total Citas</h3>
          <p className={`text-3xl font-bold ${textColorClass}`}>{reportData.totalAppointments}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className={`text-sm mb-2 ${textColorClass} opacity-70`}>Total Materiales</h3>
          <p className={`text-3xl font-bold ${textColorClass}`}>{reportData.totalMaterials}</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
          <h3 className={`text-sm mb-2 ${textColorClass} opacity-70`}>Ingresos Totales</h3>
          <p className={`text-3xl font-bold ${textColorClass}`}>${reportData.totalRevenue.toFixed(2)}</p>
        </motion.div>
      </div>

      {/* Report Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {reportCategories.map((category, catIndex) => {
          const CategoryIcon = category.icon;
          return (
            <motion.div key={category.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: catIndex * 0.1 + 0.5 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 rounded-xl bg-white/10 text-white"><CategoryIcon className="w-6 h-6" /></div>
                <div>
                  <h2 className={`text-2xl font-bold ${textColorClass}`}>{category.title}</h2>
                  <p className={`text-sm ${textColorClass} opacity-70`}>{category.description}</p>
                </div>
              </div>
              <div className="space-y-3">
                {category.reports.map((report, repIndex) => {
                  const ReportIcon = report.icon;
                  return (
                    <motion.button key={report.name} onClick={() => handleGenerateReport(report.name, report.type)} className="w-full bg-white/10 rounded-xl p-4 border border-white/10 flex items-center justify-between hover:bg-white/20 transition-colors">
                      <div className="flex items-center gap-3">
                        <ReportIcon className="w-5 h-5 text-gray-400" />
                        <p className={`font-medium ${textColorClass}`}>{report.name}</p>
                      </div>
                      <span className="bg-blue-500/20 text-blue-300 px-3 py-1 rounded-lg text-sm font-semibold">Generar</span>
                    </motion.button>
                  )
                })}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Report Display Area */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }} className="bg-white/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20">
        <h2 className={`text-xl font-bold mb-4 text-center ${textColorClass}`}>Visualización de Reporte</h2>
        <div className="mt-6 flex items-center justify-center h-80">
          {loadingReport ? ( <p className={textColorClass}>Generando reporte...</p>
          ) : currentReport ? (
            <motion.div className="w-full h-full">
              {currentReport.type === 'BarChart' && <Bar options={chartOptions} data={currentReport.chartData} />}
              {currentReport.type === 'PieChart' && <Pie options={{...chartOptions, scales: {}}} data={currentReport.chartData} />}
              {currentReport.type === 'LineChart' && <Line options={chartOptions} data={currentReport.chartData} />}
              {currentReport.isTable && (
                <div className="w-full h-full overflow-auto text-sm">
                  <table className={`w-full text-left ${textColorClass}`}>
                    <thead className="bg-white/10"><tr>{currentReport.tableData.head.map(h => <th key={h} className="p-2 font-semibold">{h}</th>)}</tr></thead>
                    <tbody>{currentReport.tableData.body.map((row, i) => <tr key={i} className="border-t border-white/10">{row.map(cell => <td key={cell} className="p-2">{cell}</td>)}</tr>)}</tbody>
                  </table>
                </div>
              )}
            </motion.div>
          ) : ( <p className={`opacity-70 ${textColorClass}`}>Selecciona un reporte para visualizarlo aquí.</p> )}
        </div>
      </motion.div>
    </div>
  );
};

export default Reportes;