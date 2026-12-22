const allure = require('allure-js-commons');
const { test, expect } = require('../fixtures/test');
const { generarUsuario, generarDatosCompra } = require('../utils/dataFactory');
const { PRODUCTOS } = require('../test-data/productos');
const { MENSAJES } = require('../test-data/mensajes');

test.describe('Flujo de compra - camino feliz', () => {
  test.beforeEach(async () => {
    await allure.epic('Tienda virtual Demoblaze');
    await allure.feature('Flujo crítico de compra');
  });

  test('Compra exitosa de un celular y un portátil con usuario nuevo @critico', async ({
    homePage,
    signUpModal,
    loginModal,
    productPage,
    cartPage,
    orderModal,
  }) => {
    await allure.story('Escenario 1: compra exitosa de múltiples productos');
    await allure.severity('critical');

    const usuario = generarUsuario();
    const datosCompra = generarDatosCompra();
    const productos = [PRODUCTOS.celular, PRODUCTOS.portatil];
    const totalEsperado = productos.reduce((suma, p) => suma + p.precio, 0);
    await allure.attachment(
      'Datos generados',
      JSON.stringify({ usuario: usuario.usuario, datosCompra }, null, 2),
      'application/json',
    );

    await test.step('1. Registrarse y validar el mensaje', async () => {
      await homePage.abrir();
      await homePage.abrirRegistro();
      const mensaje = await signUpModal.registrar(usuario);
      expect(mensaje).toBe(MENSAJES.registroExitoso);
      await expect(signUpModal.dialogo).toBeHidden();
    });

    await test.step('2. Iniciar sesión y validar el login exitoso', async () => {
      await homePage.abrirLogin();
      await loginModal.iniciarSesion(usuario);
      await expect(homePage.saludoUsuario).toHaveText(MENSAJES.bienvenida(usuario.usuario));
      await expect(homePage.enlaceLogout).toBeVisible();
    });

    await test.step('3. Agregar al carrito un celular y un portátil', async () => {
      for (const producto of productos) {
        await homePage.abrir();
        await homePage.filtrarPorCategoria(producto.categoria);
        await homePage.abrirProducto(producto.nombre);
        await expect(productPage.titulo(producto.nombre)).toBeVisible();
        const mensaje = await productPage.agregarAlCarrito();
        expect(mensaje, `Alerta al agregar "${producto.nombre}"`).toMatch(MENSAJES.productoAgregado);
      }
    });

    await test.step('4. Ingresar al carrito y verificar la suma de los productos', async () => {
      await homePage.irAlCarrito();
      await expect(cartPage.filasProductos).toHaveCount(productos.length);
      for (const producto of productos) {
        await expect(cartPage.fila(producto.nombre)).toBeVisible();
        expect(await cartPage.precioDe(producto.nombre), `Precio de "${producto.nombre}"`).toBe(producto.precio);
      }
      const sumaListada = (await cartPage.preciosListados()).reduce((suma, precio) => suma + precio, 0);
      await expect(cartPage.total).toHaveText(String(totalEsperado));
      expect(await cartPage.totalMostrado(), 'El total debe ser la suma de los productos').toBe(sumaListada);
    });

    await test.step('5. Realizar el pedido', async () => {
      await cartPage.realizarPedido();
      await expect(orderModal.dialogo).toBeVisible();
    });

    await test.step('6. Diligenciar el formulario de compra', async () => {
      await orderModal.diligenciar(datosCompra);
      await expect(orderModal.campoNombre).toHaveValue(datosCompra.nombre);
      await expect(orderModal.campoTarjeta).toHaveValue(datosCompra.tarjeta);
    });

    await test.step('7. Finalizar la compra y validar la confirmación', async () => {
      await orderModal.confirmarCompra();
      await expect(orderModal.tituloConfirmacion).toBeVisible();
      await expect(orderModal.detalleConfirmacion).toContainText(`Amount: ${totalEsperado} USD`);
      await expect(orderModal.detalleConfirmacion).toContainText(`Card Number: ${datosCompra.tarjeta}`);
      await expect(orderModal.detalleConfirmacion).toContainText(`Name: ${datosCompra.nombre}`);
      await test.info().attach('Confirmación de compra', {
        body: await orderModal.page.screenshot(),
        contentType: 'image/png',
      });
      await orderModal.cerrarConfirmacion();
      await expect(orderModal.tituloConfirmacion).toBeHidden();
    });
  });
});
