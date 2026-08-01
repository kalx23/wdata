const { guardarCliente } = require("../services/clientes");
const { setEstado } = require("../services/stateManager");

async function polarizado(sock, from) {

    guardarCliente(from, {
        servicio: "Polarizado"
    });

    setEstado(from, "polarizado_vehiculo");

    await sock.sendMessage(from, {
        text: `¡Hola! 🚗

Para brindarte la mejor cotización necesito conocer tu vehículo.

🚙 ¿Qué carro deseas polarizar?

Escríbeme la *marca y modelo*.

Ejemplo:

• Mazda CX-5
• Toyota Prado
• BMW X3
• Kia Sportage`
    });

}

module.exports = {
    polarizado
};
