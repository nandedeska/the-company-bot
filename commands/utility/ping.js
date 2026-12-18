const { SlashCommandBuilder } = require('discord.js');

const data = new SlashCommandBuilder().setName('ping').setDescription("Replies with Pong!");

async function execute(interaction) {
	await interaction.reply(`<@${interaction.user.id}> Pong!`);
}

module.exports = { 
	cooldownSeconds: 5,
	data, 
	execute 
};