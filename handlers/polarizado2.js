const { guardarCliente } = require("../services/clientes");
const delay = require("../utils/delay");

const { setEstado } = require("../services/stateManager");

async function polarizado(sock, from) {

    setEstado(from, "esperandoVehiculo");

guardarCliente(from,{
    servicio:"Polarizado"
});

    await sock.sendMessage(from, {
        text: `Claro que sí 😊

A continuación te envío la cotización con las características y beneficios de nuestros servicios para polarizar tu vehículo 🚗`
    });

    await delay(1000);

    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_tsimeq.jpg"
        },
        caption: "Plan 1"
    });

    await delay(1000);

    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_1_jspfte.jpg"
        },
        caption: "Plan 2"
    });

    await delay(1000);

    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_2_f2eb9i.jpg"
        },
        caption: "Plan 3"
    });

    await delay(1000);

    await sock.sendMessage(from, {
        text: `Ahora indícame:

🚗 Marca

🚗 Modelo

📅 Año

para enviarte la mejor cotización.`
    });

}

module.exports = {
    polarizado
};
