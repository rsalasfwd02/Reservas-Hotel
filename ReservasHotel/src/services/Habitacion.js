/**
 * Clase Habitacion - Representa una habitación del hotel
 * Estados posibles: 'disponible' | 'ocupada'
 * Tipos posibles: 'simple' | 'doble' | 'suite' | 'presidencial'
 */
export class Habitacion {
  static TIPOS = ['simple', 'doble', 'suite', 'presidencial'];
  static ESTADOS = ['disponible', 'ocupada'];

  constructor(numero, tipo, precio) {
    if (!numero || isNaN(numero) || Number(numero) <= 0)
      throw new Error('El número de habitación debe ser un entero positivo.');
    if (!Habitacion.TIPOS.includes(tipo))
      throw new Error(`Tipo inválido. Opciones: ${Habitacion.TIPOS.join(', ')}.`);
    if (!precio || isNaN(precio) || Number(precio) <= 0)
      throw new Error('El precio debe ser un número positivo.');

    this.numero = Number(numero);
    this.tipo = tipo;
    this.precio = Number(precio);
    this.estado = 'disponible';
  }

  estaDisponible() {
    return this.estado === 'disponible';
  }

  ocupar() {
    if (!this.estaDisponible()) throw new Error(`La habitación ${this.numero} ya está ocupada.`);
    this.estado = 'ocupada';
    return this;
  }

  liberar() {
    this.estado = 'disponible';
    return this;
  }

  getPrecioTotal(noches) {
    if (!noches || isNaN(noches) || noches <= 0) throw new Error('Las noches deben ser mayor a 0.');
    return this.precio * noches;
  }

  toString() {
    return `Hab. #${this.numero} | ${this.tipo} | $${this.precio}/noche | ${this.estado}`;
  }
}
