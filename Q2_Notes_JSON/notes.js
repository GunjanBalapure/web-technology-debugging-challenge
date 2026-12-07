// Q2 – Notes Saved to a JSON File (Node.js)

const fs = require("fs").promises;
const path = require("path");

// Correction 1: Use __dirname so notes.json is always resolved next to notes.js,
// regardless of which working directory `node` is executed from.
const NOTES_FILE = path.join(__dirname, "notes.json");

// Correction 2: Read asynchronously and handle missing files (ENOENT),
// empty files, and JSON parsing errors safely.
async function readNotes() {
  try {
    const data = await fs.readFile(NOTES_FILE, "utf8");
    if (!data.trim()) {
      return [];
    }

    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) {
      throw new Error("notes.json must contain a JSON array.");
    }
    return parsed;
  } catch (err) {
    if (err.code === "ENOENT") {
      return [];
    }
    if (err instanceof SyntaxError) {
      throw new Error(`Failed to parse notes.json: ${err.message}`);
    }
    throw err;
  }
}

// Correction 3: Serialize the notes array with JSON.stringify() before writing.
async function saveNotes(notes) {
  await fs.writeFile(NOTES_FILE, JSON.stringify(notes, null, 2), "utf8");
}

// Correction 4: Await both readNotes() and saveNotes() sequentially so
// "Saved" and the total note count are printed only after saving succeeds.
async function addNote(noteText) {
  const notes = await readNotes();
  notes.push(noteText);
  await saveNotes(notes);

  console.log("Saved");
  console.log(`Total notes: ${notes.length}`);
}

addNote("Buy milk").catch((err) => {
  console.error("Error saving note:", err.message);
  process.exitCode = 1;
});
