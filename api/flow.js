// Vercel serverless endpoint: https://<your-project>.vercel.app/api/flow
// Set these in Vercel → Project → Settings → Environment Variables:
//   PRIVATE_KEY  full contents of private.pem (required)
//   APP_SECRET   Meta app secret (recommended, verifies request signatures)
//   PASSPHRASE   only if you created the key with a passphrase
const { handleFlowRequest } = require("../data");
const {
  FlowEndpointException, getPrivateKey, decryptRequest, encryptResponse, isSignatureValid,
} = require("../flow-crypto");

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on("data", (c) => chunks.push(c));
    req.on("end", () => resolve(Buffer.concat(chunks)));
    req.on("error", reject);
  });
}

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain");
    return res.end("e-Governance WhatsApp Flow endpoint is running.");
  }
  if (req.method !== "POST") {
    res.statusCode = 405;
    return res.end();
  }

  // Raw body is needed for the signature check, so read the stream directly.
  const raw = await readRawBody(req);
  if (!isSignatureValid(raw, req.headers["x-hub-signature-256"])) {
    res.statusCode = 432;
    return res.end();
  }

  try {
    const { decryptedBody, aesKey, iv } = decryptRequest(JSON.parse(raw.toString("utf8")), getPrivateKey());
    console.log("→", JSON.stringify({ action: decryptedBody.action, screen: decryptedBody.screen, op: decryptedBody.data?.op }));
    const response = handleFlowRequest(decryptedBody);
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/plain");
    return res.end(encryptResponse(response, aesKey, iv));
  } catch (err) {
    console.error(err);
    res.statusCode = err instanceof FlowEndpointException ? err.statusCode : 500;
    return res.end();
  }
};
