import assert from "node:assert/strict";
import test from "node:test";
import { parseDotenv } from "../src/dotenv.js";

test("parses comments, quoted values, exports, and duplicates", () => {
  const parsed = parseDotenv(`
# comment
API_URL=https://example.com
export NODE_ENV="production"
SECRET='abc#123'
API_URL=https://other.example.com
`, ".env.test");

  assert.equal(parsed.entries.length, 4);
  assert.equal(parsed.entries[1].key, "NODE_ENV");
  assert.equal(parsed.entries[1].value, "production");
  assert.equal(parsed.entries[2].value, "abc#123");
  assert.deepEqual(parsed.duplicates, [
    {
      key: "API_URL",
      firstLine: 3,
      duplicateLine: 6,
      file: ".env.test"
    }
  ]);
});

test("marks malformed lines", () => {
  const parsed = parseDotenv("1BAD=value\nNO_EQUALS", ".env.bad");

  assert.equal(parsed.entries[0].malformed, true);
  assert.equal(parsed.entries[0].reason, "invalid variable name");
  assert.equal(parsed.entries[1].malformed, true);
  assert.equal(parsed.entries[1].reason, "missing equals sign");
});

