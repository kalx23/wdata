async function enviarPlanes(sock, from) {

    console.log("=================================");
    console.log(" ENVIANDO PLANES");
    console.log("=================================");

    const planes = [
        {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_tsimeq.jpg",
            caption: "🥉 *Cerámico HD*"
        },
        {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_1_jspfte.jpg",
            caption: "🥈 *Alfa HD High Control*"
        },
        {
            url: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785450253/WhatsApp_Image_2026-07-09_at_12.47.49_PM_2_f2eb9i.jpg",
            caption: "🥇 *Alfa IR-R*"
        }
    ];

    for (const plan of planes) {

        await sock.sendMessage(from, {
            image: { url: plan.url },
            caption: plan.caption
        });

        await new Promise(resolve => setTimeout(resolve, 1200));
    }

    await sock.sendMessage(from, {
        text:
`Perfecto 👍

Ya conoces nuestros tres planes.

¿Cuál deseas instalar en tu vehículo?

🥉 1️⃣ Cerámico HD

🥈 2️⃣ Alfa HD High Control

🥇 3️⃣ Alfa IR-R

Responde con el número o el nombre del plan.`
    });

}

module.exports = {
    enviarPlanes
};
