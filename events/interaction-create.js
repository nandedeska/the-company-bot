const { Events, MessageFlags } = require('discord.js');
const { getCommandUseTimestamp, cooldownExists } = require('../database/userdb-reader.js');
const { createCommandUseTimestamp, overrideCommandUseTimestamp } = require('../database/userdb-writer.js');

module.exports = {
	name: Events.InteractionCreate,
	async execute(interaction) {
		// Only handle slash commands
		if (!interaction.isChatInputCommand()) return;
		const command = interaction.client.commands.get(interaction.commandName);

		if (!command) {
			console.error(`No command matching ${interaction.commandName} was found.`);
			return;
		}

		const now = Date.now();
		const defaultCooldownSeconds = 0;
		const cooldownInfo = {
			guildId: interaction.guildId,
			userId: interaction.user.id,
			command: command.data.name,
			useTimestamp: now
		};

		if (cooldownExists(interaction.guildId, interaction.user.id, command.data.name)) {
			const cooldownAmount = (command.cooldownSeconds ?? defaultCooldownSeconds) * 1_000;
			const expirationTime = getCommandUseTimestamp(interaction.guildId, interaction.user.id, command.data.name) + cooldownAmount;
			if (now < expirationTime) {
				const expiredTimestamp = Math.round(expirationTime / 1_000);
				return interaction.reply(`\`${command.data.name}\` is on cooldown. You can use it again <t:${expiredTimestamp}:R>.`);
			} else {
				overrideCommandUseTimestamp(cooldownInfo);
			}
		} else {
			createCommandUseTimestamp(cooldownInfo);
		}
		
		// Execute command
		try {
			await command.execute(interaction);
		} catch (error) {
			console.error(error);
			if (interaction.replied || interaction.deferred) {
				await interaction.followUp({
					content: 'There was an error while executing this command!',
					flags: MessageFlags.Ephemeral,
				});
			} else {
				await interaction.reply({
					content: 'There was an error while executing this command!',
					flags: MessageFlags.Ephemeral,
				});
			}
		}
	}
};