const { procesarMensaje } = require("./router");

const { guardarCliente } = require("./clientes");
const { limpiarEstado } = require("./stateManager");

const {
    default: makeWASocket,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    DisconnectReason,
    makeCacheableSignalKeyStore
} = require("@whiskeysockets/baileys");

const P = require("pino");
const qrcode = require("qrcode-terminal");
const NodeCache = require("node-cache");

const msgRetryCounterCache = new NodeCache();

let sock;

// ==========================================
// EVITAR MENSAJES DUPLICADOS
// ==========================================

const mensajesProcesados = new Set();


// ==========================================
// INICIAR BOT
// ==========================================

async function iniciarBot() {

    console.clear();

    console.log("=================================");
    console.log(" Alfa Polarizados");
    console.log(" Conectando a WhatsApp...");
    console.log("=================================\n");

    // ==========================================
    // AUTENTICACIÓN
    // ==========================================

    const { state, saveCreds } =
        await useMultiFileAuthState("./auth");

    const { version } =
        await fetchLatestBaileysVersion();


    // ==========================================
    // CREAR SOCKET
    // ==========================================

    sock = makeWASocket({

        version,

        auth: {
            creds: state.creds,

            keys: makeCacheableSignalKeyStore(
                state.keys,
                P({
                    level: "silent"
                })
            )
        },

        logger: P({
            level: "silent"
        }),

        browser: [
            "Alfa Polarizados",
            "Chrome",
            "1.0.0"
        ],

        markOnlineOnConnect: true,

        syncFullHistory: false,

        defaultQueryTimeoutMs: undefined,

        msgRetryCounterCache,

        cachedGroupMetadata: async () => ({})

    });


    // ==========================================
    // GUARDAR CREDENCIALES
    // ==========================================

    sock.ev.on(
        "creds.update",
        saveCreds
    );


    // ==========================================
    // MENSAJES RECIBIDOS
    // ==========================================

    sock.ev.on(
        "messages.upsert",
        async ({ messages }) => {

            try {

                const msg = messages[0];

                if (!msg) return;

                if (!msg.message) return;


                // ==========================================
                // IGNORAR MENSAJES ENVIADOS POR EL BOT
                // ==========================================

                if (msg.key?.fromMe === true) {

                    console.log(
                        "Mensaje propio ignorado:",
                        msg.key?.id
                    );

                    return;
                }


                // ==========================================
                // EVITAR MENSAJES DUPLICADOS
                // ==========================================

                const messageId = msg.key?.id;

                if (!messageId) {

                    console.log(
                        "Mensaje sin ID ignorado."
                    );

                    return;
                }


                if (
                    mensajesProcesados.has(messageId)
                ) {

                    console.log(
                        "⚠️ MENSAJE DUPLICADO IGNORADO:",
                        messageId
                    );

                    return;
                }


                mensajesProcesados.add(messageId);


                // Limitar memoria
                if (
                    mensajesProcesados.size > 1000
                ) {

                    const primero =
                        mensajesProcesados
                            .values()
                            .next()
                            .value;

                    mensajesProcesados.delete(
                        primero
                    );

                }


                // ==========================================
                // INFORMACIÓN DEL MENSAJE
                // ==========================================

                console.log(
                    "remoteJid:",
                    msg.key.remoteJid
                );

                console.log(
                    "participant:",
                    msg.key.participant
                );

                console.log(
                    "senderPn:",
                    msg.key.senderPn
                );

                console.log(
                    "pushName:",
                    msg.pushName
                );

                console.log(
                    "key:",
                    msg.key
                );


                // ==========================================
                // IDENTIFICAR CLIENTE
                // ==========================================

                const from =
                    msg.key.senderPn ||
                    msg.key.participantPn ||
                    msg.key.participant ||
                    msg.key.remoteJid;


                // ==========================================
                // AUDIO → ASESOR HUMANO
                // ==========================================

                const esAudio =
                    msg.message?.audioMessage ||

                    msg.message
                        ?.viewOnceMessage
                        ?.message
                        ?.audioMessage ||

                    msg.message
                        ?.ephemeralMessage
                        ?.message
                        ?.audioMessage ||

                    msg.message
                        ?.viewOnceMessageV2
                        ?.message
                        ?.audioMessage;


                if (esAudio) {

                    console.log(
                        "================================="
                    );

                    console.log(
                        "🎤 AUDIO RECIBIDO"
                    );

                    console.log(
                        "Cliente:",
                        from
                    );

                    console.log(
                        "➡️ PASANDO A ASESOR HUMANO"
                    );

                    console.log(
                        "================================="
                    );


                    guardarCliente(
                        from,
                        {
                            humano: true
                        }
                    );


                    limpiarEstado(from);


                    await sock.sendMessage(
                        from,
                        {
                            text: `🎤 Recibimos tu audio.

Perfecto 👍 Un asesor de *Alfa Polarizados* continuará la conversación contigo.

En breve te atenderemos. 😊`
                        }
                    );


                    return;
                }


                // ==========================================
                // TEXTO
                // ==========================================

                let texto =
                    msg.message.conversation ||

                    msg.message
                        .extendedTextMessage
                        ?.text ||

                    msg.message
                        .imageMessage
                        ?.caption ||

                    "";


                // ==========================================
                // DETECTAR BOTONES
                // ==========================================

                let boton = "";

                boton =
                    msg.message
                        .buttonsResponseMessage
                        ?.selectedButtonId ||

                    msg.message
                        .templateButtonReplyMessage
                        ?.selectedId ||

                    msg.message
                        .listResponseMessage
                        ?.singleSelectReply
                        ?.selectedRowId ||

                    "";


                // ==========================================
                // NATIVE FLOW
                // ==========================================

                if (!boton) {

                    const interactiveResponse =
                        msg.message
                            ?.interactiveResponseMessage
                            ?.nativeFlowResponseMessage;


                    if (
                        interactiveResponse?.paramsJson
                    ) {

                        try {

                            const params =
                                JSON.parse(
                                    interactiveResponse.paramsJson
                                );


                            console.log(
                                "================================="
                            );

                            console.log(
                                "🔘 NATIVE FLOW RECIBIDO"
                            );

                            console.log(params);

                            console.log(
                                "================================="
                            );


                            boton =
                                params.id ||
                                params.selected_id ||
                                params.button_id ||
                                "";


                        } catch (error) {

                            console.log(
                                "❌ Error leyendo Native Flow:"
                            );

                            console.log(
                                error.message
                            );

                        }

                    }

                }


                // ==========================================
                // MOSTRAR BOTÓN DETECTADO
                // ==========================================

                if (boton) {

                    console.log(
                        "================================="
                    );

                    console.log(
                        "🔘 BOTÓN DETECTADO:",
                        boton
                    );

                    console.log(
                        "================================="
                    );

                }


                // ==========================================
                // BOTÓN VOLVER AL MENÚ
                // ==========================================

                if (
                    boton === "volver_menu"
                ) {

                    console.log(
                        "================================="
                    );

                    console.log(
                        "↩️ BOTÓN VOLVER AL MENÚ"
                    );

                    console.log(
                        "Cliente:",
                        from
                    );

                    console.log(
                        "================================="
                    );


                    texto = "volver";

                }


                // ==========================================
                // SI NO HAY TEXTO NI BOTÓN
                // ==========================================

                if (
                    !texto ||
                    !texto.trim()
                ) {

                    console.log(
                        "Mensaje sin texto procesable."
                    );

                    return;

                }


                // ==========================================
                // LOG
                // ==========================================

                console.log(
                    "--------------------------------"
                );

                console.log(
                    "Cliente :",
                    from
                );

                console.log(
                    "Mensaje :",
                    texto
                );

                console.log(
                    "Botón   :",
                    boton || "ninguno"
                );

                console.log(
                    "ID      :",
                    messageId
                );

                console.log(
                    "--------------------------------"
                );


                // ==========================================
                // ENVIAR AL ROUTER
                // ==========================================

                await procesarMensaje(
                    sock,
                    from,
                    texto.trim()
                );


            } catch (err) {

                console.error(
                    "ERROR PROCESANDO MENSAJE:"
                );

                console.error(err);

            }

        }
    );


    // ==========================================
    // CONEXIÓN WHATSAPP
    // ==========================================

    sock.ev.on(
        "connection.update",
        ({
            connection,
            qr,
            lastDisconnect
        }) => {


            // ==========================================
            // QR
            // ==========================================

            if (qr) {

                console.clear();

                console.log(
                    "================================="
                );

                console.log(
                    " ESCANEA ESTE QR"
                );

                console.log(
                    "=================================\n"
                );


                qrcode.generate(
                    qr,
                    {
                        small: false
                    }
                );

            }


            // ==========================================
            // CONECTANDO
            // ==========================================

            if (
                connection === "connecting"
            ) {

                console.log(
                    "Conectando..."
                );

            }


            // ==========================================
            // CONECTADO
            // ==========================================

            if (
                connection === "open"
            ) {

                console.clear();

                console.log(
                    "================================="
                );

                console.log(
                    " BOT CONECTADO"
                );

                console.log(
                    "=================================\n"
                );

            }


            // ==========================================
            // CONEXIÓN CERRADA
            // ==========================================

            if (
                connection === "close"
            ) {

                const status =
                    lastDisconnect
                        ?.error
                        ?.output
                        ?.statusCode;


                console.log(
                    "Estado:",
                    status
                );


                // ==========================================
                // SESIÓN CERRADA
                // ==========================================

                if (
                    status ===
                    DisconnectReason.loggedOut
                ) {

                    console.log(
                        "Sesión cerrada."
                    );

                    console.log(
                        "Elimina la carpeta auth y vuelve a escanear."
                    );

                    return;

                }


                // ==========================================
                // RECONEXIÓN
                // ==========================================

                console.log(
                    "Reconectando..."
                );


                setTimeout(
                    () => {

                        iniciarBot();

                    },
                    3000
                );

            }

        }
    );

}


// ==========================================
// EXPORTAR
// ==========================================

module.exports = iniciarBot;
