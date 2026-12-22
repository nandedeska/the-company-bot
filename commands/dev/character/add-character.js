const { MessageFlags, SlashCommandBuilder } = require('discord.js');
const { createCharacter } = require('../../../database/staticdb-writer.js');
const { characterExists, getCharacter } = require('../../../database/staticdb-reader.js');

const data = new SlashCommandBuilder()
	.setName('add-character')
	.setDescription('Add a new character to the database.')
	.addStringOption((option) =>
		option
			.setName('name')
			.setDescription(`The character's name.`)
			.setRequired(true)
	)
	.addNumberOption((option) =>
		option
			.setName('cps')
			.setDescription('The company points per second the character produces.')
			.setRequired(true)
	)
	.addNumberOption((option) =>
		option
			.setName('id')
			.setDescription(`The character's unique id.`)
			.setRequired(true)
	);

async function execute(interaction) {
	const name = interaction.options.getString('name');
	const cps = interaction.options.getNumber('cps');
	const id = interaction.options.getNumber('id');

	await interaction.deferReply();

	if (!characterExists(id)) {
		try {
			createCharacter({
				name: name,
				cps: cps,
				id: id
			});
			await interaction.editReply(`Successfully created new character: ${name}#${id}!`);
		} catch (error) {
			console.log(error);
			await interaction.editReply(`Error while creating character: ${error.message}`)
		}
	} else {
		await interaction.editReply(`Character with id#${id} already exists!`);
	}
}

module.exports = {
	devOnly: true,
	data,
	execute
};