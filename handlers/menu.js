async function mostrarMenu(sock, from) {

    console.log("=================================");
    console.log(" ENVIANDO MENÚ");
    console.log("=================================");
    console.log("Cliente:", from);

    const respuesta = await sock.sendMessage(from, {
        text: "PRUEBA 123"
    });

    console.log("RESPUESTA:", respuesta);
    console.log("MENÚ ENVIADO");
}

module.exports = {
    mostrarMenu
};
