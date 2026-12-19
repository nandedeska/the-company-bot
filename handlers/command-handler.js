const fs = require('node:fs');
const path = require('node:path');
const { Collection } = require('discord.js');

function loadCommands(client) {
	client.commands = new Collection();
	client.cooldowns = new Collection();

	const rootPath = path.dirname(__dirname);
	const foldersPath = path.join(rootPath, 'commands');
	const commandFolders = fs.readdirSync(foldersPath);

	for (const folder of commandFolders) {
		const commandsPath = path.join(foldersPath, folder);
		const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
		for (const file of commandFiles) {
			const filePath = path.join(commandsPath, file);
			const command = require(filePath);

			if (!('data' in command)) {
				console.log(`[WARNING] The command at ${filePath} is missing the required "data" property.`);
			} else if (!('execute' in command)) {
				console.log(`[WARNING] The command at ${filePath} is missing the required "execute" property.`);
			} else {
				// Add key-value pair: name of command and actual exported module
				client.commands.set(command.data.name, command);
			}
		}
	}
}

module.exports = { loadCommands };