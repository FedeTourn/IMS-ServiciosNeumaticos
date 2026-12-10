# Decisiones del proyecto

Lista cronológica de lo que el autor confirmó u ordenó. Cada decisión lleva motivo, alternativas descartadas y fuente (ver `FUENTES.md`). Las fechas de Gemini son de importación; el orden entre conversaciones de 2026 es aproximado. Si el repo contradice una decisión, el repo manda y la diferencia está en `CONTRADICCIONES.md`.

## 2025: definición del proyecto

### D01. Objetivo, alcance y tres módulos
- **Decisión:** seis objetivos específicos; sistema web responsive para PC y smartphones; desarrollo incremental en tres módulos: (1) registro y seguimiento de productos, (2) administrativo y contable, (3) repuestos y productos nuevos.
- **Motivo:** problemas del taller: válvulas perdidas o mezcladas, entregas sin cobrar, precios inconsistentes, falta de control de repuestos.
- **Descartado:** el objetivo de análisis y reportes; estandarizar precios (el cliente carga sus propios precios).
- **Fuente:** C01.

### D02. Despliegue local en la red del cliente
- **Decisión:** el sistema se aloja en una PC del cliente y se usa desde la red interna; plazo 6 a 12 meses (una persona, medio tiempo).
- **Descartado:** nube pública (por costo y por la restricción de red local).
- **Fuente:** C01, C05.

### D03. Notificaciones por email
- **Decisión:** envíos automáticos por correo; WhatsApp solo como mejora opcional si el cliente lo pide y lo paga.
- **Motivo:** Twilio no es gratuito.
- **Fuente:** C01. (Req. 36-38 siguen sin implementar: B.)

### D04. Stack tecnológico
- **Decisión:** Node.js + Express, MySQL en Docker, React con Create React App y TailwindCSS, Git/GitHub, Jest y Postman.
- **Descartado:** Django/FastAPI (propuesta inicial de la IA).
- **Fuente:** C01. Confirmado en el repo [repo].

### D05. Estado de cuenta derivado
- **Decisión:** el saldo y los movimientos se derivan de órdenes de reparación y pagos; no se guarda un saldo ni se crean movimientos a mano.
- **Fuente:** C01 (idea), confirmada en C17 y M6.

### D06. Precio congelado en la operación
- **Decisión:** el precio cobrado queda guardado en el registro de la operación (`Producto.precio`) y un cambio de lista no modifica lo ya facturado.
- **Fuente:** C01; M1.

### D07. Fotos en el sistema de archivos
- **Decisión:** las imágenes de los comprobantes se guardan en disco y la base guarda la ruta.
- **Fuente:** C01. El esquema tiene `ComprobanteRecepcion.ruta_imagen` [repo].

### D08. Producto como entidad única por ingreso
- **Decisión:** cada ingreso de una válvula es un `Producto` distinto, con su cliente, su estado y su precio.
- **Fuente:** C02.

### D09. Estados y modelos en tablas
- **Decisión:** estados de producto en una tabla con historial de cambios; tipo y modelo de producto en tablas separadas.
- **Descartado:** columna `ENUM`; historial polimórfico por entidad.
- **Fuente:** C03. El esquema tiene `EstadoProducto`, `HistorialEstados`, `TipoProducto`, `ModeloProducto` [repo].

## 2026-04 a 2026-05: gestión y base técnica

### D10. Facturación fuera del sistema; módulos fusionados
- **Decisión:** no se incluye la facturación (el cliente sigue usando ARCA) y los cinco componentes del plan se fusionan en tres módulos.
- **Fuente:** C04.

### D11. Story Points como métrica de avance
- **Decisión:** estimar cada requerimiento en puntos (Fibonacci) por complejidad, esfuerzo e incertidumbre; un requerimiento se trabaja por vez.
- **Descartado:** seguimiento de horas con una herramienta.
- **Fuente:** C04, C06, C11. Puntos finales en B.

