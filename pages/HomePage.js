const { expect } = require('@playwright/test');
const { BasePage } = require('./BasePage');

/**
 * Página principal: barra de navegación, categorías y catálogo de productos.
 */
class HomePage extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.enlaceInicio = page.getByRole('link', { name: 'Home' });
    this.enlaceRegistro = page.getByRole('link', { name: 'Sign up' });
    this.enlaceLogin = page.getByRole('link', { name: 'Log in' });
    this.enlaceLogout = page.getByRole('link', { name: 'Log out' });
    this.enlaceCarrito = page.getByRole('link', { name: 'Cart', exact: true });
    // El saludo no tiene rol ni nombre accesible propio: se ubica por su id.
    this.saludoUsuario = page.getByTestId('nameofuser');
    // Títulos de los productos del catálogo (cada uno es un heading de nivel 4 con su enlace)
    this.titulosProductos = page.getByTestId('tbodyid').getByRole('heading', { level: 4 });
    this.dialogoRegistro = page.getByRole('dialog', { name: 'Sign up' });
    this.dialogoLogin = page.getByRole('dialog', { name: 'Log in' });
  }

  /**
   * Abre un modal desde su enlace del menú.
   * Bootstrap ignora el clic mientras otro modal termina su animación de cierre, así que
   * se reintenta (patrón toPass de Playwright) hasta que el modal quede visible.
   */
  async abrirModal(enlace, dialogo) {
    await expect(async () => {
      if (!(await dialogo.isVisible())) await enlace.click();
      await expect(dialogo).toBeVisible({ timeout: 2_000 });
    }).toPass({ timeout: 15_000 });
  }

  /**
   * Abre la tienda y espera a que el catálogo inicial termine de cargar.
   * - Si se filtra por categoría antes, la carga inicial (AJAX) se suma a la del filtro
   *   y el catálogo muestra productos duplicados.
   * - El sitio de prácticas a veces responde vacío (ERR_EMPTY_RESPONSE) o no termina de cargar
   *   tras muchas ejecuciones seguidas; en ese caso se reintenta la carga antes de fallar.
   */
  async abrir() {
    await expect(async () => {
      await this.page.goto('/index.html', { timeout: 20_000 });
      await expect(this.titulosProductos.first()).toBeVisible({ timeout: 15_000 });
    }).toPass({ timeout: 75_000, intervals: [2_000, 5_000, 10_000] });
  }

  async abrirRegistro() {
    await this.abrirModal(this.enlaceRegistro, this.dialogoRegistro);
  }

  async abrirLogin() {
    await this.abrirModal(this.enlaceLogin, this.dialogoLogin);
  }

  /** @param {string} categoria Phones | Laptops | Monitors */
  async filtrarPorCategoria(categoria) {
    await this.page.getByRole('link', { name: categoria, exact: true }).click();
  }

  /** @param {string} nombreProducto */
  async abrirProducto(nombreProducto) {
    await this.page.getByRole('link', { name: nombreProducto, exact: true }).click();
  }

  async irAlCarrito() {
    await this.enlaceCarrito.click();
  }
}

module.exports = { HomePage };
