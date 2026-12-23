const { mockInteractionBuilder, mockInteractionOptionBuilder } = require('./mock-interaction-helper.js');
const { execute } = require('../commands/dev/character/edit-character_cps.js');
const staticdbReader = require('../database/staticdb-reader.js');
const staticdbWriter = require('../database/staticdb-writer.js');

jest.mock('../database/staticdb-reader.js', () => ({
	characterExists: jest.fn(),
	getCharacter: jest.fn()
}));
jest.mock('../database/staticdb-writer.js', () => ({
	editCharacterProperty: jest.fn()
}));

describe('add-character', () => {
	let mockInteraction;

	beforeEach(() => {
		mockInteraction = mockInteractionBuilder();

		// Silence console.log
		jest.spyOn(console, 'log').mockImplementation(() => {});

		staticdbReader.getCharacter.mockReturnValue(undefined);
		staticdbWriter.editCharacterProperty.mockReturnValue(undefined);
	});

	afterEach(() => {
		jest.resetAllMocks();
	})

	it('should edit cps if character exists', async () => {
		const testOldCps = 26;
		const testNewCps = 656;
		const testId = -99;
		const options = {
			id: testId,
			cps: testNewCps
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(true);
		staticdbReader.getCharacter.mockReturnValue({ cps: testOldCps });

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Successfully changed character#${testId}'s cps rate from ${testOldCps} to ${testNewCps}!`);
	});

	it('should report if character does not exist', async () => {
		const testId = -88;
		const options = {
			id: testId,
			cps: 999
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(false);

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Character with id#${testId} doesn't exist!`);
	});

	it('should catch error if thrown when fetching character', async () => {
		const options = {
			id: -77,
			cps: 999
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(true);
		const testErrorMessage = 'test error';
		staticdbReader.getCharacter.mockImplementation(() => {
			throw new Error(testErrorMessage);
		})

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Error while fetching character and editing property (cps): ${testErrorMessage}`);
	});

	it('should catch error if thrown when editing cps', async () => {
		const options = {
			id: -66,
			cps: 999
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(true);
		const testErrorMessage = 'test error';
		staticdbWriter.editCharacterProperty.mockImplementation(() => {
			throw new Error(testErrorMessage);
		})

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Error while fetching character and editing property (cps): ${testErrorMessage}`);
	});
});