### D12. Despliegue con Docker Compose
- **Decisión:** MySQL, backend y frontend (Nginx) en contenedores; las variables de entorno van aparte del código; cambios de esquema a mano con scripts SQL.
- **Descartado (wishlist):** release remoto con Docker Hub y GitHub Actions.
- **Fuente:** C05.

### D13. GitFlow
- **Decisión:** `main` estable, `develop` de integración, ramas `feature/*`; `master` se renombró a `develop`; `main` protegida con pull request obligatorio y sin push forzado.
- **Fuente:** C07; protección implementada [autor]. Ramas actuales [repo].

### D14. Pruebas primero, luego refactor
- **Decisión:** primero pruebas de caja negra (Supertest), después extraer servicios y repetir las pruebas; pruebas por riesgo (login, registro de usuario, rol) y una base de datos de test aislada.
- **Descartado:** normalizar las capas antes de probar; probar el 100% del módulo.
- **Fuente:** C08, C09.

### D15. Traducción de errores y servicios puros
- **Decisión:** la lógica de negocio y las reglas (por ejemplo contraseña de al menos 8 caracteres) pasan a los servicios; los servicios traducen errores de MySQL (`ER_DUP_ENTRY`) a errores de dominio.
- **Fuente:** C08.

### D16. Estructura horizontal y fail-fast en la base
- **Decisión:** carpetas por capa (`controllers/`, `models/`, `routes/`); `db.config.js` exporta `{ pool, verifyConnection }` y el servidor no levanta si la base no responde.
- **Descartado:** estructura vertical por funcionalidad.
- **Fuente:** [repo] y CL. La conversación de origen (auditoría de la etapa 1) se eliminó por solaparse con el repo.

### D17. Validar en ambos lados
- **Decisión:** CUIT (dígito verificador) y email se validan en frontend (experiencia) y en backend (guardián final), con el módulo duplicado en ambos.
- **Descartado:** importar fuera de `src/` en el frontend.
- **Fuente:** C10. Unificar queda en wishlist [autor].

### D18. Un requerimiento por vez
- **Decisión:** explorar y desglosar cada requerimiento por separado, por capa (modelo, servicio, controlador, API del frontend y UI), con mockup de la UI primero.
- **Fuente:** C11, C12, C13.

## 2026-06: precios y recepción

### D19. Precios por categoría con vigencia
- **Decisión:** `PrecioPorCategoria` con intervalo de vigencia (`vigencia_desde`, `vigencia_hasta`) y un único precio vigente por modelo y categoría; actualización masiva en una transacción.
- **Descartado:** formulario por tarifa; trigger con tabla de auditoría; paginación o virtualización de la grilla.
- **Fuente:** M1. Esquema [repo].

### D20. Comprobantes de recepción
- **Decisión:** el servicio crea el comprobante y sus productos en una transacción; los productos se crean con el modelo `Product` y promesas (sin `insertBulkProducts`); impresión con `@media print` y «impresión transaccional» (guarda antes de imprimir); solo fecha y descripción son modificables y solo mientras todos los productos estén en 'Recibido' (409).
- **Descartado:** generar PDF en el servidor; imprimir sin guardar.
- **Fuente:** M2, C12. Sin `insertBulk` de productos [repo].

## 2026-07 a 2026-08: órdenes de reparación

### D21. La orden funciona como remito
- **Decisión:** crear una orden pasa los productos a 'Reparado' (o 'No Reparable') y fija su precio individual; 'Guardar' deja la orden en 'Borrador' (antes 'Abierta') y 'Guardar y Cerrar' la deja 'Cerrada' e inmutable, con modal de confirmación; el alcance excluye repuestos por ahora.
- **Fuente:** M3, C13.

### D22. Carga de precios y detalle
- **Decisión:** una consulta maestra trae los productos del cliente con su precio sugerido (sin una consulta por producto); el backend devuelve el detalle sin agrupar y el frontend agrupa por modelo; consulta sin paginación, con filtros y lista blanca de columnas de orden.
- **Fuente:** M3, M4, C13, C14, C15.

