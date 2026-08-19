const { guardarCliente } = require("../services/clientes");
const { limpiarEstado } = require("../services/stateManager");

async function detailing(sock, from) {

    await sock.sendMessage(from, {
        text: `✨ *¡Dale a tu vehículo el cuidado premium que realmente merece!* 🚗✨

Nuestro *Detailing Profesional* va mucho más allá de un lavado común. Es un proceso completo diseñado para restaurar, proteger y resaltar cada detalle de tu vehículo.

🔹 *Descontaminación y tratamiento de pintura*
Eliminamos impurezas profundas y devolvemos el brillo original, dejando la superficie suave, protegida y como nueva.

🔹 *Limpieza profunda de tapicería, techos y tapetes*
Removemos manchas, suciedad y olores, devolviendo frescura y elegancia al interior.

🔹 *Lavado de motor y chasis*
Limpieza técnica que mejora la apariencia y ayuda al buen funcionamiento de tu vehículo.

🔹 *Lavado general detallado*
Cada rincón se limpia con precisión, sin dejar espacios olvidados.

🔹 *Hidratación de partes negras*
Recuperamos el color y la vida de plásticos y molduras, logrando un acabado renovado.

💎 *No es solo limpieza… es una transformación.*

Tu carro no solo se verá mejor, se sentirá como nuevo.

💰 *Valor de la inversión:* *$900.000 COP*

📅 *¿Cuándo te gustaría agendar tu servicio?* 👩‍💻`
    });

    guardarCliente(from, {
        servicio: "Detailing",
        humano: true
    });

    limpiarEstado(from);
}

module.exports = {
    detailing
};
