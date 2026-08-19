const marcas = require("../config/marcas");
const { guardarCliente, obtenerCliente } = require("./clientes");
const { setEstado, limpiarEstado } = require("./stateManager");
const { enviarPianoBlack } = require("../handlers/pianoBlack");

async function procesarPPF(sock, from, mensaje, texto, estado) {

    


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

    const opcion = parseInt(texto);

    if (!isNaN(opcion) && opcion >= 1 && opcion <= marcas[marca].length) {

        modeloSeleccionado = marcas[marca][opcion - 1];

    } else {

        const entrada = texto
            .toLowerCase()
            .replace(/-/g, "")
            .replace(/\s+/g, "")
            .trim();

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

        if (!modeloSeleccionado) {

            modeloSeleccionado = marcas[marca].find(modelo => {

                const nombre = modelo
                    .toLowerCase()
                    .replace(/-/g, "")
                    .replace(/\s+/g, "");

                if (entrada === nombre)
                    return true;

                if (nombre.includes(entrada))
                    return true;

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
// PPF Piano Black - Esperando confirmación
// ==========================================
if (estado === "ppf_piano_agenda") {

    if (
        texto === "si" ||
        texto === "sí" ||
        texto === "ok" ||
        texto === "dale" ||
        texto === "claro" ||
        texto === "perfecto" ||
        texto === "quiero" ||
        texto === "agendar"
    ) {

        guardarCliente(from, {
            humano: true,
            tipoPPF: "Piano Black"
        });

        limpiarEstado(from);

        await sock.sendMessage(from, {
            text: `¡Perfecto! 👍

Voy a ayudarte a revisar la disponibilidad para la instalación de tu *PPF Piano Black*.

A partir de este momento uno de nuestros asesores continuará la conversación para confirmar la fecha y hora que mejor se adapten a tu disponibilidad. 📅

Muchas gracias por elegir *Alfa Polarizados*. 😊`
        });

        return;

    }

    if (
        texto === "no" ||
        texto === "no gracias" ||
        texto === "ahora no"
    ) {

        limpiarEstado(from);

        await sock.sendMessage(from, {
            text: `No hay problema. 😊

Cuando quieras continuar con la protección Piano Black de tu vehículo, escríbenos nuevamente.

¡Gracias por elegir *Alfa Polarizados*! 🚗`
        });

        return;
    }

    await sock.sendMessage(from, {
        text: `¿Te gustaría revisar disponibilidad para instalar el *PPF Piano Black*?

Responde:

1️⃣ Sí, quiero agendar

2️⃣ No por ahora`
    });

    return;
}

// ==========================================
// PPF - Esperando tipo de protección
// ==========================================
if (estado === "ppf_tipo") {

    const cliente = obtenerCliente(from);

    const vehiculo = cliente?.vehiculo || "";
    const existeModelo = vehiculo && require("../handlers/pianoBlack").modelos?.[vehiculo.toLowerCase()];

    switch (texto) {

        // ======================================================
        // 1. PROTECCIÓN TOTAL
        // ======================================================

        case "1":
        case "protección total":
        case "proteccion total":
        case "protección":
        case "proteccion":
        case "total":
        case "full":

            if (!existeModelo) {

                guardarCliente(from,{
                    humano:true,
                    tipoPPF:"Protección Total"
                });

                limpiarEstado(from);

                await sock.sendMessage(from,{
                    text:`Excelente. 👌

✨ *Full PPF – Protección Total*

Este servicio protege completamente tu vehículo:

🚗 Pintura

🖤 Piano Black

💡 Partes Acrílicas

✅ Película PPF Premium.

✅ Corte de precisión en plotter.

✅ Garantía de 10 años.

✅ Instalación profesional.

Uno de nuestros asesores continuará la conversación para enviarte la cotización exacta según tu vehículo. 😊`
                });

                return;

            }

            await sock.sendMessage(from,{
                text:`Gracias por tu interés en proteger tu vehículo.

✨ *Full PPF – Protección Total* ✨

🚗 Cobertura completa: pintura, partes acrílicas y detalles en piano black.

✂️ Cortes de precisión en plotter.

🛡️ Película PPF Premium.

✅ Garantía de 10 años.

💰 Inversión total: *$10.000.000 COP*

¿Te reservo tu cupo para asegurar precio y disponibilidad? 🤝`
            });

            setEstado(from,"ppf_total_agenda");

            return;

        // ======================================================
        // 2. PINTURA COMPLETA
        // ======================================================

        case "2":
        case "pintura":
        case "pintura completa":

            if (!existeModelo){

                guardarCliente(from,{
                    humano:true,
                    tipoPPF:"Pintura Completa"
                });

                limpiarEstado(from);

                await sock.sendMessage(from,{
                    text:`Excelente. 👌

✨ *PPF Pintura Completa*

Protege toda la pintura original contra:

🔹 Rayones

🔹 Piedras

🔹 Rayos UV

🔹 Excremento de aves

🔹 Resina

🔹 Desgaste diario

✅ Película Premium.

✅ Garantía de 10 años.

✅ Instalación profesional.

Uno de nuestros asesores continuará la conversación para enviarte la cotización exacta según tu vehículo. 😊`
                });

                return;

            }

            await sock.sendMessage(from,{
                text:`¡Gracias por tu interés en proteger la pintura de tu vehículo!

💰 Desde *$6.500.000 COP*

¿Te reservo tu cupo para la instalación?`
            });

            setEstado(from,"ppf_pintura_agenda");

            return;

        // ======================================================
        // 3. PIANO BLACK
        // ======================================================

        case "3":
        case "piano":
        case "piano black":
        case "pianoblack": {

            const cliente = obtenerCliente(from);

            await enviarPianoBlack(
                sock,
                from,
                cliente.vehiculo
            );

            setEstado(from, "ppf_piano_agenda");

            return;
        }

        // ======================================================
        // 4. PARTES ACRÍLICAS
        // ======================================================

        case "4":
        case "partes":
        case "acrilicas":
        case "acrílicas":
        case "partes acrilicas":
        case "partes acrílicas":

            if (!existeModelo){

                guardarCliente(from,{
                    humano:true,
                    tipoPPF:"Partes Acrílicas"
                });

                limpiarEstado(from);

                await sock.sendMessage(from,{
                    text:`Excelente. 👌

✨ *PPF Partes Acrílicas*

Protección para:

💡 Farolas

🪞 Espejos

🚘 Stops

✅ Película Premium.

✅ Corte de precisión.

✅ Garantía de 10 años.

✅ Instalación profesional.

Uno de nuestros asesores continuará la conversación para enviarte la cotización exacta según tu vehículo. 😊`
                });

                return;

            }

            await sock.sendMessage(from,{
                text:`¡Gracias por tu interés en proteger las partes acrílicas!

💰 Valor: *$900.000 COP*

¿Te reservo tu cupo para la instalación?`
            });

            setEstado(from,"ppf_partes_agenda");

            return;

        default:

            await sock.sendMessage(from,{
                text:`Por favor responde con una opción válida:

1️⃣ Protección Total

2️⃣ Pintura Completa

3️⃣ Piano Black

4️⃣ Partes Acrílicas`
            });

            return;

    }

}

}

module.exports = {
    procesarPPF
};