### D23. Modificación de órdenes y válvulas desvinculadas
- **Decisión:** el frontend envía el estado final y el servicio calcula las diferencias; al desvincular, la válvula conserva su estado 'Reparado' y puede reasignarse a otra orden no cerrada.
- **Motivo:** el trabajo técnico es físico e invariable y la pieza se guarda en otro lugar del taller.
- **Descartado:** volver a 'Recibido' al desvincular.
- **Fuente:** M5, C16; reasignación y regla de órdenes en borrador [autor].

## 2026-09: módulo contable

### D24. Reglas contables
- **Decisión:** solo computan las órdenes 'Cerradas' y los pagos 'Aceptados'; un pago solo se edita o elimina en 'Borrador'; los pagos diferidos pasan por 'Pendiente de acreditación' y terminan en 'Aceptado' o 'Rechazado'; la orden 'Cerrada' es final y no se anula (anulación pendiente).
- **Fuente:** M6, C17, C18.

### D25. Movimientos como vista, sin tabla física
- **Decisión:** `MovimientoCuenta` es una vista (`UNION ALL` de órdenes y pagos) con `computa_saldo` calculado en cada consulta.
- **Motivo:** sin anulaciones no hay problema de trazabilidad (YAGNI).
- **Descartado:** tabla física; triggers de sincronización.
- **Fuente:** C17, M6. La vista aún no existe [repo].

### D26. Estado de cuenta sin función de ventana
- **Decisión:** el resumen por cliente (Req. 29) es una agregación simple de montos por estado.
- **Descartado:** funciones de ventana (`OVER`).
- **Fuente:** [autor], R (`Req_29.md`); M6 las menciona.

### D27. Liquidaciones y vistas de cuenta
- **Decisión:** la liquidación es un PDF equivalente a imprimir la pantalla y solo incluye lo firme (órdenes 'Cerradas' y pagos 'Aceptados') del período, con banner si hay borradores; la pantalla de movimientos por cliente muestra los pagos 'Borrador' y 'Aceptado' y las órdenes 'Borrador' y 'Cerrada' (estas últimas solo a modo de consulta, ver D30), con otro banner; el resumen general lista el saldo de cada cliente.
- **Fuente:** C17, C19.

### D28. Orden de implementación contable
- **Decisión:** catálogos de pago, luego pagos, motor contable, consulta y saldo, y por último liquidaciones.
- **Fuente:** C19.

### D29. Liquidación sin persistir y con saldo inicial
- **Decisión:** la liquidación (Req. 30) no se guarda: se calcula en cada previsualización y se imprime desde el navegador (`@media print`), sin número ni historial. Incluye el saldo inicial del período (saldo firme anterior a `fecha_desde`) y el saldo progresivo arranca desde ahí.
- **Descartado:** tabla `Liquidacion` con numeración (se evaluará más adelante); generar el PDF en el servidor; saldo que arranca en cero.
- **Fuente:** [autor], R (`Req_30.md`).
- **Banner de borradores (30.2):** además de los movimientos no firmes del período, resume los anteriores al período que sean accionables (órdenes 'Borrador'; pagos 'Borrador' o 'Pendiente de acreditación'), con detalle desplegable. Descartado: avisar de los posteriores a la fecha hasta, y de los pagos 'Rechazado' fuera del período.

### D29b. Movimientos de cuenta (Req. 34) con rango de fechas
- **Decisión:** la pantalla de movimientos por cliente filtra por rango de fechas y, por defecto, muestra el último mes, para no leer siempre toda la tabla. El saldo progresivo arranca desde una fila "Saldo anterior" (saldo firme previo a `fecha_desde`), con la misma consulta que usa la liquidación (Req. 30).
- **Descartado:** traer siempre el historial completo; saldo progresivo que arranca en cero.
- **Fuente:** [autor], R (`Req_34.md`).

