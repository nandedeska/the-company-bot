const fs = require('node:fs');
const path = require('node:path');

function loadEvents(client) {
	console.log("Loading events...")
	console.time("Loaded events");
	const eventsLog = new Array();

	const rootPath = path.dirname(__dirname);
	const eventsPath = path.join(rootPath, 'events');
	const eventFiles = fs.readdirSync(eventsPath).filter((file) => file.endsWith('.js'));
	for (const file of eventFiles) {
		try {
			const filePath = path.join(eventsPath, file);
			const event = require(filePath);
			if (event.once) {
				client.once(event.name, (...args) => event.execute(...args));
			} else {
				client.on(event.name, (...args) => event.execute(...args));
			}
			
			eventsLog.push({ Event: event.name, Status: "✅" })
		} catch (error) {
			console.log(error);
			eventsLog.push({ Event: file.split("/").pop().slice(0, -3), Status: "❌" })
		}
	}

	console.table(eventsLog, ["Event", "Status"]);
	console.timeEnd("Loaded events");
}

module.exports = { loadEvents };