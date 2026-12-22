/**
 * Comportamiento común a todos los Page Objects.
 */
class BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
  }

  /**
   * Ejecuta una acción que dispara un alert() nativo, acepta la alerta y devuelve su texto.
   * Demoblaze usa alertas nativas para registro, login fallido, carrito y compra incompleta.
   *
   * La alerta se acepta en cuanto aparece, en paralelo con la acción: algunas alertas del sitio
   * se abren dentro del mismo clic (antes de que el clic termine) y otras llegan después de una
   * petición AJAX. Este patrón cubre los dos casos sin bloquearse.
   * @param {() => Promise<void>} accion
   * @returns {Promise<string>}
   */
  async aceptarAlerta(accion) {
    // 30 s: la API de Demoblaze puede tardar en responder cuando hay varias ejecuciones en paralelo
    const alertaAceptada = this.page.waitForEvent('dialog', { timeout: 30_000 }).then(async (alerta) => {
      const mensaje = alerta.message();
      await alerta.accept();
      return mensaje;
    });
    const [mensaje] = await Promise.all([alertaAceptada, accion()]);
    return mensaje;
  }
}

module.exports = { BasePage };
