import React, { Suspense, lazy, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Navigate,
  NavLink,
  Route,
  BrowserRouter as Router,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  BadgeDollarSign,
  BedDouble,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ClipboardList,
  CreditCard,
  HeartPulse,
  Hospital,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Pill,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Stethoscope,
  Sun,
  UserRound,
  UsersRound,
  X,
} from 'lucide-react';
import './styles.css';

const AppContext = React.createContext(null);

const seedPatients = [
  {
    id: 'PT-1001',
    name: 'Anika Rao',
    age: 34,
    gender: 'Female',
    condition: 'Cardiac observation',
    status: 'Admitted',
    risk: 'Medium',
    doctor: 'Dr. Meera Shah',
    phone: '+91 98765 12001',
    emergency: 'Rahul Rao - +91 98765 22001',
    admission: '2026-05-18',
    discharge: 'Pending',
    vitals: { heart: 82, oxygen: 97, temp: 98.6 },
    history: ['Hypertension', 'ECG review', 'Low sodium diet'],
    prescriptions: ['Amlodipine 5mg', 'Aspirin 75mg'],
  },
  {
    id: 'PT-1002',
    name: 'Kabir Malhotra',
    age: 61,
    gender: 'Male',
    condition: 'Diabetes follow-up',
    status: 'Outpatient',
    risk: 'Low',
    doctor: 'Dr. Aarav Menon',
    phone: '+91 98765 12002',
    emergency: 'Nisha Malhotra - +91 98765 22002',
    admission: 'N/A',
    discharge: 'N/A',
    vitals: { heart: 76, oxygen: 98, temp: 98.1 },
    history: ['Type 2 diabetes', 'HbA1c monitoring'],
    prescriptions: ['Metformin 500mg', 'Vitamin D3'],
  },
  {
    id: 'PT-1003',
    name: 'Sana Iqbal',
    age: 27,
    gender: 'Female',
    condition: 'Emergency trauma',
    status: 'Critical',
    risk: 'High',
    doctor: 'Dr. Priya Nair',
    phone: '+91 98765 12003',
    emergency: 'Imran Iqbal - +91 98765 22003',
    admission: '2026-05-22',
    discharge: 'Pending',
    vitals: { heart: 108, oxygen: 93, temp: 99.2 },
    history: ['ER intake', 'CT scan ordered'],
    prescriptions: ['Ceftriaxone 1g', 'IV fluids'],
  },
  {
    id: 'PT-1004',
    name: 'Dev Patel',
    age: 45,
    gender: 'Male',
    condition: 'Post surgery recovery',
    status: 'Admitted',
    risk: 'Medium',
    doctor: 'Dr. Zoya Khan',
    phone: '+91 98765 12004',
    emergency: 'Mehul Patel - +91 98765 22004',
    admission: '2026-05-15',
    discharge: '2026-05-24',
    vitals: { heart: 88, oxygen: 96, temp: 98.9 },
    history: ['Appendectomy', 'Wound dressing'],
    prescriptions: ['Pantoprazole 40mg', 'Paracetamol 650mg'],
  },
  {
    id: 'PT-1005',
    name: 'Maya Fernandes',
    age: 52,
    gender: 'Female',
    condition: 'Pulmonary care',
    status: 'Observation',
    risk: 'High',
    doctor: 'Dr. Meera Shah',
    phone: '+91 98765 12005',
    emergency: 'Joel Fernandes - +91 98765 22005',
    admission: '2026-05-20',
    discharge: 'Pending',
    vitals: { heart: 94, oxygen: 91, temp: 99.1 },
    history: ['Asthma', 'Nebulization'],
    prescriptions: ['Salbutamol inhaler', 'Montelukast'],
  },
  {
    id: 'PT-1006',
    name: 'Ishan Sen',
    age: 19,
    gender: 'Male',
    condition: 'Sports injury',
    status: 'Discharged',
    risk: 'Low',
    doctor: 'Dr. Priya Nair',
    phone: '+91 98765 12006',
    emergency: 'Aditi Sen - +91 98765 22006',
    admission: '2026-05-19',
    discharge: '2026-05-21',
    vitals: { heart: 72, oxygen: 99, temp: 98.4 },
    history: ['MRI clear', 'Physiotherapy advised'],
    prescriptions: ['Ibuprofen 400mg', 'Calcium supplement'],
  },
];

const doctors = [
  { id: 'DR-01', name: 'Dr. Meera Shah', dept: 'Cardiology', status: 'Available', rating: 96, consults: 148, slots: ['09:30', '12:00', '16:30'] },
  { id: 'DR-02', name: 'Dr. Aarav Menon', dept: 'Endocrinology', status: 'In Surgery', rating: 91, consults: 121, slots: ['10:00', '14:00'] },
  { id: 'DR-03', name: 'Dr. Priya Nair', dept: 'Emergency', status: 'Available', rating: 98, consults: 204, slots: ['08:30', '11:30', '18:00'] },
  { id: 'DR-04', name: 'Dr. Zoya Khan', dept: 'General Surgery', status: 'Rounds', rating: 94, consults: 132, slots: ['13:30', '17:30'] },
  { id: 'DR-05', name: 'Dr. Vihaan Suri', dept: 'Neurology', status: 'Available', rating: 89, consults: 87, slots: ['10:30', '15:00'] },
];

