# Desvíos Proyecto: Plan vs. Avance
Fuente: contexto-ia/historial-ia/gemini/2026-04-29_gemini_desvios-proyecto-plan-vs-avance.md · Gemini · fecha de importación 2026-04-29 (no la de la charla real)

## De qué trató
Comparación entre el Plan de Proyecto y los Informes de Avance para detectar desvíos, y elección de métricas de avance.

## Decisiones tomadas
- Ya se habían decidido (según los informes, no esta charla): fusionar los cinco componentes en tres módulos; no incluir facturación (el cliente sigue usando ARCA); usar el término "válvulas"; el dashboard queda pendiente de definir con el cliente.
- Cambios de esquema entre el diseño inicial y el Módulo 1: tablas de usuario y rol, y se elimina el atributo `tipo` de `Producto` (por inconsistencias). (Req. 1-3)
- Medir el avance por Story Points por requerimiento (idea del autor), no solo por horas; la IA sugirió porcentaje de avance, Burn-up y velocidad.

## Descartado
- Gestión de facturas dentro del sistema (el cliente usa ARCA).
- Herramienta de seguimiento de horas: el autor no usa ninguna; la métrica de horas planificadas vs. reales quedó sin definir.
- Importación masiva y otras métricas (retrabajo, variación de alcance): propuestas de la IA sin aceptación explícita.

## Requisitos y reglas de negocio
- La facturación se hace fuera del sistema; el sistema solo emite liquidaciones de estado de cuenta (Req. 30).

## Requisitos relacionados
Req. 9, 10 (dashboard), Req. 30, 36-38; todo el backlog por los story points.

## Archivos y módulos tocados
Ninguno (gestión de proyecto).

## Pendientes y dudas
- El backlog tiene story points por requerimiento; la historia del cálculo está en `sprints.txt`.
- Req. 9 (Descartado en el backlog): los accesos rápidos existen y funcionan, pero pueden cambiar según el gusto del cliente.
- DESVÍO: Req. 10 figura Hecho=TRUE, pero la información del dashboard está mockeada. Pendiente conectarla al backend; el momento está por decidir.

## Calidad de la fuente
Media: citas del plan y de los informes (ya en `referencia/`); el aporte propio es la elección de story points.
