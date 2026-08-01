const { procesarMensaje } = require("./router");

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

    //const msgRetryCounterCache = new NodeCache();

const msgRetryCounterCache = new NodeCache();

    const sock = makeWASocket({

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

        msgRetryCounterCache

    });

    sock.ev.on(
        "creds.update",
        saveCreds
    );

    sock.ev.on(
        "messages.upsert",
        async ({ messages }) => {

            try {

                const msg = messages[0];

                if (!msg) return;

                if (!msg.message) return;

                if (msg.key.fromMe) return;

                if (
                    msg.key.remoteJid ===
                    "status@broadcast"
                ) return;

                const from =
                    msg.key.remoteJid;

                const texto =
                    msg.message.conversation ||
                    msg.message.extendedTextMessage?.text ||
                    "";

                if (!texto.trim()) return;

                console.log("--------------------------------");
                console.log("Cliente :", from);
                console.log("Mensaje :", texto);
                console.log("--------------------------------");

                await procesarMensaje(
                    sock,
                    from,
                    texto.trim()
                );

            } catch (err) {

                console.error(err);

            }

        }
    );  





    // =====================================
    // Estado de conexión
    // =====================================

    sock.ev.on("connection.update", ({ connection, qr, lastDisconnect }) => {

        if (qr) {

            console.clear();

            console.log("=================================");
            console.log(" ESCANEA ESTE QR");
            console.log("=================================\n");

            qrcode.generate(qr, {
                small: false
            });

        }

        if (connection === "connecting") {

            console.log("Conectando...");

        }

        if (connection === "open") {

            console.clear();

            console.log("=================================");
            console.log(" BOT CONECTADO");
            console.log("=================================\n");

        }

        if (connection === "close") {

            const status =
                lastDisconnect?.error?.output?.statusCode;

            console.log("\n=================================");
            console.log(" CONEXIÓN CERRADA");
            console.log("=================================");

            console.log("Status:", status);

            console.dir(lastDisconnect?.error, {
                depth: null
            });

            if (status === DisconnectReason.loggedOut) {

                console.log("\nSesión cerrada.");
                console.log("Elimina la carpeta auth y vuelve a escanear.");

                return;

            }

            console.log("\nReconectando en 3 segundos...\n");

            setTimeout(() => {

                iniciarBot();

            }, 3000);

        }

    });

}

module.exports = iniciarBot;


