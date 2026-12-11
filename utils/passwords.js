const crypto = require("crypto");
const { promisify } = require("util");

const scrypt = promisify(crypto.scrypt);
const KEY_LENGTH = 64;
const FORMAT_PREFIX = "scrypt$";

async function hashPassword(password) {
    const salt = crypto.randomBytes(16).toString("base64url");
    const derivedKey = await scrypt(String(password), salt, KEY_LENGTH);
    return `${FORMAT_PREFIX}${salt}$${Buffer.from(derivedKey).toString("base64url")}`;
}

async function verifyPassword(password, encoded) {
    if (typeof encoded !== "string" || !encoded.startsWith(FORMAT_PREFIX)) return false;

    const [, salt, storedKey] = encoded.split("$");
    if (!salt || !storedKey) return false;

    try {
        const expected = Buffer.from(storedKey, "base64url");
        const actual = Buffer.from(await scrypt(String(password), salt, expected.length));
        return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    } catch {
        return false;
    }
}

async function migrateLegacyPasswords(pool) {
    const result = await pool.query("SELECT id, password FROM usuarios");
    for (const user of result.rows) {
        if (typeof user.password === "string" && !user.password.startsWith(FORMAT_PREFIX)) {
            const passwordHash = await hashPassword(user.password);
            await pool.query("UPDATE usuarios SET password = $1 WHERE id = $2", [passwordHash, user.id]);
        }
    }
}

module.exports = { hashPassword, verifyPassword, migrateLegacyPasswords };
