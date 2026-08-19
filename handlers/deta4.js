const { setEstado } = require("../services/stateManager");
const { proto } = require("@whiskeysockets/baileys");

async function detailing(sock, from) {

    console.log("=================================");
    console.log("🧪 ENVIANDO DETAILING INTERACTIVO");
    console.log("Cliente:", from);
    console.log("=================================");

    const interactiveMessage =
        proto.Message.InteractiveMessage.create({
            body:
                proto.Message.InteractiveMessage.Body.create({
                    text:
                        "✨ *DETAILING PROFESIONAL* 🚗\n\n" +
                        "Servicio completo de limpieza y cuidado premium.\n\n" +
                        "🚗 Indícame la marca y modelo de tu vehículo."
                }),

            footer:
                proto.Message.InteractiveMessage.Footer.create({
                    text: "Alfa Polarizados"
                }),

            nativeFlowMessage:
                proto.Message.InteractiveMessage.NativeFlowMessage.create({
                    buttons: [
                        {
                            name: "quick_reply",
                            buttonParamsJson: JSON.stringify({
                                display_text: "↩️ Volver al menú",
                                id: "volver_menu"
                            })
                        }
                    ]
                })
        });


    console.log(
        "InteractiveMessage construido correctamente"
    );


    await sock.sendMessage(from, {
        viewOnceMessage: {
            message: {
                interactiveMessage
            }
        }
    });


    console.log(
        "✅ Mensaje interactivo enviado"
    );


    setEstado(
        from,
        "detailing_vehiculo"
    );
}


module.exports = {
    detailing
};
