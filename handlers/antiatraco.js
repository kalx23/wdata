const { setEstado } = require("../services/stateManager");

async function antiatraco(sock, from) {

    // ==========================================
    // IMAGEN
    // ==========================================

    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785534807/planes_bjx5xb.jpg"
        },
        caption: `Claro que sí.

A continuación te envío la cotización con las características y beneficios de nuestros servicios en *Película Antiatraco* para tu vehículo. 🚙`
    });


    // ==========================================
    // VIDEO
    // ==========================================

    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785534808/pruebaseguridad_qgxt4u.mp4"
        },
        caption: "🎥 Mira cómo funciona nuestra película de seguridad Antiatraco."
    });


    // ==========================================
    // PREGUNTAR VEHÍCULO
    // ==========================================

    setEstado(from, "antiatraco_vehiculo");

    await sock.sendMessage(from, {
        text: `🚙 Para continuar con tu cotización:

Por favor indícame la *marca y modelo de tu vehículo*.

Ejemplo:
*Toyota Corolla*

o

*Mazda CX-5*

¿Cuál de estos planes te gustó más para tu vehículo?

↩️ Escribe *volver* para regresar al menú principal.

`
    });

}


module.exports = {
    antiatraco
};
