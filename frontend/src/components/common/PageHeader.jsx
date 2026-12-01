import React from 'react';

/**
 * Cabecera de pagina con titulo, subtitulo opcional y un espacio para acciones a la derecha.
 * @param {Object} props - Propiedades del componente.
 * @param {string} props.title - Titulo de la pagina.
 * @param {string} [props.subtitle] - Texto secundario bajo el titulo.
 * @param {React.ReactNode} [props.children] - Acciones (por ejemplo un boton "Volver") alineadas a la derecha.
 */
const PageHeader = ({ title, subtitle, children }) => (
    <div className="page-header">
        <div>
            <h1 className="page-header-title">{title}</h1>
            {subtitle && <p className="page-header-subtitle">{subtitle}</p>}
        </div>
        {children && <div className="page-header-actions">{children}</div>}
    </div>
);

export default PageHeader;
