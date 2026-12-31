import { CardView } from "./card.view";

describe("CardView", () => {
  describe("expirationForCopy", () => {
    const card = (expMonth?: string, expYear?: string) =>
      Object.assign(new CardView(), { expMonth, expYear });

    it.each([
      ["3", "2028", "03/28"],
      ["03", "28", "03/28"],
      ["12", "2030", "12/30"],
      ["1", "5", "01/05"],
    ])("formats month %p and year %p as %p", (month, year, expected) => {
      expect(card(month, year).expirationForCopy).toBe(expected);
    });

    it.each([
      [undefined, "2028"],
      ["3", undefined],
      ["13", "2028"],
      ["", ""],
    ])("is undefined for month %p and year %p", (month, year) => {
      expect(card(month, year).expirationForCopy).toBeUndefined();
    });
  });

  describe("toSdkCardView", () => {
    it("should convert populated fields", () => {
      const cardView = new CardView();
      cardView.cardholderName = "John Doe";
      cardView.brand = "Visa";
      cardView.number = "4111111111111111";
      cardView.expMonth = "12";
      cardView.expYear = "2030";
      cardView.code = "123";

      const result = cardView.toSdkCardView();

      expect(result).toEqual({
        cardholderName: "John Doe",
        brand: "Visa",
        number: "4111111111111111",
        expMonth: "12",
        expYear: "2030",
        code: "123",
      });
    });

    it("should convert empty strings to undefined", () => {
      const cardView = new CardView();
      cardView.cardholderName = "";
      cardView.brand = "";
      cardView.number = "";
      cardView.expMonth = "";
      cardView.expYear = "";
      cardView.code = "";

      const result = cardView.toSdkCardView();

      expect(result).toEqual({
        cardholderName: undefined,
        brand: undefined,
        number: undefined,
        expMonth: undefined,
        expYear: undefined,
        code: undefined,
      });
    });

    it("should only convert the empty fields to undefined", () => {
      const cardView = new CardView();
      cardView.cardholderName = "John Doe";
      cardView.number = "";
      cardView.code = "";

      const result = cardView.toSdkCardView();

      expect(result.cardholderName).toBe("John Doe");
      expect(result.number).toBeUndefined();
      expect(result.code).toBeUndefined();
    });
  });
});
