# Estimación de Story Points para Backlog
Fuente: contexto-ia/historial-ia/gemini/2026-05-07_gemini_estimacion-de-story-points-para-backlog.md · Gemini · fecha de importación 2026-05-07 (no la de la charla real)

## De qué trató
Estimación de complejidad, esfuerzo, incertidumbre y puntos de los ~60 requerimientos, más nuevos requerimientos de configuración y administración, y el formato de importación por lotes.

## Decisiones tomadas
- Los CRUD estándar se anclan en 3 SP; lo transaccional (recepción, liquidaciones) en 8; los envíos de email automáticos en 13 (candidatos a desglosar). (Req. 36-38)
- La "Interfaz de Configuración" no es un requerimiento en sí: es un contenedor que se desglosa en funcionalidades concretas (idea del autor, aceptada).
- Nuevos requerimientos del autor: gestionar tipos y modelos de producto, listas de precios por categoría de cliente, historial de producto, consulta de categorías de cliente (sin modificar), pagos recibidos y estados de producto. (Req. 60-65)
- El autor no quiere modificar categorías de cliente: solo consultarlas. (Req. 64)

## Descartado
- Gestión de roles como CRUD y gestión de proveedores dentro de configuración: propuestos en el desglose; el backlog final no tiene el CRUD de roles y los proveedores están Descartados (Req. 48-51).
- Importación por lotes en CSV (la IA la recomienda como formato más simple): las importaciones están Descartadas (Req. 15, 20, 47, 51, 59).
- Gestión de estados de producto como CRUD: en el backlog solo existe el diccionario de consulta (Req. 65).

## Requisitos y reglas de negocio
- Req. 64: las categorías de cliente son de solo lectura.
- Req. 63 (historial de producto): se consulta desde la descripción de cada producto (wishlist por ahora).

## Requisitos relacionados
Req. 15, 20, 47, 59 (importaciones Descartadas), Req. 36-38, 60-65.

## Archivos y módulos tocados
`Requirements/BACKLOG.csv` (columnas de estimación).

## Pendientes y dudas
- La numeración de esa charla (59 a 70) difiere de la actual (60 a 65): rige el backlog.
- WISHLIST (decisión del autor): el "Req. 70, auditoría de pagos recibidos" es un documento formal, una exportación de pagos por rango de fechas. No está en el backlog y no se implementa por ahora; queda para después de la presentación académica.

## Calidad de la fuente
Media: la numeración y varias propuestas quedaron superadas por el backlog vigente.
