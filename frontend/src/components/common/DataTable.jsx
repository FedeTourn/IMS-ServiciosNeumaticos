import React from 'react';

// Nombres de clase completos y literales: Tailwind solo genera las clases que encuentra escritas enteras
const ALIGN_CLASSES = {
    left: 'data-table-cell--left',
    right: 'data-table-cell--right'
};

const ARIA_SORT = { ASC: 'ascending', DESC: 'descending' };

const ROW_VARIANT_CLASSES = {
    muted: 'data-table-row--muted',
    highlight: 'data-table-row--highlight',
    'tint-blue': 'data-table-row--tint-blue',
    'tint-amber': 'data-table-row--tint-amber',
    shaded: 'data-table-row--shaded'
};

/**
 * Tabla de datos generica. Cada columna decide como mostrar su celda mediante `render`,
 * asi la misma tabla sirve para listados de distinta forma.
 * @param {Object} props - Propiedades del componente.
 * @param {Array<{key: string, label: string, align?: 'left'|'right', sortable?: boolean, render: function(Object): React.ReactNode}>} props.columns -
 * Columnas: `label` es el encabezado, `align` la alineacion del contenido (por defecto `left`)
 * y `render` recibe la fila y devuelve el contenido de la celda. Con `sortable` el encabezado
 * es un boton que pide ordenar por la `key` de la columna (la tabla no reordena las filas).
 * @param {string} [props.sortBy] - `key` de la columna por la que vienen ordenadas las filas.
 * @param {'ASC'|'DESC'} [props.sortOrder] - Sentido del orden actual.
 * @param {function(string)} [props.onSort] - Se invoca con la `key` al presionar un encabezado ordenable.
 * @param {Array<Object>} props.rows - Filas a mostrar.
 * @param {function(Object): string|number} props.getRowKey - Devuelve la clave unica de una fila.
 * @param {function(Object): (string|Array<string>|undefined)} [props.getRowVariant] - Variante o variantes
 * visuales de una fila (se pueden combinar): `muted` la atenua (informativa), `highlight` la resalta
 * (por ejemplo un saldo inicial), `tint-blue` y `tint-amber` le dan un fondo suave para distinguir tipos de fila, y `shaded` un
 * fondo gris que tambien se imprime.
 * @param {string} [props.emptyMessage='No hay datos para mostrar.'] - Texto cuando no hay filas.
 */
const DataTable = ({
    columns, rows, getRowKey, getRowVariant, sortBy, sortOrder, onSort, emptyMessage = 'No hay datos para mostrar.'
}) => {
    if (rows.length === 0) {
        return <div className="data-table-empty">{emptyMessage}</div>;
    }

    return (
        <div className="data-table-wrapper">
            <table className="data-table">
                <thead>
                    <tr>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                className={`data-table-head-cell ${ALIGN_CLASSES[column.align || 'left']}`}
                                aria-sort={column.key === sortBy ? ARIA_SORT[sortOrder] : undefined}
                            >
                                {column.sortable ? (
                                    <button type="button" className="data-table-sort" onClick={() => onSort(column.key)}>
                                        {column.label}
                                        {column.key === sortBy && <span aria-hidden="true">{sortOrder === 'ASC' ? ' ▲' : ' ▼'}</span>}
                                    </button>
                                ) : column.label}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={getRowKey(row)} className={`data-table-row ${buildVariantClasses(row, getRowVariant)}`}>
                            {columns.map((column) => (
                                <td key={column.key} className={`data-table-cell ${ALIGN_CLASSES[column.align || 'left']}`}>
                                    {column.render(row)}
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

/**
 * Convierte la variante o variantes de una fila en sus clases CSS.
 * @param {Object} row - Fila de la tabla.
 * @param {function(Object): (string|Array<string>|undefined)} [getRowVariant] - Resolutor de variantes.
 * @returns {string} Clases separadas por espacios (vacio si la fila no tiene variantes).
 */
const buildVariantClasses = (row, getRowVariant) => {
    if (!getRowVariant) return '';
    return [].concat(getRowVariant(row) || []).map((variant) => ROW_VARIANT_CLASSES[variant]).join(' ');
};

export default DataTable;
