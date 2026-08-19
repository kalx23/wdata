const { setEstado } = require("../services/stateManager");
const { guardarCliente } = require("../services/clientes");


async function ppf(sock, from) {

    console.log("########## ENTRÓ A PPF ##########");
    console.log("Cliente:", from);

    setEstado(from, "ppf_vehiculo");

    console.log("Estado guardado");

    guardarCliente(from, {
        servicio: "PPF"
    });

    ...
}

async function ppf(sock, from) {

    // Primer estado del flujo PPF
    setEstado(from, "ppf_vehiculo");

    guardarCliente(from, {
        servicio: "PPF"
    });

    await sock.sendMessage(from, {
        text: `¡Hola! 🚗

🛡️ *Protección PPF para que tu carro luzca siempre como nuevo.* ✨

Para comenzar, indícame:

🚙 *¿Qué carro quieres proteger?*

Escríbeme la *marca y modelo*.

Ejemplo:

• Mazda CX-5
• Toyota Prado TX
• BMW X3
• Kia Sportage

↩️  Escribe *volver* en cualquier momento para regresar al menú principal.
`
    });

}

module.exports = {
    ppf
};
