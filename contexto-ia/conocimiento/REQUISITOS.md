# Reglas de negocio no recogidas en la hoja

Los requerimientos viven en `Requirements/` (`BACKLOG.csv` y los `Req_NN.md`); no se copian aquí. Este documento agrega solo las reglas que surgieron en las conversaciones o en la revisión del autor. Cada regla lleva su ID de requisito o «sin requisito». Fuentes: ver `FUENTES.md`.

## Productos (válvulas) y estados

- **Estados:** Recibido, En Reparación, Reparado, Entregado, No Reparable y Libre (propias del taller). Las transiciones permitidas son las de la tabla `DiccionarioEstado`. — Req. 14, 65. [CL, C08, autor]
- Un producto 'Entregado' no cambia más de estado ni de historial. — Req. 13, 14. [CL]
- Cada ingreso es un `Producto` distinto, con su cliente y su precio. — Req. 11. [C02]
- **Garantías y devoluciones:** una válvula que vuelve al taller por garantía o devolución se registra como cualquier otro `Producto`, con su comprobante de recepción y su estado. El sistema no guarda cuál fue la válvula original ni su relación con la reparación anterior. — sin requisito. [C02, autor]
- **Precio de garantía:** al agregar la válvula a una orden de reparación, el operador fija su precio en 0 a mano, con la modificación de precio existente. No hay un indicador de garantía. — Req. 25. [autor]
- Wishlist, prioridad mínima: registrar la válvula original y marcar el producto como garantía o devolución. No refleja cómo funciona el taller en la realidad. — sin requisito. [autor]
- Al pasar un producto a 'Entregado' se registra `fecha_entrega`. — Req. 11, 30. [autor]
- La fecha de entrega pactada se guarda con la recepción; el lugar (columna en `ComprobanteRecepcion` o en `Producto`) lo define el autor al implementarla. — Req. 11. [autor]

## Comprobantes de recepción

- Un producto no puede existir sin comprobante de recepción. — Req. 21. [M2]
- Se crean el comprobante y sus productos en una sola transacción. — Req. 21. [M2, C12]
- Solo fecha y descripción son modificables, y solo mientras todos los productos estén en 'Recibido'; si no, error 409. — Req. 24. [M2]
- Un comprobante de recepción por sí solo no genera deuda. — sin requisito. [C01]
- Imprimir guarda antes los cambios (impresión transaccional) y la numeración de ítems empieza en 1. — Req. 23. [C12]
- Las imágenes de la recepción son opcionales y se guardan en disco, con la ruta en la base. — Req. 11, D07. [autor]

## Clientes

- El CUIT debe cumplir el dígito verificador y el email debe tener formato válido; se valida en frontend y en backend. — Req. 16, 19. [C10]
- El CUIT no se modifica una vez creado; los clientes se desactivan, no se eliminan. — Req. 19. [conversación de Tailwind (eliminada); repo: columnas `activo` y `ultima_modificacion`]
- Las categorías de cliente son de solo lectura. — Req. 64. [C06]
- Un cliente con comprobantes u órdenes no se puede borrar (FK `ON DELETE RESTRICT`). — sin requisito. [M2, SQL]

## Usuarios

- La contraseña tiene al menos 8 caracteres y el nombre de usuario es único. — Req. 1. [C08]
- No se eliminan roles con usuarios asociados (propuesta de la IA, no confirmada). — sin requisito. [C08]

## Precios

- Un solo precio vigente por modelo y categoría; cambiar un precio cierra la vigencia anterior e inserta uno nuevo. — Req. 62. [M1, SQL]
- El precio de cada producto se guarda en `Producto.precio` al crear la orden; arranca en el precio sugerido de la lista y se puede modificar sin tocar la lista. — Req. 62, 25. [M1, M3]
- Una modificación de lista nunca cambia lo ya facturado. — Req. 62. [C01, M1]
- La actualización de la lista es masiva y atómica. — Req. 62. [M1]

## Órdenes de reparación

- Estados de la orden: 'Borrador' (antes 'Abierta') y 'Cerrada'. Una orden 'Cerrada' es final e inmutable; no se anula por ahora. — Req. 25, 28. [M3, C17, SQL]
- La orden funciona como remito: al crearla, los productos vinculados pasan a 'Reparado' o 'No Reparable' y se fija su precio individual; esto vale también para órdenes en 'Borrador'. — Req. 25. [M3, C16, autor]
- Solo se pueden cargar productos del cliente cuyo estado sea 'Recibido', 'Libre' o 'Reparado'. — Req. 25, 28. [M5, C16]
- Al desvincular una válvula de una orden en borrador conserva su estado 'Reparado' y puede reasignarse a otra orden que no esté cerrada. — Req. 28. [M5, autor]
- Pendiente de evaluar: que una válvula quede sin orden o una orden sin válvulas reparadas. — Req. 28. [autor]
- El importe total lo calcula el servidor, no el frontend. — Req. 25. [C16]
- El cliente de una orden no se puede cambiar. — Req. 28. [C16]
- La orden se imprime agrupada por modelo, pero internamente cada válvula es un objeto separado con su propio estado y precio. — Req. 27, 27.0. [C15, C13]
- La consulta de órdenes filtra por id (parcial), cliente (exacto) y estado (exacto), ordena con lista blanca y no pagina; el id de búsqueda acepta ceros a la izquierda. — Req. 26. [C14, M4]
- Repuestos en la orden: fuera del alcance actual (integración futura, Req. 39-46). — Req. 25. [M3, autor]
- La observación de una línea de orden es solo informativa y no modifica el importe (wishlist, D39). — sin requisito. [autor]

