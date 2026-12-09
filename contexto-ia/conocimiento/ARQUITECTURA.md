# Arquitectura

Lo marcado con [repo] se verificó en el código y en `migracion_taller.sql` durante la pasada 2. Fuentes: ver `FUENTES.md`.

## Capas (backend)

Tres capas estrictas con un archivo por entidad en cada una: `routes/` → `controllers/` → `services/` → `models/` → pool MySQL (`config/db.config.js`). [CL, repo]

- **Rutas:** solo conectan paths con métodos del controlador.
- **Controladores:** leen `req`, validan la forma y mapean resultados y errores a HTTP.
- **Servicios:** toda la lógica de negocio; orquestan transacciones (`getConnection`, `beginTransaction`, `commit` o `rollback`, `release` en `finally`) y pasan la misma conexión a los modelos. [CL, C08]
- **Modelos:** SQL con `mysql2/promise`, exportados con `exports.*` (no clases), con `connection` opcional para participar de una transacción. [repo, M1]
- **Servicios como clases con métodos estáticos** (`static async`) [repo].
- **Arranque:** `server.js` verifica la base (`verifyConnection`) y levanta el puerto; `app.js` solo configura Express. El pool se importa con alias: `const { pool: db } = require('../config/db.config')`. [repo, CL]
- **Base de test:** `db.config.js` usa `DB_NAME_TEST` cuando `NODE_ENV=test`. [CL, C09]
- **Utilidades:** `utils/data.formater.js` y `utils/validation.js`; middleware `receipt.validation.js`. [repo]

Rutas registradas en `app.js`: `/api/auth`, `/api/clients`, `/api/products`, `/api/prices`, `/api/receipts`, `/api/repair-orders` y `/api/payments`. [repo]

## Módulos de negocio

| Módulo | Backend | Estado |
|---|---|---|
| Usuarios, roles y autenticación | `auth`, `user.service`, `Role`, `User` | Implementado [B] |
| Clientes y categorías | `client`, `ClientCategory` | Implementado [B] |
| Productos (válvulas), tipos, modelos, estados | `product`, `Product` | Implementado [B] |
| Comprobantes de recepción | `receipt`, `Receipt` | Implementado [B] |
| Precios por categoría | `price`, `PriceCategory` | Implementado [B] |
| Órdenes de reparación | `repairOrder`, `RepairOrder` | Implementado [B] |
| Pagos | `payment`, `Payment` | Implementado [B] |
| Estados de cuenta y liquidaciones | `account` (ruta, controlador, servicio y modelo `Account`, sobre las tablas de origen y la vista `MovimientoCuenta`); `GET /api/accounts/summary`, `/:clientId/summary` y `/:clientId/movements` | Req. 29, 33 y 34 implementados. Pendiente: Req. 30 y 35 [B]; `/estados-cuenta/:id_cliente` muestra el resumen y los movimientos, y `/estados-cuenta` el estado de todos los clientes (D44) [repo] |
| Repuestos, productos nuevos, proveedores, notificaciones, importaciones | (no existe) | Req. 36-59: sin implementar o Descartados [B]; `ConfigurationPage` tiene un botón «Gestionar Proveedores» sin acción [repo] |

## Flujo principal de negocio

Cliente → `ComprobanteRecepcion` (recepción de válvulas, con foto opcional) → `Producto` (Recibido) → `OrdenReparacion` (Borrador o Cerrada; al crearla los productos pasan a 'Reparado' y se fija su precio) → pagos y cuenta del cliente. [M2, M3, C13, C16]

Estados de producto (seis): Recibido, En Reparación, Reparado, Entregado, No Reparable y Libre. Las transiciones permitidas están en `DiccionarioEstado`. [CL, C08]

## Frontend

React con Create React App, React Router, TailwindCSS y estilos en `index.css`. [CL, repo]

- `pages/<Dominio>/`: Clients, Configuration, Inicio, Login, Payments, Products, Receipts, RepairOrders.
- `services/*.service.js`: `fetch` con `API_BASE_URL` (`process.env.REACT_APP_API_URL` o `http://localhost:3001/api`). [repo]
- `components/`: `Layout`, `Sidebar` y `common/` (componentes compartidos: hoy `StatusBadge`, `ConfirmationModal`, `BankSelector`, etc.; la convención de atoms y molecules está en D34).
- `contexts/AuthContext.js`: sesión del usuario.
- Todas las rutas (salvo `/login`) están en `App.js` bajo `PrivateRoute`. [CL, repo]
- Es una SPA con enrutamiento del lado del cliente. [CL]
- `utils/validation.js` está duplicado con el del backend (`backend/src/utils/validation.js`). [repo, C10]

## Modelo de datos (resumen de `migracion_taller.sql`)

Tablas en PascalCase y columnas en snake_case. [SQL]

- **Personas y acceso:** `Usuario` (con `Rol`), `Cliente` (con `CategoriaCliente`; un campo `direccion` único), `TelefonoCliente` (clave compuesta).
- **Catálogos de producto:** `TipoProducto`, `ModeloProducto`, `EstadoProducto`, `DiccionarioEstado` (origen y destino permitidos), `HistorialEstados`.
- **Operación:** `ComprobanteRecepcion`, `Producto` (modelo, estado, cliente, comprobante, orden y `precio`), `OrdenReparacion` (`importe_total`, `fecha_cierre`), `EstadoOrdenReparacion`.
- **Precios:** `PrecioPorCategoria` (columna virtual `vigente` con índice único por modelo y categoría).
- **Pagos:** `Pago` (cliente, estado, medio, `monto`, `fecha_recepcion`, banco opcional y `fecha_vencimiento`), `EstadoPago`, `MedioPago` (con `es_diferido`), `Banco`.
- **Vista `MovimientoCuenta`:** une `OrdenReparacion` (débitos) y `Pago` (créditos) con `computa_saldo` resuelto por nombre de estado; incluida en `migracion_taller.sql` (dump del 30/11/2026) (Req. 33, D37). [SQL]
- Los volcados de `database_dumps/` no traen datos de catálogos, por lo que no se pueden confirmar las filas de `DiccionarioEstado`, `EstadoPago`, etc. [repo]

## Despliegue

`docker-compose.yml` levanta MySQL 8.0, el backend (puerto 3001) y el frontend con Nginx (puerto 80); los datos van en un volumen. Se prueba como producción en la PC de desarrollo y se instala en una PC del cliente. [repo, C05]

## Estructura de carpetas

```
proyecto-taller/
  backend/   server.js, src/{config,controllers,middlewares,models,routes,services,utils}, __tests__/
  frontend/  src/{components,contexts,pages,services,utils}
  Requirements/  BACKLOG.csv, Req_28.md, Modulo_Contable/Req_*.md
  contexto-ia/   referencia/, historial-ia/ (gitignored), conocimiento/
  migracion_taller.sql, docker-compose.yml, database_dumps/
```

## Pruebas

Jest y Supertest en `backend/__tests__/` (servicios con mocks y pruebas de API contra la base de test). [repo, C08, C09]

## Ramas

`main` (protegida), `develop` y ramas `feature/*`. [repo, C07]
