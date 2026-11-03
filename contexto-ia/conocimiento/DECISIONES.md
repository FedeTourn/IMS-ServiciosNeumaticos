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
- **Decisión:** crear una orden pasa los productos a 'Reparado' (o 'No Reparable') y fija su precio individual; 'Guardar' deja la orden 'Abierta' y 'Guardar y Cerrar' la deja 'Cerrada' e inmutable, con modal de confirmación; el alcance excluye repuestos por ahora.
- **Fuente:** M3, C13.

### D22. Carga de precios y detalle
- **Decisión:** una consulta maestra trae los productos del cliente con su precio sugerido (sin una consulta por producto); el backend devuelve el detalle sin agrupar y el frontend agrupa por modelo; consulta sin paginación, con filtros y lista blanca de columnas de orden.
- **Fuente:** M3, M4, C13, C14, C15.

### D23. Modificación de órdenes y válvulas desvinculadas
- **Decisión:** el frontend envía el estado final y el servicio calcula las diferencias; al desvincular, la válvula conserva su estado 'Reparado' y puede reasignarse a otra orden no cerrada.
- **Motivo:** el trabajo técnico es físico e invariable y la pieza se guarda en otro lugar del taller.
- **Descartado:** volver a 'Recibido' al desvincular.
- **Fuente:** M5, C16; reasignación y regla de órdenes abiertas [autor].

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
- **Decisión:** la liquidación es un PDF equivalente a imprimir la pantalla y solo incluye lo firme (órdenes 'Cerradas' y pagos 'Aceptados') del período, con banner si hay borradores; la pantalla de movimientos por cliente muestra los pagos 'Borrador' y 'Aceptado' y las órdenes 'Abierta' y 'Cerrada', con otro banner; el resumen general lista el saldo de cada cliente.
- **Fuente:** C17, C19.

### D28. Orden de implementación contable
- **Decisión:** catálogos de pago, luego pagos, motor contable, consulta y saldo, y por último liquidaciones.
- **Fuente:** C19.

## Sesión de destilación (aclaraciones del autor)

- Las válvulas de una orden 'Abierta' pasan a 'Reparado' porque, si están para incluirse, ya fueron reparadas. [autor]
- Las transiciones de estado vigentes son las de `DiccionarioEstado` (los datos no están en el repo). [autor]
- La hoja del backlog es una lista general; los subrequisitos (27.0, 30.1, 31.1, 32.x, 33.x) surgen de un análisis detallado y no tienen fila. [autor]
- Los Req. 13 y 14 (historiales) no están implementados aunque la hoja los marca Hecho; el Req. 19 lo está solo en parte. [autor]
- Las funciones pendientes se muestran como botón desactivado con aviso de «funcionalidad pendiente» al pasar el cursor o hacer clic. [autor]
- Los nombres de columnas se normalizan con el nombre más descriptivo (por ejemplo `Pago.fecha_recepcion` en lugar de `fecha_pago`). [autor]
- Wishlist: estado «Entregada» de órdenes, historial de precios, historial de producto (Req. 63), proveedores, registro detallado de garantías y devoluciones (hoy se tratan como un producto común con precio 0 a mano), auditoría de pagos (documento de exportación por rango de fechas), unificar el módulo de validación, release remoto. Detalle en `PENDIENTES.md`. [autor]
