const Database = require('better-sqlite3');
const path = require('node:path');

const staticdbPath = path.join(__dirname, `/${process.env.ENV_SPEC_DIR}/static.db`)
const staticdb = new Database(staticdbPath, {
	readonly: true
});

// Prepare database
const characterRow = staticdb.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get('characters');
if (Boolean(characterRow)) {
	console.log("staticdb-reader: table 'characters' is ready!");
} else {
	console.log("[WARN] staticdb-reader: cannot read from table 'characters'!");
}

// Close database on client termination
process.on('SIGINT', closeDatabase);
process.on('SIGTERM', closeDatabase);

const fetchCharacter = staticdb.prepare('SELECT * FROM characters WHERE id = ?');
const checkCharacterExists = staticdb.prepare('SELECT EXISTS (SELECT 1 FROM characters WHERE id = ?)').pluck();

function getCharacter(id) {
	const character = fetchCharacter.get(id);
	return character;
}

function characterExists(id) {
	const row = checkCharacterExists.get(id);
	return Boolean(row);
}

function closeDatabase() {
	if (staticdb.open) {
		staticdb.close();
		console.log("staticdb-reader: closed connection to db.")
	}
}

module.exports = {
	characterExists,
	getCharacter
};