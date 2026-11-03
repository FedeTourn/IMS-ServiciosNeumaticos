# Validación de Datos: Frontend y Backend
Fuente: contexto-ia/historial-ia/gemini/2026-05-28_gemini_validacion-de-datos-frontend-y-backend.md · Gemini · fecha de importación 2026-05-28 (no la de la charla real)

## De qué trató
Validar CUIT (dígito verificador) y email al crear o modificar un cliente, dónde hacerlo y cómo compartir el código; después, cierre de la rama de refactor del módulo 1.

## Decisiones tomadas
- Validar en ambos lados: frontend para la experiencia del usuario y backend como guardián final (defensa en profundidad). — Req. 16, 19.
- Un módulo de validación puro (`validation.js`, con `isValidCUIT` e `isValidEmail`) copiado en `frontend/src/shared` y `backend/src/shared`, porque Create React App no deja importar fuera de `src/`.
- En el formulario de clientes, un CUIT o email inválido mueve el foco al campo y muestra un aviso (control con `useRef`), igual que el `required` nativo.
- Se mergea `feature/refactor-modulo1` a `develop` mediante un pull request en GitHub; un commit olvidado se subió después.

## Descartado
- Importar un módulo de validación ubicado fuera de `src/` en el frontend.
- Depender de la validación nativa del navegador para CUIT y email.

## Requisitos y reglas de negocio
- El CUIT debe cumplir el dígito verificador.
- El email debe tener un formato válido.
- La validación de unicidad ya existía (Req. 16).

## Requisitos relacionados
Req. 16, 19.

## Archivos y módulos tocados
`frontend/src/shared/validation.js` (o `utils`), `backend/src/shared/validation.js`, `CreateClientPage.jsx`, `client.service.js`.

## Pendientes y dudas
- WISHLIST: unificar el módulo de validación, hoy duplicado en frontend y backend y sincronizado a mano. Se evaluará más adelante si vale la pena (decisión del autor).
- En `CreateClientPage.jsx` el import real es `../../utils/validation`; el nombre de la carpeta final se confirma en el repo.

## Calidad de la fuente
Alta: dos reglas de dominio explícitas y la decisión de duplicar el módulo.
