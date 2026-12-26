const Database = require('better-sqlite3');
const path = require('node:path');

const userdbPath = path.join(__dirname, `/${process.env.ENV_SPEC_DIR}/user.db`)
const userdb = new Database(userdbPath);

// Prepare database
userdb.pragma('journal_mode = WAL');
userdb.exec(`
	CREATE TABLE IF NOT EXISTS cooldowns (
		guild_id VARCHAR(255) NOT NULL,
		user_id VARCHAR(255) NOT NULL,
		command VARCHAR(255) NOT NULL,
		use_timestamp INT NOT NULL,
		PRIMARY KEY (guild_id, user_id, command)
	)	
`)
console.log("userdb-writer: ready!");

// Close database on client termination
process.on('SIGINT', closeDatabase);
process.on('SIGTERM', closeDatabase);

const insertCooldown = userdb.prepare('INSERT INTO cooldowns (guild_id, user_id, command, use_timestamp) VALUES (?, ?, ?, ?)');
const editCooldown = userdb.prepare('UPDATE cooldowns SET use_timestamp = ? WHERE guild_id = ? AND user_id = ? and command = ?');

function createCommandUseTimestamp(cooldownInfo) {
	insertCooldown.run(cooldownInfo.guildId, cooldownInfo.userId, cooldownInfo.command, cooldownInfo.useTimestamp);
}

function overrideCommandUseTimestamp(cooldownInfo) {
	editCooldown.run(cooldownInfo.useTimestamp, cooldownInfo.guildId, cooldownInfo.userId, cooldownInfo.command);
}

function closeDatabase() {
	if (userdb.open) {
		userdb.close();
		console.log("userdb-writer: closed connection to db.")
	}
}

module.exports = {
	createCommandUseTimestamp,
	overrideCommandUseTimestamp
};