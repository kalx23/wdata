const estados = new Map();

function setEstado(usuario, estado) {
    estados.set(usuario, estado);
}

function getEstado(usuario) {
    return estados.get(usuario);
}

function limpiarEstado(usuario) {
    estados.delete(usuario);
}

module.exports = {
    setEstado,
    getEstado,
    limpiarEstado
};
