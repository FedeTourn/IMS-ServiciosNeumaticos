# Contradicciones

Aquí se listan ambas versiones con su fuente. No se elige ninguna por cuenta propia: la resolución es del autor. Estado actual: **no quedan contradicciones abiertas**. Lo que el autor dejó para evaluar o implementar está en `PENDIENTES.md` y se indica en cada fila. Fuentes: ver `FUENTES.md`.

## 1. Desvíos respecto de la hoja (`Requirements/BACKLOG.csv`)

| # | Punto (ambas versiones) | Resolución |
|---|---|---|
| 1.1 | Req. 14 (Hecho): la hoja pide registrar el historial de estados; el código no escribe en `HistorialEstados`. [B, repo] | No se implementó; es un error de la hoja. Pendiente: corregir la hoja e implementar. |
| 1.2 | Req. 13 (Hecho): la hoja pide historial de modificaciones; no hay código. [B, repo] | No se implementó; es un error de la hoja. |
| 1.3 | Req. 19 (Hecho): la hoja pide historial de cambios del cliente; solo existe `ultima_modificacion`. [B, repo] | Se implementó en parte; es un error de la hoja. |
| 1.4 | Req. 10 (Hecho): la hoja lo marca hecho; la información del dashboard está mockeada. [B, autor] | Correcto: está mockeada y falta conectarla; el momento queda por decidir. |
| 1.5 | Req. 9 (Descartado): la hoja lo descarta; los accesos rápidos existen. [B, autor] | Existen, funcionan y hoy no cambian según el cliente. Falta decidir su estado en la hoja. |
| 1.6 | Req. 48-51 (Descartados): `ConfigurationPage.jsx` tiene un botón «Gestionar Proveedores» sin acción. [B, repo] | Debe mostrarse desactivado y avisar «funcionalidad pendiente» al pasar el cursor o hacer clic. |
| 1.7 | Subrequisitos (27.0, 30.1, 30.2, 31.1, 32.x, 33.x) sin fila en la hoja. [R, SP, B] | La hoja es una lista general; los subrequisitos salen de un análisis detallado. Sin diferencia. |
| 1.8 | Req. 29, 33, 34 y 35 frente al código. [B, repo] | No hay diferencia: el 29 y el 33 están implementados y marcados Hecho=TRUE; el 34 (solo UI) y el 35 siguen en Hecho=FALSE. |
| 1.9 | Req. 29: funciones de ventana (Memoria) o agregación simple (`Req_29.md`). [M6, R] | Rige la agregación simple; registrado por trazabilidad. |

## 2. Esquema y nombres frente a `migracion_taller.sql`

| # | Punto (ambas versiones) | Resolución |
|---|---|---|
| 2.0 | `Pago.fecha_pago` o `fecha_recepcion`. [R, SQL] | Se normaliza con el nombre más descriptivo, `fecha_recepcion`. Es una falsa alarma mía: `Req_31.md` y `Req_31_1.md` solo nombran `fecha_pago` como denominación anterior (tarea 0.4 de `Req_31.md` es la migración que la renombra). Nada por corregir. |
| 2.1 | La vista `MovimientoCuenta` figura en `Req_33.md`, `Req_34.md`, `Req_35.md` y conversaciones, pero no existe en el esquema. [R, C17, M6, SQL] | Resuelta: la vista se implementó con el Req. 33 y está en `migracion_taller.sql` (D37). |
| 2.2 | `HistorialEstados.id_historial` no tiene `AUTO_INCREMENT`. [SQL] | Pendiente de agregarlo. |
| 2.3 | Nombres propuestos en conversaciones (`nombre_tipo`, `id_tipo_producto`, `TransicionEstado`, `precio_acordado`, `ListaPrecio`, `PrecioProducto`, `Parte_Equipo`, `Remito`, `Parte_Repuesto`) frente al esquema (`TipoProducto.nombre`, `id_tipo`, `DiccionarioEstado`, `Producto.precio`, `PrecioPorCategoria`, `Producto`, `OrdenReparacion`). [C01, C02, C11, M1, SQL] | Los nombres del esquema tienen más valor que los propuestos. |
| 2.4 | Estado de orden 'Entregada': el esquema define solo 'Borrador' (antes 'Abierta') y 'Cerrada'; la JSDoc de `repairOrder.service.js` y dos conversaciones lo mencionan. [SQL, repo, C14, C15] | Se incorporará en el futuro, de ser necesario (wishlist). |
| 2.5 | Dirección del cliente: un único campo `direccion` frente a pantallas con provincia, ciudad, calle y número. [SQL, repo] | Evaluar la forma más correcta de guardarla y consultarla (pendiente). |
| 2.6 | Estados de producto: conversaciones proponen «Pagada» y «Listo para entrega»; el esquema y CLAUDE.md fijan seis. [C01, C02, CL] | Se conservan los seis; los demás se incorporarían solo si el cliente los pide con el sistema en funcionamiento. |
| 2.7 | `DiccionarioEstado` y los otros catálogos no traen filas en el repo; no se pueden contrastar las reglas de transición de la conversación de refactor. [C08, repo] | El autor generará un nuevo dump con esa información. |

