# Desglose de tareas para comprobantes de recepción
Fuente: contexto-ia/referencia/Memoria de proyecto.md, líneas 678-740 · proveedor no indicado (texto de memoria redactado con asistencia de IA) · 24/06/2026

## De qué trató
Planificación y diseño de los Req. 21-24 (alta, consulta, impresión y modificación de comprobantes de recepción) y de la metodología de desglose.

## Decisiones tomadas
- Desglose vertical por requerimiento individual, no por capas horizontales, para cumplir el Definition of Done por requerimiento.
- FK con `ON DELETE RESTRICT`: no se puede borrar un cliente con comprobantes. (Req. 21)
- `registerReceiptWithProducts` crea el comprobante y sus productos en una transacción (`beginTransaction`/`commit`/`rollback`) con inyección de `connection` en los DAO. (Req. 21)
- Validación previa a abrir la transacción: al menos un producto válido y cliente existente. (Req. 21)
- Anti Mass Assignment: desestructurar solo los campos autorizados, nunca pasar `req.body` completo.
- Middlewares de validación de forma (pre-flight) en la capa de exposición.
- UI: campo calculado "Descripción Válvula" armado en el cliente (el atributo Tipo se quitó de `Producto` por 3FN).
- Consulta (Req. 22): query strings que el cliente limpia; whitelist de orden en el servicio con default `fecha_recepcion DESC`; orden bidireccional resuelto por MySQL.
- Impresión (Req. 23): `@media print` con clases `print:` de Tailwind, una sola vista de detalle/plantilla, sin generar PDF en el servidor. Flujo de "impresión transaccional": se persiste el estado antes de imprimir.
- Detalle y edición (Req. 23-24): `getReceiptById` con subconsultas en paralelo; `updateReceipt` solo permite fecha y observaciones.
- Inmutabilidad (Req. 24): si algún producto salió de 'Recibido', el servicio responde 409.
- Tests: Jest con mocks (rollback) y Supertest.

## Descartado
- Inserción masiva (Bulk Insert) en `Producto`: se describe primero como implementada y luego se opta por delegar al DAO `Product` con promesas concurrentes en la misma transacción (SRP y mantenibilidad).

## Requisitos y reglas de negocio
- Un producto no puede existir sin comprobante de recepción.
- Un comprobante solo es editable mientras todos sus productos estén en 'Recibido'.
- Solo fecha y observaciones son modificables.

## Requisitos relacionados
Req. 21, 22, 23, 24 (todos Hecho).

## Archivos y módulos tocados
`registerReceiptWithProducts`, `getReceiptById`, `updateReceipt`, DAO `Product`, vista de detalle/impresión, tabla de comprobantes.

## Pendientes y dudas
- Resuelto: la creación de productos reutiliza el modelo `Product` con promesas en la misma transacción; no hay `insertBulkProducts` propio (decisión del autor, de una conversación de Gemini).
- No verificado contra el repo.

## Calidad de la fuente
Media: texto académico sin diálogo; se toma como lo implementado, sin separar lo propuesto de lo aceptado.
