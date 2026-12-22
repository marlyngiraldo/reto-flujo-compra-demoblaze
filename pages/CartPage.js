const { BasePage } = require('./BasePage');

/**
 * Carrito de compras (cart.html).
 * Columnas de cada fila: 0 imagen | 1 título | 2 precio | 3 acción (Delete).
 */
class CartPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.filasProductos = page.getByTestId('tbodyid').getByRole('row');
    this.total = page.getByTestId('totalp');
    this.botonRealizarPedido = page.getByRole('button', { name: 'Place Order' });
  }

  /** @param {string} nombreProducto */
  fila(nombreProducto) {
    return this.filasProductos.filter({ hasText: nombreProducto });
  }

  /** Precios de todos los productos listados en el carrito. */
  async preciosListados() {
    const textos = await this.filasProductos.locator('td:nth-child(3)').allInnerTexts();
    return textos.map(Number);
  }

  /** @param {string} nombreProducto */
  async precioDe(nombreProducto) {
    const texto = await this.fila(nombreProducto).getByRole('cell').nth(2).innerText();
    return Number(texto);
  }

  async totalMostrado() {
    return Number(await this.total.innerText());
  }

  async realizarPedido() {
    await this.botonRealizarPedido.click();
  }
}

module.exports = { CartPage };
