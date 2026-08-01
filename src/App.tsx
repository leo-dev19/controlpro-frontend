import { useState, useEffect } from 'react';
import { LoginPage } from './features/auth/pages/LoginPage';
import { Layout } from './components/Layout';
import { DashboardPage } from './features/dashboard/pages/DashboardPage';
import { PunchPage } from './features/attendance/pages/PunchPage';
import { Plus, Check, X, UserPlus, FileDown, Layers, Clock, Users } from 'lucide-react';
import axiosClient from './api/axiosClient';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('token'));
  const [userRole, setUserRole] = useState(() => localStorage.getItem('role') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('email') || '');
  const [activeTab, setActiveTab] = useState(() => {
    const role = localStorage.getItem('role') || '';
    return role === 'ADMIN_EMPRESA' ? 'dashboard' : 'punch';
  });

  // Admin Module States
  const [employees, setEmployees] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [activeSubTab, setActiveSubTab] = useState<'employees' | 'departments'>('employees');
  const [activeScheduleSubTab, setActiveScheduleSubTab] = useState<'templates' | 'assignments'>('templates');
  const [editingEmployeeId, setEditingEmployeeId] = useState<number | null>(null);
  const [myHistory, setMyHistory] = useState<any[]>([]);

  // Incident Module States
  const [incidents, setIncidents] = useState<any[]>([]); // global for admin
  const [myIncidents, setMyIncidents] = useState<any[]>([]); // for logged employee
  const [showJustifyModal, setShowJustifyModal] = useState(false);
  const [selectedIncidentId, setSelectedIncidentId] = useState<number | null>(null);
  const [justifyReason, setJustifyReason] = useState('');
  const [justifyAttachment, setJustifyAttachment] = useState('');

  // Modal Visibility States
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);

  // Form Input States
  const [deptForm, setDeptForm] = useState({ name: '' });
  const [empForm, setEmpForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    documentType: 'DNI',
    documentNumber: '',
    phone: '',
    departmentId: '',
    position: '',
    hireDate: new Date().toLocaleDateString('en-CA'),
    password: ''
  });
  const [schForm, setSchForm] = useState({
    name: '',
    startTime: '08:00',
    endTime: '17:00',
    toleranceMinutes: 10,
    daysOfWeek: '1,2,3,4,5'
  });
  const [assignForm, setAssignForm] = useState({
    employeeId: '',
    scheduleId: '',
    startDate: new Date().toLocaleDateString('en-CA'),
    endDate: ''
  });

  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  // Fetch admin databases
  const fetchAdminData = async () => {
    try {
      const [empRes, deptRes, schRes, incRes, assignRes] = await Promise.all([
        axiosClient.get('/employees'),
        axiosClient.get('/departments'),
        axiosClient.get('/schedules'),
        axiosClient.get('/incidents/all'),
        axiosClient.get('/schedules/assignments')
      ]);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
      setSchedules(schRes.data);
      setIncidents(incRes.data);
      setAssignments(assignRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && userRole === 'ADMIN_EMPRESA') {
      fetchAdminData();
    }
  }, [isAuthenticated, userRole]);

  const fetchMyHistory = async () => {
    try {
      const [historyRes, incidentsRes] = await Promise.all([
        axiosClient.get('/attendance/my-history'),
        axiosClient.get('/incidents/my-incidents')
      ]);
      setMyHistory(historyRes.data);
      setMyIncidents(incidentsRes.data);
    } catch (err) {
      console.error('Error fetching employee history and incidents:', err);
    }
  };

  useEffect(() => {
    if (isAuthenticated && activeTab === 'history') {
      fetchMyHistory();
    }
  }, [isAuthenticated, activeTab]);

  const handleLoginSuccess = (role: string, email: string) => {
    setUserRole(role);
    setUserEmail(email);
    setIsAuthenticated(true);
    setActiveTab(role === 'ADMIN_EMPRESA' ? 'dashboard' : 'punch');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('email');
    localStorage.removeItem('tenantId');
    setIsAuthenticated(false);
    setUserRole('');
    setUserEmail('');
  };


  // Submit Handlers
  const handleCreateDept = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    try {
      await axiosClient.post('/departments', deptForm);
      setFormSuccess('Área creada exitosamente');
      setDeptForm({ name: '' });
      fetchAdminData();
      setTimeout(() => {
        setShowDeptModal(false);
        setFormSuccess('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al crear departamento');
    }
  };

  const handleCreateEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    try {
      const payload = {
        ...empForm,
        departmentId: empForm.departmentId ? parseInt(empForm.departmentId) : null
      };

      if (editingEmployeeId !== null) {
        await axiosClient.put(`/employees/${editingEmployeeId}`, payload);
        setFormSuccess('Empleado actualizado exitosamente');
      } else {
        await axiosClient.post('/employees', payload);
        setFormSuccess('Empleado registrado exitosamente');
      }

      setEmpForm({
        firstName: '',
        lastName: '',
        email: '',
        documentType: 'DNI',
        documentNumber: '',
        phone: '',
        departmentId: '',
        position: '',
        hireDate: new Date().toLocaleDateString('en-CA'),
        password: ''
      });
      setEditingEmployeeId(null);
      fetchAdminData();
      setTimeout(() => {
        setShowEmployeeModal(false);
        setFormSuccess('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || (editingEmployeeId !== null ? 'Error al actualizar empleado' : 'Error al registrar empleado'));
    }
  };

  const handleCreateSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    try {
      const payload = {
        ...schForm,
        startTime: schForm.startTime.length === 5 ? schForm.startTime + ':00' : schForm.startTime,
        endTime: schForm.endTime.length === 5 ? schForm.endTime + ':00' : schForm.endTime
      };
      await axiosClient.post('/schedules', payload);
      setFormSuccess('Horario creado exitosamente');
      setSchForm({
        name: '',
        startTime: '08:00',
        endTime: '17:00',
        toleranceMinutes: 10,
        daysOfWeek: '1,2,3,4,5'
      });
      fetchAdminData();
      setTimeout(() => {
        setShowScheduleModal(false);
        setFormSuccess('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al crear plantilla de horario');
    }
  };

  const handleAssignSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    try {
      const payload = {
        employeeId: parseInt(assignForm.employeeId),
        scheduleId: parseInt(assignForm.scheduleId),
        startDate: assignForm.startDate,
        endDate: assignForm.endDate || null
      };
      await axiosClient.post('/schedules/assign', payload);
      setFormSuccess('Horario asignado exitosamente');
      setAssignForm({
        employeeId: '',
        scheduleId: '',
        startDate: new Date().toLocaleDateString('en-CA'),
        endDate: ''
      });
      fetchAdminData();
      setTimeout(() => {
        setShowAssignModal(false);
        setFormSuccess('');
      }, 1000);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al asignar horario');
    }
  };

  const handleOpenAssignModalForEmployee = (employeeId: number, currentScheduleId?: number) => {
    setAssignForm({
      employeeId: employeeId.toString(),
      scheduleId: currentScheduleId ? currentScheduleId.toString() : '',
      startDate: new Date().toLocaleDateString('en-CA'),
      endDate: ''
    });
    setFormError('');
    setFormSuccess('');
    setShowAssignModal(true);
  };


  const handleDeleteEmployee = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar este empleado y su cuenta asociada?')) {
      try {
        await axiosClient.delete(`/employees/${id}`);
        fetchAdminData();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error al eliminar empleado');
      }
    }
  };

  const handleToggleEmployeeStatus = async (id: number, currentStatus: string) => {
    const newStatus = currentStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    const actionText = newStatus === 'ACTIVE' ? 'activar' : 'desactivar';
    if (window.confirm(`¿Está seguro de ${actionText} a este colaborador?`)) {
      try {
        await axiosClient.put(`/employees/${id}/status`, { status: newStatus });
        fetchAdminData();
      } catch (err: any) {
        alert(err.response?.data?.message || `Error al ${actionText} al empleado`);
      }
    }
  };

  const handleOpenEditEmployeeModal = (emp: any) => {
    setEditingEmployeeId(emp.id);
    setEmpForm({
      firstName: emp.firstName,
      lastName: emp.lastName,
      email: emp.email,
      documentType: emp.documentType,
      documentNumber: emp.documentNumber,
      phone: emp.phone || '',
      departmentId: emp.departmentId ? emp.departmentId.toString() : '',
      position: emp.position || '',
      hireDate: emp.hireDate,
      password: ''
    });
    setFormError('');
    setFormSuccess('');
    setShowEmployeeModal(true);
  };



  const handleDeleteDept = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar esta área?')) {
      try {
        await axiosClient.delete(`/departments/${id}`);
        fetchAdminData();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error al eliminar departamento');
      }
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (window.confirm('¿Está seguro de eliminar esta plantilla de horario?')) {
      try {
        await axiosClient.delete(`/schedules/${id}`);
        fetchAdminData();
      } catch (err: any) {
        alert(err.response?.data?.message || 'Error al eliminar horario');
      }
    }
  };

  const handleReviewIncident = async (id: number, status: 'APPROVED' | 'REJECTED') => {
    const notes = window.prompt(`Ingrese notas para la revisión (opcional):`);
    if (notes === null) return;
    try {
      await axiosClient.post(`/incidents/${id}/review`, { status, reviewNotes: notes });
      fetchAdminData();
      alert(`Incidencia ${status === 'APPROVED' ? 'aprobada' : 'rechazada'} exitosamente.`);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Error al revisar incidencia');
    }
  };

  const handleOpenJustifyModal = (incidentId: number) => {
    setSelectedIncidentId(incidentId);
    setJustifyReason('');
    setJustifyAttachment('');
    setShowJustifyModal(true);
  };

  const handleSubmitJustification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncidentId) return;
    setFormError('');
    setFormSuccess('');

    try {
      await axiosClient.post(`/incidents/${selectedIncidentId}/justify`, {
        reason: justifyReason,
        attachmentUrl: justifyAttachment || null
      });
      setFormSuccess('Justificación enviada exitosamente');
      fetchMyHistory();
      setTimeout(() => {
        setShowJustifyModal(false);
        setFormSuccess('');
      }, 1500);
    } catch (err: any) {
      setFormError(err.response?.data?.message || 'Error al enviar justificación');
    }
  };

  const mapDaysOfWeek = (daysStr: string) => {
    const daysMap: { [key: string]: string } = {
      '1': 'Lun', '2': 'Mar', '3': 'Mie', '4': 'Jue', '5': 'Vie', '6': 'Sab', '7': 'Dom'
    };
    return daysStr.split(',').map(d => daysMap[d.trim()] || d).join(', ');
  };

  // Sub-views for Admin
  const renderEmployeesView = () => (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-white">Administración de Personal</h1>
          <p className="text-xs text-slate-400">Registra colaboradores y organiza áreas departamentales.</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowDeptModal(true)}
            className="border border-slate-700 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer bg-slate-900/40"
          >
            <Layers className="w-4 h-4 text-slate-400" />
            Nueva Área
          </button>
          <button 
            onClick={() => setShowEmployeeModal(true)}
            className="bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Registrar Empleado
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex border-b border-slate-800/80 gap-6 text-sm font-medium">
        <button 
          onClick={() => setActiveSubTab('employees')}
          className={`pb-3 flex items-center gap-2 transition-all cursor-pointer ${activeSubTab === 'employees' ? 'border-b-2 border-primary-indigo text-white' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <Users className="w-4 h-4" />
          Colaboradores ({employees.length})
        </button>
        <button 
          onClick={() => setActiveSubTab('departments')}
          className={`pb-3 flex items-center gap-2 transition-all cursor-pointer ${activeSubTab === 'departments' ? 'border-b-2 border-primary-indigo text-white' : 'text-slate-500 hover:text-slate-300'}`}
        >
          <Layers className="w-4 h-4" />
          Áreas / Departamentos ({departments.length})
        </button>
      </div>

      {activeSubTab === 'employees' ? (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block glass-panel rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-900/40">
                    <th className="p-4">Colaborador</th>
                    <th className="p-4">Identificación</th>
                    <th className="p-4">Contacto</th>
                    <th className="p-4">Departamento</th>
                    <th className="p-4">Cargo / Puesto</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {employees.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500">No hay empleados registrados.</td>
                    </tr>
                  ) : (
                    employees.map((emp) => {
                      const dept = departments.find(d => d.id === emp.departmentId);
                      return (
                        <tr key={emp.id} className="hover:bg-slate-800/20 transition-all">
                          <td className="p-4 font-medium text-slate-200">{emp.firstName} {emp.lastName}</td>
                          <td className="p-4 text-slate-400 font-mono text-xs">{emp.documentType}: {emp.documentNumber}</td>
                          <td className="p-4 text-slate-300 text-xs">{emp.email}</td>
                          <td className="p-4 text-slate-400">{dept ? dept.name : '-'}</td>
                          <td className="p-4 text-slate-300">{emp.position || '-'}</td>
                          <td className="p-4">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                              emp.status === 'ACTIVE' 
                                ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                                : 'bg-slate-800 border-slate-700 text-slate-500'
                            }`}>
                              {emp.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <div className="flex justify-end gap-3">
                              <button 
                                onClick={() => handleOpenEditEmployeeModal(emp)}
                                className="text-primary-indigo hover:text-opacity-80 text-xs font-semibold cursor-pointer transition-colors"
                              >
                                Editar
                              </button>
                              <button 
                                onClick={() => handleToggleEmployeeStatus(emp.id, emp.status)}
                                className={`${
                                  emp.status === 'ACTIVE' 
                                    ? 'text-slate-400 hover:text-warning-amber' 
                                    : 'text-success-mint hover:text-opacity-80'
                                } text-xs font-semibold cursor-pointer transition-colors`}
                              >
                                {emp.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
                              </button>
                              <button 
                                onClick={() => handleDeleteEmployee(emp.id)}
                                className="text-danger-rose hover:underline text-xs font-semibold cursor-pointer"
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List View */}
          <div className="block md:hidden space-y-4">
            {employees.length === 0 ? (
              <div className="glass-panel p-8 text-center text-slate-500 rounded-2xl">
                No hay empleados registrados.
              </div>
            ) : (
              employees.map((emp) => {
                const dept = departments.find(d => d.id === emp.departmentId);
                return (
                  <div key={emp.id} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-indigo/35 to-success-mint/20"></div>
                    
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-200 text-base">{emp.firstName} {emp.lastName}</h3>
                        <p className="text-xs text-slate-400 font-mono mt-0.5">{emp.documentType}: {emp.documentNumber}</p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                        emp.status === 'ACTIVE' 
                          ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                          : 'bg-slate-800 border-slate-700 text-slate-500'
                      }`}>
                        {emp.status === 'ACTIVE' ? 'Activo' : 'Inactivo'}
                      </span>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/50 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Cargo / Puesto</span>
                        <span className="text-slate-300 font-medium">{emp.position || '-'}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Área / Depto</span>
                        <span className="text-slate-300 font-medium">{dept ? dept.name : '-'}</span>
                      </div>
                      <div className="col-span-2">
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Contacto</span>
                        <span className="text-slate-300 font-medium break-all">{emp.email}</span>
                      </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex justify-end gap-3 pt-3 border-t border-slate-800/40">
                      <button 
                        onClick={() => handleOpenEditEmployeeModal(emp)}
                        className="text-primary-indigo hover:bg-primary-indigo/10 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-primary-indigo/25 bg-primary-indigo/5 transition-all"
                      >
                        Editar
                      </button>
                      <button 
                        onClick={() => handleToggleEmployeeStatus(emp.id, emp.status)}
                        className={`${
                          emp.status === 'ACTIVE' 
                            ? 'text-slate-400 hover:text-warning-amber' 
                            : 'text-success-mint hover:text-opacity-80'
                        } text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700/50 transition-all`}
                      >
                        {emp.status === 'ACTIVE' ? 'Desactivar' : 'Activar'}
                      </button>
                      <button 
                        onClick={() => handleDeleteEmployee(emp.id)}
                        className="text-danger-rose hover:bg-danger-rose/10 hover:text-opacity-95 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-danger-rose/25 bg-danger-rose/5 transition-all"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4 max-w-2xl">
          {/* Desktop Table View */}
          <div className="hidden md:block glass-panel rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-900/40">
                    <th className="p-4">Área / Departamento</th>
                    <th className="p-4">Creado el</th>
                    <th className="p-4 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {departments.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-slate-500">No hay áreas de trabajo registradas.</td>
                    </tr>
                  ) : (
                    departments.map((dept) => (
                      <tr key={dept.id} className="hover:bg-slate-800/20 transition-all">
                        <td className="p-4 font-semibold text-slate-200">{dept.name}</td>
                        <td className="p-4 text-slate-400 text-xs font-mono">{new Date(dept.createdAt).toLocaleDateString()}</td>
                        <td className="p-4 text-right">
                          <button 
                            onClick={() => handleDeleteDept(dept.id)}
                            className="text-danger-rose hover:underline text-xs font-semibold cursor-pointer"
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List View */}
          <div className="block md:hidden space-y-4">
            {departments.length === 0 ? (
              <div className="glass-panel p-8 text-center text-slate-500 rounded-2xl">
                No hay áreas de trabajo registradas.
              </div>
            ) : (
              departments.map((dept) => (
                <div key={dept.id} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4 relative overflow-hidden">
                  <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-indigo/35 to-success-mint/20"></div>
                  
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-slate-200 text-base">{dept.name}</h3>
                      <p className="text-xs text-slate-500 mt-1">
                        Creado el: <span className="font-mono text-slate-400">{new Date(dept.createdAt).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-slate-800/40">
                    <button 
                      onClick={() => handleDeleteDept(dept.id)}
                      className="text-danger-rose hover:bg-danger-rose/10 hover:text-opacity-95 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-danger-rose/25 bg-danger-rose/5 transition-all"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );

  const renderSchedulesView = () => {
    // Helper to find active schedule for an employee
    const getActiveScheduleForEmployee = (employeeId: number) => {
      const todayStr = new Date().toLocaleDateString('en-CA');
      const today = new Date(todayStr + 'T00:00:00');

      return assignments.find(as => {
        if (!as.employee || as.employee.id !== employeeId) return false;
        const start = new Date(as.startDate + 'T00:00:00');
        const end = as.endDate ? new Date(as.endDate + 'T00:00:00') : null;
        return start <= today && (!end || end >= today);
      });
    };

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-xl font-bold text-white">Gestión de Horarios</h1>
            <p className="text-xs text-slate-400">Administra las plantillas de turnos y las asignaciones del personal.</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setShowAssignModal(true)}
              className="border border-slate-700 hover:bg-slate-800 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer bg-slate-900/40"
            >
              <Clock className="w-4 h-4 text-slate-400" />
              Asignar Turno
            </button>
            <button 
              onClick={() => setShowScheduleModal(true)}
              className="bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-semibold py-2.5 px-4 rounded-xl flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Crear Plantilla
            </button>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex border-b border-slate-800/80 gap-6 text-sm font-medium">
          <button 
            onClick={() => setActiveScheduleSubTab('templates')}
            className={`pb-3 flex items-center gap-2 transition-all cursor-pointer ${
              activeScheduleSubTab === 'templates' 
                ? 'border-b-2 border-primary-indigo text-white' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Clock className="w-4 h-4" />
            Plantillas de Horarios ({schedules.length})
          </button>
          <button 
            onClick={() => setActiveScheduleSubTab('assignments')}
            className={`pb-3 flex items-center gap-2 transition-all cursor-pointer ${
              activeScheduleSubTab === 'assignments' 
                ? 'border-b-2 border-primary-indigo text-white' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            <Users className="w-4 h-4" />
            Asignaciones de Personal ({employees.length})
          </button>
        </div>

        {activeScheduleSubTab === 'templates' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {schedules.length === 0 ? (
              <div className="col-span-full glass-panel p-8 text-center text-slate-500 rounded-2xl">
                No hay horarios registrados. Registra tu primera plantilla de turno laboral.
              </div>
            ) : (
              schedules.map((sch) => (
                <div key={sch.id} className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-slate-700/60 transition-all flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-slate-200 mb-3 text-sm">{sch.name}</h3>
                    <div className="space-y-2 mb-4 text-xs text-slate-400">
                      <div className="flex justify-between">
                        <span>Entrada / Salida:</span>
                        <span className="font-mono text-slate-200 font-semibold">{sch.startTime.substring(0, 5)} - {sch.endTime.substring(0, 5)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Tolerancia de Retraso:</span>
                        <span className="text-warning-amber font-semibold">{sch.toleranceMinutes} minutos</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Días Aplicables:</span>
                        <span className="text-slate-300 font-semibold">{mapDaysOfWeek(sch.daysOfWeek)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-800/80 flex justify-between items-center text-[10px]">
                    <span className="text-slate-500 font-mono">ID: {sch.id}</span>
                    <button 
                      onClick={() => handleDeleteSchedule(sch.id)}
                      className="text-danger-rose hover:underline font-semibold cursor-pointer"
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {/* Desktop Assignments Table View */}
            <div className="hidden md:block glass-panel rounded-2xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-900/40">
                      <th className="p-4">Colaborador</th>
                      <th className="p-4">Área / Depto</th>
                      <th className="p-4">Horario Asignado</th>
                      <th className="p-4">Entrada/Salida</th>
                      <th className="p-4">Vigencia</th>
                      <th className="p-4 text-right">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                    {employees.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="p-8 text-center text-slate-500">No hay colaboradores registrados.</td>
                      </tr>
                    ) : (
                      employees.map((emp) => {
                        const dept = departments.find(d => d.id === emp.departmentId);
                        const activeAssign = getActiveScheduleForEmployee(emp.id);
                        
                        return (
                          <tr key={emp.id} className="hover:bg-slate-800/20 transition-all">
                            <td className="p-4 font-semibold text-slate-200">{emp.firstName} {emp.lastName}</td>
                            <td className="p-4 text-slate-400">{dept ? dept.name : '-'}</td>
                            <td className="p-4">
                              {activeAssign ? (
                                <span className="text-success-mint font-semibold">
                                  {activeAssign.schedule.name}
                                </span>
                              ) : (
                                <span className="text-slate-500 font-medium">Sin horario asignado</span>
                              )}
                            </td>
                            <td className="p-4 font-mono text-slate-300">
                              {activeAssign ? (
                                `${activeAssign.schedule.startTime.substring(0, 5)} - ${activeAssign.schedule.endTime.substring(0, 5)}`
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="p-4 font-mono text-slate-400">
                              {activeAssign ? (
                                `${activeAssign.startDate} ${activeAssign.endDate ? `al ${activeAssign.endDate}` : '(indefinido)'}`
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="p-4 text-right">
                              <button 
                                onClick={() => handleOpenAssignModalForEmployee(emp.id, activeAssign?.schedule?.id)}
                                className="text-primary-indigo hover:underline font-semibold cursor-pointer bg-transparent border-none"
                              >
                                {activeAssign ? 'Cambiar Horario' : 'Asignar Horario'}
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Assignments Card List View */}
            <div className="block md:hidden space-y-4">
              {employees.length === 0 ? (
                <div className="glass-panel p-8 text-center text-slate-500 rounded-2xl">
                  No hay colaboradores registrados.
                </div>
              ) : (
                employees.map((emp) => {
                  const dept = departments.find(d => d.id === emp.departmentId);
                  const activeAssign = getActiveScheduleForEmployee(emp.id);
                  
                  return (
                    <div key={emp.id} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4 relative overflow-hidden">
                      <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-indigo/35 to-success-mint/20"></div>
                      
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-slate-200 text-base">{emp.firstName} {emp.lastName}</h3>
                          <p className="text-xs text-slate-400 mt-0.5">Área: {dept ? dept.name : '-'}</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800/50 text-xs">
                        <div>
                          <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Horario Asignado</span>
                          {activeAssign ? (
                            <span className="text-success-mint font-bold">{activeAssign.schedule.name}</span>
                          ) : (
                            <span className="text-slate-500 font-medium">Sin horario asignado</span>
                          )}
                        </div>
                        {activeAssign && (
                          <>
                            <div>
                              <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Jornada</span>
                              <span className="text-slate-300 font-mono font-medium">
                                {activeAssign.schedule.startTime.substring(0, 5)} - {activeAssign.schedule.endTime.substring(0, 5)}
                              </span>
                            </div>
                            <div>
                              <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Vigencia</span>
                              <span className="text-slate-400 font-mono">
                                {activeAssign.startDate} {activeAssign.endDate ? `al ${activeAssign.endDate}` : '(indefinido)'}
                              </span>
                            </div>
                          </>
                        )}
                      </div>

                      <div className="flex justify-end pt-3 border-t border-slate-800/40">
                        <button 
                          onClick={() => handleOpenAssignModalForEmployee(emp.id, activeAssign?.schedule?.id)}
                          className="text-primary-indigo hover:bg-primary-indigo/10 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-primary-indigo/25 bg-primary-indigo/5 transition-all"
                        >
                          {activeAssign ? 'Cambiar Horario' : 'Asignar Horario'}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  };


  const renderIncidentsView = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-white">Solicitudes de Justificación</h1>
        <p className="text-xs text-slate-400">Evalúa y aprueba los justificantes cargados por tardanzas o ausencias.</p>
      </div>

      <div className="space-y-4">
        {/* Desktop Table View */}
        <div className="hidden md:block glass-panel rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-900/40">
                  <th className="p-4">Empleado</th>
                  <th className="p-4">Incidencia</th>
                  <th className="p-4">Fecha</th>
                  <th className="p-4">Motivo</th>
                  <th className="p-4">Documento</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4 text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                {incidents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-8 text-center text-slate-500">No hay justificaciones pendientes.</td>
                  </tr>
                ) : (
                  incidents.map((inc) => (
                    <tr key={inc.id} className="hover:bg-slate-800/20 transition-all">
                      <td className="p-4 font-semibold text-slate-200">
                        {inc.employee ? `${inc.employee.firstName} ${inc.employee.lastName}` : 'Desconocido'}
                      </td>
                      <td className="p-4 text-warning-amber font-medium">
                        {inc.type}
                      </td>
                      <td className="p-4 font-mono text-slate-400">{inc.date}</td>
                      <td className="p-4 max-w-xs truncate text-slate-400" title={inc.reason}>{inc.reason}</td>
                      <td className="p-4">
                        {inc.attachmentUrl ? (
                          <a href={inc.attachmentUrl} target="_blank" rel="noreferrer" className="text-primary-indigo hover:underline flex items-center gap-1">
                            <FileDown className="w-3.5 h-3.5" />
                            Ver Adjunto
                          </a>
                        ) : (
                          <span className="text-slate-600 font-medium">Sin adjunto</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          inc.status === 'PENDING' 
                            ? 'bg-warning-amber/10 border-warning-amber/20 text-warning-amber' 
                            : inc.status === 'APPROVED'
                            ? 'bg-success-mint/10 border-success-mint/20 text-success-mint'
                            : 'bg-danger-rose/10 border-danger-rose/20 text-danger-rose'
                        }`}>
                          {inc.status === 'PENDING' ? 'Pendiente' : inc.status === 'APPROVED' ? 'Aprobado' : 'Rechazado'}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        {inc.status === 'PENDING' ? (
                          <div className="flex justify-end gap-2">
                            <button 
                              onClick={() => handleReviewIncident(inc.id, 'APPROVED')}
                              className="p-1 rounded bg-success-mint/10 border border-success-mint/30 text-success-mint hover:bg-success-mint hover:text-white transition-all cursor-pointer"
                              title="Aprobar"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button 
                              onClick={() => handleReviewIncident(inc.id, 'REJECTED')}
                              className="p-1 rounded bg-danger-rose/10 border border-danger-rose/30 text-danger-rose hover:bg-danger-rose hover:text-white transition-all cursor-pointer"
                              title="Rechazar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-[10px] text-slate-500 font-mono">Revisado</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Card List View */}
        <div className="block md:hidden space-y-4">
          {incidents.length === 0 ? (
            <div className="glass-panel p-8 text-center text-slate-500 rounded-2xl">
              No hay justificaciones pendientes.
            </div>
          ) : (
            incidents.map((inc) => (
              <div key={inc.id} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4 relative overflow-hidden">
                <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-indigo/35 to-success-mint/20"></div>
                
                {/* Header */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-slate-200 text-base">
                      {inc.employee ? `${inc.employee.firstName} ${inc.employee.lastName}` : 'Desconocido'}
                    </h3>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">{inc.date}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                    inc.status === 'PENDING' 
                      ? 'bg-warning-amber/10 border-warning-amber/20 text-warning-amber' 
                      : inc.status === 'APPROVED'
                      ? 'bg-success-mint/10 border-success-mint/20 text-success-mint'
                      : 'bg-danger-rose/10 border-danger-rose/20 text-danger-rose'
                  }`}>
                    {inc.status === 'PENDING' ? 'Pendiente' : inc.status === 'APPROVED' ? 'Aprobado' : 'Rechazado'}
                  </span>
                </div>

                {/* Details */}
                <div className="space-y-2.5 pt-2 border-t border-slate-800/50 text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Tipo Incidencia</span>
                    <span className="text-warning-amber font-semibold">{inc.type}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Motivo / Explicación</span>
                    <p className="text-slate-300 mt-0.5 leading-relaxed">{inc.reason}</p>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Documento Adjunto</span>
                    <div className="mt-1">
                      {inc.attachmentUrl ? (
                        <a href={inc.attachmentUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-primary-indigo hover:underline font-semibold bg-slate-900/60 border border-slate-800 px-2.5 py-1 rounded-lg">
                          <FileDown className="w-3.5 h-3.5" />
                          Descargar Soporte
                        </a>
                      ) : (
                        <span className="text-slate-500 font-medium">Sin adjunto cargado</span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                {inc.status === 'PENDING' && (
                  <div className="flex justify-end gap-3 pt-3 border-t border-slate-800/40">
                    <button 
                      onClick={() => handleReviewIncident(inc.id, 'REJECTED')}
                      className="text-danger-rose hover:bg-danger-rose/10 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-danger-rose/25 bg-danger-rose/5 transition-all flex items-center gap-1.5"
                    >
                      <X className="w-3.5 h-3.5" />
                      Rechazar
                    </button>
                    <button 
                      onClick={() => handleReviewIncident(inc.id, 'APPROVED')}
                      className="text-success-mint hover:bg-success-mint/10 text-xs font-semibold cursor-pointer py-1.5 px-3.5 rounded-xl border border-success-mint/25 bg-success-mint/5 transition-all flex items-center gap-1.5"
                    >
                      <Check className="w-3.5 h-3.5" />
                      Aprobar
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  // Sub-views for Employee
  const renderHistoryView = () => {
    const formatDateTime = (isoString: string | null) => {
      if (!isoString) return '--:--:--';
      return new Date(isoString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    };

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-bold text-white">Mi Historial de Asistencia</h1>
          <p className="text-xs text-slate-400">Consulta tus registros diarios de ingreso y salida.</p>
        </div>

        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden md:block glass-panel rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider bg-slate-900/40">
                    <th className="p-4">Fecha</th>
                    <th className="p-4">Entrada</th>
                    <th className="p-4">Salida</th>
                    <th className="p-4">Estado</th>
                    <th className="p-4">Retraso</th>
                    <th className="p-4 text-right">Justificación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40 text-xs text-slate-300">
                  {myHistory.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-slate-500">No hay registros de asistencia.</td>
                    </tr>
                  ) : (
                    myHistory.map((row, i) => {
                      const incident = myIncidents.find(inc => inc.attendance && inc.attendance.id === row.id);
                      
                      const renderJustificationCell = () => {
                        if (!incident) return <span className="text-slate-600">-</span>;
                        if (incident.status === 'APPROVED') {
                          return <span className="text-success-mint font-semibold text-[10px]">Aprobada</span>;
                        }
                        if (incident.status === 'REJECTED') {
                          return (
                            <div className="flex flex-col items-end gap-1">
                              <span className="text-danger-rose font-semibold text-[10px]">Rechazada</span>
                              <button 
                                onClick={() => handleOpenJustifyModal(incident.id)}
                                className="text-primary-indigo hover:underline text-[10px] font-bold cursor-pointer"
                              >
                                Re-justificar
                              </button>
                            </div>
                          );
                        }
                        if (incident.status === 'PENDING') {
                          const isUserJustified = incident.attachmentUrl || (incident.reason && !incident.reason.startsWith("Tardanza automática"));
                          if (isUserJustified) {
                            return <span className="text-warning-amber font-medium text-[10px]">En Revisión</span>;
                          } else {
                            return (
                              <button 
                                onClick={() => handleOpenJustifyModal(incident.id)}
                                className="text-primary-indigo hover:underline font-semibold cursor-pointer"
                              >
                                Justificar
                              </button>
                            );
                          }
                        }
                        return <span className="text-slate-600">-</span>;
                      };

                      return (
                        <tr key={row.id || i} className="hover:bg-slate-800/20 transition-all">
                          <td className="p-4 font-mono text-slate-400">{row.date}</td>
                          <td className="p-4 font-mono">{formatDateTime(row.checkIn)}</td>
                          <td className="p-4 font-mono">{formatDateTime(row.checkOut)}</td>
                          <td className="p-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                              row.status === 'PUNCTUAL' 
                                ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                                : row.status === 'LATE'
                                ? 'bg-warning-amber/10 border-warning-amber/20 text-warning-amber'
                                : row.status === 'JUSTIFIED'
                                ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400'
                                : 'bg-danger-rose/10 border-danger-rose/20 text-danger-rose'
                            }`}>
                              {row.status === 'PUNCTUAL' ? 'Puntual' : row.status === 'LATE' ? 'Tardanza' : row.status === 'JUSTIFIED' ? 'Justificado' : 'Falta'}
                            </span>
                          </td>
                          <td className="p-4 font-mono text-slate-400">
                            {row.minutesLate > 0 ? `${row.minutesLate} min` : '--'}
                          </td>
                          <td className="p-4 text-right">
                            {renderJustificationCell()}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List View */}
          <div className="block md:hidden space-y-4">
            {myHistory.length === 0 ? (
              <div className="glass-panel p-8 text-center text-slate-500 rounded-2xl">
                No hay registros de asistencia.
              </div>
            ) : (
              myHistory.map((row, i) => {
                const incident = myIncidents.find(inc => inc.attendance && inc.attendance.id === row.id);
                
                const renderJustificationCellMobile = () => {
                  if (!incident) return <span className="text-slate-500 font-medium">-</span>;
                  if (incident.status === 'APPROVED') {
                    return <span className="text-success-mint font-bold text-xs">Justificación Aprobada</span>;
                  }
                  if (incident.status === 'REJECTED') {
                    return (
                      <div className="flex items-center justify-between w-full gap-2">
                        <span className="text-danger-rose font-bold text-xs">Justificación Rechazada</span>
                        <button 
                          onClick={() => handleOpenJustifyModal(incident.id)}
                          className="text-xs font-semibold py-1.5 px-3 rounded-xl border border-primary-indigo/30 bg-primary-indigo/5 text-primary-indigo hover:bg-primary-indigo hover:text-white transition-all cursor-pointer"
                        >
                          Re-justificar
                        </button>
                      </div>
                    );
                  }
                  if (incident.status === 'PENDING') {
                    const isUserJustified = incident.attachmentUrl || (incident.reason && !incident.reason.startsWith("Tardanza automática"));
                    if (isUserJustified) {
                      return <span className="text-warning-amber font-semibold text-xs">Justificación En Revisión</span>;
                    } else {
                      return (
                        <div className="flex items-center justify-between w-full gap-2">
                          <span className="text-slate-400 font-medium text-xs">Requiere justificación</span>
                          <button 
                            onClick={() => handleOpenJustifyModal(incident.id)}
                            className="text-xs font-semibold py-1.5 px-3.5 rounded-xl border border-primary-indigo/35 bg-primary-indigo text-white hover:opacity-95 transition-all cursor-pointer shadow-lg shadow-primary-indigo/15"
                          >
                            Justificar
                          </button>
                        </div>
                      );
                    }
                  }
                  return <span className="text-slate-500 font-medium">-</span>;
                };

                return (
                  <div key={row.id || i} className="glass-panel p-5 rounded-2xl border border-slate-800/80 space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-primary-indigo/35 to-success-mint/20"></div>
                    
                    {/* Header */}
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-slate-200 text-sm font-mono">{row.date}</h3>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                        row.status === 'PUNCTUAL' 
                          ? 'bg-success-mint/10 border-success-mint/20 text-success-mint' 
                          : row.status === 'LATE'
                          ? 'bg-warning-amber/10 border-warning-amber/20 text-warning-amber'
                          : row.status === 'JUSTIFIED'
                          ? 'bg-indigo-500/10 border-indigo-500/25 text-indigo-400'
                          : 'bg-danger-rose/10 border-danger-rose/20 text-danger-rose'
                      }`}>
                        {row.status === 'PUNCTUAL' ? 'Puntual' : row.status === 'LATE' ? 'Tardanza' : row.status === 'JUSTIFIED' ? 'Justificado' : 'Falta'}
                      </span>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800/50 text-xs">
                      <div>
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Entrada</span>
                        <span className="text-slate-300 font-mono font-medium">{formatDateTime(row.checkIn)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Salida</span>
                        <span className="text-slate-300 font-mono font-medium">{formatDateTime(row.checkOut)}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-slate-500 uppercase tracking-wider">Retraso</span>
                        <span className="text-warning-amber font-mono font-semibold">
                          {row.minutesLate > 0 ? `${row.minutesLate} min` : '--'}
                        </span>
                      </div>
                    </div>

                    {/* Footer Justification Action */}
                    {incident && (
                      <div className="flex pt-3 border-t border-slate-800/40 text-xs w-full">
                        {renderJustificationCellMobile()}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    );
  };

  if (!isAuthenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="relative">
      <Layout
        userRole={userRole}
        userEmail={userEmail}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      >
        {activeTab === 'dashboard' && <DashboardPage />}
        {activeTab === 'employees' && renderEmployeesView()}
        {activeTab === 'schedules' && renderSchedulesView()}
        {activeTab === 'incidents' && renderIncidentsView()}
        {activeTab === 'punch' && <PunchPage />}
        {activeTab === 'history' && renderHistoryView()}
      </Layout>

      {/* 1. Modal: Nueva Área */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-2xl border border-slate-800 shadow-2xl relative">
            <button 
              onClick={() => { setShowDeptModal(false); setFormError(''); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Nueva Área / Departamento</h2>
            <form onSubmit={handleCreateDept} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Nombre del Departamento</label>
                <input 
                  type="text" 
                  value={deptForm.name}
                  onChange={(e) => setDeptForm({ name: e.target.value })}
                  placeholder="Ej: Marketing, Ingeniería, Ventas..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  required
                />
              </div>

              {formError && <p className="text-xs text-danger-rose font-medium">{formError}</p>}
              {formSuccess && <p className="text-xs text-success-mint font-medium">{formSuccess}</p>}

              <button 
                type="submit"
                className="w-full bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                Guardar Departamento
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Modal: Registrar Empleado */}
      {showEmployeeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass-panel max-w-2xl w-full p-6 rounded-2xl border border-slate-800 shadow-2xl relative my-8">
            <button 
              onClick={() => { 
                setShowEmployeeModal(false); 
                setFormError(''); 
                setEditingEmployeeId(null);
                setEmpForm({
                  firstName: '',
                  lastName: '',
                  email: '',
                  documentType: 'DNI',
                  documentNumber: '',
                  phone: '',
                  departmentId: '',
                  position: '',
                  hireDate: new Date().toLocaleDateString('en-CA'),
                  password: ''
                });
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">
              {editingEmployeeId !== null ? 'Editar Colaborador' : 'Registrar Nuevo Colaborador'}
            </h2>
            <form onSubmit={handleCreateEmployee} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Nombres</label>
                  <input 
                    type="text" 
                    value={empForm.firstName}
                    onChange={(e) => setEmpForm({ ...empForm, firstName: e.target.value })}
                    placeholder="Ej: John"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Apellidos</label>
                  <input 
                    type="text" 
                    value={empForm.lastName}
                    onChange={(e) => setEmpForm({ ...empForm, lastName: e.target.value })}
                    placeholder="Ej: Doe"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Tipo de Documento</label>
                  <select 
                    value={empForm.documentType}
                    onChange={(e) => setEmpForm({ ...empForm, documentType: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  >
                    <option value="DNI">DNI (Doc. Nacional)</option>
                    <option value="CE">Carnet de Extranjería</option>
                    <option value="PASAPORTE">Pasaporte</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Número de Documento</label>
                  <input 
                    type="text" 
                    value={empForm.documentNumber}
                    onChange={(e) => setEmpForm({ ...empForm, documentNumber: e.target.value })}
                    placeholder="Ej: 71234567"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Correo Electrónico (Portal)</label>
                  <input 
                    type="email" 
                    value={empForm.email}
                    onChange={(e) => setEmpForm({ ...empForm, email: e.target.value })}
                    placeholder="john.doe@empresa.com"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Teléfono de Contacto</label>
                  <input 
                    type="text" 
                    value={empForm.phone}
                    onChange={(e) => setEmpForm({ ...empForm, phone: e.target.value })}
                    placeholder="Ej: 987654321"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Departamento / Área</label>
                  <select 
                    value={empForm.departmentId}
                    onChange={(e) => setEmpForm({ ...empForm, departmentId: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  >
                    <option value="">Seleccionar área...</option>
                    {departments.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Puesto / Cargo</label>
                  <input 
                    type="text" 
                    value={empForm.position}
                    onChange={(e) => setEmpForm({ ...empForm, position: e.target.value })}
                    placeholder="Ej: Analista de Ventas"
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Fecha de Contratación</label>
                  <input 
                    type="date" 
                    value={empForm.hireDate}
                    onChange={(e) => setEmpForm({ ...empForm, hireDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                 <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Contraseña del Portal</label>
                  <input 
                    type="password" 
                    value={empForm.password}
                    onChange={(e) => setEmpForm({ ...empForm, password: e.target.value })}
                    placeholder={editingEmployeeId !== null ? "Dejar en blanco para no cambiar" : "Omitir para usar documento"}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  />
                </div>
              </div>

              {formError && <p className="text-xs text-danger-rose font-medium">{formError}</p>}
              {formSuccess && <p className="text-xs text-success-mint font-medium">{formSuccess}</p>}

              <button 
                type="submit"
                className="w-full bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                {editingEmployeeId !== null ? 'Guardar Cambios' : 'Registrar Colaborador'}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 3. Modal: Crear Plantilla de Horario */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-2xl border border-slate-800 shadow-2xl relative">
            <button 
              onClick={() => { setShowScheduleModal(false); setFormError(''); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Nueva Plantilla de Horario</h2>
            <form onSubmit={handleCreateSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Nombre de la Plantilla</label>
                <input 
                  type="text" 
                  value={schForm.name}
                  onChange={(e) => setSchForm({ ...schForm, name: e.target.value })}
                  placeholder="Ej: Turno Mañana Administrativo"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Hora Entrada</label>
                  <input 
                    type="time" 
                    value={schForm.startTime}
                    onChange={(e) => setSchForm({ ...schForm, startTime: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Hora Salida</label>
                  <input 
                    type="time" 
                    value={schForm.endTime}
                    onChange={(e) => setSchForm({ ...schForm, endTime: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Tolerancia (Minutos)</label>
                <input 
                  type="number" 
                  value={schForm.toleranceMinutes}
                  onChange={(e) => setSchForm({ ...schForm, toleranceMinutes: parseInt(e.target.value) || 0 })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  min="0"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Días Laborales (1=Lun, 7=Dom)</label>
                <input 
                  type="text" 
                  value={schForm.daysOfWeek}
                  onChange={(e) => setSchForm({ ...schForm, daysOfWeek: e.target.value })}
                  placeholder="Ej: 1,2,3,4,5"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  required
                />
              </div>

              {formError && <p className="text-xs text-danger-rose font-medium">{formError}</p>}
              {formSuccess && <p className="text-xs text-success-mint font-medium">{formSuccess}</p>}

              <button 
                type="submit"
                className="w-full bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                Crear Horario
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Modal: Asignar Horario */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-2xl border border-slate-800 shadow-2xl relative">
            <button 
              onClick={() => { setShowAssignModal(false); setFormError(''); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Asignar Turno a Empleado</h2>
            <form onSubmit={handleAssignSchedule} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Colaborador</label>
                <select 
                  value={assignForm.employeeId}
                  onChange={(e) => setAssignForm({ ...assignForm, employeeId: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  required
                >
                  <option value="">Seleccionar empleado...</option>
                  {employees.map(emp => (
                    <option key={emp.id} value={emp.id}>{emp.firstName} {emp.lastName}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Horario / Turno</label>
                <select 
                  value={assignForm.scheduleId}
                  onChange={(e) => setAssignForm({ ...assignForm, scheduleId: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  required
                >
                  <option value="">Seleccionar horario...</option>
                  {schedules.map(sch => (
                    <option key={sch.id} value={sch.id}>{sch.name} ({sch.startTime.substring(0, 5)} - {sch.endTime.substring(0, 5)})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Vigencia Inicio</label>
                  <input 
                    type="date" 
                    value={assignForm.startDate}
                    onChange={(e) => setAssignForm({ ...assignForm, startDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Vigencia Fin (Opcional)</label>
                  <input 
                    type="date" 
                    value={assignForm.endDate}
                    onChange={(e) => setAssignForm({ ...assignForm, endDate: e.target.value })}
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                  />
                </div>
              </div>

              {formError && <p className="text-xs text-danger-rose font-medium">{formError}</p>}
              {formSuccess && <p className="text-xs text-success-mint font-medium">{formSuccess}</p>}

              <button 
                type="submit"
                className="w-full bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                Asignar Horario
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. Modal: Justificar Incidencia */}
      {showJustifyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="glass-panel max-w-md w-full p-6 rounded-2xl border border-slate-800 shadow-2xl relative">
            <button 
              onClick={() => { setShowJustifyModal(false); setFormError(''); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-white mb-4">Justificar Asistencia</h2>
            <form onSubmit={handleSubmitJustification} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Motivo / Sustento</label>
                <textarea 
                  value={justifyReason}
                  onChange={(e) => setJustifyReason(e.target.value)}
                  placeholder="Explique el motivo del retraso o inasistencia..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo h-28 resize-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Enlace a Documento / Evidencia (Opcional)</label>
                <input 
                  type="url" 
                  value={justifyAttachment}
                  onChange={(e) => setJustifyAttachment(e.target.value)}
                  placeholder="Ej: http://drive.google.com/archivo.pdf"
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-indigo"
                />
              </div>

              {formError && <p className="text-xs text-danger-rose font-medium">{formError}</p>}
              {formSuccess && <p className="text-xs text-success-mint font-medium">{formSuccess}</p>}

              <button 
                type="submit"
                className="w-full bg-primary-indigo hover:bg-opacity-90 text-white text-xs font-bold py-3 rounded-xl transition-all cursor-pointer"
              >
                Enviar Justificación
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


export default App;
