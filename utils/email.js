const { Resend } = require("resend");
const resend = new Resend(process.env.RESEND_API_KEY);

function enviarVerificacion(destinatario, token) {
    const link = `${process.env.APP_URL}/verificar/${token}`;

    return resend.emails.send({
        from: "CuentasClaras <onboarding@resend.dev>",
        to: destinatario,
        subject: "Confirmá tu cuenta en CuentasClaras",
        html: `
            <h2>¡Bienvenido a CuentasClaras!</h2>
            <p>Hacé click en el siguiente link para activar tu cuenta:</p>
            <a href="${link}">Confirmar mi cuenta</a>
        `
    });
}

function enviarResetPassword(destinatario, token) {
    const link = `${process.env.APP_URL}/resetear/${token}`;

    return resend.emails.send({
        from: "CuentasClaras <onboarding@resend.dev>",
        to: destinatario,
        subject: "Restablecer tu contraseña - CuentasClaras",
        html: `
            <h2>Restablecer contraseña</h2>
            <p>Hacé click en el siguiente link para elegir una contraseña nueva:</p>
            <a href="${link}">Restablecer mi contraseña</a>
            <p>Si no pediste esto, ignorá este email.</p>
        `
    });
}

module.exports = { enviarVerificacion, enviarResetPassword };
