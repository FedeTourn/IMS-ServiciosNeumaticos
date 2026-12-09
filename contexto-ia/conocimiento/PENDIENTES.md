# Pendientes

Lo que quedó abierto. Fuentes: ver `FUENTES.md`. Las decisiones que dependen del autor están marcadas «decide el autor».

## Requerimientos con Duda=TRUE en el backlog

- **Req. 63, historial de producto:** queda como wishlist por ahora; puede servir para la defensa del proyecto. La tabla `HistorialEstados` existe pero ningún código la escribe; es también la vía elegida para la trazabilidad completa de fechas (D40). [B, C03, autor, repo]

## Requerimientos por implementar (Hecho=FALSE y no Descartados)

- **Cuenta corriente:** Req. 30 (liquidaciones, con 30.1 y 30.2), 33.3, 34 y 35. El Req. 33 (vista `MovimientoCuenta`, modelo `AccountMovement` y servicio `accountMovement.service`) está implementado y probado (D37); el 33.1 y el 33.2 también están implementados (D41, D42). El Req. 34 tiene hecha la UI con datos de ejemplo; falta el cliente de la API y el backend (depende de `getFirmBalanceBefore` del 30). El Req. 29 está implementado y probado completo: `/estados-cuenta/:id_cliente` muestra el resumen de un cliente y `/estados-cuenta` el de todos (D35, D44). Orden sugerido: 33, 29, 34, 35 y al final las liquidaciones. [B, C19, repo]
- **Unificar el cálculo del saldo:** el resumen de un cliente suma sobre `OrdenReparacion` y `Pago`, y el listado general sobre la vista `MovimientoCuenta` (D44). Evaluar que ambos usen la vista. [repo, autor]
- **Notificaciones por email:** Req. 36, 37 y 38. [B, C01]
- **Repuestos:** Req. 39-46; incluirlos en la orden de reparación se difiere hasta ese módulo. [B, M3]
- **Historiales (la hoja los marca Hecho por error):** el autor confirmó que no se implementaron. Req. 13 (historial de modificaciones de válvulas) y Req. 14 (registro de cada cambio de estado en `HistorialEstados`) están sin hacer; el Req. 19 (historial de cambios de clientes) está hecho solo en parte (`ultima_modificacion`). [B, repo, autor]
- **Subrequisitos sin fila en el backlog** (la hoja es una lista general; los subrequisitos salen de un análisis detallado): 27.0, 31.1, 32.1-32.3, 33.1-33.3 y 30.1-30.2; su detalle está en `sprints.txt` y en `Requirements/Modulo_Contable/`. [autor, M6]
- **Documentos de requerimientos de órdenes de reparación** (Req. 25, 26, 27 y 27.0): solo existe `Req_28.md`. Pueden reconstruirse con C13, C14 y C15. [autor]

## Cierre del módulo contable (Cat. 1, D38)

- **Estandarización de errores y respuestas** (Req. 33.2 y siguientes): errores con `statusCode` y mensaje consistentes entre capas, y la forma `{ success, message, data }` en todo el sistema. Primer módulo hecho: órdenes de reparación (D41). [autor]
- **Estandarizar los `findAll`:** mismo contrato en todos los listados, con filtros y ordenamiento definidos en el servicio y una lista blanca, según D43. Primer listado hecho: estado de cuenta general. Siguen clientes y productos, que usan `orderBy`, `sortOrder`, `searchField` y `searchTerm`. [autor]
- **Estandarizar los servicios del frontend** y la forma en que devuelven `data` (siempre desenvuelta). [autor]
- **Accesos según rol:** middleware de autenticación y de roles en el backend, y bloqueo de rutas y menús en el frontend. Primero hay que definir la matriz de permisos con el cliente. [autor]
- **Imágenes en la recepción (Req. 11):** no está implementado y debería estarlo. Requiere subida de archivos y un volumen en Docker. [autor]
- **Fechas de `Producto`:** llenar `fecha_entrega` al pasar a 'Entregado' y persistir la fecha de entrega pactada (D40). [autor]

## Decisiones que quedan al autor

