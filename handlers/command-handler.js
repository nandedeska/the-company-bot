const fs = require('node:fs');
const path = require('node:path');
const { Collection } = require('discord.js');

function loadCommands(client) {
	console.log("Loading commands...")
	console.time("Loaded commands");
	const commandsLog = new Array();

	client.commands = new Collection();
	client.cooldowns = new Collection();

	const rootPath = process.cwd();
	const commandFolderPath = path.join(rootPath, 'commands');
	const commandFiles = fs.readdirSync(commandFolderPath, { recursive: true }).filter((file) => file.endsWith('.js'));
	for (const file of commandFiles) {
		try {
			const filePath = path.join(commandFolderPath, file);
			const command = require(filePath);
			
			if (!('data' in command) && !command?.subcommand) {
				console.log(`[WARNING] The command at ${filePath} is missing the required "data" property.`);
				commandsLog.push({ Command: file.split("/").pop().slice(0, -3), Status: "❌" })
			} else if (!('execute' in command)) {
				console.log(`[WARNING] The command at ${filePath} is missing the required "execute" property.`);
				commandsLog.push({ Command: file.split("/").pop().slice(0, -3), Status: "❌" })
			} else {
				// Add key-value pair: name of command and actual exported module
				if (command?.subcommand) {
					client.commands.set(command.subcommandName, command);
					commandsLog.push({ Command: `${command.subcommandName}(subcommand)`, Status: "✅" })
				} else {
					client.commands.set(command.data.name, command);
					commandsLog.push({ Command: command.data.name, Status: "✅" })
				}
			}
		} catch (error) {
			console.log(error);
			commandsLog.push({ Command: file.split("/").pop().slice(0, -3), Status: "❌" })
		}
	}

	console.table(commandsLog, ["Command", "Status"]);
	console.timeEnd("Loaded commands");
}

module.exports = { loadCommands };