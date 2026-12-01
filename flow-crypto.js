// Shared encryption helpers for the WhatsApp Flows endpoint (used by server.js and api/flow.js).
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");

class FlowEndpointException extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Private key comes from the PRIVATE_KEY env var (Vercel) or private.pem (local).
function getPrivateKey() {
    const envKey = process.env.PRIVATE_KEY || process.env.private_key;
  if (envKey) return envKey.replace(/\\n/g, "\n");
  const p = process.env.PRIVATE_KEY_PATH || path.join(__dirname, "private.pem");
  if (fs.existsSync(p)) return fs.readFileSync(p, "utf8");
  throw new Error("No private key: set the PRIVATE_KEY environment variable or create private.pem");
}

function decryptRequest(body, privatePem, passphrase = process.env.PASSPHRASE || "") {
  const { encrypted_aes_key, encrypted_flow_data, initial_vector } = body;
  const privateKey = crypto.createPrivateKey({ key: privatePem, passphrase });
  let aesKey;
  try {
    aesKey = crypto.privateDecrypt(
      { key: privateKey, padding: crypto.constants.RSA_PKCS1_OAEP_PADDING, oaepHash: "sha256" },
      Buffer.from(encrypted_aes_key, "base64")
    );
  } catch (e) {
    // 421 tells WhatsApp to re-fetch the public key and retry.
    throw new FlowEndpointException(421, "Failed to decrypt the request. Check the private key.");
  }
  const flowData = Buffer.from(encrypted_flow_data, "base64");
  const iv = Buffer.from(initial_vector, "base64");
  const decipher = crypto.createDecipheriv("aes-128-gcm", aesKey, iv);
  decipher.setAuthTag(flowData.subarray(-16));
  const plain = Buffer.concat([decipher.update(flowData.subarray(0, -16)), decipher.final()]).toString("utf8");
  return { decryptedBody: JSON.parse(plain), aesKey, iv };
}

function encryptResponse(response, aesKey, iv) {
  const flippedIv = Buffer.from(iv.map((b) => ~b));
  const cipher = crypto.createCipheriv("aes-128-gcm", aesKey, flippedIv);
  return Buffer.concat([
    cipher.update(JSON.stringify(response), "utf8"),
    cipher.final(),
    cipher.getAuthTag(),
  ]).toString("base64");
}

function isSignatureValid(rawBody, header, appSecret = process.env.APP_SECRET || "") {
  if (!appSecret) {
    console.warn("APP_SECRET not set – skipping signature check (set it in production).");
    return true;
  }
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", appSecret).update(rawBody).digest();
  const got = Buffer.from(header.slice(7), "hex");
  return got.length === expected.length && crypto.timingSafeEqual(got, expected);
}

module.exports = { FlowEndpointException, getPrivateKey, decryptRequest, encryptResponse, isSignatureValid };
