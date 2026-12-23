const { EmbedBuilder, SlashCommandBuilder } = require('discord.js');
const { characterExists, getCharacter } = require('../../../database/staticdb-reader.js');
const { mediaStorageURL } = require('../../../config.json');

const data = new SlashCommandBuilder()
	.setName('get-character')
	.setDescription(`Get a character's info (dev).`)
	.addStringOption((option) =>
		option
			.setName('id')
			.setDescription(`The character's unique id.`)
			.setRequired(true)
	);

async function execute(interaction) {
	const id = interaction.options.getString('id');
	let character;

	await interaction.deferReply();

	if (characterExists(id)) {
		try {
			character = getCharacter(id);
		} catch (error) {
			console.log(error);
			return await interaction.editReply(`Error while fetching character: ${error.message}`);
		}
	} else {
		return await interaction.editReply(`Character with id#${id} doesn't exist!`);
	}

	const url = `${mediaStorageURL}${id}-default.jpg`;
	const characterEmbed = new EmbedBuilder()
		.setTitle(character.name)
		.addFields(
			{ name: 'Company Points/sec', value: `${character.cps}` }
		)
		.setImage(url)
		.setFooter({ text: `Character ID: ${character.id}` });

	await interaction.editReply({ embeds: [characterEmbed] });
}

module.exports = {
	devOnly: true,
	data,
	execute
}