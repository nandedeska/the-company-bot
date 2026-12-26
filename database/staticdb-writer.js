const Database = require('better-sqlite3');
const path = require('node:path');

const staticdbPath = path.join(__dirname, `/${process.env.ENV_SPEC_DIR}/static.db`)
const staticdb = new Database(staticdbPath);

// Prepare database
staticdb.pragma('journal_mode = WAL');
staticdb.exec(`
	CREATE TABLE IF NOT EXISTS characters (
		id INT PRIMARY KEY,
		name VARCHAR(255) NOT NULL,
		cps DECIMAL(65, 6)
	)	
`)
console.log("staticdb-writer: ready!");

// Close database on client termination
process.on('SIGINT', closeDatabase);
process.on('SIGTERM', closeDatabase);

const addCharacter = staticdb.prepare('INSERT INTO characters (id, name, cps) VALUES (?, ?, ?)');

function createCharacter(character) {
	addCharacter.run(character.id, character.name, character.cps);
}

function editCharacterProperty(id, property, value) {
	const editCharacter = staticdb.prepare(`UPDATE characters SET ${property} = ? WHERE id = ?`);
	editCharacter.run(value, id);
}

function closeDatabase() {
	if (staticdb.open) {
		staticdb.close();
		console.log("staticdb-writer: closed connection to db.")
	}
}

module.exports = {
	createCharacter,
	editCharacterProperty
};