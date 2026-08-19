async function antiatraco(sock, from) {

    // Imagen
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785534807/planes_bjx5xb.jpg"
        },
        caption: `Claro que sí.

A continuación te envío la cotización con las características y beneficios de nuestros servicios en *Película Antiatraco* para tu vehículo. 🚙`
    });

    // Video
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785534808/pruebaseguridad_qgxt4u.mp4"
        },
        caption: "🎥 Mira cómo funciona nuestra película de seguridad Antiatraco."
    });

}

module.exports = {
    antiatraco
};