const initialState = {
  user: JSON.parse(localStorage.getItem('hms-user') || 'null'),
  theme: localStorage.getItem('hms-theme') || 'light',
  patients: JSON.parse(localStorage.getItem('hms-patients') || 'null') || seedPatients,
  appointments: [
    { id: 'AP-221', patient: 'Anika Rao', doctor: 'Dr. Meera Shah', date: '2026-05-22', time: '09:30', status: 'Approved', dept: 'Cardiology' },
    { id: 'AP-222', patient: 'Kabir Malhotra', doctor: 'Dr. Aarav Menon', date: '2026-05-22', time: '10:00', status: 'Pending', dept: 'Endocrinology' },
    { id: 'AP-223', patient: 'Sana Iqbal', doctor: 'Dr. Priya Nair', date: '2026-05-22', time: '11:30', status: 'Emergency', dept: 'Emergency' },
    { id: 'AP-224', patient: 'Dev Patel', doctor: 'Dr. Zoya Khan', date: '2026-05-23', time: '13:30', status: 'Approved', dept: 'Surgery' },
  ],
  notifications: [
    { id: 1, title: 'ICU oxygen below preferred buffer', tone: 'danger', unread: true },
    { id: 2, title: '3 lab reports ready for review', tone: 'info', unread: true },
    { id: 3, title: 'Billing batch reconciled', tone: 'success', unread: false },
  ],
  audit: [
    'Admin approved emergency appointment AP-223',
    'Reception added walk-in patient intake',
    'Pharmacy updated insulin stock threshold',
    'Doctor uploaded discharge plan for PT-1006',
  ],
  widgets: ['Revenue', 'Beds', 'Risk', 'Reports'],
  toasts: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'LOGIN': {
      localStorage.setItem('hms-user', JSON.stringify(action.user));
      return { ...state, user: action.user };
    }
    case 'LOGOUT':
      localStorage.removeItem('hms-user');
      return { ...state, user: null };
    case 'THEME': {
      const theme = state.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('hms-theme', theme);
      return { ...state, theme };
    }
    case 'SAVE_PATIENTS':
      localStorage.setItem('hms-patients', JSON.stringify(action.patients));
      return { ...state, patients: action.patients };
    case 'ADD_PATIENT':
      return reducer(state, { type: 'SAVE_PATIENTS', patients: [action.patient, ...state.patients] });
    case 'UPDATE_PATIENT':
      return reducer(state, {
        type: 'SAVE_PATIENTS',
        patients: state.patients.map((patient) => (patient.id === action.patient.id ? action.patient : patient)),
      });
    case 'DELETE_PATIENT':
      return reducer(state, { type: 'SAVE_PATIENTS', patients: state.patients.filter((patient) => patient.id !== action.id) });
    case 'ADD_APPOINTMENT':
      return { ...state, appointments: [action.appointment, ...state.appointments] };
    case 'APPOINTMENT_STATUS':
      return {
        ...state,
        appointments: state.appointments.map((appointment) =>
          appointment.id === action.id ? { ...appointment, status: action.status } : appointment,
        ),
      };
    case 'NOTIFY':
      return {
        ...state,
        notifications: [{ id: Date.now(), title: action.title, tone: action.tone || 'info', unread: true }, ...state.notifications],
        toasts: [{ id: Date.now(), title: action.title, tone: action.tone || 'info' }, ...state.toasts],
        audit: [action.title, ...state.audit],
      };
    case 'READ_NOTIFICATIONS':
      return { ...state, notifications: state.notifications.map((item) => ({ ...item, unread: false })) };
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((toast) => toast.id !== action.id) };
    case 'TOGGLE_WIDGET':
      return {
        ...state,
        widgets: state.widgets.includes(action.widget)
          ? state.widgets.filter((widget) => widget !== action.widget)
          : [...state.widgets, action.widget],
      };
    default:
      return state;
  }
}

function useApp() {
  return useContext(AppContext);
}

function useDebouncedValue(value, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timeout = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timeout);
  }, [value, delay]);
  return debounced;
}

