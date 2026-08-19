const {
    proto,
    generateWAMessageFromContent
} = require("@whiskeysockets/baileys");

const {
    setEstado
} = require("../services/stateManager");


async function detailing(sock, from) {

    console.log("=================================");
    console.log("🧪 DETAILING - BOTÓN INTERACTIVO");
    console.log("Cliente:", from);
    console.log("=================================");


    const mensaje =
        generateWAMessageFromContent(
            from,
            {
                viewOnceMessage: {
                    message: {
                        interactiveMessage:
                            proto.Message.InteractiveMessage.create({

                                body:
                                    proto.Message.InteractiveMessage.Body.create({
                                        text: `✨ *¡Dale a tu vehículo el cuidado premium que realmente merece!* 🚗✨

Nuestro *Detailing Profesional* va mucho más allá de un lavado común. Es un proceso completo diseñado para restaurar, proteger y resaltar cada detalle de tu vehículo.

🔹 *Descontaminación y tratamiento de pintura*
Eliminamos impurezas profundas y devolvemos el brillo original.

🔹 *Limpieza profunda de tapicería, techos y tapetes*
Removemos manchas, suciedad y olores.

🔹 *Lavado de motor y chasis*
Limpieza técnica para mejorar la apariencia de tu vehículo.

🔹 *Lavado general detallado*
Cada rincón se limpia con precisión.

🔹 *Hidratación de partes negras*
Recuperamos el color y la apariencia de plásticos y molduras.

💎 *No es solo limpieza… es una transformación.*

🚗 *Para continuar, indícame la marca y modelo de tu vehículo.*`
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

                                                buttonParamsJson:
                                                    JSON.stringify({
                                                        display_text:
                                                            "↩️ Volver al menú",

                                                        id:
                                                            "volver_menu"
                                                    })
                                            }
                                        ]

                                    })

                            })
                    }
                }
            },
            {
                userJid: from
            }
        );


    console.log(
        "Mensaje generado:",
        mensaje.key.id
    );


    try {

        await sock.sendMessage(
            from,
            mensaje.message
        );

        console.log(
            "✅ DETAILING ENVIADO"
        );

    } catch (error) {

        console.error(
            "❌ ERROR ENVIANDO DETAILING:"
        );

        console.error(
            error.message
        );

        return;

    }


    setEstado(
        from,
        "detailing_vehiculo"
    );

}


module.exports = {
    detailing
};
