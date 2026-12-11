
import 'dotenv/config';
import {
  Client, GatewayIntentBits, Events, EmbedBuilder
} from 'discord.js';

import {
  db, user, mood, coins, favor, tipsy,
  itemAdd, buff, hasBuff
} from './db.js';

if (!process.env.DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN is missing. Add it to your deployment variables.');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

const money = n => `🪙 ${Math.max(0, Math.floor(n)).toLocaleString('en-US')}`;
const pick = a => a[Math.floor(Math.random() * a.length)];
const now = () => Date.now();

const menu = {
  food: [
    ['Garlic Parmesan Fries', 12, '🍟', 'Crispy fries with garlic and parmesan.', 'food'],
    ['Truffle Fries', 18, '🍟', 'Golden fries finished with truffle oil.', 'food'],
    ['Loaded Nachos', 16, '🧀', 'Tortilla chips, cheese, salsa, and jalapeños.', 'food'],
    ['Buffalo Wings', 22, '🍗', 'Spicy wings with a cooling dip.', 'food'],
    ['Honey BBQ Wings', 22, '🍗', 'Sticky honey barbecue wings.', 'food'],
    ['Calamari Rings', 20, '🦑', 'Lightly fried calamari with lemon aioli.', 'food'],
    ['Mozzarella Sticks', 15, '🧀', 'Crispy cheese sticks with marinara.', 'food'],
    ['Onion Rings', 12, '🧅', 'Beer-battered onion rings.', 'food'],
    ['Shrimp Cocktail', 25, '🍤', 'Chilled shrimp with house cocktail sauce.', 'food'],
    ['Charcuterie Board', 32, '🧀', 'Cheese, cured meats, fruit, and crackers.', 'food'],
    ['Classic Cheeseburger', 25, '🍔', 'Beef patty, cheddar, lettuce, and house sauce.', 'food'],
    ['Bacon Burger', 30, '🍔', 'Smoky bacon, beef, and melted cheese.', 'food'],
    ['Crispy Chicken Sandwich', 23, '🥪', 'Crispy chicken with slaw and pickles.', 'food'],
    ['Club Sandwich', 24, '🥪', 'Triple-layer chicken, bacon, egg, and greens.', 'food'],
    ['Margherita Pizza', 28, '🍕', 'Tomato, mozzarella, and fresh basil.', 'food'],
    ['Pepperoni Pizza', 32, '🍕', 'Classic pepperoni and mozzarella.', 'food'],
    ['Four Cheese Pizza', 34, '🍕', 'A rich blend of four cheeses.', 'food'],
    ['Fish and Chips', 28, '🐟', 'Crispy battered fish with fries.', 'food'],
    ['Steak Frites', 48, '🥩', 'Grilled steak served with seasoned fries.', 'food'],
    ['Midnight Tonkotsu Ramen', 24, '🍜', 'Slow-simmered broth, noodles, and pork.', 'food'],
    ['Chicken Alfredo Pasta', 30, '🍝', 'Creamy parmesan sauce and grilled chicken.', 'food'],
    ['Garlic Butter Shrimp Pasta', 34, '🍝', 'Shrimp tossed in garlic butter pasta.', 'food'],
    ['Caesar Salad', 18, '🥗', 'Romaine, parmesan, croutons, and dressing.', 'food'],
    ['Grilled Salmon Bowl', 36, '🍣', 'Salmon, rice, vegetables, and sesame.', 'food'],
    ['Chocolate Lava Cake', 16, '🍫', 'Warm chocolate cake with a molten center.', 'food'],
    ['New York Cheesecake', 15, '🍰', 'Classic creamy cheesecake.', 'food'],
    ['Tiramisu', 18, '🍰', 'Coffee-soaked layers and mascarpone cream.', 'food'],
    ['Vanilla Ice Cream', 10, '🍨', 'Three scoops of vanilla ice cream.', 'food']
  ],

  drinks: [
    ['Old Fashioned', 18, '🥃', 'Bourbon, bitters, sugar, and orange.', 'alcohol'],
    ['Manhattan', 20, '🍸', 'Rye whiskey, sweet vermouth, and bitters.', 'alcohol'],
    ['Whiskey Sour', 18, '🍋', 'Whiskey, lemon, and a touch of sweetness.', 'alcohol'],
    ['Moscow Mule', 17, '🍹', 'Vodka, ginger beer, and lime.', 'alcohol'],
    ['Margarita', 19, '🍸', 'Tequila, orange liqueur, and lime.', 'alcohol'],
    ['Daiquiri', 17, '🍹', 'Rum, lime, and simple syrup.', 'alcohol'],
    ['Piña Colada', 20, '🍍', 'Rum, pineapple, and coconut cream.', 'alcohol'],
    ['Mojito', 18, '🌿', 'Rum, mint, lime, and soda.', 'alcohol'],
    ['Espresso Martini', 21, '☕', 'Vodka, coffee liqueur, and espresso.', 'alcohol'],
    ['Negroni', 22, '🍊', 'Gin, vermouth, and bitters.', 'alcohol'],
    ['Aperol Spritz', 20, '🍹', 'Aperol, sparkling wine, and soda.', 'alcohol'],
    ['Long Island Iced Tea', 25, '🥤', 'A strong mix of spirits and citrus.', 'alcohol'],
    ['Cosmopolitan', 21, '🍸', 'Vodka, cranberry, orange, and lime.', 'alcohol'],
    ['French 75', 24, '🥂', 'Gin, lemon, sugar, and sparkling wine.', 'alcohol'],
    ['Bloody Mary', 20, '🍅', 'Vodka, tomato, spices, and savory garnish.', 'alcohol'],
    ['Gin and Tonic', 16, '🍸', 'Gin, tonic water, and lime.', 'alcohol'],
    ['Cuba Libre', 17, '🥃', 'Rum, cola, and fresh lime.', 'alcohol'],
    ['Blue Lagoon', 19, '🩵', 'Vodka, blue curaçao, and lemonade.', 'alcohol'],
    ['House Red Wine', 18, '🍷', 'A glass of smooth house red.', 'alcohol'],
    ['House White Wine', 18, '🥂', 'A crisp glass of house white.', 'alcohol'],
    ['Rosé Wine', 20, '🌸', 'A chilled glass of rosé.', 'alcohol'],
    ['Prosecco', 23, '🥂', 'A sparkling Italian pour.', 'alcohol'],
    ['House Lager', 12, '🍺', 'A refreshing house lager.', 'alcohol'],
    ['Pale Ale', 15, '🍺', 'A balanced, hoppy pale ale.', 'alcohol'],
    ['Stout', 16, '🍺', 'A dark, roasted stout.', 'alcohol'],
    ['Wheat Beer', 15, '🍺', 'A light and refreshing wheat beer.', 'alcohol'],
    ['Whiskey Pour', 22, '🥃', 'A neat pour of house whiskey.', 'alcohol'],
    ['Aged Rum Pour', 24, '🥃', 'A smooth aged rum.', 'alcohol'],
    ['House Vodka Pour', 18, '🍶', 'A chilled house vodka pour.', 'alcohol'],
    ['House Gin Pour', 18, '🍸', 'A botanical house gin pour.', 'alcohol'],
    ['Virgin Mojito', 12, '🌿', 'Mint, lime, and soda. No alcohol.', 'sober'],
    ['Shirley Temple', 12, '🍒', 'Ginger ale, grenadine, and cherry.', 'sober'],
    ['Virgin Piña Colada', 15, '🍍', 'Pineapple and coconut cream.', 'sober'],
    ['Berry Lemonade', 12, '🫐', 'Fresh lemonade with mixed berries.', 'sober'],
    ['Iced Peach Tea', 10, '🍑', 'Black tea with peach.', 'sober'],
    ['Sparkling Water', 5, '💧', 'Chilled sparkling mineral water.', 'sober'],
    ['Still Water', 3, '💧', 'A glass of refreshing water.', 'sober'],
    ['Fresh Orange Juice', 9, '🍊', 'Freshly squeezed orange juice.', 'sober'],
    ['Mango Shake', 13, '🥭', 'Creamy mango shake.', 'sober'],
    ['Strawberry Smoothie', 14, '🍓', 'Strawberry, yogurt, and ice.', 'sober'],
    ['Black Coffee', 8, '☕', 'Freshly brewed black coffee.', 'sober'],
    ['Cappuccino', 11, '☕', 'Espresso with steamed milk foam.', 'sober'],
    ['Iced Latte', 12, '🧋', 'Chilled espresso and milk.', 'sober'],
    ['Hot Chocolate', 10, '🍫', 'Rich cocoa with steamed milk.', 'sober'],
    ['Cola', 6, '🥤', 'Classic chilled cola.', 'sober'],
    ['Lemon-Lime Soda', 6, '🥤', 'A crisp citrus soda.', 'sober']
  ],

  vip: [
    ['Black Label Old Fashioned', 75, '🥃', 'Rare reserve whiskey and house bitters.', 'vipAlcohol', 'luxury'],
    ['Midnight Reserve Martini', 80, '🍸', 'Premium gin, vermouth, and a silver olive.', 'vipAlcohol', 'luxury'],
    ['Empress 1908 Gin Cocktail', 85, '💜', 'A botanical signature with a dramatic finish.', 'vipAlcohol', 'luxury'],
    ['Golden Hour Champagne', 100, '🥂', 'A bottle of the house celebration champagne.', 'vipAlcohol', 'celebration'],
    ['Royal Blood Negroni', 90, '🍊', 'Aged gin, rare vermouth, and bitter orange.', 'vipAlcohol', 'luxury'],
    ['Velvet Absinthe', 95, '🟢', 'The bartender pours from the locked cabinet.', 'vipAlcohol', 'mystery'],
    ['Platinum Whiskey Flight', 110, '🥃', 'Three premium whiskey tasting pours.', 'vipAlcohol', 'luxury'],
    ['The Last Word Reserve', 105, '🍸', 'A secret house cocktail known to few.', 'vipAlcohol', 'mystery'],
    ['Crystal Blue Mocktail', 45, '🩵', 'Blue citrus, botanicals, and edible shimmer.', 'vipSober', 'focus'],
    ['Rose Gold Elixir', 50, '🌹', 'Rose, lychee, and sparkling botanicals.', 'vipSober', 'favor'],
    ['Celestial Matcha', 42, '🍵', 'Ceremonial matcha with vanilla cream.', 'vipSober', 'focus'],
    ['Imperial Seafood Tower', 150, '🦞', 'A lavish seafood tower for the VIP table.', 'vipFood', 'luxury'],
    ['Wagyu Steak Platter', 180, '🥩', 'Premium wagyu with truffle butter.', 'vipFood', 'wealth'],
    ['Black Truffle Pasta', 95, '🍝', 'Fresh pasta with shaved black truffle.', 'vipFood', 'wealth'],
    ['Gold-Dusted Chocolate Cake', 70, '🍰', 'Dark chocolate cake with edible gold.', 'vipFood', 'favor'],
    ['Royal Caviar Service', 200, '🥄', 'Caviar, blinis, and traditional accompaniments.', 'vipFood', 'luxury']
  ]
};

const allItems = Object.values(menu).flat();

function findItem(name) {
  const key = name.trim().toLowerCase();
  return allItems.find(item =>
    item[0].toLowerCase() === key
  );
}

function moodData(guildId) {
  const current = mood(guildId);
  return {
    name: current,
    multiplier: current === 'Grumpy' ? 1.1 : 1,
    tipBonus: current === 'Generous' ? 1.2 : 1
  };
}

function price(guildId, base) {
  return Math.ceil(base * moodData(guildId).multiplier);
}

function embed(title, description, color = 0x8e44ad) {
  return new EmbedBuilder()
    .setColor(color)
    .setTitle(title)
    .setDescription(description)
    .setFooter({ text: 'The Last Call • A Speakeasy After Dark' })
    .setTimestamp();
}

function isVip(player) {
  return player.favor >= 25 || player.vip_until > now();
}

function itemLines(guildId, items) {
  return items.map(item =>
    `${item[2]} **${item[0]}** — ${money(price(guildId, item[1]))}\n${item[3]}`
  ).join('\n\n');
}

async function showMenu(interaction) {
  const section = interaction.options.getString('section') || 'all';
  const guildId = interaction.guildId;
  const player = user(guildId, interaction.user.id);
  const m = moodData(guildId);

  let description = `**Bartender's mood:** ${m.name}\n`;
  description += `**Your favor:** ${player.favor} • **VIP access:** ${isVip(player) ? 'Unlocked' : 'Locked (25 favor)'}\n\n`;

  if (section === 'all' || section === 'food') {
    description += '## 🍽️ FOOD & KITCHEN\n' + itemLines(guildId, menu.food) + '\n\n';
  }

  if (section === 'all' || section === 'drinks') {
    description += '## 🍸 BAR & DRINKS\n' + itemLines(guildId, menu.drinks) + '\n\n';
  }

  if (section === 'all' || section === 'vip') {
    description += '## 👑 VIP RESERVE MENU\n';
    description += isVip(player)
      ? itemLines(guildId, menu.vip)
      : 'VIP access requires **25 bartender favor**. Earn favor by tipping, buying rounds, and being a valued patron.\n\n';
  }

  description += '\n*To order, use `/order` and enter the exact item name.*';
  description += '\n*Food and non-alcoholic drinks lower tipsiness. Alcoholic drinks raise it.*';

  const pages = [];
  while (description.length > 3900) {
    let cut = description.lastIndexOf('\n\n', 3900);
    if (cut < 1000) cut = 3900;
    pages.push(description.slice(0, cut));
    description = description.slice(cut);
  }
  pages.push(description);

  return interaction.reply({
    embeds: pages.map((page, index) =>
      embed(`🕯️ The Last Call Menu${pages.length > 1 ? ` (${index + 1}/${pages.length})` : ''}`, page)
    )
  });
}

async function placeOrder(interaction, itemName, recipientId) {
  const guildId = interaction.guildId;
  const buyerId = interaction.user.id;
  const buyer = user(guildId, buyerId);
  const recipient = user(guildId, recipientId);
  const item = findItem(itemName);

  if (!item) {
    return interaction.reply({
      content: 'The bartender cannot find that item. Check `/menu` and use its exact name.',
      ephemeral: true
    });
  }

  const [name, basePrice, emoji, description, type, effect] = item;
  const vipItem = type.startsWith('vip');

  if (vipItem && !isVip(buyer)) {
    return interaction.reply({
      content: '👑 That selection is reserved for VIP patrons. You need **25 favor** to unlock the VIP menu.',
      ephemeral: true
    });
  }

  const alcoholic = type === 'alcohol' || type === 'vipAlcohol';

  if (alcoholic && recipient.tipsy >= 5) {
    return interaction.reply({
      content: `<@${recipientId}> has been cut off. The bartender recommends food, coffee, or water.`,
      ephemeral: true
    });
  }

  const cost = price(guildId, basePrice);

  if (buyer.coins < cost) {
    const shortfall = cost - buyer.coins;
    if (buyer.debt + shortfall > 100) {
      return interaction.reply({
        content: `You need ${money(cost)} but your wallet and tab cannot cover it. Your tab limit is 100 coins.`,
        ephemeral: true
      });
    }

    db.prepare(`
      UPDATE users SET coins = 0, debt = debt + ?
      WHERE guild_id = ? AND user_id = ?
    `).run(shortfall, guildId, buyerId);

    db.prepare(`
      INSERT INTO transactions (guild_id,user_id,kind,amount,note,created_at)
      VALUES (?,?,?,?,?,?)
    `).run(guildId, buyerId, 'order', -buyer.coins, name, now());
  } else {
    coins(guildId, buyerId, -cost, 'order', name);
  }

  if (type === 'food' || type === 'sober' || type === 'vipFood' || type === 'vipSober') {
    const reduction = vipItem ? 2 : 1;
    tipsy(guildId, recipientId, -reduction);
  } else {
    tipsy(guildId, recipientId, 1);
  }

  if (recipientId !== buyerId) favor(guildId, buyerId, 1);

  let bonusText = '';

  if (effect === 'luxury') {
    favor(guildId, buyerId, 3);
    bonusText = '\n✨ Luxury service: **+3 favor**.';
  } else if (effect === 'celebration') {
    buff(guildId, buyerId, 'luck', 3600000);
    bonusText = '\n🍀 Celebration blessing: **Lucky Hour** for 1 hour.';
  } else if (effect === 'mystery') {
    buff(guildId, buyerId, 'mystery', 3600000);
    bonusText = '\n🔮 Mysterious aura: **Backroom access** for 1 hour.';
  } else if (effect === 'focus') {
    buff(guildId, buyerId, 'luck', 3600000);
    bonusText = '\n✨ Focus bonus: **Lucky Hour** for 1 hour.';
  } else if (effect === 'favor') {
    favor(guildId, buyerId, 5);
    bonusText = '\n🌹 The bartender appreciates your taste: **+5 favor**.';
  } else if (effect === 'wealth') {
    buff(guildId, buyerId, 'tips', 3600000);
    bonusText = '\n💰 Wealth aura: **20% extra tip bonus** for 1 hour.';
  }

  if (vipItem && !effect) {
    favor(guildId, buyerId, 2);
    bonusText = '\n👑 VIP hospitality: **+2 favor**.';
  }

  const updated = user(guildId, recipientId);

  return interaction.reply({
    embeds: [
      embed(
        `${emoji} Order served: ${name}`,
        `Served to <@${recipientId}>.\n\n${description}\n\n**Price:** ${money(cost)}\n**Tipsy level:** ${updated.tipsy}/5${bonusText}\n\n*Thank you for visiting The Last Call.*`,
        0x27ae60
      )
    ]
  });
}

async function runCommand(i) {
  const guildId = i.guildId;
  const userId = i.user.id;
  const player = user(guildId, userId);

  switch (i.commandName) {
    case 'menu':
      return showMenu(i);

    case 'order': {
      const target = i.options.getUser('recipient') || i.user;
      if (target.bot) {
        return i.reply({ content: 'The bartender does not serve bots.', ephemeral: true });
      }
      return placeOrder(i, i.options.getString('item'), target.id);
    }

    case 'wallet': {
      const x = user(guildId, userId);
      return i.reply({
        ephemeral: true,
        embeds: [embed('👛 Your Bar Wallet',
          `**Coins:** ${money(x.coins)}\n**Bar tab:** ${money(x.debt)}\n**Favor:** ${x.favor}\n**VIP access:** ${isVip(x) ? 'Unlocked' : 'Locked'}\n**Tipsy:** ${x.tipsy}/5\n\n${x.tipsy >= 5 ? 'You are cut off from alcohol. Food and non-alcoholic drinks are still available.' : 'The bartender is happy to serve you.'}`)]
      });
    }

    case 'daily': {
      const wait = 86400000 - (now() - player.last_daily);
      if (wait > 0) {
        return i.reply({ content: `Your next allowance is available <t:${Math.floor((now() + wait) / 1000)}:R>.`, ephemeral: true });
      }
      const amount = 75 + Math.floor(Math.random() * 26);
      db.prepare('UPDATE users SET last_daily=? WHERE guild_id=? AND user_id=?').run(now(), guildId, userId);
      coins(guildId, userId, amount, 'daily', 'Daily allowance');
      return i.reply(`💵 Your daily allowance is **${money(amount)}**. Spend wisely.`);
    }

    case 'work': {
      const wait = 3600000 - (now() - player.last_work);
      if (wait > 0) {
        return i.reply({ content: `Your next shift starts <t:${Math.floor((now() + wait) / 1000)}:R>.`, ephemeral: true });
      }
      const gross = 25 + Math.floor(Math.random() * 36) + (hasBuff(guildId, userId, 'luck') ? 15 : 0);
      const paid = Math.min(player.debt, Math.floor(gross / 2));
      db.prepare('UPDATE users SET last_work=?, debt=debt-? WHERE guild_id=? AND user_id=?').run(now(), paid, guildId, userId);
      coins(guildId, userId, gross - paid, 'work', 'Bar shift earnings');
      return i.reply(`🧹 Your shift earned **${money(gross)}**. ${paid ? `${money(paid)} paid off your tab; ` : ''}You keep **${money(gross - paid)}**.`);
    }

    case 'tip': {
      const amount = i.options.getInteger('amount');
      if (player.coins < amount) {
        return i.reply({ content: 'You do not have enough coins for that tip.', ephemeral: true });
      }
      coins(guildId, userId, -amount, 'tip', 'Bartender tip');
      const earned = Math.max(1, Math.floor(amount / 10));
      favor(guildId, userId, earned);
      const bonus = hasBuff(guildId, userId, 'tips') ? Math.floor(amount * 0.2) : 0;
      if (bonus) coins(guildId, userId, bonus, 'tip_bonus', 'VIP tip bonus');
      return i.reply(`🍸 You leave **${money(amount)}** for the bartender. Favor **+${earned}**.${bonus ? ` Your VIP aura returns ${money(bonus)}.` : ''}`);
    }

    case 'leaderboard': {
      const category = i.options.getString('category') || 'coins';
      const rows = db.prepare(
        `SELECT user_id, ${category} AS score FROM users WHERE guild_id=? ORDER BY ${category} DESC LIMIT 10`
      ).all(guildId);
      return i.reply({
        embeds: [embed(`🏆 Tavern Leaderboard — ${category}`,
          rows.map((x, index) => `${index + 1}. <@${x.user_id}> — **${category === 'favor' ? x.score : money(x.score)}**`).join('\n') || 'No patrons yet.')]
      });
    }

    case 'mix': {
      const bases = ['Gin', 'Bourbon', 'Vodka', 'Rum', 'Zero-proof spirit'];
      const mixers = ['Tonic', 'Coffee', 'Ginger beer', 'Citrus', 'Cola'];
      const garnishes = ['Orange peel', 'Mint', 'Cherry', 'Rosemary', 'Lime'];
      const base = pick(bases);
      const mixer = pick(mixers);
      const garnish = pick(garnishes);
      const recipes = {
        'Gin|Tonic|Lime': 'Last Word',
        'Bourbon|Coffee|Orange peel': 'Midnight Boulevardier',
        'Vodka|Coffee|Cherry': 'Velvet Nightcap',
        'Rum|Ginger beer|Mint': 'After Hours Mule',
        'Zero-proof spirit|Citrus|Rosemary': 'The Alibi'
      };
      const recipe = recipes[`${base}|${mixer}|${garnish}`];
      const reward = recipe ? 30 : 8;
      coins(guildId, userId, reward, 'mix', recipe || 'Mixing tip');
      if (recipe) {
        favor(guildId, userId, 2);
        itemAdd(guildId, userId, 'Rare cordial');
      }
      return i.reply(`🍹 You mix **${base}**, **${mixer}**, and **${garnish}**.\n${recipe ? `✨ Secret recipe discovered: **${recipe}**! +2 favor and a rare cordial.` : 'Not a secret recipe this time.'}\nThe bartender rewards you with **${money(reward)}**.`);
    }

    case 'duel': {
      const opponent = i.options.getUser('opponent');
      const stake = i.options.getInteger('amount');
      if (opponent.bot || opponent.id === userId) {
        return i.reply({ content: 'Choose another human patron for your duel.', ephemeral: true });
      }
      const other = user(guildId, opponent.id);
      if (player.coins < stake || other.coins < stake) {
        return i.reply({ content: 'Both players need enough coins to cover the stake.', ephemeral: true });
      }
      const a = 1 + Math.floor(Math.random() * 6);
      const b = 1 + Math.floor(Math.random() * 6);
      if (a === b) return i.reply(`🎲 A draw! Both roll **${a}**. No coins exchanged.`);
      const winner = a > b ? userId : opponent.id;
      const loser = a > b ? opponent.id : userId;
      coins(guildId, loser, -stake, 'duel', 'Dice duel loss');
      coins(guildId, winner, stake, 'duel', 'Dice duel win');
      favor(guildId, winner, 1);
      return i.reply(`🎲 **Dice duel!**\n<@${userId}> rol
