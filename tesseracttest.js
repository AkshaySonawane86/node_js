const Tesseract = require("tesseract.js");
const fs = require("fs");

Tesseract.recognize(
  "test.png",
  "mar+eng+hin",   // Marathi + English OCR
  { logger: m => console.log(m) }
).then(({ data: { text } }) => {
  fs.writeFileSync("output.txt", text);
});
