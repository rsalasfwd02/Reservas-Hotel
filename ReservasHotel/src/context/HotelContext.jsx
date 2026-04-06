import { createContext, useContext, useReducer } from 'react';
import { Hotel } from '../services/Hotel';
import { Habitacion } from '../services/Habitacion';
import { Cliente } from '../services/Cliente';
import { Reserva } from '../services/Reserva';

// ─── Estado inicial con datos de demostración ───────────────────────────────
const hotel = new Hotel('Hotel Nova', 'Av. Reforma 500, Ciudad de México');

const hab101 = new Habitacion(101, 'simple', 850);
const hab102 = new Habitacion(102, 'simple', 850);
const hab201 = new Habitacion(201, 'doble', 1400);
const hab202 = new Habitacion(202, 'doble', 1400);
const hab301 = new Habitacion(301, 'suite', 2800);
const hab401 = new Habitacion(401, 'presidencial', 5500);

hotel.agregarHabitacion(hab101);
hotel.agregarHabitacion(hab102);
hotel.agregarHabitacion(hab201);
hotel.agregarHabitacion(hab202);
hotel.agregarHabitacion(hab301);
hotel.agregarHabitacion(hab401);

const cliente1 = new Cliente('Ana García', 'GAAN850101', 'ana.garcia@gmail.com');
const cliente2 = new Cliente('Carlos López', 'LOCM920315', '555-234-5678');

const clientes = [cliente1, cliente2];
const reservas = [];

// Reserva de demostración
try {
  const hoy = new Date();
  const entrada = new Date(hoy); entrada.setDate(hoy.getDate() + 2);
  const salida  = new Date(hoy); salida.setDate(hoy.getDate() + 5);
  const res = new Reserva(cliente1, hab201, entrada.toISOString(), salida.toISOString());
  reservas.push(res);
} catch (e) {
  console.error('Demo reservation error:', e);
}

// ─── Contexto ────────────────────────────────────────────────────────────────
const HotelContext = createContext(null);

function reducer(state, action) {
  switch (action.type) {
    case 'SET_STATE':
      return { ...state, ...action.payload };
    default:
      return state;
  }
}

export function HotelProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, {
    hotel,
    clientes,
    reservas,
    notification: null,
  });

  // Helpers para forzar re-render tras mutar objetos OOP
  const refresh = (extra = {}) => dispatch({ type: 'SET_STATE', payload: { ...extra, _ts: Date.now() } });

  const notify = (message, type = 'success') => {
    dispatch({ type: 'SET_STATE', payload: { notification: { message, type } } });
    setTimeout(() => dispatch({ type: 'SET_STATE', payload: { notification: null } }), 3500);
  };

  // ── Habitaciones ──────────────────────────────────────────────────────────
  const agregarHabitacion = (numero, tipo, precio) => {
    const hab = new Habitacion(numero, tipo, precio);
    state.hotel.agregarHabitacion(hab);
    refresh();
    notify(`Habitación #${hab.numero} registrada correctamente.`);
  };

  const eliminarHabitacion = (numero) => {
    const reservaActiva = state.reservas.find(
      r => r.habitacion.numero === numero && r.estado === 'activa'
    );
    if (reservaActiva) throw new Error(`La habitación #${numero} tiene una reserva activa (${reservaActiva.id}).`);
    state.hotel.eliminarHabitacion(numero);
    refresh();
    notify(`Habitación #${numero} eliminada.`, 'info');
  };

  // ── Clientes ──────────────────────────────────────────────────────────────
  const registrarCliente = (nombre, identificacion, contacto) => {
    const existe = state.clientes.find(
      c => c.identificacion === identificacion.trim().toUpperCase()
    );
    if (existe) throw new Error(`Ya existe un cliente con la identificación ${identificacion.toUpperCase()}.`);
    const cliente = new Cliente(nombre, identificacion, contacto);
    state.clientes.push(cliente);
    refresh();
    notify(`Cliente "${cliente.nombre}" registrado correctamente.`);
    return cliente;
  };

  const eliminarCliente = (identificacion) => {
    const idx = state.clientes.findIndex(c => c.identificacion === identificacion);
    if (idx === -1) throw new Error('Cliente no encontrado.');
    const reservaActiva = state.reservas.find(
      r => r.cliente.identificacion === identificacion && r.estado === 'activa'
    );
    if (reservaActiva) throw new Error(`El cliente tiene una reserva activa (${reservaActiva.id}).`);
    state.clientes.splice(idx, 1);
    refresh();
    notify(`Cliente eliminado.`, 'info');
  };

  // ── Reservas ──────────────────────────────────────────────────────────────
  const crearReserva = (clienteId, numeroHab, fechaIngreso, fechaSalida) => {
    const cliente = state.clientes.find(c => c.identificacion === clienteId);
    if (!cliente) throw new Error('Cliente no encontrado.');
    const habitacion = state.hotel.getHabitacion(Number(numeroHab));
    if (!habitacion) throw new Error('Habitación no encontrada.');
    const reserva = new Reserva(cliente, habitacion, fechaIngreso, fechaSalida);
    state.reservas.push(reserva);
    refresh();
    notify(`Reserva ${reserva.id} creada exitosamente.`);
    return reserva;
  };

  const cancelarReserva = (reservaId) => {
    const reserva = state.reservas.find(r => r.id === reservaId);
    if (!reserva) throw new Error('Reserva no encontrada.');
    reserva.cancelar();
    refresh();
    notify(`Reserva ${reservaId} cancelada.`, 'warning');
  };

  const completarReserva = (reservaId) => {
    const reserva = state.reservas.find(r => r.id === reservaId);
    if (!reserva) throw new Error('Reserva no encontrada.');
    reserva.completar();
    refresh();
    notify(`Reserva ${reservaId} marcada como completada.`, 'info');
  };

  return (
    <HotelContext.Provider value={{
      ...state,
      agregarHabitacion,
      eliminarHabitacion,
      registrarCliente,
      eliminarCliente,
      crearReserva,
      cancelarReserva,
      completarReserva,
      notify,
    }}>
      {children}
    </HotelContext.Provider>
  );
}

export const useHotel = () => {
  const ctx = useContext(HotelContext);
  if (!ctx) throw new Error('useHotel debe usarse dentro de HotelProvider.');
  return ctx;
};
