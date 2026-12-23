const { SlashCommandBuilder } = require('discord.js');

const data = new SlashCommandBuilder()
	.setName('edit-character')
	.setDescription(`Edit a character's properties.`)
	.addSubcommand((subcommand) =>
		subcommand
			.setName('name')
			.setDescription(`Edit a character's name.`)
			.addNumberOption((option) =>
				option
					.setName('id')
					.setDescription(`The character's unique id.`)
					.setRequired(true)
			)
			.addStringOption((option) =>
				option
					.setName('name')
					.setDescription(`The character's new name.`)
					.setRequired(true)
			)
	)
	.addSubcommand((subcommand) =>
		subcommand
			.setName('cps')
			.setDescription(`Edit a character's cps.`)
			.addNumberOption((option) =>
				option
					.setName('id')
					.setDescription(`The character's unique id.`)
					.setRequired(true)
			)
			.addNumberOption((option) =>
				option
					.setName('cps')
					.setDescription(`The character's new cps.`)
					.setRequired(true)
			)
	)

async function execute(interaction) {
	const subcommand = interaction.options.getSubcommand();

	if (subcommand == 'name') {
		require('./edit-character_name.js').execute(interaction);
	} else if (subcommand == 'cps') {
		require('./edit-character_cps.js').execute(interaction);
	}
}

module.exports = {
	devOnly: true,
	hasSubcommands: true,
	data,
	execute
};