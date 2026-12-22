const { mockInteractionBuilder, mockInteractionOptionBuilder } = require('./mock-interaction-helper.js');
const { execute } = require('../commands/dev/character/add-character.js');
const staticdbReader = require('../database/staticdb-reader.js');
const staticdbWriter = require('../database/staticdb-writer.js');

jest.mock('../database/staticdb-reader.js', () => ({
	characterExists: jest.fn()
}));
jest.mock('../database/staticdb-writer.js', () => ({
	createCharacter: jest.fn()
}));

describe('add-character', () => {
	let mockInteraction;

	beforeEach(() => {
		mockInteraction = mockInteractionBuilder();

		// Silence console.log
		jest.spyOn(console, 'log').mockImplementation(() => {});

		staticdbWriter.createCharacter.mockReturnValue(undefined);
	});

	afterEach(() => {
		jest.resetAllMocks();
	})

	it('should create character if id does not exist yet', async () => {
		const testName = 'test';
		const testId = -99;
		const options = {
			name: testName,
			cps: 50,
			id: testId
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(false);

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Successfully created new character: ${testName}#${testId}!`);
	});

	it('should not create character if id already exists', async () => {
		const testId = -88;
		const options = {
			name: 'test',
			cps: 50,
			id: testId
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(true);

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Character with id#${testId} already exists!`);
	});

	it('should catch error if thrown', async () => {
		const options = {
			name: 'test',
			cps: 50,
			id: -77
		};
		mockInteraction.options = mockInteractionOptionBuilder(options);
		staticdbReader.characterExists.mockReturnValue(false);
		const testErrorMessage = 'test error';
		staticdbWriter.createCharacter.mockImplementation(() => {
			throw new Error(testErrorMessage);
		})

		await execute(mockInteraction);

		expect(mockInteraction.deferReply).toHaveBeenCalledTimes(1);
		expect(mockInteraction.editReply).toHaveBeenCalledWith(`Error while creating character: ${testErrorMessage}`);
	});
});