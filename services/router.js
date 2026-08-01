
const { arquitectonico } = require("../handlers/arquitectonico");
const { detailing } = require("../handlers/detailing");
const { antiatraco } = require("../handlers/antiatraco");
const marcas = require("../config/marcas");
const { mostrarMenu } = require("../handlers/menu");
const { polarizado } = require("../handlers/polarizado");
const { ppf } = require("../handlers/ppf");
const { procesarVehiculo } = require("../handlers/vehiculo");

const { guardarCliente } = require("./clientes");
const { getEstado, setEstado, limpiarEstado } = require("./stateManager");
const { obtenerCliente } = require("./clientes");
const { enviarPianoBlack } = require("../handlers/pianoBlack");

async function procesarMensaje(sock, from, mensaje) {

console.log("Entró al router");

    console.log("--------------------------------");
    console.log("Cliente :", from);
    console.log("Mensaje :", mensaje);
    console.log("--------------------------------");

    const texto = mensaje.toLowerCase().trim();
    const estado = getEstado(from);
// ==========================================
// Reiniciar conversación
// ==========================================
if (
    texto === "menu" ||
    texto === "menú" ||
    texto === "inicio" ||
    texto === "reiniciar" ||
    texto === "volver" ||
    texto === "empezar"
) {

    limpiarEstado(from);

    await mostrarMenu(sock, from);

    return;
}
    // ==========================================
    // PPF - Esperando vehículo
    // ==========================================
   if (estado === "ppf_vehiculo") {

console.log("======== DEBUG ========");
console.log("Estado:", estado);
console.log("Texto:", texto);
console.log("Marca encontrada:", marcas[texto]);
console.log("=======================");
    const marca = texto;

    // Si solamente escribió la marca
    if (marcas[marca]) {

        guardarCliente(from, {
            servicio: "PPF",
            marca
        });

        setEstado(from, "ppf_modelo");

        let respuesta = `Perfecto. 👌\n\n`;
        respuesta += `¿Cuál es el modelo de tu *${marca.toUpperCase()}*?\n\n`;

        marcas[marca].forEach((modelo, index) => {
            respuesta += `${index + 1}️⃣ ${modelo}\n`;
        });

        respuesta += `\nResponde con el número o escribe el modelo.`;

        await sock.sendMessage(from, {
            text: respuesta
        });

        return;
    }

    // Si escribió marca y modelo directamente
    guardarCliente(from, {
        servicio: "PPF",
        vehiculo: mensaje
    });

    setEstado(from, "ppf_tipo");

    await sock.sendMessage(from, {
        text: `Perfecto. 👌

Ahora indícame qué deseas proteger:

1️⃣ Protección Total

2️⃣ Pintura Completa

3️⃣ Piano Black

4️⃣ Partes Acrílicas

Responde con el número o el nombre del servicio.`
    });

    return;
}

// ==========================================
// PPF - Esperando modelo
// ==========================================
if (estado === "ppf_modelo") {

    const cliente = require("./clientes").obtenerCliente(from);

    const marca = cliente?.marca;

    if (!marca || !marcas[marca]) {

        limpiarEstado(from);

        await sock.sendMessage(from, {
            text: "Ocurrió un error. Escribe *Hola* para comenzar nuevamente."
        });

        return;
    }

    let modeloSeleccionado = null;

    // Si respondió con un número
    const opcion = parseInt(texto);

    // Si respondió con un número
//const opcion = parseInt(texto);

if (!isNaN(opcion) && opcion >= 1 && opcion <= marcas[marca].length) {

    modeloSeleccionado = marcas[marca][opcion - 1];

} else {

    const entrada = texto
        .toLowerCase()
        .replace(/-/g, "")
        .replace(/\s+/g, "")
        .trim();

    // Si la marca solo tiene un modelo
    if (
        marcas[marca].length === 1 &&
        [
            "1",
            "si",
            "sí",
            "ok",
            "dale",
            "listo",
            "perfecto",
            "ese",
            "esa",
            "👍",
            "👌"
        ].includes(entrada)
    ) {

        modeloSeleccionado = marcas[marca][0];

    }

    // Buscar por nombre
    if (!modeloSeleccionado) {

        modeloSeleccionado = marcas[marca].find(modelo => {

            const nombre = modelo
                .toLowerCase()
                .replace(/-/g, "")
                .replace(/\s+/g, "");

            // Coincidencia exacta
            if (entrada === nombre)
                return true;

            // Contiene el texto
            if (nombre.includes(entrada))
                return true;

            // Sin la marca
            const sinMarca = nombre.replace(marca.toLowerCase(), "");

            if (entrada === sinMarca)
                return true;

            if (sinMarca.includes(entrada))
                return true;

            return false;

        });

    }

}

    if (!modeloSeleccionado) {

        await sock.sendMessage(from, {
            text: "No encontré ese modelo. Escríbelo nuevamente o responde con el número."
        });

        return;

    }

    guardarCliente(from, {
        vehiculo: modeloSeleccionado
    });

    setEstado(from, "ppf_tipo");

    await sock.sendMessage(from, {
        text: `Perfecto. 👌

Vehículo seleccionado:

🚗 *${modeloSeleccionado}*

Ahora indícame qué deseas proteger:

1️⃣ Protección Total

2️⃣ Pintura Completa

3️⃣ Piano Black

4️⃣ Partes Acrílicas`
    });

    return;

}


    // ==========================================
    // PPF - Esperando tipo de protección
    // ==========================================
    if (estado === "ppf_tipo") {

        switch (texto) {

            case "1":
            case "protección total":
            case "proteccion total":
            case "full":
            case "total":

                await sock.sendMessage(from, {
                    text: `Gracias por tu interés en proteger tu vehículo.

✨ *Full PPF – Protección Total* ✨

🚗 Cobertura completa: pintura, partes acrílicas y detalles en piano black.

✂️ Cortes de precisión en plotter para un acabado perfecto, sin empalmes.

🛡️ Material premium que protege contra rayones, rayos UV y desgaste diario.

✅ Garantía de 10 años con instalación profesional incluida.

💰 Inversión total: *$10.000.000 COP*

Con este servicio tu carro queda protegido al 100 % y con un acabado impecable por años.

📅 Podemos agendar tu instalación en la fecha que más te convenga.

¿Te reservo tu cupo para asegurar precio y disponibilidad? 🤝`
                });

                limpiarEstado(from);
                return;

            case "2":

                await sock.sendMessage(from, {
                    text: "🚧 Próximamente enviaremos la cotización de Pintura Completa."
                });

                limpiarEstado(from);
                return;

            case "3":
case "piano":
case "piano black":
case "pianoblack":

    const cliente = obtenerCliente(from);

    await enviarPianoBlack(
        sock,
        from,
        cliente.vehiculo
    );

    limpiarEstado(from);

    return;

            case "4":

                await sock.sendMessage(from, {
                    text: "🚧 Próximamente enviaremos la cotización de Partes Acrílicas."
                });

                limpiarEstado(from);
                return;

            default:

                await sock.sendMessage(from, {
                    text: `Por favor responde con una opción válida:

1️⃣ Protección Total

2️⃣ Pintura Completa

3️⃣ Piano Black

4️⃣ Partes Acrílicas`
                });

                return;
        }
    }

    // ==========================================
    // Flujo Polarizado
    // ==========================================
    if (estado === "esperandoVehiculo") {

        await procesarVehiculo(
            sock,
            from,
            mensaje
        );

        return;
    }

    // ==========================================
    // Menú principal
    // ==========================================
    switch (texto) {

        case "hola":
        case "menu":
        case "menú":
        case "inicio":
        case "buenas":
        case "buenos dias":
        case "buenos días":
        case "buenas tardes":
        case "buenas noches":

 console.log("Mostrando menú");

            await mostrarMenu(sock, from);
            break;

        // Polarizado
        case "1":
        case "polarizado":
        case "polarizado vehicular":

            await polarizado(sock, from);
            break;

        // PPF
        case "2":
        case "ppf":

            await ppf(sock, from);
            break;

        // Antiatraco
        case "3":
case "antiatraco":

    await antiatraco(sock, from);
    break;

        // Arquitectónico
        case "4":
case "arquitectonico":
case "arquitectónico":

    await arquitectonico(sock, from);
    break;

        // Detailing
        case "5":
case "detailing":

    await detailing(sock, from);
    break;

        default:

            await sock.sendMessage(from, {
                text: "No entendí tu mensaje.\n\nEscribe *Hola* para ver el menú principal."
            });

    }

}

module.exports = {
    procesarMensaje
};
