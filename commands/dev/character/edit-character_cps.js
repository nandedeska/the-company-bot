const { characterExists, getCharacter } = require('../../../database/staticdb-reader.js');
const { editCharacterProperty } = require('../../../database/staticdb-writer.js');

async function execute(interaction) {
	const id = interaction.options.getNumber('id');
	const newCps = interaction.options.getNumber('cps');

	await interaction.deferReply();

	if (characterExists(id)) {
		try {
			const oldCharacter = getCharacter(id);
			editCharacterProperty(id, 'cps', newCps);
			await interaction.editReply(`Successfully changed character#${id}'s cps rate from ${oldCharacter.cps} to ${newCps}!`);
		} catch (error) {
			console.log(error);
			await interaction.editReply(`Error while fetching character and editing property (cps): ${error.message}`);
		}
	} else {
		await interaction.editReply(`Character with id#${id} doesn't exist!`);
	}
}

module.exports = {
	subcommand: true,
	subcommandName: 'edit-character_cps',
	execute
}