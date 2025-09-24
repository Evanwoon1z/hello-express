require('dotenv').config();
const express = require('express');
const { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder } = require('discord.js');

const app = express();
app.get('/', (req, res) => res.send('Bot is alive!'));
app.listen(3000, () => console.log('🌐 Web server running'));

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.DirectMessages
  ],
  partials: ['CHANNEL']
});

client.once('ready', () => {
  console.log(`✅ Logged in as ${client.user.tag}`);
});

// Slash command handling
client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  const target = interaction.options.getUser('target');
  const reason = interaction.options.getString('reason') || 'No reason provided';

  try {
    switch (interaction.commandName) {
      case 'punish':
        await target.send(`🚫 You have been punished for: ${reason}`);
        await interaction.reply(`Punishment issued to ${target.tag}`);
        break;

      case 'warn':
        await target.send(`⚠️ You have been warned for: ${reason}`);
        await interaction.reply(`Warning issued to ${target.tag}`);
        break;

      case 'ban':
        const banMember = await interaction.guild.members.fetch(target.id);
        await target.send(`⛔ You have been banned for: ${reason}`);
        await banMember.ban({ reason });
        await interaction.reply(`${target.tag} has been banned.`);
        break;

      case 'kick':
        const kickMember = await interaction.guild.members.fetch(target.id);
        await target.send(`👢 You have been kicked for: ${reason}`);
        await kickMember.kick(reason);
        await interaction.reply(`${target.tag} has been kicked.`);
        break;

      case 'status':
        try {
          const member = await interaction.guild.members.fetch(target.id);
          await interaction.reply(`${target.tag} is currently in the server.`);
        } catch {
          await interaction.reply(`${target.tag} is not in the server or could not be found.`);
        }
        break;

      case 'appeal':
        await interaction.user.send('📨 Please describe your appeal. A moderator will review it shortly.');
        await interaction.reply({ content: 'Appeal instructions sent via DM.', ephemeral: true });
        break;
    }
  } catch (error) {
    console.error(error);
    await interaction.reply(`❌ Failed to execute command for ${target?.tag || 'user'}.`);
  }
});

client.login(process.env.DISCORD_TOKEN);
