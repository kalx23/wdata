
const menu = require("../config/menu");

async function mostrarMenu(sock, from) {

    console.log("=================================");
    console.log(" ENVIANDO MENÚ");
    console.log("=================================");
    console.log("Cliente:", from);

    try {

        const respuesta = await sock.sendMessage(from, {
            text: menu
        });

        console.log("MENÚ ENVIADO");
        console.log(respuesta);

    } catch (error) {

        console.error("ERROR ENVIANDO MENÚ");
        console.error(error);

    }

}

module.exports = {
    mostrarMenu
};
