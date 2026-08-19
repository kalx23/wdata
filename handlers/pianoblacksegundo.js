const modelos = {

    "mazda cx-30": {
        nombre: "Mazda CX-30",
        precio: "$900.000 COP",
        piezas: 17,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785512481/WhatsApp_Image_2026-07-14_at_12.26.06_PM_za2dys.jpg"
    },

    "mazda cx-5": {
        nombre: "Mazda CX-5",
        precio: "$800.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/mazdacx5_s7mbkc.jpg"
    },

    "mazda 3": {
        nombre: "Mazda 3",
        precio: "$400.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/mazda3_wm6ioy.jpg"
    },

    "tesla model 3": {
        nombre: "Tesla Model 3",
        precio: "$850.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/teslamodel3_mlce70.jpg"
    },

    "tesla model y": {
        nombre: "Tesla Model Y",
        precio: "$850.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/teslamodely_lugjft.jpg"
    },

    "ford territory": {
        nombre: "Ford Territory",
        precio: "$1.100.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/fordterritory_vjoyml.jpg"
    },

    "deepal s05": {
        nombre: "Deepal S05",
        precio: "$800.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/deepals05_otu2r2.jpg"
    },

    "deepal s07": {
        nombre: "Deepal S07",
        precio: "$1.000.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513545/deepals07_cszjav.jpg"
    },

    "byd yuan up": {
        nombre: "BYD Yuan UP",
        precio: "$900.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/bydyuanup_p7wh5w.jpg"
    },

    "byd yuan plus": {
        nombre: "BYD Yuan Plus",
        precio: "$1.300.000 COP",
        piezas: null,
        imagen: "https://res.cloudinary.com/dewemwkqf/image/upload/v1785513544/bydyuanplus_z1fi14.jpg"
    }

};

async function enviarPianoBlack(sock, from, vehiculo) {

    const datos = modelos[vehiculo.toLowerCase()];

  //  if (!datos) {

    ///    await sock.sendMessage(from,{
       //     text:"Todavía no tenemos registrada la cotización para ese modelo."
        //});

        //return;
    //}
const { guardarCliente } = require("../services/clientes");
const { limpiarEstado } = require("../services/stateManager");

if (!datos){

    guardarCliente(from,{
        humano:true,
        tipoPPF:"Piano Black"
    });

    limpiarEstado(from);

    await sock.sendMessage(from,{
        text:`Excelente. 👌

🖤 *PPF Piano Black*

Protege las molduras y acabados brillantes del vehículo contra:

✅ Rayones

✅ Desgaste

✅ Manchas

✅ Pérdida de brillo

✅ Película Premium.

✅ Garantía de 10 años.

✅ Instalación profesional.

Uno de nuestros asesores continuará la conversación para enviarte la cotización exacta según tu vehículo. 😊`
    });

    return;

}
    await sock.sendMessage(from,{
        image:{ url: datos.imagen },
        caption:
`¡Hola! 👋 Bienvenido a Alfa Polarizados.

Gracias por tu interés en proteger las piezas Piano Black de tu *${datos.nombre}*.

🖤 *PPF Piano Black*

💰 Valor del servicio: *${datos.precio}*

${datos.piezas ? `Protección para *${datos.piezas} piezas*.\n` : ""}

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
