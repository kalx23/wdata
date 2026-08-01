const { mostrarMenu } = require("../handlers/menu");
const { polarizado } = require("../handlers/polarizado");
const { ppf } = require("../handlers/ppf");
const { procesarVehiculo } = require("../handlers/vehiculo");
//const { getEstado } = require("./stateManager");
const { guardarCliente } = require("./clientes");

const { getEstado, setEstado, limpiarEstado } = require("./stateManager");
async function procesarMensaje(sock, from, mensaje) {

    console.log("--------------------------------");
    console.log("Cliente :", from);
    console.log("Mensaje :", mensaje);
    console.log("--------------------------------");

    const texto = mensaje.toLowerCase().trim();

    const estado = getEstado(from);

    // ===============================
    // Esperando información del vehículo
    // ===============================


if (estado === "esperandoDatosPPF") {

    await procesarVehiculo(
        sock,
        from,
        mensaje
    );

    return;

}



    if (estado === "esperandoVehiculo") {

        await procesarVehiculo(
            sock,
            from,
            mensaje
        );

        return;
    }

    // ===============================
    // Menú principal
    // ===============================
    switch (texto) {

        case "hola":
        case "menu":
        case "menú":
        case "inicio":
        case "buenas":
        case "buenos dias":
        case "buenos días":
        case "buenas tardes":
        case "buenas noches":

            await mostrarMenu(sock, from);
            break;

        // Polarizado
        case "1":
        case "polarizado":
        case "polarizado vehicular":

            await polarizado(sock, from);
            break;

        // PPF
       case "2":
case "ppf":

    await ppf(sock, from);
    break;

        // Antiatraco
        case "3":
        case "antiatraco":

            await sock.sendMessage(from, {
                text: "🚧 Estamos configurando el módulo de Película Antiatraco."
            });
            break;

        // Arquitectónico
        case "4":
        case "arquitectonico":
        case "arquitectónico":

            await sock.sendMessage(from, {
                text: "🚧 Estamos configurando el módulo de Polarizado Arquitectónico."
            });
            break;

        // Detailing
        case "5":
        case "detailing":

            await sock.sendMessage(from, {
                text: "🚧 Estamos configurando el módulo de Detailing Profesional."
            });
            break;

        default:

            await sock.sendMessage(from, {
                text: "No entendí tu mensaje.\n\nEscribe *Hola* para ver el menú principal."
            });

    }

}

module.exports = {
    procesarMensaje
};
