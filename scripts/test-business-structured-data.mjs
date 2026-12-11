import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import ts from "typescript";

const source = readFileSync("src/lib/business-structured-data.ts", "utf8");
const js = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const { buildStoreStructuredData, buildWebsiteStructuredData, turkishTelephone, structuredStreetAddress, parseHoursRange, businessOpeningHours, serializeStructuredData } = await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));
const identity = { origin: "https://www.beymerttuhafiye.com", mapUrl: "https://www.google.com/maps/search/?api=1&query_place_id=ChIJCRiIsplbyhQRRlnbtUGuCXs", locality: { city: "Gemlik", region: "Bursa", country: "TR" } };
const settings = {
  siteName: "Beymert Tuhafiye", shortName: "Beymert Tuhafiye",
  address: "Hamidiye Mahallesi, Kuşlu Sokak, Semöz Apartmanı No: 2/A, Gemlik/Bursa",
  phoneDisplay: "0543 337 70 04", whatsapp: "+905551234567",
  socialLinks: { facebook: "https://www.facebook.com/beymertasarim/", instagram: "" },
  openingHours: { weekdayLabel: "Pazartesi – Cumartesi", weekdayHours: "10:00 – 19:30", sundayLabel: "Pazar", sundayHours: "13:00 – 19:30" },
};

test("Store uses the primary telephone not WhatsApp and keeps a single canonical entity", () => {
  const store = buildStoreStructuredData(settings, identity);
  assert.equal(store["@id"], identity.origin + "#business");
  assert.equal(store.telephone, "+905433377004");
  assert.equal(store.address.streetAddress, "Hamidiye Mahallesi, Kuşlu Sokak, Semöz Apartmanı No: 2/A");
  assert.equal(store.hasMap, identity.mapUrl);
  assert.deepEqual(store.sameAs, ["https://www.facebook.com/beymertasarim/"]);
  for (const key of ["alternateName","priceRange","geo","aggregateRating","review","offers","logo"]) assert.equal(Object.hasOwn(store,key),false);
  assert.equal(buildStoreStructuredData({...settings,phoneDisplay:"unknown"}, identity).telephone, undefined);
  assert.equal(buildStoreStructuredData({...settings,socialLinks:{facebook:"javascript:alert(1)",instagram:""}},identity).sameAs,undefined);
});
test("normalizes supported Turkish numbers and address suffixes without fabricating data", () => {
  for (const number of ["0543 337 70 04","+90 (543) 337-70-04","00905433377004","5433377004","905433377004"]) assert.equal(turkishTelephone(number),"+905433377004");
  for (const number of ["", "text 05433377004", "123", "+15551234567"]) assert.equal(turkishTelephone(number),undefined);
  assert.equal(structuredStreetAddress("Kuşlu Sokak No: 2/A Gemlik / Bursa", identity.locality),"Kuşlu Sokak No: 2/A");
  assert.equal(structuredStreetAddress("Gemlik/Bursa",identity.locality),undefined);
});
test("hours reflect known CMS weekday labels and valid ranges only", () => {
  assert.deepEqual(parseHoursRange("9:00 – 19:30"),{opens:"09:00",closes:"19:30"});
  for (const value of ["kapalı","25:00 – 19:30","09:60 – 18:00","09:00 – 09:00","09:00 – 18:00 tatil"]) assert.equal(parseHoursRange(value),undefined);
  assert.equal(businessOpeningHours(settings.openingHours).length,2);
  assert.equal(businessOpeningHours({...settings.openingHours,weekdayLabel:"Pazartesi – Cuma"}).length,1);
});
test("website identity references the same Store and JSON-LD serialization escapes script delimiters", () => {
  const website = buildWebsiteStructuredData(settings,identity.origin);
  assert.equal(website["@id"],identity.origin+"#website");
  assert.equal(website.publisher["@id"],identity.origin+"#business");
  assert.equal(Object.hasOwn(website,"alternateName"),false);
  assert.equal(buildWebsiteStructuredData({...settings,siteName:"Beymert Tasarım Tuhafiye"},identity.origin).alternateName,"Beymert Tasarım Tuhafiye");
  const encoded = serializeStructuredData({text:"</script><script>"});
  assert.ok(!encoded.includes("<"));
  assert.deepEqual(JSON.parse(encoded),{text:"</script><script>"});
});
