import { useHotel } from '../context/HotelContext';

export default function Informacion() {
  const { hotel, clientes, reservas } = useHotel();
  const resumen = hotel.getResumen();

  const ingresos = reservas
    .filter(r => r.estado !== 'cancelada')
    .reduce((sum, r) => sum + r.getCostoTotal(), 0);

  const promedioNocheCliente = clientes.length
    ? (reservas
        .filter(r => r.estado !== 'cancelada')
        .reduce((sum, r) => sum + r.getNochesTotales(), 0) / clientes.length
      ).toFixed(1)
    : 0;

  const tipoStats = ['simple','doble','suite','presidencial'].map(tipo => {
    const habs = hotel.habitaciones.filter(h => h.tipo === tipo);
    const ocupadas = habs.filter(h => h.estado === 'ocupada').length;
    return { tipo, total: habs.length, ocupadas, disponibles: habs.length - ocupadas };
  });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Información General</h1>
          <p className="page-sub">Vista completa del estado del hotel y estadísticas</p>
        </div>
      </div>

      <div className="page-body">
        {/* Hotel Info */}
        <div className="card" style={{ marginBottom:'24px' }}>
          <div className="card-title">Datos del Hotel</div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px,1fr))', gap:'16px' }}>
            <InfoRow icon="🏨" label="Nombre" value={hotel.nombre}/>
            <InfoRow icon="📍" label="Dirección" value={hotel.direccion}/>
            <InfoRow icon="🛏️" label="Total Habitaciones" value={resumen.totalHabitaciones}/>
            <InfoRow icon="✅" label="Disponibles" value={resumen.disponibles}/>
            <InfoRow icon="🚫" label="Ocupadas" value={resumen.ocupadas}/>
            <InfoRow icon="👥" label="Clientes Registrados" value={clientes.length}/>
            <InfoRow icon="📋" label="Total Reservas" value={reservas.length}/>
            <InfoRow icon="💰" label="Ingresos Estimados" value={`$${ingresos.toLocaleString('en-US')} USD`}/>
            <InfoRow icon="🌙" label="Prom. Noches/Cliente" value={promedioNocheCliente}/>
          </div>
        </div>

        {/* Por tipo */}
        <div className="card" style={{ marginBottom:'24px' }}>
          <div className="card-title">Habitaciones por Tipo</div>
          {tipoStats.every(t => t.total === 0) ? (
            <p style={{ color:'var(--clr-text-muted)', fontSize:'0.875rem' }}>No hay habitaciones registradas aún.</p>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Tipo</th>
                    <th>Total</th>
                    <th>Disponibles</th>
                    <th>Ocupadas</th>
                    <th>Ocupación %</th>
                  </tr>
                </thead>
                <tbody>
                  {tipoStats.filter(t => t.total > 0).map(t => (
                    <tr key={t.tipo}>
                      <td><span className={`badge badge-${t.tipo}`}>{t.tipo}</span></td>
                      <td className="bold">{t.total}</td>
                      <td style={{color:'var(--clr-emerald)'}}>{t.disponibles}</td>
                      <td style={{color:'var(--clr-rose)'}}>{t.ocupadas}</td>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                          <div style={{ flex:1, height:'6px', background:'rgba(255,255,255,0.07)', borderRadius:'99px', overflow:'hidden', minWidth:'80px' }}>
                            <div style={{
                              height:'100%',
                              width:`${t.total ? Math.round(t.ocupadas/t.total*100) : 0}%`,
                              background:'linear-gradient(90deg, var(--clr-gold-dk), var(--clr-gold))',
                              borderRadius:'99px', transition:'width 0.6s ease'
                            }}/>
                          </div>
                          <span style={{fontSize:'0.78rem',color:'var(--clr-text-muted)'}}>
                            {t.total ? Math.round(t.ocupadas/t.total*100) : 0}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Clientes con sus reservas */}
        <div className="card">
          <div className="card-title">Historial por Cliente</div>
          {clientes.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <p>No hay clientes registrados.</p>
            </div>
          ) : (
            clientes.map(c => {
              const resCliente = reservas.filter(r => r.cliente.identificacion === c.identificacion);
              return (
                <div key={c.identificacion} style={{
                  background:'rgba(255,255,255,0.02)',
                  border:'1px solid var(--clr-border)',
                  borderRadius:'var(--radius-md)',
                  padding:'18px',
                  marginBottom:'14px',
                }}>
                  <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:'8px', marginBottom:'12px' }}>
                    <div>
                      <div style={{ fontWeight:600, color:'var(--clr-text)' }}>{c.nombre}</div>
                      <div style={{ fontSize:'0.78rem', color:'var(--clr-text-muted)' }}>
                        ID: {c.identificacion} · {c.contacto}
                      </div>
                    </div>
                    <div style={{ display:'flex', gap:'8px' }}>
                      <span className="badge badge-activa">{resCliente.filter(r=>r.estado==='activa').length} activa(s)</span>
                      <span style={{ fontSize:'0.78rem', color:'var(--clr-text-dim)' }}>{resCliente.length} total</span>
                    </div>
                  </div>

                  {resCliente.length === 0 ? (
                    <p style={{ fontSize:'0.8rem', color:'var(--clr-text-dim)' }}>Sin reservas.</p>
                  ) : (
                    <div className="table-wrap">
                      <table className="table" style={{ fontSize:'0.8rem' }}>
                        <thead>
                          <tr>
                            <th>Reserva</th>
                            <th>Habitación</th>
                            <th>Ingreso</th>
                            <th>Salida</th>
                            <th>Noches</th>
                            <th>Costo</th>
                            <th>Estado</th>
                          </tr>
                        </thead>
                        <tbody>
                          {resCliente.map(r => (
                            <tr key={r.id}>
                              <td style={{color:'var(--clr-sky)'}}>{r.id}</td>
                              <td>#{r.habitacion.numero}</td>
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
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div style={{
      background:'rgba(255,255,255,0.025)',
      border:'1px solid var(--clr-border)',
      borderRadius:'var(--radius-md)',
      padding:'16px',
    }}>
      <div style={{ fontSize:'1.2rem', marginBottom:'6px' }}>{icon}</div>
      <div style={{ fontSize:'0.72rem', color:'var(--clr-text-dim)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:'4px' }}>
        {label}
      </div>
      <div style={{ fontWeight:700, fontSize:'0.95rem', color:'var(--clr-text)' }}>{value}</div>
    </div>
  );
}
