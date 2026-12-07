import { createRemoteJWKSet, jwtVerify } from "jose";

const FIREBASE_PROJECT_ID = process.env.FIREBASE_PROJECT_ID || "project-f2a346fd-8927-4d0e-91a";
const FIREBASE_JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

function normalizeBdMobile(raw: string): string {
  let d = (raw || "").replace(/\D/g, "");
  if (d.startsWith("880") && d.length >= 13) d = "0" + d.slice(3);
  else if (d.length === 10 && d.startsWith("1")) d = "0" + d;
  return d;
}

/**
 * Verify a Firebase Phone Auth ID token and confirm its phone_number matches
 * the submitted Bangladeshi mobile number.
 */
export async function verifyFirebasePhoneToken(
  idToken: string | undefined,
  expectedMobile: string
): Promise<boolean> {
  if (!idToken || typeof idToken !== "string") return false;
  try {
    const { payload } = await jwtVerify(idToken, FIREBASE_JWKS, {
      issuer: `https://securetoken.google.com/${FIREBASE_PROJECT_ID}`,
      audience: FIREBASE_PROJECT_ID,
    });
    const tokenPhone = normalizeBdMobile(String((payload as any).phone_number || ""));
    const targetPhone = normalizeBdMobile(expectedMobile);
    return Boolean(tokenPhone && targetPhone && tokenPhone === targetPhone);
  } catch {
    return false;
  }
}
