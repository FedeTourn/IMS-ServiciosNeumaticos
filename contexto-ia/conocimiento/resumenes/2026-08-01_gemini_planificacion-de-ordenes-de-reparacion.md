# Planificación de Órdenes de Reparación
Fuente: contexto-ia/historial-ia/gemini/2026-08-01_gemini_planificacion-de-ordenes-de-reparacion.md · Gemini · fecha de importación 2026-08-01 (no la de la charla real)

## De qué trató
Planificación de los Req. 27 (impresión) y 28 (detalle y modificación de órdenes de reparación), con la pantalla de detalle como paso previo.

## Decisiones tomadas
- Se parte de un «pseudo requerimiento» de detalle (Req. 27.0): hasta que esté resuelto no se avanza con los demás. La pantalla de detalle usa la de creación como base, con los mismos componentes y la misma agrupación, pero de solo lectura por ahora.
- El backend trae el producto completo (con tipo y modelo), sin agruparlo: se agrupa en el frontend, porque agrupar en el servidor haría perder la identidad de cada válvula y complicaría quitar o agregar productos al modificar. (Req. 27, 28)
- La agrupación por modelo se muestra siempre en pantalla, para que el usuario vea antes de imprimir lo que saldrá en el remito (WYSIWYG).
- Se usa la misma metodología de agrupación que en la creación (sin `useMemo`), por pedido del autor.
- Desarrollo de abajo hacia arriba: primero la UI mockeada, y de ahí se define lo que hace falta del backend.

## Descartado
- Agrupar los productos en el servicio del backend para órdenes abiertas.
- Dos flujos distintos (abiertas y cerradas/entregadas): no se sabe cuánto simplifica.

## Requisitos y reglas de negocio
- El detalle de una orden incluye el tipo del producto, porque se usa en la descripción.

## Requisitos relacionados
Req. 27, 27.0 (en `sprints.txt`), 28.

## Archivos y módulos tocados
`RepairOrder.findById`, `getRepairOrderById`, `RepairOrderDetailPage.jsx` (mockup), `CreateRepairOrderPage.jsx` (referencia).

## Pendientes y dudas
- WISHLIST: estado «Entregada» de las órdenes (ver `2026-07-25_gemini_refactorizacion-de-ordenes-de-reparacion.md`); se confirmará con el sistema en uso.
- Las órdenes de reparación solo tienen documento de requerimiento para el Req. 28; esta conversación sirve de contexto para reconstruir los de los Req. 25-27.

## Calidad de la fuente
Media: decisiones de diseño claras, parcialmente en la Memoria del 25/07.
