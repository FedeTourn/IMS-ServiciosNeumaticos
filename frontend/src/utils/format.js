/**
 * Da formato de pesos argentinos a un monto numerico.
 * @param {number} amount - Monto a formatear.
 * @returns {string} Monto formateado (por ejemplo "$ 520.000,00").
 */
export const formatCurrency = (amount) =>
    new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);

/**
 * Convierte una fecha ISO sin hora (`YYYY-MM-DD`) a `DD/MM/AAAA` sin pasar por `Date`,
 * para evitar el corrimiento de un dia por la zona horaria.
 * @param {string} isoDate - Fecha en formato `YYYY-MM-DD`.
 * @returns {string} Fecha en formato `DD/MM/AAAA`.
 */
export const formatDate = (isoDate) => {
    const [year, month, day] = isoDate.split('-');
    return `${day}/${month}/${year}`;
};
