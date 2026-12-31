import { mock } from "jest-mock-extended";

import { FieldType } from "@bitwarden/common/vault/enums";
import { CipherView } from "@bitwarden/common/vault/models/view/cipher.view";

import { getPasswordWithTotpOption, matchesPasswordWithTotp } from "./password-with-totp";

describe("password-with-totp", () => {
  const cipher = (value: string | null, opts: { totp?: string; type?: FieldType } = {}) =>
    mock<CipherView>({
      login: { password: "1234", totp: "totp" in opts ? opts.totp : "JBSWY3DPEHPK3PXP" },
      fields:
        value == null
          ? []
          : [
              {
                name: " Autofill-Password-With-TOTP ",
                value,
                type: opts.type ?? FieldType.Boolean,
              },
            ],
    });

  describe("getPasswordWithTotpOption", () => {
    it.each([
      ["true", "append"],
      ["append", "append"],
      [" Prepend ", "prepend"],
      ["false", null],
      ["", null],
    ])("reads %p as %p", (value, expected) => {
      expect(getPasswordWithTotpOption(cipher(value))).toBe(expected);
    });

    it("is off without the field, without a TOTP key, or for a linked field", () => {
      expect(getPasswordWithTotpOption(cipher(null))).toBeNull();
      expect(getPasswordWithTotpOption(cipher("true", { totp: undefined }))).toBeNull();
      expect(getPasswordWithTotpOption(cipher("true", { type: FieldType.Linked }))).toBeNull();
      expect(getPasswordWithTotpOption(null)).toBeNull();
    });
  });

  describe("matchesPasswordWithTotp", () => {
    it("matches the PIN followed by a code when appending", () => {
      expect(matchesPasswordWithTotp(cipher("true"), "1234987654")).toBe(true);
      expect(matchesPasswordWithTotp(cipher("append"), "12342BC4F")).toBe(true);
    });

    it("matches a code followed by the PIN when prepending", () => {
      expect(matchesPasswordWithTotp(cipher("prepend"), "9876541234")).toBe(true);
      expect(matchesPasswordWithTotp(cipher("prepend"), "1234987654")).toBe(false);
    });

    it("does not match other values", () => {
      const c = cipher("true");
      expect(matchesPasswordWithTotp(c, "1234")).toBe(false);
      expect(matchesPasswordWithTotp(c, "12349")).toBe(false);
      expect(matchesPasswordWithTotp(c, "1234-98765")).toBe(false);
      expect(matchesPasswordWithTotp(c, "5678987654")).toBe(false);
      expect(matchesPasswordWithTotp(c, "")).toBe(false);
    });

    it("does not match when the option is off", () => {
      expect(matchesPasswordWithTotp(cipher(null), "1234987654")).toBe(false);
    });
  });
});