function useDragScroll() {
  const ref = useRef(null);
  const drag = useRef({ active: false, startX: 0, scrollLeft: 0 });

  const handlers = {
    onPointerDown(event) {
      const element = ref.current;
      if (!element) return;
      if (element.scrollWidth <= element.clientWidth) return;
      drag.current = { active: true, startX: event.clientX, scrollLeft: element.scrollLeft };
      element.setPointerCapture?.(event.pointerId);
      element.classList.add('dragging');
    },
    onPointerMove(event) {
      const element = ref.current;
      if (!element || !drag.current.active) return;
      element.scrollLeft = drag.current.scrollLeft - (event.clientX - drag.current.startX);
    },
    onPointerUp(event) {
      const element = ref.current;
      if (!element) return;
      drag.current.active = false;
      element.releasePointerCapture?.(event.pointerId);
      element.classList.remove('dragging');
    },
    onPointerLeave() {
      const element = ref.current;
      if (!element) return;
      drag.current.active = false;
      element.classList.remove('dragging');
    },
  };

  return { ref, handlers };
}

function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  useEffect(() => {
    document.documentElement.dataset.theme = state.theme;
  }, [state.theme]);

  const metrics = useMemo(() => {
    const admitted = state.patients.filter((patient) => ['Admitted', 'Critical', 'Observation'].includes(patient.status)).length;
    const emergency = state.patients.filter((patient) => patient.risk === 'High' || patient.status === 'Critical').length;
    return {
      totalPatients: state.patients.length,
      availableDoctors: doctors.filter((doctor) => doctor.status === 'Available').length,
      appointments: state.appointments.length,
      emergency,
      revenue: 1284000,
      beds: { total: 280, occupied: admitted + 179, available: 280 - admitted - 179 },
    };
  }, [state.patients, state.appointments]);

  return <AppContext.Provider value={{ state, dispatch, metrics, doctors }}>{children}</AppContext.Provider>;
}

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="error-state">
          <ShieldCheck size={42} />
          <h2>Clinical workspace recovered</h2>
          <p>Something in this view failed gracefully. Refresh or switch modules to continue.</p>
        </div>
      );
    }
    return this.props.children;
  }
}

function ProtectedRoute({ roles, children }) {
  const { state } = useApp();
  const location = useLocation();
  if (!state.user) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(state.user.role)) return <Navigate to="/" replace />;
  return children;
}

const lazyPage = (Component) =>
  lazy(() =>
    Promise.resolve({
      default: Component,
    }),
  );

function AuthPage({ mode }) {
  const { dispatch } = useApp();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'Admin', department: 'Administration', agree: false });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const next = {};
    if (mode === 'signup' && !form.name.trim()) next.name = 'Name is required';
    if (!/^\S+@\S+\.\S+$/.test(form.email)) next.email = 'Valid email is required';
    if (form.password.length < 6) next.password = 'Use at least 6 characters';
    if (mode === 'signup' && !form.agree) next.agree = 'Accept clinical data policy';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (event) => {
    event.preventDefault();
    if (mode === 'signup' && step === 1) {
      setStep(2);
      return;
    }
    if (!validate()) return;
    dispatch({
      type: 'LOGIN',
      user: {
        name: form.name || form.email.split('@')[0],
        email: form.email,
        role: form.role,
        department: form.department,
      },
    });
    dispatch({ type: 'NOTIFY', title: `${mode === 'signup' ? 'Account created' : 'Session started'} for ${form.role}`, tone: 'success' });
    navigate('/');
  };

  return (
    <main className={`auth-shell auth-shell-centered ${mode === 'signup' ? 'auth-shell-large' : ''}`}>
      <section className="auth-hero">
        <div className="brand-mark"><Hospital /> Medora One</div>
        <h1>Smart hospital operations in one living command center.</h1>
        <p>Coordinate care teams, patient movement, appointments, billing, pharmacy, and health risk analytics from a secure role-aware workspace.</p>
        <div className="auth-stats">
          <span>24/7 ER</span>
          <span>280 beds</span>
          <span>99.8% uptime</span>
        </div>
      </section>
      <form className="auth-panel" onSubmit={submit}>
        <div className="panel-heading">
          <span className="eyebrow">{mode === 'signup' ? `Registration step ${step} of 2` : 'Secure access'}</span>
          <h2>{mode === 'signup' ? 'Create workspace account' : 'Welcome back'}</h2>
        </div>
        {mode === 'signup' && step === 1 ? (
          <>
            <Field label="Full name" error={errors.name}>
              <input value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} placeholder="Dr. Asha Verma" />
            </Field>
            <Field label="Department">
              <select value={form.department} onChange={(event) => setForm({ ...form, department: event.target.value })}>
                <option>Administration</option>
                <option>Cardiology</option>
                <option>Emergency</option>
                <option>Reception</option>
                <option>Patient Portal</option>
              </select>
            </Field>
          </>
        ) : (
          <>
            <Field label="Email address" error={errors.email}>
              <input value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} placeholder="admin@medora.health" />
            </Field>
            <Field label="Password" error={errors.password}>
              <input type="password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} placeholder="••••••••" />
            </Field>
            <Field label="Role">
              <select value={form.role} onChange={(event) => setForm({ ...form, role: event.target.value })}>
                <option>Admin</option>
                <option>Doctor</option>
                <option>Receptionist</option>
                <option>Patient</option>
              </select>
            </Field>
            {mode === 'signup' && (
              <label className="check-row">
                <input type="checkbox" checked={form.agree} onChange={(event) => setForm({ ...form, agree: event.target.checked })} />
                I agree to protected clinical data handling.
              </label>
            )}
            {errors.agree && <small className="error">{errors.agree}</small>}
          </>
        )}
        <button className="primary-btn" type="submit">{mode === 'signup' && step === 1 ? 'Continue' : mode === 'signup' ? 'Create Account' : 'Login'}</button>
        <button className="ghost-btn" type="button" onClick={() => navigate(mode === 'signup' ? '/login' : '/signup')}>
          {mode === 'signup' ? 'Use existing account' : 'Create new account'}
        </button>
      </form>
    </main>
  );
}

