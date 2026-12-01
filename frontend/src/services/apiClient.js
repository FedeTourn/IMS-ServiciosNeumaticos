import { API_BASE_URL } from '../config';

/**
 * Cliente HTTP compartido del frontend. Adjunta el token de sesion, normaliza los errores
 * del backend en `Error` con `statusCode` y desempaqueta el envoltorio `{ success, message, data }`.
 * Los servicios nuevos se construyen sobre este modulo; los existentes se migran de a uno.
 * Por ahora solo expone `apiGet`; los demas metodos se agregan cuando un servicio los necesite.
 */

/**
 * Realiza una peticion GET autenticada al backend.
 * @param {string} path - Ruta relativa a `API_BASE_URL` (por ejemplo `/clients`).
 * @param {Object} [options] - Opciones de la peticion.
 * @param {Object} [options.params] - Parametros de query; se omiten los valores vacios.
 * @param {boolean} [options.fullBody=false] - Si es true devuelve el cuerpo completo de la
 * respuesta (con `message` y demas campos de la raiz) en lugar de solo `data`.
 * @returns {Promise<*>} El campo `data` de la respuesta, o el cuerpo completo con `fullBody`.
 * @throws {Error} Error con el mensaje del backend y `statusCode` con el estado HTTP.
 */
export const apiGet = async (path, { params, fullBody = false } = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}${buildQueryString(params)}`, {
        method: 'GET',
        headers: buildHeaders()
    });
    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw buildError(body, response.status);
    }
    return fullBody ? body : body.data;
};

/**
 * Arma las cabeceras estandar con el token de sesion.
 * @returns {Object} Cabeceras HTTP.
 */
const buildHeaders = () => {
    const token = localStorage.getItem('user_token');
    return {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    };
};

/**
 * Arma el query string omitiendo valores vacios (undefined, null o cadena vacia).
 * @param {Object} [params] - Parametros de query.
 * @returns {string} Query string con el prefijo `?`, o cadena vacia si no hay parametros.
 */
const buildQueryString = (params = {}) => {
    const query = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null && String(value).trim() !== '') {
            query.append(key, value);
        }
    });
    const text = query.toString();
    return text ? `?${text}` : '';
};

/**
 * Convierte el cuerpo de error del backend en un `Error` con el estado HTTP.
 * @param {Object} body - Cuerpo de la respuesta de error.
 * @param {number} status - Estado HTTP de la respuesta.
 * @returns {Error} Error con `message` y `statusCode`.
 */
const buildError = (body, status) => {
    const error = new Error(body.message || 'Error en la comunicación con el servidor.');
    error.statusCode = status;
    return error;
};
