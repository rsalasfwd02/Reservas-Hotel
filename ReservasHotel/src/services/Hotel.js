/**
 * Clase Hotel - Representa el hotel principal del sistema
 */
export class Hotel {
  constructor(nombre, direccion) {
    if (!nombre || nombre.trim() === '') throw new Error('El nombre del hotel es obligatorio.');
    if (!direccion || direccion.trim() === '') throw new Error('La dirección del hotel es obligatoria.');

    this.nombre = nombre.trim();
    this.direccion = direccion.trim();
    this.habitaciones = [];
  }

  agregarHabitacion(habitacion) {
    const existe = this.habitaciones.find(h => h.numero === habitacion.numero);
    if (existe) throw new Error(`Ya existe una habitación con el número ${habitacion.numero}.`);
    this.habitaciones.push(habitacion);
    return this;
  }

  eliminarHabitacion(numero) {
    const idx = this.habitaciones.findIndex(h => h.numero === numero);
    if (idx === -1) throw new Error(`No existe la habitación ${numero}.`);
    this.habitaciones.splice(idx, 1);
    return this;
  }

  getHabitacion(numero) {
    return this.habitaciones.find(h => h.numero === numero) || null;
  }

  getHabitacionesDisponibles() {
    return this.habitaciones.filter(h => h.estado === 'disponible');
  }

  getHabitacionesOcupadas() {
    return this.habitaciones.filter(h => h.estado === 'ocupada');
  }

  getResumen() {
    return {
      nombre: this.nombre,
      direccion: this.direccion,
      totalHabitaciones: this.habitaciones.length,
      disponibles: this.getHabitacionesDisponibles().length,
      ocupadas: this.getHabitacionesOcupadas().length,
    };
  }

  toString() {
    return `Hotel: ${this.nombre} | Dirección: ${this.direccion} | Habitaciones: ${this.habitaciones.length}`;
  }
}
