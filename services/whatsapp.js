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
                P({ level: "silent" })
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

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("messages.upsert", async ({ messages }) => {

        try {

            const msg = messages[0];

console.log("========== MENSAJE ==========");
console.dir(msg, {
    depth: null
});
console.log("=============================");

            if (!msg) return;
            if (!msg.message) return;
            if (msg.key.fromMe) return;
            if (msg.key.remoteJid === "status@broadcast") return;




console.log("remoteJid:", msg.key.remoteJid);
console.log("participant:", msg.key.participant);
console.log("senderPn:", msg.key.senderPn);
console.log("pushName:", msg.pushName);
console.log("key:", msg.key);

            const from =
                msg.key.senderPn ||
                msg.key.participant ||
                msg.key.remoteJid;

            const texto =
                msg.message.conversation ||
                msg.message.extendedTextMessage?.text ||
                msg.message.imageMessage?.caption ||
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

    });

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

            console.log("Estado:", status);

            if (status === DisconnectReason.loggedOut) {

                console.log("Sesión cerrada.");
                console.log("Elimina la carpeta auth y vuelve a escanear.");

                return;

            }

            console.log("Reconectando...");

            setTimeout(() => {

                iniciarBot();

            }, 3000);

        }

    });

}

module.exports = iniciarBot;
