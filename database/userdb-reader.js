const Database = require('better-sqlite3');
const path = require('node:path');

const userdbPath = path.join(__dirname, `/${process.env.ENV_SPEC_DIR}/user.db`)
const userdb = new Database(userdbPath, {
	readonly: true
});

// Prepare database
const cooldownRow = userdb.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get('cooldowns');
if (Boolean(cooldownRow)) {
	console.log("userdb-reader: table 'cooldowns' is ready!");
} else {
	console.log("[WARN] userdb-reader: cannot read from table 'cooldowns'!");
}

// Close database on client termination
process.on('SIGINT', closeDatabase);
process.on('SIGTERM', closeDatabase);

const fetchCooldown = userdb.prepare('SELECT * FROM cooldowns WHERE guild_id = ? AND user_id = ? and command = ?');
const checkCooldownExists = userdb.prepare('SELECT EXISTS (SELECT 1 FROM cooldowns WHERE guild_id = ? AND user_id = ? and command = ?)').pluck();

function getCommandUseTimestamp(guildId, userId, commandName) {
	const cooldownInfo = fetchCooldown.get(guildId, userId, commandName);
	return cooldownInfo.use_timestamp;
}

function cooldownExists(guildId, userId, commandName) {
	const cooldownRow = checkCooldownExists.get(guildId, userId, commandName);
	return Boolean(cooldownRow);
}

function closeDatabase() {
	if (userdb.open) {
		userdb.close();
		console.log("userdb-reader: closed connection to db.")
	}
}

module.exports = {
	getCommandUseTimestamp,
	cooldownExists
};