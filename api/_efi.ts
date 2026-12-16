import EfiPay from 'sdk-node-apis-efi';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Path for decoded cert
const getCertPath = () => {
  const base64Cert = process.env.EFI_CERTIFICATE_BASE64;
  if (!base64Cert) {
    return null;
  }
  try {
    const certBuffer = Buffer.from(base64Cert, 'base64');
    const tempPath = path.join(os.tmpdir(), 'cert_efi.p12');
    fs.writeFileSync(tempPath, certBuffer);
    return tempPath;
  } catch (error) {
    console.error('Erro ao decodificar certificado EFI:', error);
    return null;
  }
};

// The SDK ships CommonJS (`module.exports = EfiPay`) but its typings describe an ES default export,
// so under Node interop the default import is already the class.
const EfiPayClass = EfiPay as unknown as typeof EfiPay.default;

export const isMockMode = () => {
  return !process.env.EFI_CLIENT_ID && !process.env.EFI_SANDBOX_CLIENT_ID;
};

export const getEfiInstance = () => {
  if (isMockMode()) {
    return null;
  }
  const sandbox = process.env.EFI_SANDBOX !== 'false'; // default is sandbox (true)
  const client_id = sandbox 
    ? (process.env.EFI_SANDBOX_CLIENT_ID || process.env.EFI_CLIENT_ID)
    : process.env.EFI_CLIENT_ID;
  const client_secret = sandbox 
    ? (process.env.EFI_SANDBOX_CLIENT_SECRET || process.env.EFI_CLIENT_SECRET)
    : process.env.EFI_CLIENT_SECRET;

  const certPath = getCertPath();
  if (!certPath) {
    throw new Error('Certificado EFI_CERTIFICATE_BASE64 é obrigatório para transações de produção.');
  }

  const options = {
    sandbox: sandbox,
    client_id: client_id,
    client_secret: client_secret,
    certificate: certPath,
  };
  return new EfiPayClass(options);
};

// The Charges API can be enabled on the same Efí application or use dedicated credentials.
export const getEfiChargesInstance = () => {
  const sandbox = process.env.EFI_SANDBOX !== 'false';
  const client_id = process.env.EFI_CHARGES_CLIENT_ID || (sandbox ? process.env.EFI_SANDBOX_CLIENT_ID || process.env.EFI_CLIENT_ID : process.env.EFI_CLIENT_ID);
  const client_secret = process.env.EFI_CHARGES_CLIENT_SECRET || (sandbox ? process.env.EFI_SANDBOX_CLIENT_SECRET || process.env.EFI_CLIENT_SECRET : process.env.EFI_CLIENT_SECRET);
  if (!client_id || !client_secret) throw new Error('API de Emissão de cobranças da Efí não configurada.');
  return new EfiPayClass({ sandbox, client_id, client_secret });
};
