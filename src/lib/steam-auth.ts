import { RelyingParty } from "openid";

const STEAM_OPENID_IDENTIFIER = "https://steamcommunity.com/openid";
const CLAIMED_ID_PATTERN = /^https:\/\/steamcommunity\.com\/openid\/id\/(\d+)$/;

function getAppUrl(): string {
  const appUrl = process.env.APP_URL;
  if (!appUrl) {
    throw new Error("APP_URL env var is not set");
  }
  return appUrl.replace(/\/$/, "");
}

function createRelyingParty(): RelyingParty {
  const appUrl = getAppUrl();
  const returnUrl = `${appUrl}/api/auth/steam/callback`;
  // stateless=true avoids needing server-side session storage for the OpenID
  // association handle; we verify the assertion directly against Steam instead.
  return new RelyingParty(returnUrl, appUrl, true, false, []);
}

export async function getSteamLoginRedirectUrl(): Promise<string> {
  const relyingParty = createRelyingParty();
  return new Promise((resolve, reject) => {
    relyingParty.authenticate(STEAM_OPENID_IDENTIFIER, false, (error, authUrl) => {
      if (error || !authUrl) {
        reject(error ?? new Error("Steam did not return a login URL"));
        return;
      }
      resolve(authUrl);
    });
  });
}

/**
 * Verifies the OpenID assertion from Steam's callback and returns the
 * authenticated user's SteamID64, or null if verification failed.
 */
export async function verifySteamCallback(callbackUrl: string): Promise<string | null> {
  const relyingParty = createRelyingParty();
  return new Promise((resolve, reject) => {
    relyingParty.verifyAssertion(callbackUrl, (error, result) => {
      if (error || !result?.authenticated || !result.claimedIdentifier) {
        if (error) reject(error);
        else resolve(null);
        return;
      }
      const match = CLAIMED_ID_PATTERN.exec(result.claimedIdentifier);
      resolve(match ? match[1] : null);
    });
  });
}
