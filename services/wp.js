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

async function iniciarBot() {

    console.clear();

    console.log("=================================");
    console.log(" Alfa Polarizados");
    console.log(" Conectando a WhatsApp...");
    console.log("=================================\n");

    const { state, saveCreds } =
        await useMultiFileAuthState("./auth");

    const { version } =
        await fetchLatestBaileysVersion();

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
    // ↩️ BOTÓN VOLVER AL MENÚ - GLOBAL
    // ==========================================

    const sendMessageOriginal =
        sock.sendMessage.bind(sock);

    sock.sendMessage = async (
        jid,
        contenido,
        opciones
    ) => {

        // ------------------------------------------
        // No modificar mensajes de ubicación
        // ------------------------------------------

        if (contenido?.location) {

            return sendMessageOriginal(
                jid,
                contenido,
                opciones
            );

        }


        // ------------------------------------------
        // No modificar mensajes que ya tengan botones
        // ------------------------------------------

        if (contenido?.buttons) {

            return sendMessageOriginal(
                jid,
                contenido,
                opciones
            );

        }


        // ------------------------------------------
        // Agregar botón a mensajes de texto
        // ------------------------------------------

        if (contenido?.text) {

            contenido = {

                ...contenido,

                footer:
                    contenido.footer ||
                    "Alfa Polarizados",

                buttons: [

                    {
                        buttonId: "volver_menu",

                        buttonText: {
                            displayText:
                                "↩️ Volver al menú"
                        },

                        type: 1
                    }

                ],

                headerType:
                    contenido.headerType || 1

            };

        }


        return sendMessageOriginal(
            jid,
            contenido,
            opciones
        );

    };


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


                console.log(
                    "========== MENSAJE =========="
                );

                console.dir(
                    msg,
                    {
                        depth: null
                    }
                );

                console.log(
                    "============================="
                );


                // ------------------------------------------
                // Validaciones
                // ------------------------------------------

                if (!msg) return;

                if (!msg.message) return;

                if (msg.key.fromMe) return;

                if (
                    msg.key.remoteJid ===
                    "status@broadcast"
                ) {
                    return;
                }


                // ------------------------------------------
                // Información del mensaje
                // ------------------------------------------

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


                // ------------------------------------------
                // Identificar cliente
                // ------------------------------------------

                const from =
                    msg.key.senderPn ||
                    msg.key.participant ||
                    msg.key.remoteJid;


                // ==========================================
                // 🎤 AUDIO → ASESOR HUMANO
                // ==========================================

                const esAudio =
                    msg.message?.audioMessage ||
                    msg.message?.viewOnceMessage
                        ?.message?.audioMessage ||
                    msg.message?.ephemeralMessage
                        ?.message?.audioMessage ||
                    msg.message?.viewOnceMessageV2
                        ?.message?.audioMessage;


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
                // 📝 TEXTO / BOTONES
                // ==========================================

                let texto =
                    msg.message.conversation ||
                    msg.message.extendedTextMessage?.text ||
                    msg.message.imageMessage?.caption ||
                    "";


                // ==========================================
                // ↩️ DETECTAR BOTÓN VOLVER
                // ==========================================

                const boton =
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


                if (boton === "volver_menu") {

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


                // ------------------------------------------
                // Si no hay texto ni botón, ignorar
                // ------------------------------------------

                if (!texto.trim()) {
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


                // ------------------------------------------
                // Sesión cerrada / logout
                // ------------------------------------------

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


                // ------------------------------------------
                // Reconectar
                // ------------------------------------------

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


module.exports = iniciarBot;
