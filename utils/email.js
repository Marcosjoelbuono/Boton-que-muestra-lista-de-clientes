async function enviarEmail(destinatario, asunto, html) {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "api-key": process.env.BREVO_API_KEY
        },
        body: JSON.stringify({
            sender: { name: "CuentasClaras", email: process.env.BREVO_SENDER },
            to: [{ email: destinatario }],
            subject: asunto,
            htmlContent: html
        })
    });

    if (!response.ok) {
        const error = await response.text();
        throw new Error(`Brevo respondió ${response.status}: ${error}`);
    }

    return response.json();
}

function enviarVerificacion(destinatario, token) {
    const link = `${process.env.APP_URL}/verificar/${token}`;

    return enviarEmail(
        destinatario,
        "Confirmá tu cuenta en CuentasClaras",
        `<h2>¡Bienvenido a CuentasClaras!</h2>
         <p>Hacé click en el siguiente link para activar tu cuenta:</p>
         <a href="${link}">Confirmar mi cuenta</a>`
    );
}

function enviarResetPassword(destinatario, token) {
    const link = `${process.env.APP_URL}/resetear/${token}`;

    return enviarEmail(
        destinatario,
        "Restablecer tu contraseña - CuentasClaras",
        `<h2>Restablecer contraseña</h2>
         <p>Hacé click en el siguiente link para elegir una contraseña nueva:</p>
         <a href="${link}">Restablecer mi contraseña</a>
         <p>Si no pediste esto, ignorá este email.</p>`
    );
}

module.exports = { enviarVerificacion, enviarResetPassword };