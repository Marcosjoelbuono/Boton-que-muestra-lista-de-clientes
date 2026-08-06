const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD
    },
    family: 4
});

function enviarVerificacion(destinatario, token) {
    const link = `${process.env.APP_URL}/verificar/${token}`;

    return transporter.sendMail({
        from: `CuentasClaras <${process.env.GMAIL_USER}>`,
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

    return transporter.sendMail({
        from: `CuentasClaras <${process.env.GMAIL_USER}>`,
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