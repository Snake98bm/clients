import { FieldType } from "@bitwarden/common/vault/enums";
import { CipherView } from "@bitwarden/common/vault/models/view/cipher.view";

import { AutoFillConstants } from "../services/autofill-constants";

/** Where the TOTP code goes relative to the password, for "PIN + one-time code" logins. */
export type PasswordWithTotpOption = "append" | "prepend";

/**
 * Reads the `AutoFillConstants.PasswordWithTotpFieldName` custom field of a login. A ticked
 * checkbox or the text "append" puts the code after the password, "prepend" puts it before.
 * Returns `null` when the field is missing or off, or the login has no TOTP key.
 */
export function getPasswordWithTotpOption(
  cipher: CipherView | null | undefined,
): PasswordWithTotpOption | null {
  const totp = cipher?.login?.totp;
  if (typeof totp !== "string" || totp === "" || !Array.isArray(cipher.fields)) {
    return null;
  }

  const option = cipher.fields
    .find(
      (f) =>
        f.type !== FieldType.Linked &&
        f.name?.trim().toLowerCase() === AutoFillConstants.PasswordWithTotpFieldName,
    )
    ?.value?.trim()
    .toLowerCase();

  if (option === "true" || option === "append") {
    return "append";
  }
  return option === "prepend" ? "prepend" : null;
}

/** A one-time code: 5 to 10 letters or digits (6 digits for most sites, 5 characters for Steam). */
const TOTP_CODE_PATTERN = /^[0-9A-Za-z]{5,10}$/;

/**
 * Whether `value` is the login's password combined with a one-time code, the way autofill fills
 * it for a login with the PIN + code field turned on. The code itself changes every 30 seconds,
 * so any code-shaped remainder counts.
 */
export function matchesPasswordWithTotp(
  cipher: CipherView | null | undefined,
  value: string | null | undefined,
): boolean {
  const option = getPasswordWithTotpOption(cipher);
  const password = cipher?.login?.password;
  if (
    option == null ||
    typeof password !== "string" ||
    password === "" ||
    !value ||
    value.length <= password.length
  ) {
    return false;
  }

  if (option === "prepend") {
    return value.endsWith(password) && TOTP_CODE_PATTERN.test(value.slice(0, -password.length));
  }
  return value.startsWith(password) && TOTP_CODE_PATTERN.test(value.slice(password.length));
}
