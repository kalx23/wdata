async function enviarPlanes(sock, from) {

    const esperar = ms => new Promise(resolve => setTimeout(resolve, ms));

    // 🥉 Cerámico HD
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1787153675/alfaceramico_qilg67.jpg"
        },
        caption: "🥉 *Plan Cerámico HD*"
    });

    await esperar(1200);

    // 🥈 Alfa HD High Control
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1787153675/alfahighcontrol_mrfsyh.jpg"
        },
        caption: "🥈 *Plan Alfa HD High Control*"
    });

    await esperar(1200);

    // 🥇 Alfa IR-R
    await sock.sendMessage(from, {
        image: {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1787153675/alfa_irr_ghcrjt.jpg"
        },
        caption: "🥇 *Plan Alfa IR-R*"
    });

    await esperar(1200);

    // 🎥 Pruebas de Seguridad
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1787154076/peliculaseguridad_i8zope.mp4"
        },
        caption: "🎥 *Pruebas de Seguridad*"
    });

    await esperar(1500);

    // 🎥 Proceso de Instalación
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1787154076/instalacion_seecyr.mp4"
        },
        caption: "🎥 *Proceso de Instalación*"
    });

    await esperar(1500);

    // 🎥 Visibilidad
    await sock.sendMessage(from, {
        video: {
            url: "https://res.cloudinary.com/dewemwkqf/video/upload/v1787154083/visibilidad_il08yd.mp4"
        },
        caption: "🎥 *Visibilidad*"
    });

    await esperar(1500);

    // Mensaje final
    await sock.sendMessage(from, {
        text: `Perfecto 👍

Ya conoces nuestros tres planes.

🥉 1️⃣ Alfa Cerámico HD

🥈 2️⃣ Alfa HD High Control

🥇 3️⃣ Alfa IR-R

¿Cuál de estos planes te gustó más para tu vehículo?

↩️  Escribe *volver* en cualquier momento para regresar al menú principal.

`

    });

}

module.exports = {
    enviarPlanes
};
