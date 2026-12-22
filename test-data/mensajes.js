/**
 * Mensajes exactos que muestra Demoblaze (alertas nativas y modal de confirmación).
 * Centralizarlos evita textos "mágicos" repetidos dentro de los tests.
 */
const MENSAJES = {
  registroExitoso: 'Sign up successful.',
  usuarioExistente: 'This user already exist.',
  contrasenaIncorrecta: 'Wrong password.',
  usuarioInexistente: 'User does not exist.',
  productoAgregado: /Product added/,
  formularioCompraIncompleto: 'Please fill out Name and Creditcard.',
  compraExitosa: 'Thank you for your purchase!',
  bienvenida: (usuario) => `Welcome ${usuario}`,
};

module.exports = { MENSAJES };
