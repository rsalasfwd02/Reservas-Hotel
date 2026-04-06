import { useState } from 'react';
import { useHotel } from '../context/HotelContext';

export default function Clientes() {
  const { clientes, reservas, registrarCliente, eliminarCliente } = useHotel();
  const [form, setForm] = useState({ nombre: '', identificacion: '', contacto: '' });
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = e => {
    e.preventDefault();
    setError('');
    try {
      registrarCliente(form.nombre, form.identificacion, form.contacto);
      setForm({ nombre: '', identificacion: '', contacto: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleEliminar = (identificacion) => {
    if (!window.confirm(`¿Eliminar al cliente con ID ${identificacion}?`)) return;
    setError('');
    try {
      eliminarCliente(identificacion);
    } catch (err) {
      setError(err.message);
    }
  };

  const getReservasCliente = (id) =>
    reservas.filter(r => r.cliente.identificacion === id);

  const clientesFiltrados = clientes.filter(c =>
    search === '' ||
    c.nombre.toLowerCase().includes(search.toLowerCase()) ||
    c.identificacion.includes(search.toUpperCase())
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Clientes</h1>
          <p className="page-sub">Registro y gestión de clientes del hotel</p>
        </div>
      </div>

      <div className="page-body">
        {/* Formulario */}
        <div className="card" style={{ marginBottom: '24px' }}>
          <div className="card-title">Registrar Nuevo Cliente</div>
          {error && <div className="alert-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Nombre Completo</label>
                <input
                  className="form-control"
                  name="nombre"
                  value={form.nombre}
                  onChange={handleChange}
                  placeholder="ej. María González"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Identificación / Cédula</label>
                <input
                  className="form-control"
                  name="identificacion"
                  value={form.identificacion}
                  onChange={handleChange}
                  placeholder="ej. GONM950520 o DNI-12345"
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Contacto (Email o Teléfono)</label>
                <input
                  className="form-control"
                  name="contacto"
                  value={form.contacto}
                  onChange={handleChange}
                  placeholder="ej. maria@email.com o 555-1234"
                  required
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">＋ Registrar Cliente</button>
                <button type="button" className="btn btn-outline" onClick={() => { setForm({ nombre:'', identificacion:'', contacto:'' }); setError(''); }}>
                  Limpiar
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Búsqueda y tabla */}
        <div className="card">
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'20px', flexWrap:'wrap', gap:'12px' }}>
            <div className="card-title" style={{ marginBottom:0 }}>
              Directorio de Clientes ({clientesFiltrados.length})
            </div>
            <input
              className="form-control"
              style={{ maxWidth: '260px' }}
              placeholder="🔍 Buscar por nombre o ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>

          {clientesFiltrados.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <p>{search ? 'No se encontraron clientes con ese criterio.' : 'Aún no hay clientes registrados.'}</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Identificación</th>
                    <th>Contacto</th>
                    <th>Reservas</th>
                    <th>Activas</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {clientesFiltrados.map(c => {
                    const res = getReservasCliente(c.identificacion);
                    const activas = res.filter(r => r.estado === 'activa').length;
                    return (
                      <tr key={c.identificacion}>
                        <td className="bold">{c.nombre}</td>
                        <td><code style={{ color:'var(--clr-sky)', fontSize:'0.8rem' }}>{c.identificacion}</code></td>
                        <td>{c.contacto}</td>
                        <td>{res.length}</td>
                        <td>
                          {activas > 0
                            ? <span className="badge badge-activa">{activas} activa{activas>1?'s':''}</span>
                            : <span style={{ color:'var(--clr-text-dim)' }}>—</span>
                          }
                        </td>
                        <td>
                          <button
                            className="btn btn-sm btn-danger"
                            onClick={() => handleEliminar(c.identificacion)}
                            disabled={activas > 0}
                            title={activas > 0 ? 'Tiene reservas activas' : ''}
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
