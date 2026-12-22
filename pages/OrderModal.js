const { BasePage } = require('./BasePage');

/**
 * Modal "Place order" (formulario de compra) y modal de confirmación.
 */
class OrderModal extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.dialogo = page.getByRole('dialog', { name: 'Place order' });
    this.campoNombre = this.dialogo.getByLabel('Name:', { exact: true });
    this.campoPais = this.dialogo.getByLabel('Country:');
    this.campoCiudad = this.dialogo.getByLabel('City:');
    this.campoTarjeta = this.dialogo.getByLabel('Credit card:');
    this.campoMes = this.dialogo.getByLabel('Month:');
    this.campoAnio = this.dialogo.getByLabel('Year:');
    this.botonComprar = this.dialogo.getByRole('button', { name: 'Purchase' });

    // Modal de confirmación (SweetAlert)
    this.tituloConfirmacion = page.getByRole('heading', { name: 'Thank you for your purchase!' });
    this.detalleConfirmacion = page.locator('.sweet-alert').getByText(/Amount:/);
    this.botonAceptarConfirmacion = page.getByRole('button', { name: 'OK' });
  }

  /** @param {{nombre: string, pais: string, ciudad: string, tarjeta: string, mes: string, anio: string}} datos */
  async diligenciar(datos) {
    await this.campoNombre.fill(datos.nombre);
    await this.campoPais.fill(datos.pais);
    await this.campoCiudad.fill(datos.ciudad);
    await this.campoTarjeta.fill(datos.tarjeta);
    await this.campoMes.fill(datos.mes);
    await this.campoAnio.fill(datos.anio);
  }

  async confirmarCompra() {
    await this.botonComprar.click();
  }

  /**
   * Intenta comprar esperando que el sitio rechace la orden con una alerta.
   * @returns {Promise<string>}
   */
  async confirmarCompraRechazada() {
    return this.aceptarAlerta(() => this.botonComprar.click());
  }

  async cerrarConfirmacion() {
    await this.botonAceptarConfirmacion.click();
  }
}

module.exports = { OrderModal };
