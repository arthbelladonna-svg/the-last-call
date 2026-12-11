# The Last Call — Independent Discord Bartender Bot

A beginner-oriented Discord bot project using Discord.js and SQLite. It is independent of Bot Designer for Discord.

## Features in this starter build

- Slash commands: `/menu`, `/wallet`, `/daily`, `/work`, `/order`, `/tip`, `/leaderboard`, `/mix`, `/duel`, `/rumor`, `/buy-round`, `/barstool`, `/steal`, `/wash-dishes`, `/signature`, `/jukebox`, `/mascot`, `/inventory`, `/events`, `/help`.
- Food and drink menu with prices, gifts to other members, a daily rotating bartender mood, and an optional tab capped at 100 coins.
- Tipsy meter: alcoholic drinks add 1, food/water remove 1, resets after two hours, and alcohol orders are blocked at 5/5.
- Favor, high-favor Secret Stash access, and occasional on-the-house messages.
- Three claimable drinks when a patron buys a round.
- Mixology dropdowns, secret recipes, rewards, and ingredients.
- Three-round button-driven duel; rumor choices; barstool conversation choices.
- Work earnings, debt repayment, and a dishwashing mini-game.
- Signature drinks with 15% creator royalties, jukebox buffs, tavern cat luck rewards.
- Pickpocket event with 15-second decision window, quick/big options, target guard, dynamic odds, thief cooldown, target protection, fines, and favor loss.

This is a first complete starter implementation, not a professionally audited commercial bot. Test it in a private server first. Some advanced social-event behaviors are simplified: surprise events are currently solo button events, and the opt-in command stores member preference for future expansion. Temporary titles currently remain on the profile until changed. Signature drinks are ordered through `/signature order`, and listed through `/signature list`.

## Requirements

- Node.js 20.11 or newer
- A Discord application/bot token
- A Discord server where you have permission to add apps

## A. Create your Discord bot

1. Open the [Discord Developer Portal](https://discord.com/developers/applications).
2. Tap **New Application** and name it **The Last Call**.
3. Open the **Bot** section and create the bot user if prompted.
4. Copy the bot token. Treat it like a password. Never send it to anyone or post it in a public channel.
5. Copy the **Application ID** from **General Information**.
6. You do not need privileged intents. This project uses only the default Guilds intent and does not read ordinary messages.
7. In **Installation** or **OAuth2 URL Generator**, select the scopes `bot` and `applications.commands`.
8. Select only these bot permissions:
   - View Channels
   - Send Messages
   - Embed Links
   - Read Message History
9. Use the generated invite URL to add the bot to your server. The person authorizing the invite needs permission to manage the server. **Do not grant Administrator.**

Discord's official setup overview: https://discord.com/developers/docs/getting-started

## B. Configure the project

1. Extract `the-last-call-discord-bot.zip`.
2. Copy `.env.example` and rename the copy to `.env`.
3. Open `.env` and fill in:

   ```env
   DISCORD_TOKEN=your_bot_token
   CLIENT_ID=your_application_id
   GUILD_ID=your_test_server_id
   DATABASE_PATH=./data/last-call.sqlite
   ```

4. To find your server ID, enable Developer Mode in Discord → User Settings → Advanced, then use the server menu's **Copy Server ID** action.
5. Keep `.env` private. Never upload it to GitHub.

## C. Run it on a computer

Open a terminal in the project folder and run:

```bash
npm install
npm run register
npm start
```

Keep the terminal open while the bot is running. For a first test, set `GUILD_ID`; guild slash commands normally appear faster than global commands. When ready to make commands global, remove `GUILD_ID` and run `npm run register` again.

## D. Host it online with Railway

Railway is a third-party hosting provider. Check its current pricing and trial/credit terms before deploying; continuous bot hosting may require a paid plan.

1. Create a **private** GitHub repository and upload the project files. Do not upload `.env`, `node_modules`, or the database folder.
2. Create an account at [Railway](https://railway.com/) and connect GitHub.
3. Create a new project → deploy from GitHub repository → choose your private repository.
4. In the service's **Variables** area, add `DISCORD_TOKEN`, `CLIENT_ID`, `GUILD_ID` (optional for testing), and `DATABASE_PATH=/data/last-call.sqlite`.
5. Add a Railway **Volume** and mount it at `/data`. This preserves the SQLite database between deployments.
6. Use `npm start` as the start command. Deploy and check logs for `The Last Call is open as ...`.
7. Register slash commands once. You can do this on a computer with `npm run register` and the same environment values. Or temporarily use the Railway start command `npm run register && npm start`, deploy once, then change it back to `npm start` and redeploy.
8. Keep only one running instance connected to this SQLite file.

Railway deployment guide: https://docs.railway.com/quick-start

## E. First test in Discord

Try these commands in order:

1. `/help`
2. `/menu`
3. `/wallet`
4. `/daily`
5. `/order` → choose `ice_water`
6. `/work`
7. `/mix`

If commands do not appear, check the Application ID, token, optional server ID, and that the app was invited with both `bot` and `applications.commands` scopes.

## Safety and privacy

- Never share your bot token. If exposed, reset it in the Developer Portal immediately and update your hosting secret.
- Keep the repository private while learning.
- This bot does not need Administrator, Manage Server, Manage Roles, or Manage Channels.
- The SQLite database contains Discord user IDs and game balances. Keep the hosting project private and make backups.
