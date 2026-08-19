const MENU = require("../config/menu");

async function mostrarMenu(sock, from) {

    console.log("=================================");
    console.log(" ENVIANDO MENÚ");
    console.log("=================================");
    console.log("Cliente:", from);

    const respuesta = await sock.sendMessage(from, {
        text: MENU
    });

    console.log("RESPUESTA:", respuesta);
    console.log("MENÚ ENVIADO");
}


async function enviarBotonVolver(sock, from, texto) {

    await sock.sendMessage(from, {
        text: texto,
        buttons: [
            {
                buttonId: "volver_menu",
                buttonText: {
                    displayText: "↩️ Volver al menú"
                },
                type: 1
            }
        ],
        headerType: 1
    });

}


module.exports = {
    mostrarMenu,
    enviarBotonVolver
};
