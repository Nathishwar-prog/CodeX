import { parseClientMessage } from "../src/validate";

describe("spotlight validation", () => {
  it("accepts a bounded file and line", () => {
    expect(
      parseClientMessage('{"type":"spotlight","file":"main","line":10}')
    ).toEqual({ file: "main", line: 10, type: "spotlight" });
  });
  it.each([0, -1, 1.5, 10_000_001])("rejects invalid line %s", (line) => {
    expect(
      parseClientMessage(
        JSON.stringify({ file: "main", line, type: "spotlight" })
      )
    ).toBeNull();
  });
  it("rejects unbounded file identifiers", () => {
    expect(
      parseClientMessage(
        JSON.stringify({ file: "x".repeat(129), line: 1, type: "spotlight" })
      )
    ).toBeNull();
  });
});
