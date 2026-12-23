const { characterExists, getCharacter } = require('../../../database/staticdb-reader.js');
const { editCharacterProperty } = require('../../../database/staticdb-writer.js');

async function execute(interaction) {
	const id = interaction.options.getNumber('id');
	const newName = interaction.options.getString('name');

	await interaction.deferReply();

	if (characterExists(id)) {
		try {
			const oldCharacter = getCharacter(id);
			editCharacterProperty(id, 'name', newName);
			await interaction.editReply(`Successfully changed character#${id}'s name from ${oldCharacter.name} to ${newName}!`);
		} catch (error) {
			console.log(error);
			await interaction.editReply(`Error while fetching character and editing property (name): ${error.message}`);
		}
	} else {
		await interaction.editReply(`Character with id#${id} doesn't exist!`);
	}
}

module.exports = {
	subcommand: true,
	subcommandName: 'edit-character_name',
	execute
}