async function enviarPlanes(sock, from) {

    // 🥉 Cerámico HD
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_tsimeq.jpg"
        },
        caption: "🥉 *Plan Cerámico HD*"
    });

    // 🥈 Alfa HD High Control
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_1_jspfte.jpg"
        },
        caption: "🥈 *Plan Alfa HD High Control*"
    });

    // 🥇 Alfa IR-R
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_2_f2eb9i.jpg"
        },
        caption: "🥇 *Plan Alfa IR-R*"
    });

    // 🎥 Prueba de Seguridad
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785534808/pruebaseguridad_qgxt4u.mp4"
        },
        caption: "🎥 *Prueba de Seguridad*\n\nConoce la resistencia y protección que ofrecen nuestras películas de seguridad."
    });

    // 🎥 Proceso de Instalación
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785944728/WhatsApp_Video_2026-08-04_at_4.35.33_PM_tkn8uf.mp4"
        },
        caption: "🎥 *Proceso de Instalación*\n\nAsí realizamos una instalación profesional en Alfa Polarizados."
    });

    // Pregunta final
    await sock.sendMessage(from, {
        text: `Perfecto 👍

Ya conoces nuestros tres planes:

🥉 1️⃣ Cerámico HD

🥈 2️⃣ Alfa HD High Control

🥇 3️⃣ Alfa IR-R

¿Cuál deseas instalar en tu vehículo?

Responde con el número o el nombre del plan.`
    });

}

module.exports = {
    enviarPlanes
};
