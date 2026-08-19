async function enviarPlanes(sock, from) {

    const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));

    // 🥉 Cerámico HD
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_tsimeq.jpg"
        },
        caption: "🥉 *Plan Cerámico HD*"
    });

    await esperar(1200);

    // 🥈 Alfa HD High Control
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_1_jspfte.jpg"
        },
        caption: "🥈 *Plan Alfa HD High Control*"
    });

    await esperar(1200);

    // 🥇 Alfa IR-R
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_2_f2eb9i.jpg"
        },
        caption: "🥇 *Plan Alfa IR-R*"
    });

    await esperar(1200);

    // 🎥 Prueba de Seguridad
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785534808/pruebaseguridad_qgxt4u.mp4"
        },
        caption: "🎥 *Prueba de Seguridad*"
    });

    await esperar(1500);

    // 🎥 Proceso de Instalación
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1785944728/WhatsApp_Video_2026-08-04_at_4.35.33_PM_tkn8uf.mp4"
        },
        caption: "🎥 *Proceso de Instalación*"
    });

    await esperar(1500);

    // Mensaje final
    await sock.sendMessage(from, {
        text: `Perfecto 👍

Ya conoces nuestros tres planes.

🥉 1️⃣Alfa  Cerámico HD

🥈 2️⃣ Alfa HD High Control

🥇 3️⃣ Alfa IR-R

Cual de estos planes te gusto más para tu vehiculo?`
    });

}

module.exports = {
    enviarPlanes
};
