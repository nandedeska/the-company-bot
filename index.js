const { Client, GatewayIntentBits } = require('discord.js');
const { loadCommands } = require('./handlers/command-handler.js');
const { loadEvents } = require('./handlers/event-handler.js');
// Initialize staticdb reader and writer
require('./database/staticdb-writer.js');
require('./database/staticdb-reader.js');
// Initialize userdb reader and writer
require('./database/userdb-writer.js');
require('./database/userdb-reader.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

loadCommands(client);
loadEvents(client);

client.login(process.env.TOKEN);