function Field({ label, error, children }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {error && <small className="error">{error}</small>}
    </label>
  );
}

function Shell() {
  const { state, dispatch } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const navDrag = useDragScroll();
  const navigate = useNavigate();
  const unread = state.notifications.filter((item) => item.unread).length;
  const nav = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Doctor', 'Receptionist', 'Patient'] },
    { to: '/patients', icon: UsersRound, label: 'Patients', roles: ['Admin', 'Doctor', 'Receptionist'] },
    { to: '/doctors', icon: Stethoscope, label: 'Doctors', roles: ['Admin', 'Doctor', 'Receptionist', 'Patient'] },
    { to: '/appointments', icon: CalendarDays, label: 'Appointments', roles: ['Admin', 'Doctor', 'Receptionist', 'Patient'] },
    { to: '/pharmacy', icon: Pill, label: 'Pharmacy & Billing', roles: ['Admin', 'Receptionist'] },
    { to: '/analytics', icon: HeartPulse, label: 'AI Analytics', roles: ['Admin', 'Doctor'] },
  ].filter((item) => item.roles.includes(state.user.role));

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div className="side-brand"><Hospital /><span>Medora One</span></div>
        <nav ref={navDrag.ref} {...navDrag.handlers}>
          {nav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'} title={item.label}>
              <item.icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="side-toggle" onClick={() => setCollapsed(!collapsed)}><Menu size={18} /><span>Collapse</span></button>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Role workspace</p>
            <h1>{state.user.role} Command Center</h1>
          </div>
          <div className="top-actions">
            <button className="icon-btn" title="Theme" onClick={() => dispatch({ type: 'THEME' })}>
              {state.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <div className="notification-wrap">
              <button className="icon-btn" title="Notifications" onClick={() => setShowNotifications(!showNotifications)}>
                <Bell size={18} /> {unread > 0 && <b>{unread}</b>}
              </button>
              {showNotifications && <NotificationPanel />}
            </div>
            <button className="profile-chip" onClick={() => navigate('/settings')}>
              <UserRound size={17} />
              <span>{state.user.name}</span>
              <small>{state.user.role}</small>
            </button>
            <button className="icon-btn" title="Logout" onClick={() => dispatch({ type: 'LOGOUT' })}><LogOut size={18} /></button>
          </div>
        </header>
        <Suspense fallback={<SkeletonPage />}>
          <ErrorBoundary>
            <Routes>
              <Route path="/" element={<DashboardLazy />} />
              <Route path="/patients" element={<PatientsLazy />} />
              <Route path="/doctors" element={<DoctorsLazy />} />
              <Route path="/appointments" element={<AppointmentsLazy />} />
              <Route path="/pharmacy" element={<ProtectedRoute roles={['Admin', 'Receptionist']}><PharmacyLazy /></ProtectedRoute>} />
              <Route path="/analytics" element={<ProtectedRoute roles={['Admin', 'Doctor']}><AnalyticsLazy /></ProtectedRoute>} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </ErrorBoundary>
        </Suspense>
      </div>
      <ToastStack />
    </div>
  );
}

function NotificationPanel() {
  const { state, dispatch } = useApp();
  return (
    <div className="popover">
      <div className="popover-head">
        <strong>Notification Center</strong>
        <button onClick={() => dispatch({ type: 'READ_NOTIFICATIONS' })}>Mark read</button>
      </div>
      {state.notifications.map((item) => (
        <div className={`notice ${item.tone}`} key={item.id}>
          <span>{item.title}</span>
          {item.unread && <i />}
        </div>
      ))}
    </div>
  );
}

function ToastStack() {
  const { state, dispatch } = useApp();
  useEffect(() => {
    const timers = state.toasts.map((toast) => setTimeout(() => dispatch({ type: 'REMOVE_TOAST', id: toast.id }), 3200));
    return () => timers.forEach(clearTimeout);
  }, [state.toasts, dispatch]);
  return (
    <div className="toast-stack">
      {state.toasts.slice(0, 3).map((toast) => <div className={`toast ${toast.tone}`} key={toast.id}>{toast.title}</div>)}
    </div>
  );
}

