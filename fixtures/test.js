const base = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');
const { SignUpModal } = require('../pages/SignUpModal');
const { LoginModal } = require('../pages/LoginModal');
const { ProductPage } = require('../pages/ProductPage');
const { CartPage } = require('../pages/CartPage');
const { OrderModal } = require('../pages/OrderModal');
const { generarUsuario } = require('../utils/dataFactory');
const { MENSAJES } = require('../test-data/mensajes');

/**
 * Fixtures personalizadas: cada test recibe los Page Objects ya construidos
 * y, si lo necesita, un usuario registrado como precondición.
 */
const test = base.test.extend({
  homePage: async ({ page }, use) => use(new HomePage(page)),
  signUpModal: async ({ page }, use) => use(new SignUpModal(page)),
  loginModal: async ({ page }, use) => use(new LoginModal(page)),
  productPage: async ({ page }, use) => use(new ProductPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  orderModal: async ({ page }, use) => use(new OrderModal(page)),

  /** Precondición: un usuario nuevo con datos aleatorios, ya registrado en el sitio. */
  usuarioRegistrado: async ({ homePage, signUpModal }, use) => {
    const usuario = generarUsuario();
    await base.test.step('Precondición: registrar un usuario aleatorio', async () => {
      await homePage.abrir();
      await homePage.abrirRegistro();
      const mensaje = await signUpModal.registrar(usuario);
      base.expect(mensaje, 'La precondición de registro falló').toBe(MENSAJES.registroExitoso);
      await base.expect(signUpModal.dialogo).toBeHidden();
      // Demoblaze deja el modal "Sign up" sin poder reabrirse en la misma carga de página
      // después de un registro; recargar la tienda deja al test en un estado limpio.
      await homePage.abrir();
    });
    await use(usuario);
  },
});

module.exports = { test, expect: base.expect };
