const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');
const commands = [];
let devOnlyCommandsCount = 0;
// Grab all the command folders from the commands directory you created earlier
const foldersPath = path.join(__dirname, 'commands');
const commandFolders = fs.readdirSync(foldersPath);
for (const folder of commandFolders) {
	// Grab all the command files from the commands directory you created earlier
	const commandsPath = path.join(foldersPath, folder);
	const commandFiles = fs.readdirSync(commandsPath).filter((file) => file.endsWith('.js'));
	// Grab the SlashCommandBuilder#toJSON() output of each command's data for deployment
	for (const file of commandFiles) {
		const filePath = path.join(commandsPath, file);
		const command = require(filePath);
		if (!('data' in command)) {
			console.log(`[WARNING] The command at ${filePath} is missing the required "data" property.`);
		} else if (!('execute' in command)) {
			console.log(`[WARNING] The command at ${filePath} is missing the required "execute" property.`);
		} else if ('devOnly' in command && process.env.BUILD == "PROD") {
			console.log(`[SKIP] Skipped development-only command at ${filePath}.`);
			devOnlyCommandsCount++;
		} else {
			commands.push(command.data.toJSON());
		}
	}
}
// Construct and prepare an instance of the REST module
const rest = new REST().setToken(process.env.TOKEN);
// and deploy your commands!
(async () => {
	try {
		console.log(`Started refreshing ${commands.length} application (/) commands.`);
		// The put method is used to fully refresh all commands in the guild with the current set
		if (process.env.DEV_GUILD_ID) {
			const clientId = process.env.DEV_CLIENT_ID;
			const guildId = process.env.DEV_GUILD_ID;
			const data = await rest.put(Routes.applicationGuildCommands(clientId, guildId), { body: commands });
			console.log(`DEV: Successfully reloaded ${data.length} application (/) commands.`);
		} else {
			const clientId = process.env.PROD_CLIENT_ID;
			const data = await rest.put(Routes.applicationGuildCommands(clientId), { body: commands });
			if (devOnlyCommandsCount > 0) {
				console.log(`PROD: Successfully reloaded ${data.length} application (/) commands. Skipped ${devOnlyCommandsCount} development-only commands.`);
			} else {
				console.log(`PROD: Successfully reloaded ${data.length} application (/) commands.`);
			}
		}
	} catch (error) {
		// And of course, make sure you catch and log any errors!
		console.error(error);
	}
})();