function Dashboard() {
  const { state, metrics, dispatch } = useApp();
  const reports = [
    { label: 'Admissions', value: 38, trend: '+12%' },
    { label: 'Discharges', value: 21, trend: '+7%' },
    { label: 'Lab TAT', value: '42m', trend: '-9%' },
  ];
  return (
    <main className="page page-enter">
      <section className="kpi-grid">
        <Kpi icon={UsersRound} label="Total Patients" value={metrics.totalPatients} tone="blue" />
        <Kpi icon={Stethoscope} label="Available Doctors" value={metrics.availableDoctors} tone="green" />
        <Kpi icon={CalendarDays} label="Appointments" value={metrics.appointments} tone="violet" />
        <Kpi icon={AlertTriangle} label="Emergency Cases" value={metrics.emergency} tone="red" />
      </section>
      <section className="dashboard-grid">
        <Panel title="Revenue Analytics" action="Live">
          <BarChart values={[42, 58, 37, 71, 64, 92, 78]} labels={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} />
          <div className="metric-line"><BadgeDollarSign size={18} /> ₹{metrics.revenue.toLocaleString('en-IN')} collected this month</div>
        </Panel>
        <Panel title="Bed Availability" action={`${metrics.beds.available} free`}>
          <Donut percent={Math.round((metrics.beds.occupied / metrics.beds.total) * 100)} />
          <div className="bed-list">
            <span><BedDouble size={16} /> ICU 18/24</span>
            <span><BedDouble size={16} /> General 151/210</span>
            <span><BedDouble size={16} /> Pediatric 21/46</span>
          </div>
        </Panel>
        <Panel title="Hospital Activity Feed">
          <div className="activity-list">{state.audit.slice(0, 6).map((item, index) => <p key={index}><Activity size={15} />{item}</p>)}</div>
        </Panel>
        <Panel title="Daily Reports" action="Customize">
          <WidgetCustomizer />
          <div className="report-grid">
            {reports.map((report) => <div key={report.label}><strong>{report.value}</strong><span>{report.label}</span><em>{report.trend}</em></div>)}
          </div>
        </Panel>
      </section>
      <section className="wide-panel">
        <div className="section-head">
          <div><h2>Upcoming Care Flow</h2><p>Appointments, emergency escalations, and high-risk patients for today.</p></div>
          <button className="primary-btn compact" onClick={() => dispatch({ type: 'NOTIFY', title: 'Daily clinical report generated', tone: 'success' })}>Generate Report</button>
        </div>
        <ResponsiveTable
          headers={['Patient', 'Doctor', 'Time', 'Department', 'Status']}
          rows={state.appointments.map((item) => [item.patient, item.doctor, item.time, item.dept, <Badge key={item.id} value={item.status} />])}
        />
      </section>
    </main>
  );
}

function Kpi({ icon: Icon, label, value, tone }) {
  return (
    <article className={`kpi ${tone}`}>
      <Icon size={24} />
      <span>{label}</span>
      <strong>{value}</strong>
      <small>Updated just now</small>
    </article>
  );
}

function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <div className="panel-title"><h2>{title}</h2>{action && <span>{action}</span>}</div>
      {children}
    </section>
  );
}

function BarChart({ values, labels }) {
  const max = Math.max(...values);
  return (
    <div className="bar-chart">
      {values.map((value, index) => (
        <div className="bar-col" key={labels[index]}>
          <div style={{ height: `${(value / max) * 100}%` }}><span>{value}</span></div>
          <small>{labels[index]}</small>
        </div>
      ))}
    </div>
  );
}

function Donut({ percent }) {
  return (
    <div className="donut" style={{ '--percent': `${percent}%` }}>
      <strong>{percent}%</strong>
      <span>occupied</span>
    </div>
  );
}

function WidgetCustomizer() {
  const { state, dispatch } = useApp();
  return (
    <div className="widget-row">
      {['Revenue', 'Beds', 'Risk', 'Reports'].map((widget) => (
        <button key={widget} className={state.widgets.includes(widget) ? 'active' : ''} onClick={() => dispatch({ type: 'TOGGLE_WIDGET', widget })}>
          <Check size={14} /> {widget}
        </button>
      ))}
    </div>
  );
}

