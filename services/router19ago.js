
//if (from.endsWith("@newsletter")) return;
//const { antiatraco } = require("../handlers/antiatraco");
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

// ==========================================
// AUDIO → ASESOR HUMANO
// ==========================================
if (
    mensaje &&
    typeof mensaje === "object" &&
    (
        mensaje.audioMessage ||
        mensaje.message?.audioMessage ||
        mensaje.message?.ephemeralMessage?.message?.audioMessage
    )
) {

    console.log("🎤 AUDIO RECIBIDO → PASANDO A ASESOR:", from);

    guardarCliente(from, {
        humano: true
    });

    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `🎤 Recibimos tu audio.

Perfecto 👍 A partir de este momento uno de nuestros asesores continuará la conversación contigo.

¡Gracias por contactar a *Alfa Polarizados*! 😊`
    });

    return;
}

// const texto = mensaje.toLowerCase().trim();
// const estado = getEstado(from);
// const cliente = obtenerCliente(from);

const texto = mensaje.toLowerCase().trim();
const estado = getEstado(from);
const cliente = obtenerCliente(from);


// ==========================================
// ANTIATRACO → RECIBIR VEHÍCULO
// ==========================================

if (estado === "antiatraco_vehiculo") {

    console.log("🚙 VEHÍCULO ANTIATRACO RECIBIDO");
    console.log("Cliente:", from);
    console.log("Vehículo:", texto);

    guardarCliente(from, {
        vehiculo: texto,
        humano: true
    });

    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `Perfecto 👍

He registrado tu vehículo: *${texto}*.

Un asesor de *Alfa Polarizados* continuará contigo para brindarte la información y cotización de nuestra *Película Antiatraco*. 🚙

En breve te atenderemos. 😊`
    });

    return;
}



console.log("========== DEBUG ROUTER ==========");
console.log("Cliente:", from);
console.log("Texto:", texto);
console.log("Estado:", estado);
console.log("Cliente guardado:", cliente);
console.log("=================================");

const fs = require("fs");

fs.appendFileSync(
    "/tmp/router-debug.log",
    `\n${new Date().toISOString()}
Cliente: ${from}
Texto: ${texto}
Estado: ${estado}
----------------------\n`
);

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

//        case "3":
  //      case "piano":
    //    case "piano black":
      //  case "pianoblack":

        //    await enviarPianoBlack(
          //      sock,
            //    from,
              //  vehiculo
           // );

           // return;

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
// Arquitectónico - Ciudad
// ==========================================
if (estado === "arquitectonico_ciudad") {

    guardarCliente(from, {
        ciudad: mensaje
    });

    setEstado(from, "arquitectonico_lugar");

    await sock.sendMessage(from, {
        text: `Excelente. 👌

Ahora cuéntame:

🏢 ¿Dónde se realizará la instalación?

Por ejemplo:
- Casa
- Apartamento
- Oficina
- Local comercial
- Edificio
- Otro`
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
// Ubicación
// ==========================================
if (
    texto.includes("donde estan") ||
    texto.includes("dónde están") ||
    texto.includes("donde esta") ||
    texto.includes("dónde está") ||
    texto.includes("donde quedan") ||
    texto.includes("dónde quedan") ||
    texto.includes("ubicacion") ||
    texto.includes("ubicación") ||
    texto.includes("direccion") ||
    texto.includes("dirección")
) {

await sock.sendMessage(from, {
    location: {
        degreesLatitude: 4.7206191,
        degreesLongitude: -74.055371,
        name: "Alfa Polarizados",
        address: "Alfa Polarizados - Bogotá"
    }
});

await sock.sendMessage(from, {
    text: `📍 También puedes abrir nuestra ubicación en Google Maps:

https://www.google.com/maps/place/Alfa+Polarizados/@4.7217923,-74.0589434,16z/data=!4m10!1m2!2m1!1salfa+polarizados+bogota!3m6!1s0x8e3f859c226bbc51:0x97f87aeb4dbbb25d!8m2!3d4.7206191!4d-74.055371!15sChdhbGZhIHBvbGFyaXphZG9zIGJvZ290YZIBG2F1dG9fd2luZG93X3RpbnRpbmdfc2VydmljZeABAA!16s%2Fg%2F11mlszy_hc?entry=ttu`
});

    return;
}

// ==========================================
// DETAILING - ESPERANDO VEHÍCULO
// ==========================================

if (estado === "detailing_vehiculo") {

    console.log("=================================");
    console.log("🚗 DETAILING - VEHÍCULO RECIBIDO");
    console.log("Cliente:", from);
    console.log("Vehículo:", mensaje);
    console.log("=================================");

    guardarCliente(from, {
        vehiculo: mensaje,
        servicio: "Detailing"
    });

    // AHORA ESPERAMOS FECHA Y HORA
    setEstado(from, "detailing_agenda");

    await sock.sendMessage(from, {
        text: `Perfecto. 👌

He registrado tu vehículo:

🚗 *${mensaje}*

Ahora indícame la *fecha y hora* en la que deseas realizar el servicio de *Detailing*. 📅⏰`
    });

    return;
}


// ==========================================
// DETAILING - ESPERANDO FECHA Y HORA
// ==========================================

if (estado === "detailing_agenda") {

    console.log("=================================");
    console.log("📅 DETAILING - FECHA/HORA RECIBIDA");
    console.log("Cliente:", from);
    console.log("Fecha/hora:", mensaje);
    console.log("=================================");

    guardarCliente(from, {
        servicio: "Detailing",
        fechaSolicitada: mensaje,
        humano: true
    });

    // TERMINAMOS EL FLUJO DEL BOT
    limpiarEstado(from);

    await sock.sendMessage(from, {
        text: `¡Perfecto! 👍

He registrado tu solicitud:

📅 *${mensaje}*

🚗 Tu solicitud de *Detailing* ha sido enviada.

Un asesor de *Alfa Polarizados* continuará la conversación para confirmar la disponibilidad y coordinar tu servicio. 😊`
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

    limpiarEstado(from);

    await mostrarMenu(sock, from);

    return;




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
        //case "4":
//case "arquitectonico":
//case "arquitectónico":

  //  await arquitectonico(sock, from);
    //break;

case "4":
case "arquitectonico":
case "arquitectónico":

    setEstado(from, "arquitectonico_ciudad");

    await sock.sendMessage(from, {
        text: `Perfecto. 👌

Para ayudarte con tu proyecto de *Polarizado Arquitectónico*, primero indícame:

📍 ¿En qué ciudad se encuentra el proyecto?`
    });

    break;

        // Detailing
        case "5":
case "detailing":

    await detailing(sock, from);
    return;

        default:

            await sock.sendMessage(from, {
                text: "No entendí tu mensaje.\n\nEscribe *Hola* para ver el menú principal."
            });

    }

}

module.exports = {
    procesarMensaje
};
