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
	const commandPath = fs.readdirSync(commandFolderPath, { recursive: true })
		.find((file) => path.basename(file) === `${commandName}.js`);
	const filePath = path.join(commandFolderPath, commandPath);
	delete require.cache[require.resolve(filePath)];

	try {
		const newCommandPath = fs.readdirSync(commandFolderPath, { recursive: true })
			.find((file) => path.basename(file) === `${commandName}.js`);
		const newFilePath = path.join(commandFolderPath, newCommandPath);
		const newCommand = require(newFilePath);
		interaction.client.commands.set(newCommand.data.name, newCommand);
		await interaction.reply(`Command \`${newCommand.data.name}\` was reloaded!`);
	} catch (error) {
		console.error(error);
		await interaction.reply(
			`There was an error while reloading a command \`${command.data.name}\`:\n\`${error.message}\``,
		);
	}
}

module.exports = {
	cooldownSeconds: 0,
	devOnly: true,
	data,
	execute
}