- **Anular o eliminar órdenes y pagos:** hoy una orden 'Cerrada' no se anula y un pago solo se elimina en 'Borrador'; un estado 'Anulada' queda pendiente. Pasa a la wishlist y se decide con el uso real del taller (D38): hay que evaluar anular solo borradores o también órdenes cerradas, con su reversa contable. [C01, C17, autor]
- **Válvulas y órdenes:** evaluar si es correcto que una válvula 'Reparada' quede sin orden y que una orden quede sin válvulas reparadas. [M5, autor]
- **Dashboard (Req. 10):** la información está mockeada y falta conectarla al backend; el momento está por decidir. [C04, autor]
- **Req. 9 (accesos rápidos del dashboard):** figura Descartado en la hoja pero los accesos existen y funcionan, y hoy no cambian según el cliente. Falta decidir si la hoja lo pasa a Hecho. [B, autor]
- **Error HTTP:** migrar los módulos viejos (auth, user, client, product) de `.status` a `.statusCode`. Entra en el cierre del módulo contable (D38). [repo, C08, autor]
- **Autenticación del backend:** las rutas no usan un middleware de autenticación ni de roles (hay comentarios «pendiente»); implementarla está pendiente. Entra en el cierre del módulo contable (D38). [repo, autor]
- **Forma de la respuesta de la API:** normalizar `{ success, message, data }` en todo el sistema (hecho para `repairOrder`, D41; quedan `client`, `product`, `price` y `auth`). Entra en el cierre del módulo contable (D38). [CL, repo, autor]
- **Módulo de validación duplicado:** centralizarlo, después de evaluarlo. [C10, autor]
- **Método de lectura de precios (`findAllActive`):** funciona; evaluar si necesita cambios. [M1, repo, autor]
- **Pantalla vieja `RegisterReceptionPage.jsx`:** se mantiene por si hace falta; evaluar eliminarla. [repo, autor]
- **Dirección del cliente:** evaluar la forma más correcta de guardarla y consultarla (hoy un único campo `direccion`, compuesto desde provincia, ciudad, calle y número). [SQL, repo, autor]
- **Índice único de clientes:** hoy es `cuit`; evaluar con el cliente cuál es el índice más correcto (CUIT, apellido y nombre o email, como pide la hoja). [B, SQL, autor]
- **Ajustar el WBS del Req. 34** al rango de fechas con último mes por defecto y fila "Saldo anterior" (D29b): hoy `Req_34.md` lo describe en reglas y advertencias, pero sus tareas 1.1, 1.2, 2.1, 4.1 y 5.x siguen siendo las de «sin filtro de fechas». Se ajustan al implementar el Req. 34. [autor]
- **Persistir las liquidaciones:** hoy no se guardan (D29). Evaluar una tabla con numeración e historial; el Req. 38 (envío por mail de liquidaciones) queda bloqueado hasta decidirlo. [autor]
- **Generador de clientes de API (OpenAPI):** evaluar más adelante; requiere un esquema OpenAPI y conviene TypeScript. Mientras tanto se usa `apiClient.js` (D32). [autor]
- **Migración a componentes comunes:** migrar las 24 pantallas a `components/common/` (tablas, botones, buscadores, selects, modales), unificar los prefijos `ro-`/`pay-`/`receipt-` de `index.css` y, en ese momento, dividir `common/` en `atoms/` y `molecules/`. Se hace por tipo de componente (todas las tablas, luego todos los botones), no por pantalla. [D34, autor]
- **Storybook:** descartado por ahora; reevaluar después de la migración si se quiere un catálogo visual de los componentes comunes. [D34, autor]

## Tareas técnicas a aplicar

- **`HistorialEstados.id_historial` sin `AUTO_INCREMENT`:** el autor pidió agregarlo para aplicarlo. Cambio propuesto (sin aplicar, porque la pasada 2 no modifica el esquema):
  `ALTER TABLE HistorialEstados MODIFY id_historial INT NOT NULL AUTO_INCREMENT;`
  Va en el script de migración versionado. [repo, autor, CL]