### D30. Fecha de movimiento de una orden y órdenes en borrador
- **Decisión:** el movimiento de una orden se ubica por su `fecha_cierre` (cuando la deuda es exigible). Una orden en 'Borrador' no genera un movimiento firme: se muestra en la vista de movimientos solo a modo de consulta («lo que se viene»), ubicada por su fecha de creación, y no se asienta en la liquidación ni en el saldo.
- **Descartado:** usar la fecha de creación para las órdenes cerradas; usar una fecha de entrega (`OrdenReparacion` no la tiene; existe solo en `Producto`); excluir las órdenes en borrador de la vista.
- **Fuente:** [autor].

### D31. Estado inicial de la orden se llama 'Borrador'
- **Decisión:** se unifica el nombre del estado de la orden sin cerrar a 'Borrador' (igual que los pagos), porque la documentación contable ya lo usa y el cambio en el código es chico.
- **Descartado:** unificar a 'Abierta'.
- **Fuente:** [autor]. Aplicado en la fila de `EstadoOrdenReparacion`, el frontend, los comentarios del backend y los tests.

### D32. Cliente HTTP compartido en el frontend
- **Decisión:** se crea `frontend/src/services/apiClient.js` (auth, JSON, normalización de errores con `statusCode`, desempaquetado de `{ success, message, data }`, armado de query sin valores vacíos). Se estrenó con el Req. 29 (`accountSummary.service.js`), antes que el Req. 33.2, y expone `apiGet`, `apiPost` y `apiPut`; los dos últimos se agregaron al migrar `repairOrder.service.js` (Req. 33.2, D41), y el resto de los métodos (DELETE) se agregan cuando un servicio los necesite primero. Los servicios nuevos lo usan desde el inicio y los viejos se migran de a uno. Nombre de las funciones: `apiXxx`. Por defecto devuelve `data.data`; debe ofrecer una opción para devolver el cuerpo completo cuando la UI necesite `message` u otros campos de la raíz (ver advertencia 3 de `Req_33_2.md`).
- **Descartado por ahora:** generador de clientes a partir de OpenAPI (no hay TypeScript ni esquema; queda como mejora futura).
- **Fuente:** [autor].

### D33. Orden de implementación de afuera hacia adentro
- **Decisión:** las funcionalidades se implementan empezando por la UI, que define el contrato que necesita el backend (UI, integración, controlador, servicio, modelo, base de datos), una funcionalidad acotada por vez.
- **Descartado:** el orden «servicio primero» que figura en la sección *Implementation order* de `CLAUDE.md` (pendiente de actualizar).
- **Fuente:** [autor].

### D34. Componentes comunes (atoms y molecules) antes de migrar las pantallas
- **Decisión:** todo elemento de UI (botón, tabla, select, buscador, modal, etc.) se arma con componentes compartidos de `frontend/src/components/common/`. Al implementar un requerimiento, si el elemento no existe se crea primero en `common/` con las variantes necesarias y después se usa en la pantalla; si existe pero falta una variante, se agrega al mismo componente. Los estilos van como clases semánticas en `index.css` sin prefijos por página (`ro-`, `pay-`). Un requerimiento no migra pantallas existentes como efecto colateral; la migración se pide aparte. `common/` queda plano por ahora; la división en `atoms/` y `molecules/` se hace durante la migración. La regla quedó en `CLAUDE.md` para que rija en todas las sesiones.
- **Motivo:** hay 14 archivos con `<table>` con estilos distintos (Tailwind inline en `ClientsPage`, `pay-list-table`, `ro-table`) y `index.css` tiene 800 líneas con reglas duplicadas por prefijo (`ro-header`/`pay-header`, `ro-btn-back`/`pay-btn-back`). Con muchos requerimientos por implementar, estandarizar antes de seguir evita que la migración crezca.
- **Descartado:** Storybook por ahora (el costo real es extraer los componentes, no el catálogo; queda como opción futura para documentar o para la tesis); un `COMPONENTES.md` como catálogo (se desactualiza, la fuente de verdad es la carpeta); migrar todas las pantallas de una vez; crear `atoms/` y `molecules/` ya (obliga a mover los 7 componentes existentes sin migrar nada).
- **Fuente:** [autor].

