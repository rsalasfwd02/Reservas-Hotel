import { useHotel } from '../context/HotelContext';

export default function Dashboard({ onNavigate }) {
  const { hotel, clientes, reservas } = useHotel();
  const resumen = hotel.getResumen();
  const activas    = reservas.filter(r => r.estado === 'activa').length;
  const canceladas = reservas.filter(r => r.estado === 'cancelada').length;
  const completadas= reservas.filter(r => r.estado === 'completada').length;
  const pct = resumen.totalHabitaciones
    ? Math.round((resumen.ocupadas / resumen.totalHabitaciones) * 100)
    : 0;
  const revenue = reservas
    .filter(r => r.estado !== 'cancelada')
    .reduce((sum, r) => sum + r.getCostoTotal(), 0);

  // SVG ring maths
  const R = 38, C = 2 * Math.PI * R;
  const offset = C - (pct / 100) * C;

  const recentReservas = [...reservas].reverse().slice(0, 5);

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Panel General</h1>
          <p className="page-sub">Resumen en tiempo real — {resumen.nombre}</p>
        </div>
      </div>

      <div className="page-body">
        {/* Hero */}
        <div className="dashboard-hero">
          <div>
            <div className="hero-title">🏨 {hotel.nombre}</div>
            <div className="hero-sub">📍 {hotel.direccion}</div>
            <div className="hero-sub mt-sm">
              {resumen.ocupadas} habitaciones ocupadas · {resumen.disponibles} disponibles
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:'24px' }}>
            <div className="occupancy-ring">
              <svg width="100" height="100" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="10"/>
                <circle
                  cx="50" cy="50" r={R} fill="none"
                  stroke="url(#goldGrad)" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={offset}
                  style={{ transition: 'stroke-dashoffset 0.6s ease' }}
                />
                <defs>
                  <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9a7a2e"/>
                    <stop offset="100%" stopColor="#e8c97a"/>
                  </linearGradient>
                </defs>
              </svg>
              <div className="ring-label">
                <span className="ring-pct">{pct}%</span>
                <span className="ring-txt">Ocupación</span>
              </div>
            </div>
            <div className="hero-cta-block">
              <button className="btn btn-primary" onClick={() => onNavigate('reservas')}>
                ＋ Nueva Reserva
              </button>
              <span style={{ fontSize:'0.75rem', color:'var(--clr-text-muted)' }}>
                ${revenue.toLocaleString('en-US')} USD en reservas
              </span>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon gold">🛏️</div>
            <div>
              <div className="stat-value">{resumen.totalHabitaciones}</div>
              <div className="stat-label">Total Habitaciones</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon emerald">✅</div>
            <div>
              <div className="stat-value">{resumen.disponibles}</div>
              <div className="stat-label">Disponibles</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon rose">🚫</div>
            <div>
              <div className="stat-value">{resumen.ocupadas}</div>
              <div className="stat-label">Ocupadas</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon sky">👤</div>
            <div>
              <div className="stat-value">{clientes.length}</div>
              <div className="stat-label">Clientes Registrados</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon violet">📋</div>
            <div>
              <div className="stat-value">{activas}</div>
              <div className="stat-label">Reservas Activas</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon gold">💰</div>
            <div>
              <div className="stat-value">${(revenue/1000).toFixed(1)}k</div>
              <div className="stat-label">Ingresos USD</div>
            </div>
          </div>
        </div>

        {/* Actividad reciente */}
        <div className="card">
          <div className="card-title">Actividad Reciente</div>
          {recentReservas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📭</div>
              <p>Aún no hay reservas registradas.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID Reserva</th>
                    <th>Cliente</th>
                    <th>Habitación</th>
                    <th>Ingreso</th>
                    <th>Salida</th>
                    <th>Noches</th>
                    <th>Total</th>
                    <th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReservas.map(r => (
                    <tr key={r.id}>
                      <td className="bold">{r.id}</td>
                      <td>{r.cliente.nombre}</td>
                      <td>#{r.habitacion.numero} ({r.habitacion.tipo})</td>
                      <td>{r.fechaIngreso.toLocaleDateString('es-MX')}</td>
                      <td>{r.fechaSalida.toLocaleDateString('es-MX')}</td>
                      <td>{r.getNochesTotales()}</td>
                      <td>${r.getCostoTotal().toLocaleString('en-US')}</td>
                      <td><span className={`badge badge-${r.estado}`}>{r.estado}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
