const { setEstado } = require("../services/stateManager");
const { guardarCliente } = require("../services/clientes");

async function ppf(sock, from) {

    setEstado(from, "esperandoDatosPPF");

    guardarCliente(from, {
        servicio: "PPF"
    });

    await sock.sendMessage(from, {
        text: `¡Hola! 🚗

🛡️ Protección PPF para que tu carro luzca siempre como nuevo. ✨

Para ayudarte mejor, cuéntame:

👉 ¿Qué carro quieres proteger?
(Marca y modelo)

👉 ¿Qué partes te interesan?

🛡️ Full PPF – Cobertura total

🎨 Pintura completa

🖤 Partes Piano Black

🔹 Partes Acrílicas

💬 Con esos datos te preparo una propuesta totalmente personalizada.

🤝 En cuanto me envíes la información, elaboraré la cotización y te asesoraré para que elijas la protección ideal para tu vehículo.`
    });

}

module.exports = {
    ppf
};