### D35. Acceso al estado de cuenta desde el listado de clientes
- **Decisión:** el estado de cuenta de un cliente (Req. 29) se abre desde un botón «Cuenta» en la columna Acciones del listado de clientes, que navega a `/estados-cuenta/:id_cliente`. La ruta `/estados-cuenta` (Sidebar) deja de ser una pantalla en construcción y muestra un banner informativo que remite al listado de clientes. La consulta de todos los clientes (tarjetas de totales y tabla con el impacto de cada cliente en el saldo, con el mismo formato visual que los Req. 29 y 34) se implementará después, como extensión del Req. 29.
- **Motivo:** los Req. 29 y 34 se definen siempre sobre un cliente y ningún documento especifica una pantalla general; el botón y el banner resuelven el acceso sin sumar alcance.
- **Implementación de la UI:** el estado de cuenta de un cliente (`AccountStatementPage`) se arma con los componentes comunes nuevos `SummaryCard` y `PageHeader`, y la variante `error` de `Message`; el banner de `/estados-cuenta` usa `Message` y el botón «Cuenta» usa `Button`.
- **Descartado por ahora:** listado general de saldos de todos los clientes (queda pendiente, no descartado); selector de cliente dentro de `/estados-cuenta`. La consulta de todos los clientes se implementó después (D44).
- **Fuente:** [autor].

### D36. Prefijo de rutas contables
- **Decisión:** las rutas de cuenta corriente cuelgan de `/api/accounts/:clientId/{summary,movements,settlement}` (Req. 29, 34 y 30). El Req. 29 se renombró desde `/api/account-statements/:clientId/summary`. La convención general de rutas del backend queda para revisar más adelante.
- **Descartado:** `/api/account-statements/...` (largo) y `/api/account-movements/:clientId` (inconsistente con las demás rutas contables); un recurso plano con filtro por query (`?id_cliente=`), que no encaja con el resumen ni con la liquidación; reestructurar ahora las rutas existentes (tienen frontend y tests que las usan).
- **Fuente:** [autor].

### D37. Vista `MovimientoCuenta` y su lectura
- **Decisión:** la vista resuelve `computa_saldo` por nombre de estado (join con `EstadoOrdenReparacion` y `EstadoPago`: 'Cerrada' y 'Aceptado') y expone también `estado` (el nombre); el importe nulo de una orden cuenta como 0 (`COALESCE(importe_total, 0)`). La vista queda solo para el cálculo contable: el `detalle` del pago (banco y número para medios diferidos, nombre del medio para los demás) lo arma el modelo `AccountMovement` con `LEFT JOIN` a `Pago`, `MedioPago` y `Banco`. Los movimientos se leen en orden ascendente (lo necesita el saldo progresivo del Req. 34). El rango es inclusivo: `fecha_hasta` se pasa al modelo como el día siguiente, con límite exclusivo, porque `fecha_movimiento` mezcla fechas con hora (órdenes) y sin hora (pagos).
- **Descartado:** IDs de estado fijos en la vista; `detalle` dentro de la vista; orden descendente (borrador del Req. 33); índices compuestos (ya hay índices sobre `id_cliente` y el volumen de un taller no los justifica).
- **Fuente:** [autor].

### D38. Sesión de ideas: criterio de clasificación y resultado
- **Decisión:** las ideas sueltas se clasifican en tres categorías. Cat. 1: suma al PFC y entra en el cierre del módulo contable. Cat. 2: solo le sirve al cliente y va a la wishlist. Cat. 3: no suma a ninguno y se descarta o va al stash (menor prioridad que la wishlist). Resultado: Cat. 1 son normalizar errores y respuestas, accesos según rol, estandarizar los `findAll`, imágenes en la recepción (Req. 11), estandarizar los servicios del frontend y su forma de devolver `data`, y parte de las fechas de `Producto` (D40). Cat. 2 son observaciones en líneas de orden (D39), anulación de órdenes, actualizar la lista de precios desde la orden, imprimir listas de precios, descripción de `CategoriaCliente`, breadcrumbs, filas expandibles e historial de estados. Cat. 3 quedó vacía.
- **Motivo:** normalizar errores y respuestas, estandarizar los `findAll` y estandarizar los servicios del frontend forman un solo bloque de estandarización. Los accesos según rol y las imágenes son lo más grande de la Cat. 1 y los primeros candidatos a pasar a Cat. 2 si hay que recortar para cerrar el módulo.
- **Fuente:** [autor].

