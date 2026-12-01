import React from 'react';

// Nombres de clase completos y literales: Tailwind solo genera las clases que encuentra escritas enteras
const TONE_CLASSES = {
    neutral: 'badge--neutral',
    success: 'badge--success',
    warning: 'badge--warning',
    danger: 'badge--danger'
};

/**
 * Etiqueta (pildora) para mostrar un estado o categoria breve con un color semantico.
 * @param {Object} props - Propiedades del componente.
 * @param {'neutral'|'success'|'warning'|'danger'} [props.tone='neutral'] - Color segun el significado:
 * `neutral` (gris, informativo), `success` (verde, confirmado), `warning` (ambar, pendiente)
 * y `danger` (rojo, rechazado).
 * @param {React.ReactNode} props.children - Texto de la etiqueta.
 */
const Badge = ({ tone = 'neutral', children }) => (
    <span className={`badge ${TONE_CLASSES[tone]}`}>{children}</span>
);

export default Badge;
