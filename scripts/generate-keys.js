// Generates the RSA-2048 key pair WhatsApp Flows uses to encrypt endpoint traffic.
// private.pem stays on your server. public.pem is uploaded to Meta (see README).
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

const passphrase = process.argv[2] || "";
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
  publicKeyEncoding: { type: "spki", format: "pem" },
  privateKeyEncoding: passphrase
    ? { type: "pkcs8", format: "pem", cipher: "aes-256-cbc", passphrase }
    : { type: "pkcs8", format: "pem" },
});
const root = path.join(__dirname, "..");
fs.writeFileSync(path.join(root, "private.pem"), privateKey, { mode: 0o600 });
fs.writeFileSync(path.join(root, "public.pem"), publicKey);
console.log("Wrote private.pem (keep secret) and public.pem (upload to Meta).");
