import { useState } from 'react';
import { useHotel } from '../context/HotelContext';

export default function Reservas() {
  const { hotel, clientes, reservas, crearReserva, cancelarReserva, completarReserva, registrarCliente } = useHotel();
  const [form, setForm] = useState({ clienteNombre: '', clienteId: '', clienteContacto: '', habitacionNum: '', fechaIngreso: '', fechaSalida: '' });
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todas');
  const [detalle, setDetalle] = useState(null);

  const today = new Date().toISOString().split('T')[0];

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  // Detectar si el cliente ya existe por nombre
  const clienteExistente = clientes.find(
    c => c.nombre.toLowerCase() === form.clienteNombre.trim().toLowerCase()
  );

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    try {
      let clienteId;
      if (clienteExistente) {
        // Cliente ya registrado → usar directamente
        clienteId = clienteExistente.identificacion;
      } else {
        // Cliente nuevo → registrar automáticamente antes de reservar
        const nuevo = registrarCliente(
          form.clienteNombre.trim(),
          form.clienteId.trim(),
          form.clienteContacto.trim()
        );
        clienteId = nuevo.identificacion;
      }
      crearReserva(clienteId, form.habitacionNum, form.fechaIngreso, form.fechaSalida);
      setForm({ clienteNombre: '', clienteId: '', clienteContacto: '', habitacionNum: '', fechaIngreso: '', fechaSalida: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCancelar = (id) => {
    if (!window.confirm(`¿Cancelar la reserva ${id}?`)) return;
    setError('');
    try {
      cancelarReserva(id);
      if (detalle?.id === id) setDetalle(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompletar = (id) => {
    if (!window.confirm(`¿Marcar como completada la reserva ${id}?`)) return;
    setError('');
    try {
      completarReserva(id);
      if (detalle?.id === id) setDetalle(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const disponibles = hotel.getHabitacionesDisponibles();

  const reservasFiltradas = reservas.filter(r => {
    if (filtro === 'todas') return true;
    return r.estado === filtro;
  }).slice().reverse();

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Reservas</h1>
          <p className="page-sub">Crear, consultar y gestionar reservas de habitaciones</p>
        </div>
      </div>

      <div className="page-body">
        {/* Formulario */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-title">Nueva Reserva</div>
          {error && <div className="alert-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Nombre del Cliente</label>
                <input
                  className="form-control"
                  type="text"
                  name="clienteNombre"
                  value={form.clienteNombre}
                  onChange={handleChange}
                  placeholder="Escribe el nombre del cliente..."
                  list="clientes-datalist"
                  autoComplete="off"
                  required
                />
                <datalist id="clientes-datalist">
                  {clientes.map(c => (
                    <option key={c.identificacion} value={c.nombre}>
                      {c.identificacion}
                    </option>
                  ))}
                </datalist>
              </div>
              <div className="form-group">
                <label className="form-label">Identificación / Cédula</label>
                <input
                  className="form-control"
                  type="text"
                  name="clienteId"
                  value={form.clienteId}
                  onChange={handleChange}
                  placeholder="ej. DNI-12345"
                  required={!clienteExistente}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contacto (Email o Teléfono)</label>
                <input
                  className="form-control"
                  type="text"
                  name="clienteContacto"
                  value={form.clienteContacto}
                  onChange={handleChange}
                  placeholder="ej. correo@email.com o 555-1234"
                  required={!clienteExistente}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Habitación Disponible</label>
                <select className="form-control" name="habitacionNum" value={form.habitacionNum} onChange={handleChange} required>
                  <option value="">— Seleccionar habitación —</option>
                  {disponibles.map(h => (
                    <option key={h.numero} value={h.numero}>
                      #{h.numero} · {h.tipo} · ${h.precio.toLocaleString('en-US')}/noche
                    </option>
                  ))}
                </select>
                {disponibles.length === 0 && (
                  <small style={{ color:'var(--clr-rose)', fontSize:'0.75rem' }}>
                    ⚠️ No hay habitaciones disponibles en este momento.
                  </small>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de Ingreso</label>
                <input
                  className="form-control"
                  type="date"
                  name="fechaIngreso"
                  value={form.fechaIngreso}
                  onChange={handleChange}
                  min={today}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Fecha de Salida</label>
                <input
                  className="form-control"
                  type="date"
                  name="fechaSalida"
                  value={form.fechaSalida}
                  onChange={handleChange}
                  min={form.fechaIngreso || today}
                  required
                />
              </div>

              {/* Preview costo */}
              {form.habitacionNum && form.fechaIngreso && form.fechaSalida && (() => {
                const h = hotel.getHabitacion(Number(form.habitacionNum));
                const noches = Math.ceil((new Date(form.fechaSalida) - new Date(form.fechaIngreso)) / 86400000);
                if (!h || noches <= 0) return null;
                return (
                  <div style={{
                    gridColumn:'1/-1', background:'rgba(201,168,76,0.07)',
                    border:'1px solid rgba(201,168,76,0.2)', borderRadius:'10px', padding:'14px 18px',
                    display:'flex', gap:'28px', alignItems:'center', flexWrap:'wrap'
                  }}>
                    <span style={{ color:'var(--clr-text-muted)', fontSize:'0.85rem' }}>
                      💡 <strong style={{color:'var(--clr-gold-lt)'}}>Vista previa:</strong>&nbsp;
                      {noches} noche{noches>1?'s':''} × ${h.precio.toLocaleString('en-US')} =&nbsp;
                      <strong style={{color:'var(--clr-gold-lt)'}}>
                        ${(h.precio*noches).toLocaleString('en-US')} USD
                      </strong>
                    </span>
                  </div>
                );
              })()}

              <div className="form-actions">
                <button type="submit" className="btn btn-primary" disabled={disponibles.length === 0}>
                  📋 Crear Reserva
                </button>
                <button type="button" className="btn btn-outline" onClick={() => { setForm({ clienteNombre:'', habitacionNum:'', fechaIngreso:'', fechaSalida:'' }); setError(''); }}>
                  Limpiar
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Filtros */}
        <div style={{ display:'flex', gap:'8px', marginBottom:'16px', flexWrap:'wrap' }}>
          {['todas','activa','cancelada','completada'].map(f => (
            <button
              key={f}
              className={`btn btn-sm ${filtro === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFiltro(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              <span className="nav-badge" style={{ marginLeft:'6px', background:'rgba(255,255,255,0.06)', color:'var(--clr-text-muted)' }}>
                {f === 'todas' ? reservas.length : reservas.filter(r=>r.estado===f).length}
              </span>
            </button>
          ))}
        </div>

        {/* Tabla */}
        <div className="card">
          <div className="card-title">Listado de Reservas</div>
          {reservasFiltradas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <p>No hay reservas en esta categoría.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Cliente</th>
                    <th>Habitación</th>
                    <th>Ingreso</th>
                    <th>Salida</th>
                    <th>Noches</th>
                    <th>Total USD</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {reservasFiltradas.map(r => (
                    <tr key={r.id}>
                      <td className="bold" style={{ color:'var(--clr-sky)' }}>{r.id}</td>
                      <td>{r.cliente.nombre}</td>
                      <td>#{r.habitacion.numero} <span className={`badge badge-${r.habitacion.tipo}`} style={{fontSize:'0.65rem'}}>{r.habitacion.tipo}</span></td>
                      <td>{r.fechaIngreso.toLocaleDateString('es-MX')}</td>
                      <td>{r.fechaSalida.toLocaleDateString('es-MX')}</td>
                      <td>{r.getNochesTotales()}</td>
                      <td className="bold">${r.getCostoTotal().toLocaleString('en-US')}</td>
                      <td><span className={`badge badge-${r.estado}`}>{r.estado}</span></td>
                      <td>
                        <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                          {r.estado === 'activa' && (
                            <>
                              <button className="btn btn-sm btn-success" onClick={() => handleCompletar(r.id)}>✓ Completar</button>
                              <button className="btn btn-sm btn-danger" onClick={() => handleCancelar(r.id)}>✕ Cancelar</button>
                            </>
                          )}
                          {r.estado !== 'activa' && (
                            <span style={{ color:'var(--clr-text-dim)', fontSize:'0.78rem' }}>Sin acciones</span>
                          )}
                        </div>
                      </td>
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
