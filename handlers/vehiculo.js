const {
    guardarCliente,
    obtenerCliente
} = require("../services/clientes");

const {
    limpiarEstado
} = require("../services/stateManager");

async function procesarVehiculo(sock, from, mensaje) {

    guardarCliente(from, {
        vehiculo: mensaje
    });

    const cliente = obtenerCliente(from);

    await sock.sendMessage(from, {
        text:
`✅ Información recibida correctamente.

📋 Resumen

🚗 Servicio: ${cliente.servicio}

🚙 Vehículo: ${cliente.vehiculo}

En unos minutos uno de nuestros asesores te enviará la mejor cotización para tu vehículo.

¡Gracias por comunicarte con Alfa Polarizados! 😊`
    });

    limpiarEstado(from);

}

module.exports = {
    procesarVehiculo
};
