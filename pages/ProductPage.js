const { BasePage } = require('./BasePage');

/**
 * Detalle de producto (prod.html).
 */
class ProductPage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.botonAgregarAlCarrito = page.getByRole('link', { name: 'Add to cart' });
  }

  /** @param {string} nombreProducto */
  titulo(nombreProducto) {
    return this.page.getByRole('heading', { name: nombreProducto, level: 2 });
  }

  /**
   * Agrega el producto actual al carrito y devuelve el texto de la alerta.
   * @returns {Promise<string>}
   */
  async agregarAlCarrito() {
    return this.aceptarAlerta(() => this.botonAgregarAlCarrito.click());
  }
}

module.exports = { ProductPage };
