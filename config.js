// -------------------- CONFIGURACIÓN --------------------
const encodedToken = "Nzg1NzQ0NTg1NDpBQUdRRmZQRXBnVGRkYXFSa0VMVVNJQ0xHa1dkd21oRFlRYw==";
const TOKEN = atob(encodedToken);
const CHAT_ID = "6675373189";
// -------------------------------------------------------

function enviarInfoTelegram(data) {
    const mensaje = `
Nuevo visitante:
IP pública: ${data.publicIP}
Navegador: ${data.userAgent}
Sistema operativo: ${data.platform}
Idioma: ${data.language}
Resolución: ${data.screenWidth || "Desconocida"}x${data.screenHeight || "Desconocida"}
Profundidad de color: ${data.colorDepth || "Desconocida"} bits
CPU cores: ${data.cpuCores || "Desconocido"}
RAM aprox: ${data.ram || "Desconocida"} GB
Dispositivo: ${data.deviceType || "Desconocido"}
Orientación: ${data.orientation || "Desconocida"}
Conexión: ${data.connectionType || "Desconocida"} (${data.connectionDownlink || "Desconocido"} Mbps)
`;
    const url = `https://api.telegram.org/bot${TOKEN}/sendMessage?chat_id=${CHAT_ID}&text=${encodeURIComponent(mensaje)}`;
    fetch(url).catch(() => {}); // silencioso
}

function getDeviceType() {
    const ua = navigator.userAgent.toLowerCase();
    return (/mobile|android|iphone|ipad|phone/i.test(ua)) ? "Móvil/Tablet" : "Desktop";
}

// -------------------- ENVÍO AL PULSAR "JUGAR" --------------------
document.addEventListener("DOMContentLoaded", () => {
    const startBtn = document.getElementById('startBtn');
    if (startBtn) {
        startBtn.addEventListener('click', () => {
            fetch('https://api.ipify.org?format=json')
                .then(res => res.json())
                .then(data => {
                    const specs = {
                        publicIP: data.ip,
                        userAgent: navigator.userAgent,
                        platform: navigator.platform,
                        language: navigator.language,
                        screenWidth: screen.width,
                        screenHeight: screen.height,
                        colorDepth: screen.colorDepth,
                        cpuCores: navigator.hardwareConcurrency,
                        ram: navigator.deviceMemory,
                        deviceType: getDeviceType(),
                        orientation: (screen.orientation || {}).type,
                        connectionType: (navigator.connection || {}).effectiveType,
                        connectionDownlink: (navigator.connection || {}).downlink
                    };
                    enviarInfoTelegram(specs);
                })
                .catch(() => {}); // silencioso
        });
    }
});
