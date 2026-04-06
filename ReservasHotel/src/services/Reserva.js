/**
 * Clase Reserva - Representa una reserva del hotel
 * Estados: 'activa' | 'cancelada' | 'completada'
 */
export class Reserva {
  static contadorId = 1;

  constructor(cliente, habitacion, fechaIngreso, fechaSalida) {
    if (!cliente) throw new Error('El cliente es obligatorio.');
    if (!habitacion) throw new Error('La habitación es obligatoria.');

    const entrada = new Date(fechaIngreso);
    const salida  = new Date(fechaSalida);
    const hoy     = new Date();
    hoy.setHours(0, 0, 0, 0);

    if (isNaN(entrada.getTime())) throw new Error('La fecha de ingreso no es válida.');
    if (isNaN(salida.getTime()))  throw new Error('La fecha de salida no es válida.');
    if (entrada < hoy)            throw new Error('La fecha de ingreso no puede ser en el pasado.');
    if (salida <= entrada)        throw new Error('La fecha de salida debe ser posterior a la de ingreso.');

    if (!habitacion.estaDisponible()) {
      throw new Error(`La habitación ${habitacion.numero} está actualmente ocupada y no puede reservarse.`);
    }

    this.id          = `RES-${String(Reserva.contadorId++).padStart(4, '0')}`;
    this.cliente     = cliente;
    this.habitacion  = habitacion;
    this.fechaIngreso = entrada;
    this.fechaSalida  = salida;
    this.estado      = 'activa';
    this.fechaCreacion = new Date();

    // Cambiar estado de la habitación
    habitacion.ocupar();
    // Registrar en cliente
    cliente.agregarReservaId(this.id);
  }

  getNochesTotales() {
    const diff = this.fechaSalida - this.fechaIngreso;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  getCostoTotal() {
    return this.habitacion.precio * this.getNochesTotales();
  }

  cancelar() {
    if (this.estado !== 'activa') throw new Error(`La reserva ${this.id} no está activa y no puede cancelarse.`);
    this.estado = 'cancelada';
    this.habitacion.liberar();
    return this;
  }

  completar() {
    if (this.estado !== 'activa') throw new Error(`La reserva ${this.id} no está activa.`);
    this.estado = 'completada';
    this.habitacion.liberar();
    return this;
  }

  toString() {
    return `${this.id} | ${this.cliente.nombre} | Hab. ${this.habitacion.numero} | ${this.fechaIngreso.toLocaleDateString()} → ${this.fechaSalida.toLocaleDateString()} | ${this.estado}`;
  }
}
