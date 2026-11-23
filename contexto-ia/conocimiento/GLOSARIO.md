# Glosario

Términos del dominio y del proyecto. Fuentes: ver `FUENTES.md`.

| Término | Significado |
|---|---|
| **Servicios Neumáticos IMS** | Nombre del sistema; el cliente es «SERVICIOS NEUMATICOS» (taller de reparación de partes de camiones). [C01] |
| **Válvula** | Cómo se llama en el taller a cada producto que se repara; en el código es `Producto`. [C01] |
| **Producto** | Unidad física recibida para reparar, única por ingreso y por cliente. [C02] |
| **Comprobante de recepción** | Documento de ingreso de uno o más productos de un cliente; puede llevar foto. Es el «remito» de entrada. [C01, M2] |
| **Orden de reparación (OR)** | Documento que se entrega al cliente cuando retira sus productos (parecido a un ticket); agrupa los productos reparados de un cliente y su precio. Se la llama «remito» por similitud. [M3, autor] |
| **Borrador / Cerrada** | Estados de una orden: borrador (antes 'Abierta') puede modificarse y solo se muestra a modo de consulta en la cuenta; cerrada es final, inmutable y es la única que genera deuda. [M3, SQL, autor] |
| **Estado de producto** | Recibido, En Reparación, Reparado, Entregado, No Reparable o Libre. [CL] |
| **Libre** | Válvula propia del taller (no pertenece a un cliente). [C01] |
| **No Reparable** | Producto que no se puede reparar; el cliente lo retira igual. [M3] |
| **Diccionario de estados** | Tabla `DiccionarioEstado`: pares origen-destino de las transiciones permitidas. [C08, SQL] |
| **Categoría de cliente** | Nivel que define qué lista de precios se aplica al cliente (hay cinco). [M1, C06] |
| **Lista de precios** | Precios por modelo de producto y categoría de cliente, con vigencia. [M1] |
| **Precio vigente** | El precio de la lista sin fecha de fin (`vigencia_hasta` nula). [SQL] |
| **Precio sugerido** | Precio de la lista que se propone al armar una orden; el usuario puede cambiarlo. [M3] |
| **Snapshot de precio** | Copia del precio en `Producto.precio` al crear la orden, para no depender de cambios posteriores. [M1] |
| **Pago** | Dinero recibido de un cliente; nace en 'Borrador'. [repo, M6] |
| **Medio de pago diferido** | Medio cuyo cobro no es inmediato (por ejemplo cheque); atraviesa 'Pendiente de acreditación'. [M6] |
| **Pendiente de acreditación** | Estado de un pago diferido hasta que se acredita ('Aceptado') o se rechaza ('Rechazado'). [M6] |
| **Movimiento de cuenta** | Línea derivada del estado de cuenta (orden o pago), expuesta por la vista `MovimientoCuenta`. [C17] |
| **`computa_saldo`** | Indicador calculado en cada consulta: verdadero para órdenes 'Cerradas' y pagos 'Aceptados'. [M6, C17] |
| **Estado de cuenta** | Saldo y movimientos de un cliente, siempre derivados de órdenes y pagos. [C01, C17] |
| **Liquidación** | PDF de la cuenta de un cliente en un período, solo con lo firme. [C17, C19] |
| **ARCA** | Sistema oficial de facturación que el cliente sigue usando; el proyecto no factura. [C04] |
| **Sprint / Story Point** | Unidad de planificación y de esfuerzo relativo (Fibonacci) de cada requerimiento. [C06, SP] |
| **Req. 27.0** | Requerimiento intermedio de consulta de detalle de una orden, previo a la impresión (Req. 27); está en `sprints.txt`. [autor] |
| **Épica** | Agrupación funcional de requerimientos en el backlog (por ejemplo «Gestión de Ordenes de Reparacion»). [B] |
| **Wishlist** | Ideas postergadas o fuera del alcance del proyecto final de carrera; ver `PENDIENTES.md`. [autor] |
| **PFC** | Proyecto final de carrera (UTN FRSF). [CL] |
