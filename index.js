const { Client, GatewayIntentBits } = require('discord.js');
const { loadCommands } = require('./handlers/command-handler.js');
const { loadEvents } = require('./handlers/event-handler.js');
const staticdbWriter = require('./database/staticdb-writer.js');
const staticdbReader = require('./database/staticdb-reader.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

loadCommands(client);
loadEvents(client);

client.login(process.env.TOKEN);
