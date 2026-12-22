const { BasePage } = require('./BasePage');

/**
 * Modal "Log in".
 *
 * Nota sobre localizadores: en este modal las etiquetas del sitio apuntan a ids que no existen
 * (for="log-name" y for="log-pass"), así que getByLabel no puede asociarlas a los campos.
 * Por eso los campos se ubican por su id; el diálogo y el botón sí usan roles accesibles.
 */
class LoginModal extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.dialogo = page.getByRole('dialog', { name: 'Log in' });
    this.campoUsuario = this.dialogo.getByTestId('loginusername');
    this.campoContrasena = this.dialogo.getByTestId('loginpassword');
    this.botonIngresar = this.dialogo.getByRole('button', { name: 'Log in' });
  }

  /** @param {{usuario: string, contrasena: string}} credenciales */
  async diligenciar({ usuario, contrasena }) {
    await this.campoUsuario.fill(usuario);
    await this.campoContrasena.fill(contrasena);
  }

  /** Login esperado como exitoso: el sitio recarga la página sin mostrar alerta. */
  async iniciarSesion(credenciales) {
    await this.diligenciar(credenciales);
    await this.botonIngresar.click();
  }

  /**
   * Login esperado como rechazado: devuelve el texto de la alerta de error.
   * @returns {Promise<string>}
   */
  async iniciarSesionRechazado(credenciales) {
    await this.diligenciar(credenciales);
    return this.aceptarAlerta(() => this.botonIngresar.click());
  }
}

module.exports = { LoginModal };
