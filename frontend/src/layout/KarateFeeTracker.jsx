import React, { useState, useEffect, useMemo } from 'react';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import StudentReceipt from "./StudentReceipt";
import { 
  Users, 
  Calendar, 
  CreditCard, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  Plus, 
  ChevronRight, 
  ChevronLeft,
  X,
  TrendingUp,
  DollarSign,
  User,
  Phone,
  Award
} from 'lucide-react';

// --- UTILS ---

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

const getBeltColor = (belt) => {
  const map = {
    'White': 'bg-gray-100 border-gray-300 text-gray-600',
    'Yellow': 'bg-yellow-100 border-yellow-300 text-yellow-700',
    'Orange': 'bg-orange-100 border-orange-300 text-orange-700',
    'Green': 'bg-green-100 border-green-300 text-green-700',
    'Blue': 'bg-blue-100 border-blue-300 text-blue-700',
    'Purple': 'bg-purple-100 border-purple-300 text-purple-700',
    'Red': 'bg-red-100 border-red-300 text-red-700',
    'Brown': 'bg-amber-800/10 border-amber-800/30 text-amber-900',
    'Black': 'bg-gray-900 border-gray-700 text-white',
  };
  return map[belt] || 'bg-gray-100 border-gray-200 text-gray-600';
};

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

// --- COMPONENTS ---

const Card = ({ children, className = "" }) => (
  <div className={`bg-white rounded-xl border border-slate-200 shadow-sm ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, color = "blue" }) => {
  const colors = {
    green: "bg-emerald-100 text-emerald-700 border-emerald-200",
    red: "bg-rose-100 text-rose-700 border-rose-200",
    yellow: "bg-amber-100 text-amber-700 border-amber-200",
    blue: "bg-indigo-100 text-indigo-700 border-indigo-200",
    gray: "bg-slate-100 text-slate-600 border-slate-200",
  };
  return (
    <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colors[color] || colors.gray}`}>
      {children}
    </span>
  );
};

// --- MAIN APP COMPONENT ---

