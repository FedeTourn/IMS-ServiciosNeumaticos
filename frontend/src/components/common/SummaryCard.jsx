import React from 'react';

// Nombres de clase completos y literales: Tailwind solo genera las clases que encuentra escritas enteras
const VARIANT_CLASSES = {
    default: 'summary-card--default',
    highlight: 'summary-card--highlight'
};

/**
 * Tarjeta de resumen con una etiqueta, un valor destacado y una leyenda opcional.
 * Pensada para paneles de totales (por ejemplo el estado de cuenta de un cliente).
 * @param {Object} props - Propiedades del componente.
 * @param {string} props.label - Titulo de la tarjeta (que se esta midiendo).
 * @param {string} props.value - Valor ya formateado para mostrar (por ejemplo "$ 520.000,00").
 * @param {string} [props.caption] - Leyenda breve bajo el valor que aclara su criterio de calculo.
 * @param {'default'|'highlight'} [props.variant='default'] - `highlight` resalta la tarjeta principal del panel.
 */
const SummaryCard = ({ label, value, caption, variant = 'default' }) => (
    <div className={`summary-card ${VARIANT_CLASSES[variant]}`}>
        <span className="summary-card-label">{label}</span>
        <span className="summary-card-value">{value}</span>
        {caption && <span className="summary-card-caption">{caption}</span>}
    </div>
);

export default SummaryCard;
