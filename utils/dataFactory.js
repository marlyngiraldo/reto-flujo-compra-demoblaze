const { faker } = require('@faker-js/faker');

/**
 * Genera un usuario aleatorio y único.
 *
 * Unicidad: combina un nombre de Faker con la marca de tiempo en base 36 y 4 caracteres
 * aleatorios. Dos ejecuciones (incluso en paralelo, en el mismo milisegundo) solo coinciden
 * si además coinciden los 4 caracteres aleatorios: 1 entre ~1,7 millones. Por eso la suite
 * puede ejecutarse 100 veces o más sin fallar con "This user already exist.".
 */
function generarUsuario() {
  const base = faker.internet
    .username()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .slice(0, 10);
  const sufijoUnico = `${Date.now().toString(36)}${faker.string.alphanumeric({ length: 4, casing: 'lower' })}`;

  return {
    usuario: `qa_${base}_${sufijoUnico}`,
    contrasena: faker.internet.password({ length: 12, pattern: /[A-Za-z0-9]/ }),
  };
}

/** Genera datos aleatorios para el formulario de compra (Place order). */
function generarDatosCompra() {
  return {
    nombre: faker.person.fullName(),
    pais: faker.location.country(),
    ciudad: faker.location.city(),
    tarjeta: faker.finance.creditCardNumber({ issuer: 'visa' }).replace(/\D/g, ''),
    mes: String(faker.number.int({ min: 1, max: 12 })),
    anio: String(faker.number.int({ min: 2027, max: 2032 })),
  };
}

module.exports = { generarUsuario, generarDatosCompra };