function Patients() {
  const { state, dispatch } = useApp();
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(4);
  const debounced = useDebouncedValue(query);
  const filtered = useMemo(() => {
    return state.patients.filter((patient) => {
      const matchesQuery = `${patient.name} ${patient.id} ${patient.condition} ${patient.doctor}`.toLowerCase().includes(debounced.toLowerCase());
      const matchesStatus = status === 'All' || patient.status === status;
      return matchesQuery && matchesStatus;
    });
  }, [state.patients, debounced, status]);

  if (selected) {
    return <PatientEditor patient={selected} onClose={() => setSelected(null)} />;
  }

  return (
    <main className="page page-enter">
      <Toolbar title="Patient Management" subtitle="Search records, manage admissions, prescriptions, and emergency contacts.">
        <button className="primary-btn compact" onClick={() => setSelected(createPatientDraft(state.patients.length + 1))}><Plus size={16} /> Add Patient</button>
      </Toolbar>
      <div className="filters">
        <label className="searchbox"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search patients, condition, doctor..." /></label>
        <select value={status} onChange={(event) => setStatus(event.target.value)}>
          {['All', 'Admitted', 'Critical', 'Observation', 'Outpatient', 'Discharged'].map((item) => <option key={item}>{item}</option>)}
        </select>
      </div>
      <section className="patient-grid">
        {filtered.slice(0, visible).map((patient) => (
          <article className="patient-card" key={patient.id}>
            <div className="avatar">{patient.name.split(' ').map((part) => part[0]).join('')}</div>
            <div>
              <h3>{patient.name}</h3>
              <p>{patient.id} • {patient.age} yrs • {patient.gender}</p>
            </div>
            <Badge value={patient.risk} />
            <p className="condition">{patient.condition}</p>
            <div className="vitals">
              <span>HR {patient.vitals.heart}</span>
              <span>SpO2 {patient.vitals.oxygen}%</span>
              <span>{patient.vitals.temp}°F</span>
            </div>
            <div className="card-actions">
              <button onClick={() => setSelected(patient)}>Profile</button>
              <button onClick={() => dispatch({ type: 'DELETE_PATIENT', id: patient.id })}>Delete</button>
            </div>
          </article>
        ))}
      </section>
      {visible < filtered.length && <button className="load-more" onClick={() => setVisible(visible + 4)}>Load more records</button>}
    </main>
  );
}

function createPatientDraft(number) {
  return {
    id: `PT-${1100 + number}`,
    name: '',
    age: 30,
    gender: 'Female',
    condition: '',
    status: 'Outpatient',
    risk: 'Low',
    doctor: 'Dr. Meera Shah',
    phone: '',
    emergency: '',
    admission: 'N/A',
    discharge: 'N/A',
    vitals: { heart: 78, oxygen: 98, temp: 98.6 },
    history: [],
    prescriptions: [],
  };
}

function PatientEditor({ patient, onClose }) {
  const { state, dispatch } = useApp();
  const [draft, setDraft] = useState(patient);
  const exists = state.patients.some((item) => item.id === patient.id);
  const save = () => {
    dispatch({ type: exists ? 'UPDATE_PATIENT' : 'ADD_PATIENT', patient: draft });
    dispatch({ type: 'NOTIFY', title: `${draft.name || draft.id} record saved`, tone: 'success' });
    onClose();
  };
  return (
    <main className="page page-enter">
      <section className="patient-editor">
        <div className="patient-editor-head">
          <div>
            <p className="eyebrow">{exists ? 'Edit patient record' : 'New patient intake'}</p>
            <h2>Patient Profile</h2>
          </div>
          <button className="ghost-btn compact-action" onClick={onClose}><X size={17} /> Back to Patients</button>
        </div>
        <div className="form-grid">
          <Field label="Name"><input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} /></Field>
          <Field label="Age"><input type="number" value={draft.age} onChange={(event) => setDraft({ ...draft, age: Number(event.target.value) })} /></Field>
          <Field label="Status"><select value={draft.status} onChange={(event) => setDraft({ ...draft, status: event.target.value })}>{['Admitted', 'Critical', 'Observation', 'Outpatient', 'Discharged'].map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Risk"><select value={draft.risk} onChange={(event) => setDraft({ ...draft, risk: event.target.value })}>{['Low', 'Medium', 'High'].map((item) => <option key={item}>{item}</option>)}</select></Field>
          <Field label="Condition"><input value={draft.condition} onChange={(event) => setDraft({ ...draft, condition: event.target.value })} /></Field>
          <Field label="Doctor"><select value={draft.doctor} onChange={(event) => setDraft({ ...draft, doctor: event.target.value })}>{doctors.map((doctor) => <option key={doctor.id}>{doctor.name}</option>)}</select></Field>
          <Field label="Phone"><input value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} /></Field>
          <Field label="Emergency Contact"><input value={draft.emergency} onChange={(event) => setDraft({ ...draft, emergency: event.target.value })} /></Field>
        </div>
        <div className="record-columns">
          <div><h3>Medical History</h3>{draft.history.map((item) => <p key={item}>{item}</p>)}</div>
          <div><h3>Prescriptions</h3>{draft.prescriptions.map((item) => <p key={item}>{item}</p>)}</div>
          <div><h3>Admission Tracking</h3><p>Admission: {draft.admission}</p><p>Discharge: {draft.discharge}</p></div>
        </div>
        <button className="primary-btn" onClick={save}>Save Patient</button>
      </section>
    </main>
  );
}

