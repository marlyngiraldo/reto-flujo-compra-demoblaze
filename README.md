# Reto práctico – Flujo automatizado de compra (Demoblaze)

Suite E2E del **flujo crítico de compra** de https://www.demoblaze.com con **Playwright Test**, patrón **Page Object Model (POM)**, **datos aleatorios** con Faker y reportes **Allure**.

## Cumplimiento del reto

| Requisito | Cómo se cumple |
|---|---|
| Flujo automatizado en un repositorio público | Este repositorio |
| Datos aleatorios en el registro, 100 ejecuciones sin fallar | `utils/dataFactory.js` genera usuarios únicos (Faker + marca de tiempo + 4 caracteres aleatorios). Comprobable con `npm run test:registro:100` |
| Reporte de los tests con Allure | `allure-playwright` genera los resultados y Allure 3 arma el reporte (`npm run allure:report`) |
| POM, aserciones claras, código limpio | Un Page Object por página o modal, fixtures que inyectan los Page Objects, datos y mensajes centralizados, un `test.step` por paso del flujo |
| Localizadores según el framework | `getByRole`, `getByLabel` y `getByTestId` de Playwright (ver la sección Localizadores) |
| Máximo 5 tests, incluidos negativos | 1 camino feliz + 4 negativos = **5 tests** |

## Casos de prueba

| # | Test | Tipo | Archivo |
|---|---|---|---|
| 1 | Compra exitosa de un celular y un portátil con usuario nuevo | Camino feliz (Escenario 1) | `tests/compra-exitosa.spec.js` |
| 2 | Usuario bloqueado: se rechaza el login con contraseña incorrecta | Negativo (Escenario 2) | `tests/escenarios-negativos.spec.js` |
| 3 | Usuario bloqueado: se rechaza el login de un usuario que no existe | Negativo (Escenario 2) | `tests/escenarios-negativos.spec.js` |
| 4 | Registro rechazado cuando el usuario ya existe | Negativo | `tests/escenarios-negativos.spec.js` |
| 5 | Compra rechazada cuando el formulario está vacío | Negativo | `tests/escenarios-negativos.spec.js` |

**Escenario 1 – Camino feliz.** Cada paso es un `test.step` y se ve por separado en Allure:
1. Registrarse y validar el mensaje "Sign up successful."
2. Iniciar sesión y validar "Welcome usuario" y la opción "Log out".
3. Agregar al carrito un celular (Samsung galaxy s6, $360) y un portátil (Sony vaio i5, $790).
4. Ir al carrito y verificar que el total ($1150) es la suma de los productos listados.
5. Realizar el pedido.
6. Diligenciar el formulario de compra con datos aleatorios.
7. Finalizar la compra y validar "Thank you for your purchase!", el monto, la tarjeta y el nombre.

**Escenario 2 – Usuario bloqueado.** Demoblaze no tiene una función de bloqueo de cuentas, así que el escenario se valida como un usuario al que el sitio le niega el acceso: contraseña incorrecta ("Wrong password.") y usuario inexistente ("User does not exist."). En ambos casos también se verifica que no quedó una sesión iniciada.

## Estructura

```
├── playwright.config.js     # navegador, reporteros (list, html, allure), evidencias en fallos
├── allurerc.mjs             # configuración del reporte Allure 3
├── fixtures/test.js         # inyecta los Page Objects y la precondición "usuarioRegistrado"
├── pages/                   # Page Object Model
│   ├── BasePage.js          # manejo de alertas nativas
│   ├── HomePage.js
│   ├── SignUpModal.js
│   ├── LoginModal.js
│   ├── ProductPage.js
│   ├── CartPage.js
│   └── OrderModal.js
├── tests/
│   ├── compra-exitosa.spec.js
│   └── escenarios-negativos.spec.js
├── test-data/               # productos y mensajes esperados
└── utils/dataFactory.js     # datos aleatorios (Faker)
```

## Ejecución

Requisitos: Node.js 20 o superior.

```bash
npm install
npx playwright install chromium
npm test                    # los 5 tests
npm run allure:report       # genera y abre el reporte Allure
```

En Windows también se puede hacer doble clic en `ejecutar-pruebas.bat`.

| Comando | Qué hace |
|---|---|
| `npm test` | Ejecuta los 5 tests (limpia antes los resultados de Allure) |
| `npm run test:headed` | Ejecuta viendo el navegador |
| `npm run test:critico` | Solo el camino feliz |
| `npm run test:negativos` | Solo los 4 negativos |
| `npm run test:registro:100` | Ejecuta 100 veces el test de registro con datos aleatorios |
| `npm run allure:generate` | Genera `allure-report/` a partir de `allure-results/` |
| `npm run allure:open` | Abre el reporte en el navegador |

## Datos aleatorios: 100 ejecuciones sin fallar

`generarUsuario()` crea usuarios como `qa_johndoe_m4x9k2ab7f`: un nombre de Faker, la marca de tiempo en base 36 y 4 caracteres aleatorios. Aunque dos ejecuciones paralelas caigan en el mismo milisegundo, solo chocarían si además coinciden los 4 caracteres aleatorios (1 entre ~1,7 millones).

`npm run test:registro:100` ejecuta 100 veces el test con la etiqueta `@registro`, con 2 navegadores en paralelo. En cada ejecución se registra un usuario aleatorio nuevo, se valida "Sign up successful." y luego se confirma que el mismo usuario no se puede registrar dos veces. Las 100 ejecuciones deben pasar.

La prueba de 100 ejecuciones se enfoca en el registro, que es lo que pide el requisito. El camino feliz completo hace unas 15 peticiones al sitio por ejecución, y repetirlo cientos de veces seguidas hace que el sitio de prácticas empiece a responder vacío (`ERR_EMPTY_RESPONSE`). Si se quiere repetir la suite completa: `npx playwright test --repeat-each=100 --workers=1`.

Los datos de compra (nombre, país, ciudad, tarjeta, mes y año) también son aleatorios en cada ejecución y quedan adjuntos en Allure.

## Localizadores

Se priorizan los localizadores accesibles de Playwright, que siguen lo que ve el usuario:

- `getByRole`: diálogos (`dialog` "Sign up", "Log in", "Place order"), botones, enlaces del menú, categorías, productos y "Add to cart".
- `getByLabel`: campos del registro y del formulario de compra, que tienen sus etiquetas bien asociadas.
- `getByTestId` (configurado con `testIdAttribute: 'id'`, porque el sitio no tiene `data-testid`): solo donde no hay alternativa accesible. Es el caso del saludo del usuario, la tabla del carrito, el total y los campos del login. Las etiquetas del modal de login apuntan a ids que no existen (`for="log-name"`), así que `getByLabel` no las puede asociar.

## Evidencias y reporte Allure

- Cada test se agrupa en Allure por epic, feature y story, y tiene severidad.
- Los pasos (`test.step`) aparecen como pasos del reporte.
- Se adjuntan los datos generados y un screenshot de la confirmación de compra.
- Si un test falla, se adjuntan automáticamente el screenshot, el video y el trace de Playwright.
- El reporte se genera en un solo archivo HTML (`allure-report/index.html`) que se puede abrir con doble clic.