## 3. Código frente a lo conversado y a CLAUDE.md

| # | Punto (ambas versiones) | Resolución |
|---|---|---|
| 3.1 | CLAUDE.md fija `.statusCode`; auth, user, client y product usan `.status`. [CL, repo] | Pendiente: migrar a `.statusCode`. |
| 3.2 | Se recomendó no fijar IDs de estado; `repairOrder.service.js` usa `ESTADO_PRODUCTO_REPARADO = 3` e `id_estado_orden = 1/2`. [M6, repo] | Pendiente: corregirlo. |
| 3.3 | Un comentario de `payment.service.js` dice que los pagos no pueden eliminarse; el código y `Req_32.md` permiten borrar en 'Borrador'. [repo, R] | Los pagos en 'Borrador' se pueden eliminar; el comentario está obsoleto. |
| 3.4 | Req. 7 exige validar credenciales; las rutas del backend no tienen middleware de autenticación ni de roles. [B, repo] | Pendiente: implementar la autenticación. |
| 3.5 | CLAUDE.md define `{ success, message, data }`; solo payment, receipt y repairOrder la usan. [CL, repo] | Pendiente: normalizar la forma de la respuesta en todo el sistema. |
| 3.6 | El módulo de validación está duplicado en `utils/validation.js` de frontend y backend; la conversación hablaba de una carpeta `shared`. [C10, repo] | Pendiente: centralizarlo, después de evaluarlo. |
| 3.7 | La Memoria nombra `getActivePrices`; el repo tiene `findAllActive`. [M1, repo] | El método implementado funciona; evaluar si necesita modificaciones. |
| 3.8 | La guía de despliegue usaba `VITE_API_URL`; el repo usa `REACT_APP_API_URL`. [C05, repo] | Está implementado con React (Create React App), sin Vite. |
| 3.9 | Las conversaciones proponen nombres de ramas distintos de los del repo. [C07, repo] | Lo utilizado queda; las propuestas fueron una guía. |
| 3.10 | La Memoria describe primero un Bulk Insert de productos. [M2, C12, repo] | No está implementado (se usan promesas con el modelo `Product`). |
| 3.11 | `RegisterReceptionPage.jsx` sigue en el repo con la ruta comentada. [repo] | Se mantiene por si hace falta; evaluar eliminarla. |

## 4. Entre conversaciones

| # | Punto (ambas versiones) | Resolución |
|---|---|---|
| 4.1 | Pantalla de movimientos de cuenta (Req. 34): una conversación dice «mostrar todo» y el texto del requerimiento limita la lista. [C17, C19] | Rige lo implementado (decisión del autor): un interruptor «Mostrar movimientos que no afectan el saldo», apagado por defecto, muestra solo órdenes 'Cerrada' y pagos 'Aceptado'; encendido muestra todos los movimientos del rango (incluidos borradores, pendientes y rechazados), atenuados. Reemplaza la resolución anterior, que limitaba la lista a pagos 'Borrador' y 'Aceptado' y a órdenes 'Borrador' y 'Cerrada'. El autor unificó el nombre del estado de la orden sin cerrar a 'Borrador' (D31) y el cambio ya está aplicado en el esquema, el código y los tests. |
| 4.2 | Dos listas de precios por tipo de cliente frente a cinco categorías. [C01, M1, C06, SQL] | La cantidad de categorías la define el cliente con el sistema en funcionamiento. |
| 4.3 | Unicidad del cliente: la hoja pide CUIT, apellido y nombre o email; el esquema solo tiene índice único en `cuit`. [B, SQL] | Se definió CUIT; evaluar con el cliente cuál es el índice más correcto. |
| 4.4 | Liquidaciones: documento fiscal frente a informativo. [C04, C17] | No son un documento fiscal. |
| 4.5 | «Orden de reparación» y «remito» se usan indistintamente. [C01, M3, SQL] | La orden es el documento que se entrega al cliente al retirar sus productos (parecido a un ticket); se la llama remito por similitud. |
