const { guardarCliente } = require("../services/clientes");
const { setEstado } = require("../services/stateManager");

async function arquitectonico(sock, from) {

    guardarCliente(from, {
        servicio: "Arquitectónico"
    });

    setEstado(from, "arquitectonico_lugar");

    await sock.sendMessage(from, {
        text: `¡Excelente! 🏢

Para brindarte una cotización necesito conocer algunos datos.

📍 ¿En qué lugar deseas instalar la película?

Ejemplos:

• Casa
• Apartamento
• Oficina
• Local Comercial
• Consultorio
• Edificio


↩️  Escribe *volver* en cualquier momento para regresar al menú principal.

`
    });

}

module.exports = {
    arquitectonico
};
