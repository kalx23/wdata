const catalogo = require("../config/pianoBlack");

function normalizar(texto) {
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/-/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

function buscarVehiculo(texto) {

    const busqueda = normalizar(texto);

    const alias = {

        // Mazda CX30
        "cx30": "mazda cx-30",
        "cx 30": "mazda cx-30",
        "mazda cx30": "mazda cx-30",
        "mazda cx 30": "mazda cx-30",
        "mazda cx-30": "mazda cx-30",

        // Mazda CX5
        "cx5": "mazda cx-5",
        "cx 5": "mazda cx-5",
        "mazda cx5": "mazda cx-5",
        "mazda cx 5": "mazda cx-5",
        "mazda cx-5": "mazda cx-5",

        // Mazda 3
        "mazda3": "mazda 3",
        "mazda 3": "mazda 3",

        // Tesla
        "model y": "tesla model y",
        "tesla y": "tesla model y",
        "tesla model y": "tesla model y",

        "model 3": "tesla model 3",
        "tesla 3": "tesla model 3",
        "tesla model 3": "tesla model 3",

        // Ford
        "territory": "ford territory",
        "ford territory": "ford territory",

        // BYD
        "yuan up": "byd yuan up",
        "byd up": "byd yuan up",
        "byd yuan up": "byd yuan up",

        "yuan plus": "byd yuan plus",
        "byd plus": "byd yuan plus",
        "byd yuan plus": "byd yuan plus",

        // Deepal
        "s05": "deepal s05",
        "s-05": "deepal s05",
        "deepal s05": "deepal s05",
        "deepal s-05": "deepal s05",

        "s07": "deepal s07",
        "s-07": "deepal s07",
        "deepal s07": "deepal s07",
        "deepal s-07": "deepal s07"
    };

    const llave = alias[busqueda];

    if (!llave) {
        return null;
    }

    return {
        nombre: llave,
        ...catalogo[llave]
    };

}

module.exports = {
    buscarVehiculo
};
