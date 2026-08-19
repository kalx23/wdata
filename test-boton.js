const {
    default: makeWASocket,
    useMultiFileAuthState,
    fetchLatestBaileysVersion,
    makeCacheableSignalKeyStore
} = require("@whiskeysockets/baileys");

const P = require("pino");

async function test() {

    const { state, saveCreds } =
        await useMultiFileAuthState("./auth");

    const { version } =
        await fetchLatestBaileysVersion();

    const sock = makeWASocket({
        version,
        auth: {
            creds: state.creds,
            keys: makeCacheableSignalKeyStore(
                state.keys,
                P({ level: "silent" })
            )
        },
        logger: P({ level: "silent" })
    });

    sock.ev.on("creds.update", saveCreds);

    sock.ev.on("connection.update", async ({ connection }) => {

        if (connection === "open") {

            console.log("BOT CONECTADO");

            const numero = "573006597179@s.whatsapp.net";

            await sock.sendMessage(numero, {
                text: "PRUEBA BOTÓN\n\nSi ves el botón debajo, funciona.",
                buttons: [
                    {
                        buttonId: "volver_menu",
                        buttonText: {
                            displayText: "↩️ Volver al menú"
                        },
                        type: 1
                    }
                ],
                headerType: 1
            });

            console.log("MENSAJE ENVIADO");
        }

    });
}

test();
