/**
 * Clase Cliente - Representa un cliente del hotel
 */
export class Cliente {
  constructor(nombre, identificacion, contacto) {
    if (!nombre || nombre.trim() === '') throw new Error('El nombre del cliente es obligatorio.');
    if (!identificacion || identificacion.trim() === '') throw new Error('La identificación es obligatoria.');
    if (!contacto || contacto.trim() === '') throw new Error('El contacto (email/teléfono) es obligatorio.');

    // Validación básica de email o teléfono
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const telRegex = /^[0-9\s\-\+\(\)]{7,15}$/;
    if (!emailRegex.test(contacto.trim()) && !telRegex.test(contacto.trim())) {
      throw new Error('El contacto debe ser un email válido o un número de teléfono (7-15 dígitos).');
    }

    this.nombre = nombre.trim();
    this.identificacion = identificacion.trim().toUpperCase();
    this.contacto = contacto.trim();
    this.reservas = []; // historial de IDs de reservas
  }

  agregarReservaId(reservaId) {
    this.reservas.push(reservaId);
  }

  eliminarReservaId(reservaId) {
    this.reservas = this.reservas.filter(id => id !== reservaId);
  }

  toString() {
    return `${this.nombre} | ID: ${this.identificacion} | Contacto: ${this.contacto}`;
  }
}
