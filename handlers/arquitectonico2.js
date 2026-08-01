async function arquitectonico(sock, from) {

    await sock.sendMessage(from, {
        text: `🏢 *Polarizado Arquitectónico*

Mejora el confort, la privacidad y la protección de tu hogar, oficina o negocio con nuestras películas arquitectónicas.

*Beneficios:*

✅ Reduce el calor y el deslumbramiento.
✅ Bloquea hasta el 99% de los rayos UV.
✅ Mayor privacidad y seguridad.
✅ Ayuda a reducir el consumo de energía.

📋 *Para brindarte una cotización personalizada, indícame el tipo de proyecto:*


🅰️ Casa
🅱️ Apartamento
🅲 Oficina
🅳 Local Comercial
🅴 Edificio
🅵 Otro

Responde con la letra o escribe el tipo de proyecto.
    });

}

module.exports = {
    arquitectonico
};
