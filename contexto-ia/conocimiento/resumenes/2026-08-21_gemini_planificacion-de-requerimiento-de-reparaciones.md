# Planificación de Requerimiento de Reparaciones
Fuente: contexto-ia/historial-ia/gemini/2026-08-21_gemini_planificacion-de-requerimiento-de-reparaciones.md · Gemini · fecha de importación 2026-08-21 (no la de la charla real)

## De qué trató
Planificación detallada del Req. 28 (modificación de órdenes de reparación) a partir de una descripción del flujo de creación, y un cambio de regla sobre las válvulas desvinculadas.

## Decisiones tomadas
- Si la orden está abierta, la modificación se comporta como la creación; si está cerrada, es de solo lectura (inmutable). El cliente de la orden no se puede cambiar. (Req. 28)
- Modelo declarativo: el frontend envía el estado final y el servicio calcula las diferencias (desvincula y vincula productos) en una transacción; endpoint `PUT /api/repair-orders/:id`. (Req. 28)
- Flujo de creación descrito por el autor: al elegir cliente se consultan sus productos en estado 'Recibido' o 'Libre' (luego también 'Reparado'), con el precio sugerido de `PrecioPorCategoria` vigente; el servicio calcula el total (no confía en el del frontend) y abre la transacción; el cliente envía un ítem por cada válvula física, aunque la pantalla las agrupe.
- Cambio de regla (nuevo): al desvincular una válvula de una orden abierta conserva su estado 'Reparado' (no vuelve a 'Recibido'), porque físicamente se guarda en otro lugar del taller; las asignables son 'Libre', 'Recibido' o 'Reparado'.

## Descartado
- Revertir la válvula a 'Recibido' al desvincularla.

## Requisitos y reglas de negocio
- Abierta o cerrada, al crear la orden las válvulas pasan a 'Reparado'; la diferencia está solo en el estado de la orden y en `fecha_cierre`.
- Estados de la orden: id 1 = Abierta, id 2 = Cerrada.

## Requisitos relacionados
Req. 28.

## Archivos y módulos tocados
`RepairOrder.update`, `Product.unlinkFromRepairOrder`, `updateRepairOrder`, `UpdateRepairOrderPage.jsx`.

## Pendientes y dudas
- Resuelto (decisión del autor): es correcto que las válvulas de una orden 'Abierta' pasen a 'Reparado'. Si están disponibles para incluirse en una orden es porque ya fueron reparadas, aunque la orden todavía necesite otras válvulas reparadas para cerrarse.
- Coincide con `memoria-2026-08-21-planificacion-reparaciones.md` y con `Requirements/Req_28.md`.

## Calidad de la fuente
Alta: una conversación con una regla de negocio redefinida, ya recogida en la Memoria.
