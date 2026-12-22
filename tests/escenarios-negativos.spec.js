const allure = require('allure-js-commons');
const { test, expect } = require('../fixtures/test');
const { generarUsuario } = require('../utils/dataFactory');
const { PRODUCTOS } = require('../test-data/productos');
const { MENSAJES } = require('../test-data/mensajes');

test.describe('Flujo de compra - escenarios negativos', () => {
  test.beforeEach(async () => {
    await allure.epic('Tienda virtual Demoblaze');
    await allure.feature('Escenarios negativos');
  });

  // Demoblaze no tiene una función de bloqueo de cuentas. El "usuario bloqueado" se valida
  // como un usuario al que el sistema le niega el acceso: credenciales inválidas.
  test('Usuario bloqueado: se rechaza el login con contraseña incorrecta @negativo', async ({
    usuarioRegistrado,
    homePage,
    loginModal,
  }) => {
    await allure.story('Escenario 2: usuario bloqueado');
    await allure.severity('critical');

    const mensaje = await test.step('Intentar iniciar sesión con una contraseña incorrecta', async () => {
      await homePage.abrirLogin();
      return loginModal.iniciarSesionRechazado({
        usuario: usuarioRegistrado.usuario,
        contrasena: `${usuarioRegistrado.contrasena}_incorrecta`,
      });
    });

    await test.step('Validar el mensaje de error y que no hay sesión iniciada', async () => {
      expect(mensaje).toBe(MENSAJES.contrasenaIncorrecta);
      await expect(homePage.saludoUsuario).not.toBeVisible();
      await expect(homePage.enlaceLogin).toBeVisible();
    });
  });

  test('Usuario bloqueado: se rechaza el login de un usuario que no existe @negativo', async ({
    homePage,
    loginModal,
  }) => {
    await allure.story('Escenario 2: usuario bloqueado');
    await allure.severity('normal');

    const usuarioInexistente = generarUsuario();

    const mensaje = await test.step('Intentar iniciar sesión con un usuario no registrado', async () => {
      await homePage.abrir();
      await homePage.abrirLogin();
      return loginModal.iniciarSesionRechazado(usuarioInexistente);
    });

    await test.step('Validar el mensaje de error y que no hay sesión iniciada', async () => {
      expect(mensaje).toBe(MENSAJES.usuarioInexistente);
      await expect(homePage.saludoUsuario).not.toBeVisible();
    });
  });

  test('Registro rechazado cuando el usuario ya existe @negativo @registro', async ({
    usuarioRegistrado,
    homePage,
    signUpModal,
  }) => {
    await allure.story('Registro de usuario');
    await allure.severity('normal');

    const mensaje = await test.step('Intentar registrar otra vez el mismo usuario', async () => {
      await homePage.abrirRegistro();
      return signUpModal.registrar(usuarioRegistrado);
    });

    await test.step('Validar el mensaje de usuario existente', async () => {
      expect(mensaje).toBe(MENSAJES.usuarioExistente);
    });
  });

  test('Compra rechazada cuando el formulario está vacío @negativo', async ({
    homePage,
    productPage,
    cartPage,
    orderModal,
  }) => {
    await allure.story('Formulario de compra');
    await allure.severity('critical');

    await test.step('Agregar un producto al carrito', async () => {
      await homePage.abrir();
      await homePage.filtrarPorCategoria(PRODUCTOS.celular.categoria);
      await homePage.abrirProducto(PRODUCTOS.celular.nombre);
      expect(await productPage.agregarAlCarrito()).toMatch(MENSAJES.productoAgregado);
    });

    const mensaje = await test.step('Intentar comprar sin diligenciar nombre ni tarjeta', async () => {
      await homePage.irAlCarrito();
      await expect(cartPage.filasProductos).toHaveCount(1);
      await cartPage.realizarPedido();
      await expect(orderModal.dialogo).toBeVisible();
      return orderModal.confirmarCompraRechazada();
    });

    await test.step('Validar el mensaje de error y que la compra no se confirmó', async () => {
      expect(mensaje).toBe(MENSAJES.formularioCompraIncompleto);
      await expect(orderModal.tituloConfirmacion).not.toBeVisible();
      await expect(orderModal.dialogo).toBeVisible();
    });
  });
});
