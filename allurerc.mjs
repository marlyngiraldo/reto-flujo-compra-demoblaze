import { defineConfig } from 'allure';

export default defineConfig({
  name: 'Reto Flujo de Compra - Demoblaze',
  output: './allure-report',
  plugins: {
    awesome: {
      options: {
        reportName: 'Reto Flujo de Compra - Demoblaze',
        reportLanguage: 'es',
        // Un solo archivo HTML: se puede abrir con doble clic o adjuntar en la entrega
        singleFile: true,
        groupBy: ['epic', 'feature', 'story'],
      },
    },
  },
});