- **Corregir la hoja del backlog:** Req. 13 y 14 pasan a no hechos, el Req. 19 a parcial, y revisar el estado del Req. 9; exportar de nuevo `Requirements/BACKLOG.csv`. [autor]
- **Botones de funciones pendientes:** «Gestionar Proveedores» (y cualquier acceso sin funcionalidad) debe mostrarse desactivado y, al pasar el cursor o hacer clic, indicar que la funcionalidad está pendiente. [repo, autor]
- **Script de backup con `mysqldump`:** no existe; el Informe de Avance 1 prometió backups semanales. [C05, autor]
- **Mover la regla de `index.css` a CLAUDE.md** junto con la convención de errores y los punteros a `conocimiento/`, al cerrar esta destilación. [autor]
- **Nuevo dump con datos de catálogos** (`DiccionarioEstado`, `EstadoPago`, `MedioPago`, `EstadoOrdenReparacion`, etc.): los volcados actuales de `database_dumps/` no traen datos; el autor generará uno nuevo y entonces se verificarán las transiciones de estado. [repo, autor]
- **Corregir un comentario obsoleto** de `payment.service.js`: dice que los pagos no pueden eliminarse, pero los pagos en 'Borrador' sí se eliminan. [repo, autor]
- **IDs de estado por consulta a la tabla:** en `repairOrder.service.js` ya son constantes con nombre (D42); queda por evaluar resolverlos por consulta si algún día cambian en `EstadoOrdenReparacion` o `EstadoProducto`, y revisar los demás servicios que aún usen números fijos. [repo, M6, autor]
- **Migrar los servicios del frontend a `apiClient.js`** (D32): `repairOrder.service.js` ya está migrado (Req. 33.2, D41); quedan `payment`, `receipt`, `client`, `product`, `price` y `auth`; revisar qué páginas dependen de que algunos servicios devuelvan el cuerpo completo. Incluye estandarizar la forma de devolver `data` (hoy unas pantallas la desenvuelven y otros servicios lo hacen por dentro) y entra en el cierre del módulo contable (D38). [repo, autor]
- **Estandarizar la collation en todo el sistema:** `db.config.js` no define ninguna, así que la conexión usa la de `mysql2` (`utf8mb4_unicode_ci`), mientras la vista `MovimientoCuenta` se creó con `utf8mb4_0900_ai_ci`. Comparar `tipo_movimiento` con un literal falla (`ER_CANT_AGGREGATE_2COLLATIONS`); `AccountSummary.js` lo evita distinguiendo por `id_orden_reparacion` e `id_pago`. Opción a evaluar: fijar `charset` en la conexión, revisar las collations de tablas y vistas y probar todo el sistema. Mientras tanto, `getFirmBalanceBefore` (`Req_30.md`) no debe comparar `tipo_movimiento`. [repo, autor]
- **Actualizar `CLAUDE.md`:** la sección *Implementation order* debe pasar de «service first» a UI primero (D33). [autor]

## Wishlist (fuera del alcance del PFC o sin decidir)

- **Proveedores y `RepuestoCompra`:** registro, precio de compra, comparación y código por proveedor (Req. 48-51, Descartados para el PFC); pueden implementarse después. [C01, C02, autor]
- **Garantías y devoluciones (registro detallado):** hoy se manejan como cualquier producto, con precio 0 fijado a mano en la orden. Queda como wishlist, con prioridad mínima, registrar la válvula original y marcar la garantía o devolución; no refleja cómo funciona el taller en la realidad. La observación informativa en la línea de la orden (D39) lo cubre en forma liviana. [C02, autor]
- **Estado «Entregada» de las órdenes:** se confirmará con el sistema en uso. [C14, C15, autor]
- **Historial de precios** (pantalla para consultar versiones anteriores de la lista). [M1, autor]
- **Historial de producto** (Req. 63), con el registro de cada cambio de estado en `HistorialEstados` (Req. 14). [C03, autor]
- **Auditoría de pagos:** documento formal con la exportación de pagos por rango de fechas, para después de la presentación académica. [C06, autor]
- **Release remoto del servidor del cliente** (Docker Hub, GitHub Actions o acceso remoto). [C05, autor]
- **Estados de producto adicionales** («Pagada», «Listo para entrega»): se conservan los seis actuales; los demás se incorporarían solo si el cliente los pide con el sistema en funcionamiento. [C01, C02, autor]
- **Cantidad de categorías de cliente:** a definir por el cliente con el sistema en funcionamiento (hoy cinco). [M1, C06, autor]
- **WhatsApp** como canal de notificación, si el cliente lo pide y lo paga. [C01]
- **Importaciones por lotes** (válvulas, clientes, repuestos, proveedores, productos nuevos): Descartadas en el backlog; si se retoman, el formato recomendado era CSV. [B, C06, C11]
- **Observaciones en líneas de orden** (D39): texto informativo, por ejemplo «remanufacturada» o «garantía». Prioridad alta dentro de la wishlist. [autor]
- **Actualizar la lista de precios desde la orden:** si el operador cambia el precio de una línea, preguntar si quiere guardarlo como nuevo precio vigente. [autor]
- **Imprimir las listas de precios:** vista imprimible con `@media print`. [autor]
- **Descripción de `CategoriaCliente`:** campo de texto que explique cada categoría. [autor]
- **Breadcrumbs** en el layout, para volver entre pantallas anidadas. [autor]
- **Filas expandibles en `DataTable`** para entidades que no ameriten una pantalla completa. Prioridad baja. [autor]

## Stash (menor prioridad que la wishlist)

Vacío tras la sesión de ideas (D38).
