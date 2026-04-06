import { useState } from 'react';
import { HotelProvider, useHotel } from './context/HotelContext';
import Dashboard    from './pages/Dashboard';
import Habitaciones from './pages/Habitaciones';
import Clientes     from './pages/Clientes';
import Reservas     from './pages/Reservas';
import Informacion  from './pages/Informacion';
import './index.css';

const PAGES = [
  { id: 'dashboard',    label: 'Panel General',  icon: '📊', section:'SISTEMA' },
  { id: 'habitaciones', label: 'Habitaciones',   icon: '🛏️', section:'GESTIÓN' },
  { id: 'clientes',     label: 'Clientes',       icon: '👤', section:'GESTIÓN' },
  { id: 'reservas',     label: 'Reservas',       icon: '📋', section:'GESTIÓN' },
  { id: 'informacion',  label: 'Información',    icon: '📈', section:'REPORTES' },
];

function AppInner() {
  const [page, setPage] = useState('dashboard');
  const { hotel, clientes, reservas, notification } = useHotel();

  const activas     = reservas.filter(r => r.estado === 'activa').length;
  const disponibles = hotel.getHabitacionesDisponibles().length;

  const PageComponent = { dashboard: Dashboard, habitaciones: Habitaciones, clientes: Clientes, reservas: Reservas, informacion: Informacion }[page];

  // group nav items by section
  const sections = [...new Set(PAGES.map(p => p.section))];

  return (
    <div className="app-layout">
      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div className="sidebar-brand">
          <div className="brand-icon">🏨</div>
          <div>
            <div className="brand-name">Hotel Manager</div>
            <div className="brand-sub">Sistema de Reservas</div>
          </div>
        </div>

        {sections.map(sec => (
          <div key={sec}>
            <div className="nav-section-title">{sec}</div>
            {PAGES.filter(p => p.section === sec).map(p => (
              <button
                key={p.id}
                className={`nav-item${page === p.id ? ' active' : ''}`}
                onClick={() => setPage(p.id)}
              >
                <span className="nav-icon">{p.icon}</span>
                {p.label}
                {p.id === 'reservas'    && activas > 0         && <span className="nav-badge">{activas}</span>}
                {p.id === 'habitaciones' && disponibles > 0    && <span className="nav-badge" style={{background:'rgba(16,185,129,0.15)', color:'var(--clr-emerald)'}}>{disponibles}</span>}
                {p.id === 'clientes'    && clientes.length > 0 && <span className="nav-badge" style={{background:'rgba(56,189,248,0.1)', color:'var(--clr-sky)'}}>{clientes.length}</span>}
              </button>
            ))}
          </div>
        ))}

        <div className="sidebar-footer">
          <div className="hotel-info-mini">
            <div className="hotel-name">{hotel.nombre}</div>
            <div className="hotel-addr">📍 {hotel.direccion}</div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="main-content">
        <PageComponent onNavigate={setPage} />
      </main>

      {/* ── Toast ── */}
      {notification && (
        <div className={`toast toast-${notification.type}`}>
          {notification.type === 'success' ? '✅' :
           notification.type === 'warning' ? '⚠️' :
           notification.type === 'error'   ? '❌' : 'ℹ️'}
          {notification.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <HotelProvider>
      <AppInner />
    </HotelProvider>
  );
}
