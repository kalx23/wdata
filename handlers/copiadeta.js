const { setEstado } = require("../services/stateManager");

async function detailing(sock, from) {

    await sock.sendMessage(from, {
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

🚗 *Para continuar, indícame la marca y modelo de tu vehículo.*`,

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

    setEstado(from, "detailing_vehiculo");
}

module.exports = {
    detailing
};