function Doctors() {
  const [dept, setDept] = useState('All');
  const departments = ['All', ...new Set(doctors.map((doctor) => doctor.dept))];
  const filtered = dept === 'All' ? doctors : doctors.filter((doctor) => doctor.dept === dept);
  return (
    <main className="page page-enter">
      <Toolbar title="Doctor Management" subtitle="Profiles, availability, department allocation, performance, and consultation history." />
      <div className="filters"><select value={dept} onChange={(event) => setDept(event.target.value)}>{departments.map((item) => <option key={item}>{item}</option>)}</select></div>
      <section className="doctor-grid">
        {filtered.map((doctor) => (
          <article className="doctor-card" key={doctor.id}>
            <div className="doctor-top">
              <div className="avatar doctor">{doctor.name.split(' ').slice(-1)[0][0]}</div>
              <Badge value={doctor.status} />
            </div>
            <h3>{doctor.name}</h3>
            <p>{doctor.dept}</p>
            <Progress label="Performance" value={doctor.rating} />
            <div className="slot-row">{doctor.slots.map((slot) => <span key={slot}>{slot}</span>)}</div>
            <ResponsiveTable headers={['Metric', 'Value']} rows={[['Consultations', doctor.consults], ['Follow-ups', Math.round(doctor.consults * 0.38)], ['Avg wait', '18m']]} />
          </article>
        ))}
      </section>
    </main>
  );
}