### D39. Observación informativa en las líneas de la orden
- **Decisión:** la línea de una orden de reparación admite una observación de texto libre, por ejemplo «remanufacturada» o «garantía». Es solo informativa: no cambia el monto ni ninguna regla, y le avisa al operador que debe ajustar el precio a mano (hoy el taller lo anota en el remito). Va a la wishlist, con prioridad alta dentro de ella.
- **Descartado:** el registro detallado de garantías (válvula original y marca de garantía), que sigue en la wishlist con prioridad mínima.
- **Fuente:** [autor].

### D40. Fechas de `Producto` (relevamiento)
- **Decisión:** `fecha_recepcion` y `fecha_reparacion` ya se guardan. Se completan dos faltantes: `fecha_entrega`, que existe pero nadie escribe, se llena al pasar a 'Entregado'; y la fecha de entrega pactada del Req. 11, que el controlador recibe pero el servicio no persiste (el lugar, columna en `ComprobanteRecepcion` o en `Producto`, lo define el autor al implementarla). No se agregan columnas por estado (como `fecha_inicio_reparacion`): la trazabilidad completa se logra con `HistorialEstados` (Req. 14 y 63), que va a la wishlist.
- **Descartado:** una columna de fecha por cada transición de estado.
- **Fuente:** [autor, repo].

### D41. Cierre de orden: aviso contable y normalización de la API de órdenes (Req. 33.2)
- **Decisión:** `createRepairOrder` y `updateRepairOrder` devuelven `{ success, message, data: { id_orden_reparacion, contabilidad_actualizada } }`. `contabilidad_actualizada` es true solo si la operación cerró la orden. La UI muestra el toast únicamente si el backend lo confirma, nunca de forma optimista. Todo `repairOrder.controller` usa el sobre `{ success, message?, data }`, incluidos `products-by-client`, el listado y el detalle. Los errores con `statusCode` se exponen tal cual; los demás responden 500 con un mensaje genérico, sin filtrar `error.message`. Se creó el componente común `Toast` con una sola variante (`success`).
- **Descartado:** devolver el cuerpo completo sin envoltorio con la opción `fullBody` de `apiClient`; agregar variantes `error` e `info` al `Toast` antes de que existan consumidores.
- **Fuente:** [autor].

### D42. Constantes de estado en el servicio de órdenes (Req. 33.1)
- **Decisión:** los IDs de `EstadoOrdenReparacion` y `EstadoProducto` se centralizan en constantes locales de `repairOrder.service.js` (`ESTADO_ORDEN`, `ESTADO_PRODUCTO`), en lugar de números fijos dispersos. La regla «una orden en Borrador no impacta el saldo» se cumple con la vista `MovimientoCuenta` (`computa_saldo`) y con `AccountSummary`, no con los métodos que proponía la spec.
- **Descartado:** resolver los estados por consulta a la tabla (exige métodos nuevos en el modelo que ningún requerimiento pide hoy); `isOrderBalanceEligible` y el acumulador provisorio; un archivo de constantes compartido (no tiene un segundo consumidor).
- **Fuente:** [autor, repo].

### D43. Estándar de búsqueda, filtros y orden en los listados
- **Decisión:** parámetros planos en el query string: `search` para texto libre, un parámetro por filtro exacto, `_desde`/`_hasta` y `_min`/`_max` para rangos, y `sort_by` y `sort_order` (`ASC`/`DESC`). El filtro y el orden se resuelven en SQL; el servicio valida contra una lista permitida y un valor no permitido cae al orden por defecto, sin error. Se aplica a todo el sistema de forma progresiva.
- **Descartado:** estilo JSON:API (`filter[...]`, `sort=-campo`); lenguaje de consulta genérico (OData, RSQL); responder 400 ante un orden no permitido; filtrar en el navegador; un hook `useListQuery` que guarde los filtros en la URL (se reevalúa al migrar el segundo listado).
- **Fuente:** [autor].

