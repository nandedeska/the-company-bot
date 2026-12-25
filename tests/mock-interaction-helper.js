function mockInteractionBuilder() {
	return {
		reply: jest.fn().mockResolvedValue(true),
    	deferReply: jest.fn().mockResolvedValue(true),
    	editReply: jest.fn().mockResolvedValue(true),
		followUp: jest.fn().mockResolvedValue(true)
	}
}

function mockInteractionOptionBuilder(options = {}) {
	return {
		getString: jest.fn((name) => options[name] ?? undefined),
        getInteger: jest.fn((name) => options[name] ?? undefined),
        getBoolean: jest.fn((name) => options[name] ?? undefined),
        getNumber: jest.fn((name) => options[name] ?? undefined)
	}
}

module.exports = { mockInteractionBuilder, mockInteractionOptionBuilder };