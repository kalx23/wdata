
//if (from.endsWith("@newsletter")) return;
const { enviarPlanes } = require("../handlers/planes");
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
    if (!from || from.endsWith("@newsletter")) return;
console.log("Entró al router");

    console.log("--------------------------------");
    console.log("Cliente :", from);
    console.log("Mensaje :", mensaje);
    console.log("--------------------------------");



const texto = mensaje.toLowerCase().trim();
const estado = getEstado(from);
const cliente = obtenerCliente(from);

if (
    cliente?.humano &&
    !["volver", "menu", "menú", "inicio", "reiniciar", "empezar", "hola"].includes(texto)
) {
    console.log("Conversación en atención humana:", from);
    return;
}



if (
    texto === "menu" ||
    texto === "menú" ||
    texto === "inicio" ||
    texto === "reiniciar" ||
    texto === "volver" ||
    texto === "empezar"
) {

    guardarCliente(from, {
        humano: false
    });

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
 
const entrada = texto.toLowerCase().trim();

// 1. Si escribió únicamente una marca registrada
if (marcas[entrada]) {

    guardarCliente(from, {
        servicio: "PPF",
        marca: entrada
    });

    setEstado(from, "ppf_modelo");

    let respuesta = `Perfecto. 👌\n\n`;
    respuesta += `¿Cuál es el modelo de tu *${entrada.toUpperCase()}*?\n\n`;

    marcas[entrada].forEach((modelo, index) => {
        respuesta += `${index + 1}️⃣ ${modelo}\n`;
    });

    respuesta += `\nResponde con el número o escribe el modelo.`;

    await sock.sendMessage(from, {
        text: respuesta
    });

    return;
}

// 2. Si escribió marca + modelo (ej: Mazda CX-5)
const marcaDetectada = Object.keys(marcas).find(m =>
    entrada.startsWith(m + " ")
);

if (marcaDetectada) {

    guardarCliente(from, {
        servicio: "PPF",
        marca: marcaDetectada,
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

// 3. Marca NO registrada
guardarCliente(from, {
    servicio: "PPF",
    vehiculo: mensaje,
    marca: mensaje
});

setEstado(from, "ppf_tipo");

await sock.sendMessage(from, {
    text: `Excelente. 👌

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
// PPF Partes Acrílicas - Esperando respuesta
// ==========================================
if (estado === "ppf_partes_agenda") {

    guardarCliente(from, {
        humano: true,
        tipoPPF: "Partes Acrílicas"
    });

    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `¡Perfecto! 👍

Voy a ayudarte a agendar tu instalación.

A partir de este momento uno de nuestros asesores continuará la conversación para confirmar la fecha y la hora que mejor se adapten a tu disponibilidad. 📅

Muchas gracias por elegir *Alfa Polarizados*. 😊`
    });

    return;
}

// ==========================================
// PPF Pintura Completa - Esperando respuesta
// ==========================================
if (estado === "ppf_pintura_agenda") {

    guardarCliente(from, {
        humano: true,
        tipoPPF: "Pintura Completa"
    });

    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `¡Perfecto! 👍

Voy a ayudarte a agendar tu instalación.

A partir de este momento uno de nuestros asesores continuará la conversación para confirmar la fecha y la hora que mejor se adapten a tu disponibilidad. 📅

Muchas gracias por elegir *Alfa Polarizados*. 😊`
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
            case "protección":
case "proteccion":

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
case "pintura completa":
case "pintura":
    await sock.sendMessage(from, {
        text: `¡Gracias por tu interés en proteger la pintura de tu vehículo con nuestro ✨ *PPF Pintura Completa* ✨!

🛡️ Protege toda la pintura original contra:

🔹 Rayones
🔹 Piedras
🔹 Rayos UV
🔹 Excremento de aves
🔹 Resina de árboles
🔹 Desgaste diario

✂️ Corte de precisión en plotter.
✅ Película premium con 10 años de garantía.
✅ Instalación profesional.

💰 *Valor del servicio:* *Desde $6.500.000 COP*

El valor final depende del modelo y tamaño del vehículo.

📅 Agenda hoy mismo para asegurar precio y disponibilidad.

🤝 ¿Te reservo tu cupo para la instalación?`
    });

    setEstado(from, "ppf_pintura_agenda");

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

            //case "4":

              //  await sock.sendMessage(from, {
                //    text: "🚧 Próximamente enviaremos la cotización de Partes Acrílicas."
                
case "4":
case "partes":
case "acrílicas":
case "acrilicas":
case "partes acrílicas":
case "partes acrilicas":
    await sock.sendMessage(from, {
        text: `¡Gracias por tu interés en proteger las partes acrílicas de tu vehículo con nuestro ✨ *PPF Partes Acrílicas* ✨!

💰 *Valor del servicio completo:* *$900.000 COP*

Incluye protección en:

🔹 Espejos
🔹 Farolas
🔹 Stops

✅ Corte de precisión en plotter
✅ Película premium con 10 años de garantía
✅ Instalación profesional.

Con este servicio tu vehículo queda libre de rayones, manchas y desgaste, manteniendo estas piezas protegidas y como nuevas por mucho más tiempo. ✨

📅 Agenda hoy mismo para asegurar precio y disponibilidad.

🤝 ¿Te reservo tu cupo para la instalación?`
    });

        setEstado(from, "ppf_partes_agenda");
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
// Polarizado - Esperando vehículo
// ==========================================
if (estado === "polarizado_vehiculo") {

    guardarCliente(from, {
        vehiculo: mensaje
    });

    setEstado(from, "esperandoPlan");

    await enviarPlanes(sock, from);

    return;
}
    
//if (estado === "esperandoPlan") {
// ==========================================
// Esperando selección de plan
// ==========================================
if (estado === "esperandoPlan") {
    let plan = null;

    switch (texto) {

        case "1":
        case "ceramico":
        case "cerámico":
        case "ceramico hd":
        case "cerámico hd":
            plan = "Cerámico HD";
            break;

        case "2":
        case "alfa hd":
        case "alfa hd high control":
            plan = "Alfa HD High Control";
            break;

        case "3":
        case "alfa ir-r":
        case "alfa irr":
        case "ir-r":
            plan = "Alfa IR-R";
            break;

        default:
            await sock.sendMessage(from, {
                text: "Por favor responde con 1, 2 o 3, o escribe el nombre del plan."
            });
            return;
    }

   guardarCliente(from, {
    plan,
    humano: true
});

// Ya no necesitamos seguir con estados
limpiarEstado(from);

await sock.sendMessage(from, {
    text: `¡Perfecto! 👍

Has elegido el plan *${plan}*.

Voy a ayudarte a agendar tu servicio.

A partir de este momento uno de nuestros asesores continuará la conversación para confirmar la fecha y la hora de tu instalación. 📅

Muchas gracias por elegir *Alfa Polarizados*. 😊`
});

return;
}
// ==========================================
// Arquitectónico - Lugar
// ==========================================
if (estado === "arquitectonico_lugar") {

    guardarCliente(from, {
        lugar: mensaje
    });

    setEstado(from, "arquitectonico_medidas");

    await sock.sendMessage(from, {
        text: `Perfecto. 👌

Ahora indícame las medidas aproximadas del vidrio.

Ejemplos:

📏 2 m x 1.50 m
📏 3 m x 2 m

Si son varias ventanas puedes escribirlas todas.`
    });

    return;
}

// ==========================================
// Arquitectónico - Medidas
// ==========================================
if (estado === "arquitectonico_medidas") {

    guardarCliente(from, {
        medidas: mensaje,
        humano: true
    });

    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `¡Perfecto! 👍

Ya tengo la información necesaria.

Uno de nuestros asesores continuará la conversación para preparar tu cotización y ayudarte con el proceso de instalación. 😊`
    });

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
