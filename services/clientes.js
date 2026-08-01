const clientes = new Map();

function guardarCliente(numero, datos) {

    const cliente = clientes.get(numero) || {};

    clientes.set(numero, {
        ...cliente,
        ...datos,
        actualizado: new Date()
    });

}

function obtenerCliente(numero) {

    return clientes.get(numero);

}

function eliminarCliente(numero) {

    clientes.delete(numero);

}

module.exports = {
    guardarCliente,
    obtenerCliente,
    eliminarCliente
};