function Appointments() {
  const { state, dispatch } = useApp();
  const [form, setForm] = useState({ patient: state.patients[0]?.name || '', doctor: doctors[0].name, date: '2026-05-22', time: '09:30', dept: 'Cardiology' });
  const doctor = doctors.find((item) => item.name === form.doctor) || doctors[0];
  const book = (event) => {
    event.preventDefault();
    const appointment = { ...form, id: `AP-${Math.floor(300 + Math.random() * 700)}`, status: 'Pending', dept: doctor.dept };
    dispatch({ type: 'ADD_APPOINTMENT', appointment });
    dispatch({ type: 'NOTIFY', title: `Appointment requested for ${appointment.patient}`, tone: 'info' });
  };
  return (
    <main className="page page-enter">
      <Toolbar title="Appointment Booking" subtitle="Calendar scheduling, approval workflow, time slots, and upcoming appointment controls." />
      <section className="appointment-layout">
        <Panel title="Book Appointment">
          <form onSubmit={book} className="stack-form">
            <Field label="Patient"><select value={form.patient} onChange={(event) => setForm({ ...form, patient: event.target.value })}>{state.patients.map((patient) => <option key={patient.id}>{patient.name}</option>)}</select></Field>
            <Field label="Doctor"><select value={form.doctor} onChange={(event) => setForm({ ...form, doctor: event.target.value, time: doctors.find((doctor) => doctor.name === event.target.value)?.slots[0] || '09:00' })}>{doctors.map((item) => <option key={item.id}>{item.name}</option>)}</select></Field>
            <Field label="Date"><input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} /></Field>
            <Field label="Time Slot"><select value={form.time} onChange={(event) => setForm({ ...form, time: event.target.value })}>{doctor.slots.map((slot) => <option key={slot}>{slot}</option>)}</select></Field>
            <button className="primary-btn">Request Booking</button>
          </form>
        </Panel>
        <Panel title="Scheduler">
          <div className="calendar-widget">
            {Array.from({ length: 30 }, (_, index) => <button key={index} className={[4, 11, 21, 22].includes(index + 1) ? 'busy' : ''}>{index + 1}</button>)}
          </div>
          <div className="appointment-list">
            {state.appointments.map((appointment) => (
              <div className="appointment-item" key={appointment.id}>
                <div><strong>{appointment.patient}</strong><span>{appointment.date} • {appointment.time} • {appointment.doctor}</span></div>
                <Badge value={appointment.status} />
                <button onClick={() => dispatch({ type: 'APPOINTMENT_STATUS', id: appointment.id, status: 'Approved' })}>Approve</button>
              </div>
            ))}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Pharmacy() {
  const medicines = [
    ['Insulin Glargine', 'Cold chain', 82, 'Paid'],
    ['Ceftriaxone 1g', 'Antibiotic', 146, 'Pending'],
    ['Salbutamol Inhaler', 'Respiratory', 58, 'Paid'],
    ['Aspirin 75mg', 'Cardiac', 230, 'Paid'],
  ];
  return (
    <main className="page page-enter">
      <Toolbar title="Pharmacy & Billing" subtitle="Inventory, invoices, payment status, revenue reports, and expense analytics." />
      <section className="dashboard-grid">
        <Panel title="Medicine Inventory" action="Threshold alerts">
          <ResponsiveTable headers={['Medicine', 'Category', 'Stock', 'Billing']} rows={medicines.map((item) => [item[0], item[1], <Progress key={item[0]} value={item[2] / 2.5} />, <Badge key={`${item[0]}-b`} value={item[3]} />])} />
        </Panel>
        <Panel title="Billing Dashboard">
          <div className="invoice-preview">
            <CreditCard size={38} />
            <strong>INV-2026-0522</strong>
            <span>Patient: Dev Patel</span>
            <h3>₹42,850</h3>
            <Badge value="Partially Paid" />
          </div>
        </Panel>
        <Panel title="Revenue Reports">
          <BarChart values={[28, 44, 39, 52, 66, 61]} labels={['OPD', 'IPD', 'ER', 'Lab', 'Rx', 'OT']} />
        </Panel>
        <Panel title="Expense Analytics">
          <div className="expense-list">
            {['Clinical supplies', 'Diagnostics', 'Maintenance', 'Staffing'].map((item, index) => <Progress key={item} label={item} value={[72, 54, 31, 82][index]} />)}
          </div>
        </Panel>
      </section>
    </main>
  );
}

function Analytics() {
  const { state } = useApp();
  const highRisk = state.patients.filter((patient) => patient.risk === 'High');
  return (
    <main className="page page-enter">
      <Toolbar title="AI Health Analytics" subtitle="Health monitoring, disease visualization, risk indicators, alerts, and recommendations." />
      <section className="analytics-grid">
        <Panel title="Health Risk Indicators" action={`${highRisk.length} high`}>
          {state.patients.slice(0, 5).map((patient) => <Progress key={patient.id} label={patient.name} value={patient.risk === 'High' ? 88 : patient.risk === 'Medium' ? 56 : 24} />)}
        </Panel>
        <Panel title="Disease Statistics">
          <BarChart values={[34, 21, 18, 14, 9, 4]} labels={['Card', 'Endo', 'Trauma', 'Pulm', 'Neuro', 'Other']} />
        </Panel>
        <Panel title="Emergency Alerts Dashboard">
          <div className="alert-stack">
            {highRisk.map((patient) => <div key={patient.id}><AlertTriangle size={17} /><span>{patient.name} needs senior review</span></div>)}
          </div>
        </Panel>
        <Panel title="Smart Recommendation Panel">
          <div className="recommendations">
            <p>Prioritize pulmonary patients with SpO2 below 94 for respiratory therapy review.</p>
            <p>Shift two elective appointments away from the 11:00-13:00 emergency congestion window.</p>
            <p>Prepare discharge counseling for stable post-operative patients within 48 hours.</p>
          </div>
        </Panel>
      </section>
      <section className="wide-panel">
        <h2>Recovery Progress Tracking</h2>
        <ResponsiveTable headers={['Patient', 'Recovery', 'Recommendation', 'Next Action']} rows={state.patients.map((patient) => [patient.name, <Progress key={patient.id} value={patient.risk === 'Low' ? 82 : patient.risk === 'Medium' ? 61 : 34} />, patient.condition, patient.risk === 'High' ? 'Escalate' : 'Monitor'])} />
      </section>
    </main>
  );
}

function SettingsPage() {
  const { state } = useApp();
  return (
    <main className="page page-enter">
      <Toolbar title="Session Management" subtitle="Current role, active workspace, and local session controls." />
      <section className="wide-panel">
        <ResponsiveTable
          headers={['Setting', 'Value']}
          rows={[
            ['User', state.user.name],
            ['Role', state.user.role],
            ['Department', state.user.department],
            ['Session', 'Stored in local browser session'],
            ['Security UI', 'Protected routes and role-aware modules enabled'],
          ]}
        />
      </section>
    </main>
  );
}

function Toolbar({ title, subtitle, children }) {
  return (
    <div className="section-head">
      <div><h2>{title}</h2><p>{subtitle}</p></div>
      <div className="toolbar-actions">{children}</div>
    </div>
  );
}

function Progress({ label, value }) {
  return (
    <div className="progress-wrap">
      {label && <div><span>{label}</span><strong>{Math.round(value)}%</strong></div>}
      <div className="progress"><span style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>
    </div>
  );
}

function Badge({ value }) {
  const tone = String(value).toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge ${tone}`}>{value}</span>;
}

function ResponsiveTable({ headers, rows }) {
  return (
    <div className="table-wrap">
      <table>
        <thead><tr>{headers.map((header) => <th key={header}>{header}</th>)}</tr></thead>
        <tbody>{rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td data-label={headers[cellIndex]} key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function SkeletonPage() {
  return <main className="page"><div className="skeleton hero" /><div className="skeleton-grid">{Array.from({ length: 6 }, (_, index) => <div className="skeleton" key={index} />)}</div></main>;
}

const DashboardLazy = lazyPage(Dashboard);
const PatientsLazy = lazyPage(Patients);
const DoctorsLazy = lazyPage(Doctors);
const AppointmentsLazy = lazyPage(Appointments);
const PharmacyLazy = lazyPage(Pharmacy);
const AnalyticsLazy = lazyPage(Analytics);

function App() {
  return (
    <AppProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <Shell />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AppProvider>
  );
}

createRoot(document.getElementById('root')).render(<App />);
