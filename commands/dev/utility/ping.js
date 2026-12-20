const { SlashCommandBuilder } = require('discord.js');

const data = new SlashCommandBuilder().setName('ping').setDescription("Reply with Pong!");

async function execute(interaction) {
	await interaction.reply(`<@${interaction.user.id}> Pong!`);
}

module.exports = { 
	cooldownSeconds: 5,
	devOnly: true,
	data, 
	execute 
};