const modelos = {

    "mazda cx-30": {
        nombre: "Mazda CX-30",
        precio: "$900.000 COP",
        piezas: 17,
        detallePiezas: `
1. Triángulos puertas delanteras — 2
2. Parales de las puertas — 4
3. LS de las puertas — 2
4. LS del spoiler — 2
5. Spoiler — 1
6. Pantalla — 1
7. Consola central — 1
8. Módulos elevalivdrios — 4
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785512481/WhatsApp_Image_2026-07-14_at_12.26.06_PM_za2dys.jpg"
    },

    "mazda cx-5": {
        nombre: "Mazda CX-5",
        precio: "$800.000 COP",
        piezas: 14,
        detallePiezas: `
1. Triángulos puertas delanteras — 2
2. Parales de las puertas — 6
3. Pantalla — 1
4. Consola central — 1
5. Módulos elevalivdrios — 4
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/mazdacx5_s7mbkc.jpg"
    },

    "mazda 3": {
        nombre: "Mazda 3",
        precio: "$400.000 COP",
        piezas: 10,
        detallePiezas: `
1. Triángulos puertas delanteras — 2
2. Parales de las puertas — 2
3. Pantalla — 1
4. Consola central — 1
5. Módulos elevalivdrios — 4
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/mazda3_wm6ioy.jpg"
    },

    "tesla model 3": {
        nombre: "Tesla Model 3",
        precio: "$850.000 COP",
        piezas: null,
        detallePiezas: `
1. Farolas
2. Triángulos de espejos
3. Espejos
4. Parales laterales
5. Tapa del cargador
6. Pantallas — 2
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/teslamodel3_mlce70.jpg"
    },

    "tesla model y": {
        nombre: "Tesla Model Y",
        precio: "$850.000 COP",
        piezas: null,
        detallePiezas: `
1. Farolas
2. Triángulos de espejos
3. Espejos
4. Parales laterales
5. Tapa del cargador
6. Pantallas — 2
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/teslamodely_lugjft.jpg"
    },

    "ford territory": {
        nombre: "Ford Territory",
        precio: "$1.100.000 COP",
        piezas: 16,
        detallePiezas: `
1. Piano black inferior farolas — 2
2. Espejos — 2
3. Parales de las puertas — 8
4. LS del tapabaúl — 2
5. Pantalla — 1
6. Consola central — 1
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/fordterritory_vjoyml.jpg"
    },

    "deepal s05": {
        nombre: "Deepal S05",
        precio: "$800.000 COP",
        piezas: 9,
        detallePiezas: `
1. Triángulo puertas delanteras — 2
2. Espejos — 2
3. Parales de las puertas — 2
4. LS del spoiler — 2
5. Pantalla — 1
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/deepals05_otu2r2.jpg"
    },

    "deepal s07": {
        nombre: "Deepal S07",
        precio: "$1.000.000 COP",
        piezas: 11,
        detallePiezas: `
1. Triángulo puertas delanteras — 2
2. Espejos — 2
3. Parales de las puertas — 2
4. Ventana lateral trasera — 2
5. LS del spoiler — 2
6. Pantalla — 1
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/deepals07_cszjav.jpg"
    },

    "byd yuan up": {
        nombre: "BYD Yuan UP",
        precio: "$900.000 COP",
        piezas: 14,
        detallePiezas: `
1. Parales panorámico — 2
2. Espejos — 2
3. Parales de las puertas — 4
4. LS de las puertas — 2
5. LS del spoiler — 2
6. Pantallas — 2
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/bydyuanup_p7wh5w.jpg"
    },

    "byd yuan plus": {
        nombre: "BYD Yuan Plus",
        precio: "$1.300.000 COP",
        piezas: 23,
        detallePiezas: `
1. Triángulos de los espejos — 2
2. Espejos — 2
3. Parales de las puertas — 4
4. LS de las puertas — 2
5. LS spoiler — 2
6. Pantallas — 2
7. Consola central — 1
8. Módulos elevalivdrios — 4
9. Parales internos en piano black de puertas — 4
        `,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/bydyuanplus_z1fi14.jpg"
    }

};


async function enviarPianoBlack(sock, from, vehiculo) {

    const datos = modelos[vehiculo.toLowerCase()];

    const { guardarCliente } = require("../services/clientes");
    const { limpiarEstado } = require("../services/stateManager");


    // Si el modelo no está registrado
    if (!datos) {

        guardarCliente(from, {
            humano: true,
            tipoPPF: "Piano Black"
        });

        limpiarEstado(from);

        await sock.sendMessage(from, {
            text: `Excelente. 👌

🖤 *PPF Piano Black*

Protege las molduras y acabados brillantes del vehículo contra:

✅ Rayones
✅ Desgaste
✅ Manchas
✅ Pérdida de brillo

✅ Película PPF Premium.
✅ Garantía de 10 años.
✅ Instalación profesional.

Uno de nuestros asesores continuará la conversación para enviarte la cotización exacta según tu vehículo. 😊

↩️  Escribe *volver* en cualquier momento para regresar al menú principal.`
        });

        return;
    }


    // Modelo registrado
    await sock.sendMessage(from, {
        image: {
            url: datos.imagen
        },

        caption: `¡Hola! 👋 Bienvenido a Alfa Polarizados.

Gracias por tu interés en proteger las piezas Piano Black de tu *${datos.nombre}*.

🖤 *PPF Piano Black*

💰 Valor del servicio: *${datos.precio}*

📦 *Piezas incluidas en el kit:*

${datos.detallePiezas}

━━━━━━━━━━━━━━━━━━

✅ Corte de precisión en plotter.

✅ Película PPF Premium.

✅ Garantía de 10 años.

✅ Instalación profesional.

Protege las superficies contra rayones, manchas, desgaste diario y conserva el brillo original.

📅 Podemos agendar la instalación en la fecha que prefieras.

¿Te gustaría revisar disponibilidad? 🚗`
    });

}


module.exports = {
    enviarPianoBlack,
    modelos
};
