// Run: node src/i18n/i18n.check.ts
import assert from "node:assert/strict";
import { resolveLang, translate } from "./translate.ts";

const forms = [0, 1, 2, 4, 5, 22].map((count) => translate("cs", "common.cards", { count }));
assert.deepEqual(forms, ["0 karet", "1 karta", "2 karty", "4 karty", "5 karet", "22 karet"]);
assert.equal(translate("en", "common.cards", { count: 1 }), "1 card");
assert.equal(translate("en", "common.cards", { count: 0 }), "0 cards");
assert.equal(resolveLang("cs", "en-US"), "cs");
assert.equal(resolveLang("xx", "cs-CZ"), "cs");
assert.equal(resolveLang(null, "de-DE"), "en");
assert.match(translate("en", "notifications.assigned", { name: "{count} $&", title: "T" }), /\{count\} \$&/);
console.log("i18n ok");
