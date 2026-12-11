
import { SlashCommandBuilder } from 'discord.js';

export const commands = [
  new SlashCommandBuilder()
    .setName('menu')
    .setDescription('Browse The Last Call menu.')
    .addStringOption(option =>
      option.setName('section')
        .setDescription('Choose a menu section')
        .setRequired(false)
        .addChoices(
          { name: 'Everything', value: 'all' },
          { name: 'Food', value: 'food' },
          { name: 'Drinks', value: 'drinks' },
          { name: 'VIP Menu', value: 'vip' }
        )
    ),

  new SlashCommandBuilder()
    .setName('order')
    .setDescription('Order food or drinks from the bar.')
    .addStringOption(option =>
      option.setName('item')
        .setDescription('Enter the exact item name shown in /menu')
        .setRequired(true)
        .setMaxLength(60)
    )
    .addUserOption(option =>
      option.setName('recipient')
        .setDescription('Order for another patron')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('wallet')
    .setDescription('Check your coins, favor, tipsy level, and bar tab.'),

  new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Collect your daily allowance.'),

  new SlashCommandBuilder()
    .setName('work')
    .setDescription('Work a shift at The Last Call.'),

  new SlashCommandBuilder()
    .setName('tip')
    .setDescription('Tip the bartender.')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('How many coins to tip')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(5000)
    ),

  new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('See the tavern leaderboard.')
    .addStringOption(option =>
      option.setName('category')
        .setDescription('Choose a ranking')
        .addChoices(
          { name: 'Richest Patrons', value: 'coins' },
          { name: 'Most Bartender Favor', value: 'favor' },
          { name: 'Largest Bar Tabs', value: 'debt' }
        )
    ),

  new SlashCommandBuilder()
    .setName('mix')
    .setDescription('Mix a custom drink and discover secret recipes.'),

  new SlashCommandBuilder()
    .setName('duel')
    .setDescription('Challenge another patron to a three-round game.')
    .addUserOption(option =>
      option.setName('opponent')
        .setDescription('Who are you challenging?')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Coins at stake')
        .setRequired(true)
        .setMinValue(5)
        .setMaxValue(500)
    ),

  new SlashCommandBuilder()
    .setName('rumor')
    .setDescription('Pay for a mysterious tavern rumor.'),

  new SlashCommandBuilder()
    .setName('buy-round')
    .setDescription('Buy drinks for three other patrons.'),

  new SlashCommandBuilder()
    .setName('barstool')
    .setDescription('Sit at the counter and talk to the bartender.'),

  new SlashCommandBuilder()
    .setName('steal')
    .setDescription('Attempt a risky pickpocket.')
    .addUserOption(option =>
      option.setName('target')
        .setDescription('Whose purse are you eyeing?')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('wash-dishes')
    .setDescription('Work off your outstanding bar tab.'),

  new SlashCommandBuilder()
    .setName('signature')
    .setDescription('Create or browse Patron Specials.')
    .addSubcommand(sub =>
      sub.setName('create')
        .setDescription('Create your own signature drink.')
        .addStringOption(option =>
          option.setName('name')
            .setDescription('Name of your drink')
            .setRequired(true)
            .setMaxLength(40)
        )
        .addStringOption(option =>
          option.setName('description')
            .setDescription('Describe your creation')
            .setRequired(true)
            .setMaxLength(100)
        )
        .addIntegerOption(option =>
          option.setName('price')
            .setDescription('Selling price')
            .setRequired(true)
            .setMinValue(5)
            .setMaxValue(500)
        )
    )
    .addSubcommand(sub =>
      sub.setName('list')
        .setDescription('Browse signature drinks.')
    )
    .addSubcommand(sub =>
      sub.setName('order')
        .setDescription('Order a Patron Special.')
        .addStringOption(option =>
          option.setName('name')
            .setDescription('Exact name of the drink')
            .setRequired(true)
            .setMaxLength(40)
        )
    ),

  new SlashCommandBuilder()
    .setName('jukebox')
    .setDescription('Choose the bar music and receive a temporary buff.'),

  new SlashCommandBuilder()
    .setName('mascot')
    .setDescription('Visit Chairman Meow, the tavern cat.'),

  new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('Check your ingredients and collectibles.'),

  new SlashCommandBuilder()
    .setName('events')
    .setDescription('Enable or disable surprise bar event invitations.')
    .addBooleanOption(option =>
      option.setName('enabled')
        .setDescription('Allow surprise event invitations')
        .setRequired(true)
    ),

  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Learn how to play The Last Call.')
].map(command => command.toJSON());
  