export default function KarateFeeTracker() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [students, setStudents] = useState([]);
  const [fees, setFees] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [viewYear, setViewYear] = useState(2026);
  
  // Modal State (Payment)
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [activeFeeRecord, setActiveFeeRecord] = useState(null);
  const [paymentAmount, setPaymentAmount] = useState('');

  // --- PHASE 2: NEW STATE FOR STUDENT MODAL ---
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState(null);
  const [studentForm, setStudentForm] = useState({
    name: "",
    age: "",
    belt: "",
    trainerName: "",
    standard: "",
    phone: "",
    monthlyFee: "",
    schoolName: "" // <--- Added schoolName
  });

  // --- PHASE 4: VALIDATION STATE ---
  const [formErrors, setFormErrors] = useState({});

  // --- PHASE 5: SEARCH STATE ---
  // This state is now used by the Global Search bar
  const [search, setSearch] = useState("");

  // --- LOGIC ---

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
    setActiveTab('fees');
  };

  useEffect(() => {
  const loadData = async () => {
    try {
      const studentsRes = await fetch("http://localhost:5000/api/students");
      const feesRes = await fetch("http://localhost:5000/api/fees");

      const studentsData = await studentsRes.json();
      const feesData = await feesRes.json();

      setStudents(studentsData);
      setFees(feesData);
    } catch (err) {
      console.error("Failed to load backend data", err);
    }
  };

  loadData();
}, []);

  const getFeeStatus = (studentId, monthIndex, year) => {
    const record = fees.find(f => f.studentId === studentId && f.monthIndex === monthIndex && f.year === year);
    if (!record) return 'unpaid';
    if (record.remainingAmount <= 0) return 'paid';
    return 'partial';
  };

  const getFeeRecord = (studentId, monthIndex, year) => {
    return fees.find(f => f.studentId === studentId && f.monthIndex === monthIndex && f.year === year);
  };

  const openPaymentModal = (student, monthIndex) => {
    const existingRecord = getFeeRecord(student._id, monthIndex, viewYear);
    
    // Create a temporary record if one doesn't exist yet
    const recordToUse = existingRecord || {
      studentId: student._id,
      month: MONTHS[monthIndex] + " " + viewYear,
      year: viewYear,
      monthIndex: monthIndex,
      totalFee: student.monthlyFee,
      paidAmount: 0,
      remainingAmount: student.monthlyFee,
      status: 'unpaid',
      paymentHistory: [],
      isNew: true 
    };

    setActiveFeeRecord({ ...recordToUse, studentName: student.name });
    setPaymentModalOpen(true);
    setPaymentAmount('');
  };

  const handleAddPayment = async () => {
  if (!paymentAmount || Number(paymentAmount) <= 0) return;

  const amount = Number(paymentAmount);

  try {
    let existing = fees.find(f =>
      f.studentId === activeFeeRecord.studentId &&
      f.monthIndex === activeFeeRecord.monthIndex &&
      f.year === activeFeeRecord.year
    );

    let feeId = existing?._id;

    if (!feeId) {
      const createRes = await fetch("http://localhost:5000/api/fees/add", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: activeFeeRecord.studentId,
          month: activeFeeRecord.month,
          monthIndex: activeFeeRecord.monthIndex,
          year: activeFeeRecord.year,
          totalFee: activeFeeRecord.totalFee
        })
      });

      const created = await createRes.json();
      feeId = created._id;
    }

    await fetch("http://localhost:5000/api/fees/pay", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feeId, amount })
    });

    const refreshed = await fetch("http://localhost:5000/api/fees").then(r => r.json());
    setFees(refreshed);

    const updated = refreshed.find(f => f._id === feeId);
    setActiveFeeRecord(updated);
    setPaymentAmount("");

  } catch (err) {
    console.error(err);
    alert("Payment failed");
  }
};

  // --- STATS CALCULATION ---
  const stats = useMemo(() => {
    const totalRevenue = fees.reduce((acc, curr) => acc + curr.paidAmount, 0);
    const pendingAmount = fees.reduce((acc, curr) => acc + curr.remainingAmount, 0);
    const activeStudents = students.length; 
    return { totalRevenue, pendingAmount, activeStudents };
  }, [fees, students]);


  // --- PHASE 4: VALIDATION FUNCTION ---
  const validateStudent = () => {
    const errors = {};
    
    if (!studentForm.name || !studentForm.name.trim()) errors.name = "Name is required";
    if (!studentForm.age || studentForm.age < 1 || studentForm.age > 100)
      errors.age = "Age must be between 1 and 100";
    if (!studentForm.trainerName || !studentForm.trainerName.trim()) errors.trainerName = "Trainer is required";
    if (!studentForm.standard || !studentForm.standard.trim()) errors.standard = "Standard is required";
    if (!studentForm.monthlyFee || studentForm.monthlyFee <= 0)
      errors.monthlyFee = "Fee must be greater than 0";
    
    // Simple 10-digit check
    if (!studentForm.phone || !/^\d{10}$/.test(studentForm.phone))
      errors.phone = "Phone must be exactly 10 digits";
    
    return errors;
  };

  // --- PHASE 5: FILTER LOGIC ---
  // This logic is now central to the Dashboard, Student List, and Fee Tracker
  const filteredStudents = students.filter(s =>
    (s.name?.toLowerCase() || "").includes(search.toLowerCase()) ||
    (s.phone || "").includes(search)
  );

  // --- RENDER HELPERS ---

  const renderStatusDot = (status) => {
    switch(status) {
      case 'paid': return <div className="w-3 h-3 rounded-full bg-emerald-500 shadow-sm shadow-emerald-200"></div>;
      case 'partial': return <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-200"></div>;
      default: return <div className="w-3 h-3 rounded-full bg-rose-500 shadow-sm shadow-rose-200"></div>;
    }
  };

  return (
    <Router>
      <Routes>
        {/* Receipt Route - Clean Layout */}
        <Route
          path="/receipt/:studentId/:year/:monthIndex"
          element={<StudentReceipt students={students} fees={fees} />}
        />

        {/* Dashboard Route - All Main UI goes here */}
        <Route path="/*" element={
            <div className="flex h-screen bg-slate-50 font-sans text-slate-800 overflow-hidden">
            
            {/* SIDEBAR */}
            <aside className="w-64 bg-white border-r border-slate-200 flex flex-col hidden md:flex z-20">
              <div className="p-6 flex items-center gap-3 border-b border-slate-100">
                <div className="w-8 h-8 bg-rose-600 rounded-lg flex items-center justify-center text-white font-bold">
                  K
                </div>
                <span className="font-bold text-lg tracking-tight text-slate-900">DojoManager</span>
              </div>
    
              <nav className="flex-1 p-4 space-y-1">
                <SidebarItem 
                  icon={<TrendingUp size={20} />} 
                  label="Dashboard" 
                  active={activeTab === 'dashboard'} 
                  onClick={() => setActiveTab('dashboard')} 
                />
                <SidebarItem 
                  icon={<Users size={20} />} 
                  label="Students" 
                  active={activeTab === 'students'} 
                  onClick={() => { setActiveTab('students'); setSelectedStudent(null); }} 
                />
                <SidebarItem 
                  icon={<CreditCard size={20} />} 
                  label="Fee Tracker" 
                  active={activeTab === 'fees'} 
                  onClick={() => setActiveTab('fees')} 
                />
              </nav>
    
              <div className="p-4 border-t border-slate-100">
                <div className="flex items-center gap-3 p-3 rounded-lg bg-slate-50 border border-slate-100">
                  <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center">
                    <User size={16} className="text-slate-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">Sensei Admin</p>
                    <p className="text-xs text-slate-500">Master Instructor</p>
                  </div>
                </div>
              </div>
            </aside>
    
            {/* MOBILE NAV (Bottom) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex justify-around p-3 z-50">
               <MobileNavItem icon={<TrendingUp />} label="Dash" active={activeTab === 'dashboard'} onClick={() => setActiveTab('dashboard')} />
               <MobileNavItem icon={<Users />} label="Students" active={activeTab === 'students'} onClick={() => setActiveTab('students')} />
               <MobileNavItem icon={<CreditCard />} label="Fees" active={activeTab === 'fees'} onClick={() => setActiveTab('fees')} />
            </div>
    
            {/* MAIN CONTENT */}
            <main className="flex-1 flex flex-col overflow-hidden relative">
              {/* HEADER */}
              <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
                <h1 className="text-xl font-bold text-slate-800">
                  {activeTab === 'dashboard' && 'Dashboard'}
                  {activeTab === 'students' && 'Student Directory'}
                  {activeTab === 'fees' && 'Fees Management'}
                </h1>
                <div className="flex items-center gap-4">
                  {/* GLOBAL SEARCH IMPLEMENTATION */}
                  <div className="hidden md:flex items-center bg-slate-100 px-3 py-1.5 rounded-md border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                      <Search size={16} className="text-slate-400 mr-2" />
                      <input 
                        type="text" 
                        placeholder="Global Search..." 
                        className="bg-transparent border-none text-sm outline-none w-48 placeholder:text-slate-400" 
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                      />
                  </div>
                  <button className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 transition-colors">
                      <AlertCircle size={18} />
                  </button>
                </div>
              </header>
    
              {/* SCROLLABLE AREA */}
              <div className="flex-1 overflow-y-auto p-4 md:p-8 pb-20 md:pb-8">
                
                {/* DASHBOARD VIEW */}
                {activeTab === 'dashboard' && (
                  <div className="space-y-6">
                    {/* Stats Row */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <StatCard 
                        title="Total Revenue" 
                        value={formatCurrency(stats.totalRevenue)} 
                        trend="+12%" 
                        icon={<DollarSign className="text-emerald-600" />} 
                        color="emerald"
                      />
                      <StatCard 
                        title="Pending Dues" 
                        value={formatCurrency(stats.pendingAmount)} 
                        trend="High Priority" 
                        trendColor="text-rose-600"
                        icon={<AlertCircle className="text-rose-600" />} 
                        color="rose"
                      />
                      <StatCard 
                        title="Active Students" 
                        value={stats.activeStudents} 
                        trend="Stable" 
                        icon={<Users className="text-indigo-600" />} 
                        color="indigo"
                      />
                    </div>
    
                    {/* Recent Activity / Visual Calendar Teaser */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <Card className="p-6">
                        <div className="flex items-center justify-between mb-6">
                          <h3 className="font-semibold text-lg">Recent Payments {search && `(Filtering: "${search}")`}</h3>
                          <button className="text-sm text-indigo-600 font-medium hover:underline">View All</button>
                        </div>
                        <div className="space-y-4">
                            {/* Filter Recent Payments based on Search */}
                            {fees
                              .flatMap(f => f.paymentHistory.map(p => ({...p, studentId: f.studentId})))
                              .filter(p => {
                                // Find student logic
                                const student = students.find(s => s._id === p.studentId);
                                if (!search) return true;
                                return (student?.name?.toLowerCase() || "").includes(search.toLowerCase());
                              })
                              .sort((a,b) => new Date(b.date) - new Date(a.date))
                              .slice(0, 5)
                              .map((payment, idx) => {
                                const student = students.find(s => s._id === payment.studentId);
                                return (
                                  <div key={idx} className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-lg transition-colors border border-transparent hover:border-slate-100">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                                        <CheckCircle size={18} />
                                      </div>
                                      <div>
                                        <p className="font-medium text-sm text-slate-900">{student?.name || 'Unknown'}</p>
                                        <p className="text-xs text-slate-500">{new Date(payment.date).toLocaleDateString()}</p>
                                      </div>
                                    </div>
                                    <span className="font-bold text-slate-700">{formatCurrency(payment.amount)}</span>
                                  </div>
                                )
                              })}
                            {/* Empty State for Search */}
                            {search && fees.flatMap(f => f.paymentHistory.map(p => ({...p, studentId: f.studentId})))
                              .filter(p => {
                                const student = students.find(s => s._id === p.studentId);
                                return (student?.name?.toLowerCase() || "").includes(search.toLowerCase());
                              }).length === 0 && (
                                <p className="text-sm text-slate-400 text-center py-4">No payments found for "{search}"</p>
                              )}
                        </div>
                      </Card>
    
                      <Card className="p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-none">
                          <div className="flex justify-between items-start mb-8">
                            <div>
                              <h3 className="font-bold text-xl mb-1">Fee Collection Status</h3>
                              <p className="text-slate-400 text-sm">January 2026 Overview</p>
                            </div>
                            <div className="p-2 bg-white/10 rounded-lg backdrop-blur-sm">
                              <TrendingUp className="text-emerald-400" />
                            </div>
                          </div>
                          
                          <div className="space-y-6">
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Collected</span>
                                <span className="font-medium">{formatCurrency(stats.totalRevenue)}</span>
                              </div>
                              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                 <div className="h-full bg-emerald-500 rounded-full" style={{ width: '65%' }}></div>
                              </div>
                            </div>
                            <div>
                              <div className="flex justify-between text-sm mb-2">
                                <span className="text-slate-300">Pending</span>
                                <span className="font-medium text-rose-300">{formatCurrency(stats.pendingAmount)}</span>
                              </div>
                              <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                                 <div className="h-full bg-rose-500 rounded-full" style={{ width: '35%' }}></div>
                              </div>
                            </div>
                          </div>
                          
                          <button 
                            onClick={() => setActiveTab('fees')}
                            className="mt-8 w-full py-3 bg-white text-slate-900 rounded-lg font-semibold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2"
                          >
                            Go to Fee Tracker <ChevronRight size={16} />
                          </button>
                      </Card>
                    </div>
                  </div>
                )}
    
                {/* STUDENTS VIEW */}
                {activeTab === 'students' && (
                  <div className="space-y-4">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 gap-4">
                       <h2 className="text-lg font-semibold text-slate-700">All Students</h2>
                       
                       <div className="flex gap-2 w-full md:w-auto">
                         {/* LOCAL SEARCH INPUT (Synced with Global) */}
                         <div className="flex items-center bg-white px-3 py-2 rounded-lg border border-slate-200 focus-within:ring-2 focus-within:ring-indigo-100 transition-all flex-1 md:flex-none">
                            <Search size={16} className="text-slate-400 mr-2" />
                            <input
                              value={search}
                              onChange={(e) => setSearch(e.target.value)}
                              placeholder="Search students..."
                              className="bg-transparent border-none text-sm outline-none w-full md:w-48 placeholder:text-slate-400"
                            />
                         </div>
    
                         {/* ADD BUTTON */}
                         <button
                           onClick={() => {
                               setEditingStudent(null);
                               setStudentForm({
                               name: "", age: "", belt: "", trainerName: "", standard: "", phone: "", monthlyFee: "", schoolName: "" // <--- Added here
                               });
                               setFormErrors({}); // Reset errors on open
                               setStudentModalOpen(true);
                           }}
                           className="bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 hover:bg-slate-800 whitespace-nowrap"
                           >
                           <Plus size={16} /> Add Student
                         </button>
                       </div>
                    </div>
    
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                      {/* FILTERED STUDENTS LIST */}
                      {filteredStudents.map(student => (
                        <Card key={student._id} className="hover:shadow-md transition-shadow cursor-pointer group" >
                          <div className="p-5" onClick={() => handleStudentClick(student)}>
                            <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-3">
                                  <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-xl font-bold text-slate-500 group-hover:bg-indigo-100 group-hover:text-indigo-600 transition-colors">
                                    {student.name?.charAt(0) || "?"}
                                  </div>
                                  <div>
                                    <h3 className="font-semibold text-slate-900">{student.name || "Unnamed"}</h3>
                                    <p className="text-xs text-slate-500">
                                         {student.standard} Grade • {student.age} yrs
                                    </p>
                                  </div>
                                </div>
                                <span className={`px-2 py-1 rounded text-xs font-semibold border ${getBeltColor(student.belt)}`}>
                                  {student.belt} Belt
                                </span>
                            </div>
                            
                            <div className="space-y-2 text-sm text-slate-600 mb-4">
                              <div className="flex items-center gap-2">
                                 <User size={14} className="text-slate-400" />
                                 <span>Trainer: {student.trainerName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <Award size={14} className="text-slate-400" />
                                 <span>School: {student.schoolName || '-'}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                 <Phone size={14} className="text-slate-400" />
                                 <span>{student.phone}</span>
                              </div>
                            </div>
    
                            <div className="flex justify-end gap-2 mt-2 mb-2 items-center">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  window.open(`/receipt/${student._id}/${viewYear}/0`, "_blank");
                                }}
                                className="text-xs text-emerald-600 hover:underline mr-1"
                              >
                                Receipt
                              </button>
    
                              <button
                                  onClick={(e) => {
                                  e.stopPropagation();
                                  setEditingStudent(student);
                                  setStudentForm(student);
                                  setFormErrors({}); // Reset errors
                                  setStudentModalOpen(true);
                                  }}
                                  className="text-xs text-indigo-600 hover:underline"
                              >
                                  Edit
                              </button>
    
                              <button
                                  onClick={async (e) => {
                                  e.stopPropagation();
                                  if (!window.confirm("Delete this student?")) return;
    
                                  await fetch(`http://localhost:5000/api/students/${student._id}`, { method: "DELETE" });
                                  setStudents(prev => prev.filter(s => s._id !== student._id));
                                  }}
                                  className="text-xs text-rose-600 hover:underline"
                              >
                                  Delete
                              </button>
                          </div>
    
                            <div className="pt-4 border-t border-slate-100 flex justify-between items-center">
                              <div className="text-xs text-slate-500">
                                Fee: <span className="font-medium text-slate-800">{formatCurrency(student.monthlyFee)}/mo</span>
                              </div>
                              <div className="flex items-center text-indigo-600 text-xs font-semibold group-hover:translate-x-1 transition-transform">
                                View Fees <ChevronRight size={14} />
                              </div>
                            </div>
                          </div>
                        </Card>
                      ))}
                      {filteredStudents.length === 0 && (
                        <div className="col-span-full py-12 text-center text-slate-500">
                          <p>No students found matching "{search}"</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
    
                {/* FEE TRACKER VIEW (The Cool Part) */}
                {activeTab === 'fees' && (
                  <div className="flex flex-col h-full">
                    {/* Toolbar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                      <div className="flex items-center bg-white p-1 rounded-lg border border-slate-200 shadow-sm w-fit">
                          <button 
                            onClick={() => setViewYear(viewYear - 1)}
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-500"
                          >
                             <ChevronLeft size={18} />
                          </button>
                          <span className="px-4 font-semibold text-slate-700 w-24 text-center">{viewYear}</span>
                          <button 
                            onClick={() => setViewYear(viewYear + 1)}
                            className="p-1.5 hover:bg-slate-100 rounded text-slate-500"
                          >
                             <ChevronRight size={18} />
                          </button>
                      </div>
                      
                      {/* Student Selector - NOW FILTERED BY SEARCH */}
                      <div className="flex-1 max-w-md overflow-x-auto flex gap-2 pb-1 md:pb-0 hide-scrollbar">
                        <button 
                          onClick={() => setSelectedStudent(null)}
                          className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors ${!selectedStudent ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                        >
                          All Students
                        </button>
                        {filteredStudents.map(s => (
                          <button
                            key={s._id}
                            onClick={() => setSelectedStudent(s)}
                            className={`whitespace-nowrap px-4 py-2 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${selectedStudent?._id === s._id ? 'bg-indigo-600 text-white shadow-md shadow-indigo-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
                          >
                            {s.name}
                            {selectedStudent?._id === s._id && <X size={12} className="opacity-50 hover:opacity-100" onClick={(e) => { e.stopPropagation(); setSelectedStudent(null); }} />}
                          </button>
                        ))}
                      </div>
                    </div>
    
                    {/* MAIN CALENDAR GRID */}
                    <div className="flex-1 overflow-y-auto">
                      {selectedStudent ? (
                        // SINGLE STUDENT DETAILED YEAR VIEW
                        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                          <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                              <div>
                                <h2 className="text-xl font-bold text-slate-900">{selectedStudent.name}'s Fee Calendar</h2>
                                <p className="text-slate-500 text-sm">{viewYear} Academic Year</p>
                              </div>
                              <div className="flex gap-2">
                                 <StatusLegend label="Paid" color="emerald" />
                                 <StatusLegend label="Partial" color="amber" />
                                 <StatusLegend label="Unpaid" color="rose" />
                              </div>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-px bg-slate-200">
                            {MONTHS.map((month, idx) => {
                              const status = getFeeStatus(selectedStudent._id, idx, viewYear);
                              const record = getFeeRecord(selectedStudent._id, idx, viewYear);
                              
                              return (
                                <div 
                                  key={month} 
                                  onClick={() => openPaymentModal(selectedStudent, idx)}
                                  className="bg-white min-h-[140px] p-4 relative group hover:bg-slate-50 transition-all cursor-pointer flex flex-col justify-between"
                                >
                                  <div className="flex justify-between items-start">
                                    <span className="font-semibold text-slate-400 group-hover:text-indigo-600 transition-colors">{month}</span>
                                    {renderStatusDot(status)}
                                  </div>
    
                                  <div className="mt-4">
                                      {status === 'unpaid' ? (
                                        <div className="text-center py-2">
                                           <span className="text-xs font-semibold text-rose-500 bg-rose-50 px-2 py-1 rounded">Due: {formatCurrency(selectedStudent.monthlyFee)}</span>
                                         </div>
                                      ) : (
                                        <div className="space-y-1">
                                           <div className="flex justify-between text-sm">
                                             <span className="text-slate-500">Paid</span>
                                             <span className="font-medium text-emerald-600">{formatCurrency(record.paidAmount)}</span>
                                           </div>
                                           <div className="flex justify-between text-sm">
                                             <span className="text-slate-500">Bal</span>
                                             <span className={`font-medium ${record.remainingAmount > 0 ? 'text-rose-500' : 'text-slate-400'}`}>
                                                {formatCurrency(record.remainingAmount)}
                                             </span>
                                           </div>
                                           {/* Mini Progress Bar */}
                                           <div className="w-full h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                              <div 
                                               className={`h-full rounded-full ${status === 'paid' ? 'bg-emerald-500' : 'bg-amber-400'}`} 
                                               style={{ width: `${(record.paidAmount / record.totalFee) * 100}%` }}
                                              ></div>
                                           </div>
                                        </div>
                                      )}
                                  </div>
                                  
                                  <div className="absolute inset-0 border-2 border-indigo-600 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity rounded-none z-10"></div>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        // ALL STUDENTS SUMMARY GRID - FILTERED BY SEARCH
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                          {filteredStudents.map(student => (
                              <Card key={student._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                                <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                                  <div className="flex items-center gap-3">
                                      <div className="w-8 h-8 rounded-full bg-white border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs shadow-sm">
                                          {student.name ? student.name.substring(0,2).toUpperCase() : "??"}
                                      </div>
                                      <h3 className="font-semibold text-slate-800">{student.name || "Unnamed"}</h3>
                                  </div>
                                  <button onClick={() => handleStudentClick(student)} className="text-xs font-medium text-indigo-600 hover:text-indigo-800">
                                    View Details
                                  </button>
                                </div>
                                
                                {/* Mini Grid for Summary */}
                                <div className="grid grid-cols-6 gap-px bg-slate-200">
                                   {MONTHS.map((m, idx) => {
                                     const status = getFeeStatus(student._id, idx, viewYear);
                                     let colorClass = "bg-rose-50 text-rose-300"; // Default unpaid
                                     if (status === 'paid') colorClass = "bg-emerald-50 text-emerald-500";
                                     if (status === 'partial') colorClass = "bg-amber-50 text-amber-500";
                                     
                                     return (
                                       <div 
                                         key={m} 
                                         className={`aspect-square ${colorClass} flex items-center justify-center text-[10px] font-bold cursor-pointer hover:brightness-95`}
                                         title={`${m}: ${status}`}
                                         onClick={() => { setSelectedStudent(student); openPaymentModal(student, idx); }}
                                       >
                                          {m.substring(0, 1)}
                                       </div>
                                     )
                                   })}
                                </div>
                                <div className="p-2 bg-white text-center text-xs text-slate-400">
                                  Click squares for quick action
                                </div>
                              </Card>
                          ))}
                          {filteredStudents.length === 0 && (
                            <div className="col-span-full py-12 text-center text-slate-500">
                              <p>No students found matching "{search}"</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
    
              </div>
            </main>
    
            {/* PAYMENT MODAL */}
            {paymentModalOpen && activeFeeRecord && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
                <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all scale-100">
                  <div className="bg-slate-900 px-6 py-4 flex justify-between items-center">
                      <div>
                          <h3 className="text-white font-bold text-lg">{activeFeeRecord.studentName || 'Fee Details'}</h3>
                          <p className="text-indigo-300 text-sm">{activeFeeRecord.month}</p>
                      </div>
                      <button onClick={() => setPaymentModalOpen(false)} className="text-slate-400 hover:text-white transition-colors">
                        <X size={24} />
                      </button>
                  </div>
    
                  <div className="p-6">
                    {/* STATUS BANNER */}
                    <div className="flex items-center justify-between mb-6 bg-slate-50 p-3 rounded-lg border border-slate-100">
                       <div>
                          <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Status</p>
                          <div className="flex items-center gap-2 mt-1">
                            {activeFeeRecord.remainingAmount <= 0 ? (
                              <span className="flex items-center text-emerald-600 font-bold gap-1"><CheckCircle size={16}/> Fully Paid</span>
                            ) : activeFeeRecord.paidAmount > 0 ? (
                              <span className="flex items-center text-amber-600 font-bold gap-1"><AlertCircle size={16}/> Partially Paid</span>
                            ) : (
                              <span className="flex items-center text-rose-600 font-bold gap-1"><AlertCircle size={16}/> Unpaid</span>
                            )}
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-xs text-slate-500 uppercase tracking-wide font-semibold">Remaining</p>
                          <p className="text-xl font-bold text-slate-900">{formatCurrency(activeFeeRecord.remainingAmount)}</p>
                       </div>
                    </div>
    
                    {/* ACTION: ADD PAYMENT */}
                    {activeFeeRecord.remainingAmount > 0 && (
                      <div className="mb-6">
                        <label className="block text-sm font-medium text-slate-700 mb-2">Add New Payment</label>
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <span className="absolute left-3 top-2.5 text-slate-400">₹</span>
                            <input 
                              type="number" 
                              value={paymentAmount}
                              onChange={(e) => setPaymentAmount(e.target.value)}
                              placeholder="Enter amount"
                              className="w-full pl-7 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                            />
                          </div>
                          <button 
                            onClick={handleAddPayment}
                            disabled={!paymentAmount}
                            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-medium transition-colors"
                          >
                            Record
                          </button>
                        </div>
                      </div>
                    )}
    
                    {/* HISTORY */}
                    <div>
                      <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                        <TrendingUp size={14} className="text-slate-400" /> Payment History
                      </h4>
                      <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                        {activeFeeRecord.paymentHistory && activeFeeRecord.paymentHistory.length > 0 ? (
                          activeFeeRecord.paymentHistory.map((payment, idx) => (
                            <div key={idx} className="flex justify-between items-center text-sm p-2 rounded hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors">
                              <span className="text-slate-500">{new Date(payment.date).toLocaleDateString()}</span>
                              <span className="font-medium text-emerald-600">+{formatCurrency(payment.amount)}</span>
                            </div>
                          ))
                        ) : (
                          <p className="text-sm text-slate-400 italic text-center py-4">No payments recorded yet.</p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end">
                    <button onClick={() => setPaymentModalOpen(false)} className="text-sm font-medium text-slate-600 hover:text-slate-900">
                      Close Details
                    </button>
                  </div>
                </div>
              </div>
            )}
    
            {/* PHASE 6: STUDENT ADD/EDIT MODAL */}
            {studentModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                  <div className="bg-white rounded-xl p-6 w-full max-w-md shadow-2xl">
                  <h3 className="font-bold text-lg mb-4 text-slate-800">
                      {editingStudent ? "Edit Student" : "Add Student"}
                  </h3>
    
                  {["name","age","belt","trainerName","schoolName","standard","phone","monthlyFee"].map(field => (
                      <div key={field} className="mb-2">
                          <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">{field === "schoolName" ? "School Name" : field}</label>
                          <input
                              type={field === "age" || field === "monthlyFee" ? "number" : "text"}
                              inputMode={field === "phone" ? "numeric" : undefined}
                              placeholder={`Enter ${field === "schoolName" ? "School Name" : field}`}
                              value={studentForm[field] || ""}
                              onChange={e => setStudentForm({ ...studentForm, [field]: e.target.value })}
                              className={`w-full border rounded-lg p-2 text-sm outline-none transition-all ${
                                  formErrors[field] ? "border-rose-500 ring-1 ring-rose-300" : "border-slate-300 focus:ring-2 focus:ring-slate-900"
                              }`}
                          />
                          {formErrors[field] && (
                              <p className="text-xs text-rose-600 mt-1">{formErrors[field]}</p>
                          )}
                      </div>
                  ))}
    
                  <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-slate-100">
                      <button 
                          onClick={() => setStudentModalOpen(false)}
                          className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 rounded-lg"
                      >
                          Cancel
                      </button>
                      <button
                      // PHASE 4.4: Disable save when invalid
                      disabled={Object.keys(validateStudent()).length > 0}
                      onClick={async () => {
                          // PHASE 4.2: Validate before saving
                          const errors = validateStudent();
                          setFormErrors(errors);
    
                          if (Object.keys(errors).length > 0) return;
    
                          const method = editingStudent ? "PUT" : "POST";
                          const url = editingStudent
                          ? `http://localhost:5000/api/students/${editingStudent._id}`
                          : `http://localhost:5000/api/students/add`;
    
                          const res = await fetch(url, {
                          method,
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify(studentForm)
                          });
    
                          const saved = await res.json();
    
                          // FIX 2: Check for error response before updating state
                          if (!res.ok) {
                              alert(saved.message || "Failed to save student");
                              return;
                          }
    
                          if (editingStudent) {
                          setStudents(prev => prev.map(s => s._id === saved._id ? saved : s));
                          } else {
                          setStudents(prev => [saved, ...prev]);
                          }
    
                          setStudentModalOpen(false);
                      }}
                      className={`px-4 py-2 rounded-lg text-sm font-medium text-white ${
                          Object.keys(validateStudent()).length > 0
                              ? "bg-slate-400 cursor-not-allowed"
                              : "bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-200"
                      }`}
                      >
                      Save Student
                      </button>
                  </div>
                  </div>
              </div>
            )}
    
          </div>
        } />
      </Routes>
    </Router>
  );
}

// --- SUBCOMPONENTS ---

function SidebarItem({ icon, label, active, onClick }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${active ? 'bg-slate-900 text-white shadow-md shadow-slate-200' : 'text-slate-600 hover:bg-slate-100'}`}
    >
      <span className={active ? 'text-indigo-400' : 'text-slate-400'}>{icon}</span>
      <span className="font-medium text-sm">{label}</span>
      {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-indigo-400"></div>}
    </button>
  );
}

function MobileNavItem({ icon, label, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-1 ${active ? 'text-indigo-600' : 'text-slate-400'}`}>
       {React.cloneElement(icon, { size: 20 })}
       <span className="text-[10px] font-medium">{label}</span>
    </button>
  );
}

function StatCard({ title, value, trend, trendColor = "text-emerald-600", icon, color }) {
  const bgColors = {
    emerald: "bg-emerald-50",
    rose: "bg-rose-50",
    indigo: "bg-indigo-50"
  };

  return (
    <Card className="p-5 flex items-start justify-between hover:shadow-md transition-shadow">
       <div>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-slate-900 mb-1">{value}</h3>
          <span className={`text-xs font-medium ${trendColor} bg-white px-1.5 py-0.5 rounded border border-slate-100`}>
             {trend}
          </span>
       </div>
       <div className={`p-3 rounded-lg ${bgColors[color]}`}>
          {icon}
       </div>
    </Card>
  );
}

function StatusLegend({ label, color }) {
   const colors = {
     emerald: "bg-emerald-500",
     amber: "bg-amber-500",
     rose: "bg-rose-500"
   };
   return (
     <div className="flex items-center gap-1.5">
       <div className={`w-2 h-2 rounded-full ${colors[color]}`}></div>
       <span className="text-xs text-slate-500 font-medium">{label}</span>
     </div>
   )
}