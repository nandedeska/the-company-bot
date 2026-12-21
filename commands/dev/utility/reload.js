const { SlashCommandBuilder } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

const data = new SlashCommandBuilder()
	.setName("reload")
	.setDescription("Reload a command.")
	.addStringOption((option) => option.setName('command').setDescription("The command to reload.").setRequired(true))

async function execute(interaction) {
	const commandName = interaction.options.getString('command', true).toLowerCase();
	const command = interaction.client.commands.get(commandName);
	
	if (!command) {
		return interaction.reply(`There is no command with name \`${commandName}\`!`);
	}

	const rootPath = process.cwd();
	const commandFolderPath = path.join(rootPath, 'commands');

	const commandsReloadedLog = new Array();
	commandsReloadedLog.push(await reloadCommand(commandName, commandFolderPath, interaction));

	if (command?.hasSubcommands) {
		const subcommandFiles = fs.readdirSync(commandFolderPath, { recursive: true })
			.filter((file) => path.basename(file).startsWith(`${commandName}_`) && file.endsWith('.js'));

		for (const file of subcommandFiles) {
			const subcommandFileName = path.basename(file);
			const subcommandName = subcommandFileName.slice(0, -3);

			commandsReloadedLog.push(await reloadCommand(subcommandName, commandFolderPath, interaction));
		}
	}

	let outString = '';
	for (let i = 0; i < commandsReloadedLog.length; i++) {
		outString += commandsReloadedLog[i];

		if (i < commandsReloadedLog.length - 1)
			outString += '\n';
	}

	await interaction.reply(outString);
}

async function reloadCommand(commandName, commandFolderPath, interaction) {
	const commandPath = fs.readdirSync(commandFolderPath, { recursive: true })
		.find((file) => path.basename(file) === `${commandName}.js`);
	const filePath = path.join(commandFolderPath, commandPath);
	delete require.cache[require.resolve(filePath)];

	try {
		const newCommandPath = fs.readdirSync(commandFolderPath, { recursive: true })
			.find((file) => path.basename(file) === `${commandName}.js`);
		const newFilePath = path.join(commandFolderPath, newCommandPath);
		const newCommand = require(newFilePath);
		
		if (newCommand?.subcommand) {
			interaction.client.commands.set(newCommand.subcommandName, newCommand);
			return `Subcommand \`${newCommand.subcommandName}\` was reloaded!`;
		} else {
			interaction.client.commands.set(newCommand.data.name, newCommand);
			return `Command \`${newCommand.data.name}\` was reloaded!`;
		}
	} catch (error) {
		console.error(error);
		return `There was an error while reloading a command \`${commandName}\`:\n\`${error.message}\``;
	}
}

module.exports = {
	cooldownSeconds: 0,
	devOnly: true,
	data,
	execute
}