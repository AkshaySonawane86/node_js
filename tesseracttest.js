// const Tesseract = require("tesseract.js");
// const fs = require("fs");

// Tesseract.recognize(
//   "test2.png",
//  // "mar+eng+hin",   // Marathi + English OCR
//  "eng", 
//   { logger: m => console.log(m) }
// ).then(({ data: { text } }) => {
//   fs.writeFileSync("output.txt", text);
// });

const Tesseract = require("tesseract.js");
const fs = require("fs");

// Function to parse the raw OCR text into the desired JSON format
function parseElectoralRollText(text) {
    const data = {};
    const lines = text.split('\n').filter(line => line.trim() !== '');

    // 1. Extract Serial Number (sr_no)
    // Looks for a number at the start of a line that corresponds to the last record's sr_no (e.g., '297' or '297\r')
    const srMatch = text.match(/(\d+)\s*\n\s*Name:/);
    if (srMatch) {
        data["sr_no"] = parseInt(srMatch[1].trim());
    } else {
        data["sr_no"] = null;
    }

    // 2. Extract EPIC Number (epic_no)
    // Looks for 'AMM' followed by 7 digits, typically found near the serial number
    const epicMatch = text.match(/(AMM\d{7})/);
    data["epic_no"] = epicMatch ? epicMatch[1] : null;

    // 3. Extract Name
    // Finds text between 'Name:' and the next field ('Father's Name:', 'Husband's Name:', or 'Mother's Name:')
    const nameMatch = text.match(/Name:\s*(.+?)\s*(?:Father's Name|Husband's Name|Mother's Name|House Number|Age)/i);
    data["name"] = nameMatch ? nameMatch[1].trim().replace(/\s{2,}/g, ' ') : null;

    // 4. Extract Parent/Spouse Name (Father's Name or Husband's Name)
    // Tesseract often returns these fields. We check for the one present.
    const fatherMatch = text.match(/Father's Name:\s*(.+?)\s*(?:House Number|Age|Mother's Name)/i);
    const husbandMatch = text.match(/Husband's Name:\s*(.+?)\s*(?:House Number|Age|Mother's Name)/i);

    // If 'Mother's Name' is present, set both Father's and Husband's to null
    const motherMatch = text.match(/Mother's Name:\s*(.+?)\s*(?:House Number|Age)/i);

    if (motherMatch) {
        data["Father's Name"] = null;
        data["Husband's Name"] = null;
    } else {
        // Prioritize Father's Name, otherwise use Husband's Name.
        data["Father's Name"] = fatherMatch ? fatherMatch[1].trim().replace(/\s{2,}/g, ' ') : null;
        data["Husband's Name"] = husbandMatch ? husbandMatch[1].trim().replace(/\s{2,}/g, ' ') : null;

        // If a name was found in one field but the other field is missing, 
        // we assume the primary relationship is captured, and the other is null.
        if (data["Father's Name"] && !fatherMatch) data["Father's Name"] = null;
        if (data["Husband's Name"] && !husbandMatch) data["Husband's Name"] = null;
    }

    // 5. Extract House Number
    // Looks for 'House Number:' and captures the text until the next field ('Age')
    const houseMatch = text.match(/House Number:\s*([^A-Z\n]*?)\s*Age:/i);
    // Standardize 'House Number:-' or empty space to null
    const houseNumber = houseMatch ? houseMatch[1].trim().replace('-', '') : null;
    data["House Number"] = houseNumber && houseNumber !== '' ? houseNumber : null;

    // 6. Extract Gender
    // Looks for 'Gender:' followed by Male or Female
    const genderMatch = text.match(/Gender:\s*(Male|Female)/i);
    data["gender"] = genderMatch ? genderMatch[1] : null;

    // 7. Extract Age
    // Looks for 'Age:' followed by 2 digits
    const ageMatch = text.match(/Age:\s*(\d{2})/);
    data["age"] = ageMatch ? parseInt(ageMatch[1]) : null;

    // Clean up if a name was mis-parsed and contains the next field label
    if (data["name"] && data["name"].includes("Father's Name:")) data["name"] = data["name"].split("Father's Name:")[0].trim();
    if (data["name"] && data["name"].includes("Husband's Name:")) data["name"] = data["name"].split("Husband's Name:")[0].trim();
    if (data["name"] && data["name"].includes("Mother's Name:")) data["name"] = data["name"].split("Mother's Name:")[0].trim();

    return data;
}

// --- Main Execution ---
Tesseract.recognize(
  "test2.png",
  "eng",
  { logger: m => console.log(m.status + (m.progress ? ': ' + (m.progress * 100).toFixed(2) + '%' : '')) }
).then(({ data: { text } }) => {
    console.log("--- OCR Complete. Starting Parsing ---");
    // 1. Write raw text to file (optional, for debugging)
    fs.writeFileSync("output_raw.txt", text);

    // 2. Parse the raw text into the structured JSON object
    const structuredData = parseElectoralRollText(text);

    // 3. Convert the object to a formatted JSON string
    const jsonOutput = JSON.stringify(structuredData, null, 2);

    // 4. Write the final JSON output to a file
    fs.writeFileSync("output_data.json", jsonOutput);
    console.log("--- Success! Data written to output_data.json ---");
    console.log("\nFinal JSON Output:\n" + jsonOutput);
});
