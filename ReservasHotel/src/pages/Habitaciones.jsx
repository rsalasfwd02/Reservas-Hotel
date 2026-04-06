import { useState } from 'react';
import { useHotel } from '../context/HotelContext';
import { Habitacion } from '../services/Habitacion';

export default function Habitaciones() {
  const { hotel, reservas, agregarHabitacion, eliminarHabitacion } = useHotel();
  const [form, setForm] = useState({ numero: '', tipo: 'simple', precio: '' });
  const [error, setError] = useState('');
  const [filtro, setFiltro] = useState('todos');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    try {
      agregarHabitacion(form.numero, form.tipo, form.precio);
      setForm({ numero: '', tipo: 'simple', precio: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = (numero) => {
    if (!window.confirm(`¿Eliminar la habitación #${numero}?`)) return;
    setError('');
    try {
      eliminarHabitacion(numero);
    } catch (err) {
      setError(err.message);
    }
  };

  const habitacionesFiltradas = hotel.habitaciones.filter(h => {
    if (filtro === 'todos') return true;
    return h.estado === filtro || h.tipo === filtro;
  });

  const getReservaActiva = (numero) =>
    reservas.find(r => r.habitacion.numero === numero && r.estado === 'activa');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Habitaciones</h1>
          <p className="page-sub">Gestión del inventario de habitaciones del hotel</p>
        </div>
        <div style={{ display:'flex', gap:'8px', flexWrap:'wrap' }}>
          {['todos','disponible','ocupada',...Habitacion.TIPOS].map(f => (
            <button
              key={f}
              className={`btn btn-sm ${filtro === f ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => setFiltro(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="page-body">
        {/* Formulario */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-title">Registrar Nueva Habitación</div>
          {error && <div className="alert-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Número</label>
                <input
                  className="form-control"
                  type="number"
                  name="numero"
                  value={form.numero}
                  onChange={handleChange}
                  placeholder="ej. 301"
                  min="1"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Tipo</label>
                <select className="form-control" name="tipo" value={form.tipo} onChange={handleChange}>
                  {Habitacion.TIPOS.map(t => (
                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Precio por Noche (USD)</label>
                <input
                  className="form-control"
                  type="number"
                  name="precio"
                  value={form.precio}
                  onChange={handleChange}
                  placeholder="ej. 1500"
                  min="1"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">＋ Registrar Habitación</button>
                <button type="button" className="btn btn-outline" onClick={() => { setForm({ numero:'', tipo:'simple', precio:'' }); setError(''); }}>
                  Limpiar
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Tabla */}
        <div className="card">
          <div className="card-title">
            Inventario ({habitacionesFiltradas.length} habitación{habitacionesFiltradas.length !== 1 ? 'es' : ''})
          </div>
          {habitacionesFiltradas.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🚪</div>
              <p>No hay habitaciones que mostrar.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Número</th>
                    <th>Tipo</th>
                    <th>Precio/Noche</th>
                    <th>Estado</th>
                    <th>Reserva Activa</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {habitacionesFiltradas.map(h => {
                    const res = getReservaActiva(h.numero);
                    return (
                      <tr key={h.numero}>
                        <td className="bold">#{h.numero}</td>
                        <td><span className={`badge badge-${h.tipo}`}>{h.tipo}</span></td>
                        <td>${h.precio.toLocaleString('en-US')}</td>
                        <td><span className={`badge badge-${h.estado}`}>{h.estado}</span></td>
                        <td>{res ? <span style={{ color:'var(--clr-sky)', fontSize:'0.8rem' }}>{res.id}</span> : <span style={{color:'var(--clr-text-dim)'}}>—</span>}</td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleEliminar(h.numero)}
                            disabled={h.estado === 'ocupada'}
                            title={h.estado === 'ocupada' ? 'No se puede eliminar: está ocupada' : ''}
                          >
                            🗑️ Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
