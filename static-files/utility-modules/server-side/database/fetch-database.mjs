// Import the built-in sqlite module
// const Database = require("better-sqlite3");
import Database from "better-sqlite3";

// Create a new database object.
const db = new Database("db.db", { verbose: console.log });

//Set Pragma values
db.pragma("journal_mode = WAL");

export { db };
