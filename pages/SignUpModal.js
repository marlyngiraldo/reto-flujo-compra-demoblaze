const { BasePage } = require('./BasePage');

/**
 * Modal "Sign up" (registro de usuario).
 */
class SignUpModal extends BasePage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    super(page);
    this.dialogo = page.getByRole('dialog', { name: 'Sign up' });
    this.campoUsuario = this.dialogo.getByLabel('Username:');
    this.campoContrasena = this.dialogo.getByLabel('Password:');
    this.botonRegistrar = this.dialogo.getByRole('button', { name: 'Sign up' });
  }

  /**
   * Diligencia el formulario, confirma y devuelve el mensaje de la alerta.
   * @param {{usuario: string, contrasena: string}} credenciales
   * @returns {Promise<string>}
   */
  async registrar({ usuario, contrasena }) {
    await this.campoUsuario.fill(usuario);
    await this.campoContrasena.fill(contrasena);
    const mensaje = await this.aceptarAlerta(() => this.botonRegistrar.click());
    return mensaje;
  }
}

module.exports = { SignUpModal };
