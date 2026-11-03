# Estrategia de Ramificación Git para Proyectos
Fuente: contexto-ia/historial-ia/gemini/2026-05-11_gemini_estrategia-de-ramificacion-git-para-proyectos.md · Gemini · fecha de importación 2026-05-11 (no la de la charla real)

## De qué trató
Adopción de GitFlow en el repositorio, normalización de ramas, limpieza de IPs fijas en la configuración y mensajes de commit.

## Decisiones tomadas
- GitFlow adaptado: `main` (estable, con tags por cada Informe de Avance), `develop`, `feature/*`, `release/*` y `hotfix/*`. — `develop` sigue recibiendo features mientras hay un release.
- La rama `master`, que contenía todo el trabajo, se renombra a `develop`; `main` pasa a reflejar el estado estable. Se hace el traspaso ya, sin esperar a un release.
- Ruleset "Main Protection" en GitHub: sin borrar la rama, con Pull Request obligatorio y sin push forzado.
- El remoto se llama `IMS-SN`, no `origin`.
- La IP fija del servidor y del frontend se saca del código y se pasa a variables de entorno (HOST/PORT en `server.js`; `REACT_APP_API_URL` en `config.js`).
- Se define `docker-compose.yml` y los Dockerfile; el commit usa Conventional Commits.
- Rama de estabilización antes del módulo 2: `feature/refactor-pre-modulo2` (hoy hay `feature/refactor-modulo1`).

## Descartado
- Esperar a que `master` llegue a un release 1 para ordenar las ramas.
- Rama `release` para el tramo de arreglos previo al módulo 2 (hay demasiado por arreglar).

## Requisitos y reglas de negocio
Convención de commits (ver el formato de CLAUDE.md): tipo(alcance): descripción.

## Requisitos relacionados
ninguno identificado.

## Archivos y módulos tocados
`server.js`, `frontend/src/config.js`, `docker-compose.yml`, Dockerfiles, `.gitignore`.

## Pendientes y dudas
- DESVÍO (gana el repo): el repo tiene las ramas `develop`, `main` y varias `feature/*` pero `config.js` hoy usa el valor por defecto `http://localhost:3001/api` (según CLAUDE.md); no se verificó `REACT_APP_API_URL`.
- Resuelto: la protección de la rama `main` (ruleset) está implementada (confirmado por el autor).

## Calidad de la fuente
Alta para la estrategia de ramas (confirmada por el repo); el resto es consejo genérico.