### D44. Estado de cuenta de todos los clientes (extensión del Req. 29)
- **Decisión:** `/estados-cuenta` muestra los totales generales y una tabla por cliente, ordenada por saldo descendente por defecto. Aparecen solo los clientes con algún movimiento que computa saldo, incluidos los inactivos. Los totales no dependen de la búsqueda. Las sumas se leen de la vista `MovimientoCuenta`.
- **Descartado:** el banner que remitía al listado de clientes; sumar sobre las tablas `OrdenReparacion` y `Pago` como hace el resumen de un cliente.
- **Fuente:** [autor].

### D45. Un solo juego de archivos para la cuenta corriente
- **Decisión:** ruta, controlador, servicio, modelo y cliente del frontend se llaman `account` (`Account.js`, `account.service.js`, `account.controller.js`, `account.routes.js`). El resumen y los movimientos trabajan sobre los mismos datos.
- **Descartado:** un juego de archivos por consulta (`accountSummary`, `accountMovement`); unificar solo las capas externas dejando separados servicios y modelos.
- **Fuente:** [autor].

### D46. Saldo progresivo de los movimientos (Req. 34)
- **Decisión:** lo calcula el servicio a partir de `getFirmBalanceBefore`, que se reutiliza en el Req. 30. El período por defecto es el último mes y, si falta una fecha, se completa. La grilla no permite ordenar por columna (excepción a D43), porque el saldo depende del orden cronológico.
- **Descartado:** función de ventana en SQL.
- **Fuente:** [autor].

### D47. Actualización de movimientos sin código adicional (Req. 35)
- **Decisión:** el requerimiento se cumple con la vista `MovimientoCuenta` y con la consulta que hace el estado de cuenta cada vez que se ingresa. Solo se agregaron pruebas de integración.
- **Descartado:** caché con invalidación, encabezados `Cache-Control` en los PUT, disparador de recarga en la interfaz, aviso «Movimientos de cuenta actualizados» y refresco al enfocar la pestaña.
- **Fuente:** [autor].

### D48. Liquidación: acceso y formato (Req. 30)
- **Decisión:** se genera con el período consultado en la grilla de movimientos y se previsualiza en una pantalla propia. El documento usa el membrete y los datos del cliente de las órdenes de reparación, muestra el CUIT solo si está cargado y distingue los pagos en gris. Sus archivos son los de `account` (D45).
- **Descartado:** selector de fechas propio o en un diálogo; liquidación dentro del estado de cuenta; replicar el formato de la planilla que usa hoy el taller; archivos `settlement` separados.
- **Fuente:** [autor].

## Sesión de destilación (aclaraciones del autor)

- Las válvulas de una orden en 'Borrador' pasan a 'Reparado' porque, si están para incluirse, ya fueron reparadas. [autor]
- Las transiciones de estado vigentes son las de `DiccionarioEstado` (los datos no están en el repo). [autor]
- La hoja del backlog es una lista general; los subrequisitos (27.0, 30.1, 31.1, 32.x, 33.x) surgen de un análisis detallado y no tienen fila. [autor]
- Los Req. 13 y 14 (historiales) no están implementados aunque la hoja los marca Hecho; el Req. 19 lo está solo en parte. [autor]
- Las funciones pendientes se muestran como botón desactivado con aviso de «funcionalidad pendiente» al pasar el cursor o hacer clic. [autor]
- Los nombres de columnas se normalizan con el nombre más descriptivo (por ejemplo `Pago.fecha_recepcion` en lugar de `fecha_pago`). [autor]
- Wishlist: estado «Entregada» de órdenes, historial de precios, historial de producto (Req. 63), proveedores, registro detallado de garantías y devoluciones (hoy se tratan como un producto común con precio 0 a mano), auditoría de pagos (documento de exportación por rango de fechas), unificar el módulo de validación, release remoto. Detalle en `PENDIENTES.md`. [autor]
