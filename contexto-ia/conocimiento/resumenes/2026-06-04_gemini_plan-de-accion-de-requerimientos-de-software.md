# Plan de Acción de Requerimientos de Software
Fuente: contexto-ia/historial-ia/gemini/2026-06-04_gemini_plan-de-accion-de-requerimientos-de-software.md · Gemini · fecha de importación 2026-06-04 (no la de la charla real)

## De qué trató
Plan de exploración (tipo sprint planning, sin código) para los requerimientos 15, 20, 60, 61, 62, 64 y 65, tratados como historias de usuario.

## Decisiones tomadas
- Cada requerimiento se explora y desglosa por separado, uno por uno, para poder medir el trabajo dedicado a cada uno (pedido del autor).
- Bloque 1, gestión de catálogos: Req. 60 (tipos de producto), 61 (modelos), 64 (categorías de cliente) y 65 (diccionario de estados). El diccionario de estados se trata como una máquina de estados finita (FSM).
- Los modelos pertenecen a un tipo (FK) y los estados tienen transiciones permitidas, en una tabla de reglas (la IA propuso `TransicionEstado`; el repo usa `DiccionarioEstado`).

## Descartado
- Bloque 2, importación por lotes (Req. 15 y 20): CSV con `csv-parser` en stream y una transacción única con rollback. Los requerimientos 15 y 20 están Descartados en el backlog, así que lo conversado no se implementa.
- Tabla `TransicionEstado`: el repo la reemplazó por `DiccionarioEstado`.

## Requisitos y reglas de negocio
- Un producto no puede pasar de 'Entregado' a 'En Reparación' (la FSM lo evita).

## Requisitos relacionados
Req. 60, 61, 62, 64, 65 (Hechos); Req. 15 y 20 (Descartados).

## Archivos y módulos tocados
Tablas `TipoProducto`, `ModeloProducto`, `EstadoProducto`, `DiccionarioEstado`.

## Pendientes y dudas
- DESVÍO (gana el repo): nombres propuestos por la IA para tablas y columnas (por ejemplo `nombre_tipo`, `id_tipo_producto`) pueden no coincidir con `migracion_taller.sql`.

## Calidad de la fuente
Baja-media: planificación genérica; el único dato firme es el criterio de trabajar un requerimiento por vez.