## Pagos

- Estados: 'Borrador', 'Pendiente de acreditación', 'Aceptado' y 'Rechazado'. — Req. 32.1. [M6, repo]
- Todo pago nace en 'Borrador'. — Req. 31. [repo]
- Solo se modifica o elimina un pago en 'Borrador'; uno 'Aceptado' no se toca (409). — Req. 32. [C17, M6]
- Un medio diferido (por ejemplo cheque) no puede quedar directamente en 'Aceptado': pasa por 'Pendiente de acreditación', y este estado es exclusivo de los medios diferidos. — Req. 32, 32.2. [repo]
- 'Rechazado' no se asigna por edición: solo se alcanza al resolver un pago 'Pendiente de acreditación'; este termina en 'Aceptado' o 'Rechazado'. — Req. 32.2. [M6, repo]
- Un pago 'Rechazado' no computa saldo. — Req. 32.3. [C19]

## Cuenta corriente y liquidaciones (Req. 29 y 33 implementados; 30, 34 y 35 en curso o pendientes)

- Computan saldo las órdenes 'Cerradas' y los pagos 'Aceptados'; los borradores, pendientes y rechazados no. — Req. 29, 33, 33.1. [C17, M6, R]
- `computa_saldo` no se guarda: se calcula en cada consulta sobre la vista `MovimientoCuenta`. — Req. 33. [C17]
- El resumen por cliente (Req. 29) es una agregación simple de montos por estado, sin función de ventana. — Req. 29. [autor, R]
- Un cliente inactivo mantiene su estado de cuenta consultable; solo se responde 404 si el cliente no existe. — Req. 29. [autor]
- El estado de cuenta general lista solo los clientes con movimientos que computan saldo, incluidos los inactivos; sus totales no cambian al buscar. — Req. 29. [autor]
- La pantalla de movimientos por cliente muestra por defecto solo lo que computa (órdenes 'Cerrada' y pagos 'Aceptado'); un interruptor «Mostrar movimientos que no afectan el saldo» agrega el resto del rango (borradores, pendientes y rechazados), atenuados y sin saldo progresivo. Un banner fijo explica qué computa. — Req. 34. [C19, autor]
- El movimiento de una orden se ubica por su fecha de cierre, que es cuando el cliente ya puede retirar o ya retiró lo que debe pagar; una orden no tiene fecha de entrega. — Req. 30, 33. [autor]
- Una orden en 'Borrador' no genera un movimiento firme: se ve en la vista solo a modo de consulta («lo que se viene»), ubicada por su fecha de creación, y no se asienta en el saldo ni en la liquidación. — Req. 30, 33, 34. [autor]
- La liquidación incluye el saldo inicial del período (saldo firme anterior a la fecha desde) y se emite igual si el período no tiene movimientos, con saldo inicial igual al final. No se guarda ni se numera. — Req. 30. [autor]
- El banner de la liquidación avisa de los movimientos no firmes del período y resume los anteriores al período que sean accionables (órdenes 'Borrador'; pagos 'Borrador' o 'Pendiente de acreditación'), con detalle desplegable; los pagos 'Rechazado' solo se avisan dentro del período y no se avisa de los posteriores. — Req. 30.2. [autor]
- El estado de la orden sin cerrar se llama 'Borrador'. — Req. 25, 28, 33. [autor]
- La liquidación es un PDF equivalente a imprimir la pantalla, solo con lo firme del período; si hay borradores, un banner los lista sin impedir la liquidación. — Req. 30, 30.1, 30.2. [C17, C19]
- Cerrar una orden muestra un aviso (toast) de que impactó en la cuenta del cliente. El aviso solo aparece si el backend confirma el cierre; un borrador conserva su mensaje habitual, sin aviso de impacto en la cuenta. Texto: «Orden #X cerrada exitosamente. El movimiento ha sido incorporado a la cuenta corriente del cliente.» — Req. 33.2. [M6, autor]
- Editar un borrador actualiza la vista de movimientos del cliente sin tocar el saldo firme. — Req. 35. [M6, R]

## Sin requisito asignado

- La facturación se hace fuera del sistema (ARCA). — sin requisito. [C04]
- Las liquidaciones no son un documento fiscal; son informativas. — sin requisito. [C04, autor]
- La orden de reparación es el documento que se entrega al cliente cuando retira sus productos, parecido a un ticket; se la llama «remito» por similitud. — Req. 25, 27. [autor]
- El sistema se usa en la red interna, con hasta 3 usuarios simultáneos y seguridad media o baja con autenticación. — sin requisito (no funcional). [C01]
