const { mockInteractionBuilder, mockInteractionOptionBuilder } = require('./mock-interaction-helper.js');
const { execute } = require('../commands/dev/character/get-character.js');
const staticdbReader = require('../database/staticdb-reader.js');
const { mediaStorageURL } = require('../config.json');

jest.mock('../database/staticdb-reader.js', () => ({
	characterExists: jest.fn(),
	getCharacter: jest.fn()
}));

describe('get-character', () => {
	let mockInteraction;

	beforeEach(() => {
		mockInteraction = mockInteractionBuilder();

		// Silence console.log
		jest.spyOn(console, 'log').mockImplementation(() => {});

		staticdbReader.getCharacter.mockReturnValue(undefined);
	});

	afterEach(() => {
		jest.resetAllMocks();
	});

	it('should display character if it exists', async () => {
		const testId = -99;
		const testName = 'Test Character';
		const testCps = 999;
		const options = {
			id: testId
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		const mockCharacterEmbed = {
			title: testName,
			fields: [
				{ name: 'Company Points/sec', value: `${testCps}` }
			],
			image: {
				url: `${mediaStorageURL}${testId}-default.jpg`
			},
			footer: {
				text: `Character ID: ${testId}`
			}
		};
		staticdbReader.characterExists.mockReturnValue(true);
		staticdbReader.getCharacter.mockReturnValue({
			id: testId,
			name: testName,
			cps: testCps
		});

		await execute(mockInteraction);
		const mockEditReplyCall = mockInteraction.editReply.mock.calls[0][0];

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockEditReplyCall.embeds[0].toJSON()).toMatchObject(mockCharacterEmbed);
	});

	it('should report if character does not exist', async () => {
		const testId = -88;
		const options = {
			id: testId
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(false);

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Character with id#${testId} doesn't exist!`);
	});

	it('should catch error if thrown when fetching character', async () => {
		const testId = -77;
		const options = {
			id: testId
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(true);
		const testErrorMessage = 'test error';
		staticdbReader.getCharacter.mockImplementation(() => {
			throw new Error(testErrorMessage)
		});

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Error while fetching character: ${testErrorMessage}`);
	});
});