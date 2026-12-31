# Skagen Smackdown 2026

A New Year's Eve gameshow in English, for 2 or 3 teams, run by one host from a laptop. No installation, no accounts, works offline.

## Start

1. Download the repository and open `index.html` in Chrome or Edge.
2. The start page shows the title. The song (`assets/music/soundtrack.mp3`) loops on the start page, the team draw, the team names and the menu, and is silent in the games. **Stop music** is in the top right corner. Browsers only allow sound after the first click. Then draw the teams: **Draw a name** takes one ball, **Draw all** takes the rest. **Edit names** changes who plays (the first list is `PLAYERS` in `js/data.js`). After the draw, name the teams. The teams are blue, green and red. Click a dot to swap colours. A team without a name is called Team Blue, Team Green or Team Red. In the top 10's a wheel draws which team starts which list. After a right answer a bar climbs from number 10 to its place. In the other rounds you choose who starts, but not the team that started the last one. In the quiz all teams answer at once, so nobody starts.
3. Click **Host screen**. Drag that window to the laptop screen and keep the game on the TV. Set the TV to *extend* the desktop, not mirror it.
4. Press `F` for full screen in the game window.

The host screen shows every answer and source and can control the whole game. If you only have one mirrored screen, use the buttons in the game itself: answers are never shown before the reveal. You can open `index.html#host` on another device to read the answer key, but it is not connected to the game there.

## Team phones

In THE 2026 QUIZ every team answers every question. In 2026 AUCTIONS every team guesses. Teams can do both on a phone: click **Team phones**, scan the QR code and choose a team. No app or account. One phone per team is enough.

- The phone page (`team.html`) must be on the web, and the laptop and phones need internet. The game itself can run from the downloaded folder.
- The free public PeerJS server introduces the devices to each other; answers then go directly to the laptop, or through a PeerJS relay if the network blocks that.
- When you open THE 2026 QUIZ and a team has no phone yet, the QR code pops up by itself.
- **Add phones** at the top of the menu and the quiz shows the QR code at any time, also in the middle of a question.
- A phone that loses contact reconnects by itself.
- No phone? Teams write on paper, and the host enters the answer on the host screen, or on the TV with **Type answers**. For "Put it in order", type the letters, for example `BDACEF`. On the phones, teams move the rows with a finger: 1 is the earliest.
- Spelling mistakes are accepted. Click **Correct** or **Wrong** after the reveal to change a decision.

## Photos

All photos are in the game. If one is missing, click its empty **Add photo** frame. Files are stored in that browser on that computer, so add them on the laptop you will use, in the same browser.

MUSIC LAB is hidden. To bring it back, take out `hide: true` in `CATS` in `js/data.js`.

## Suggested running order (about 35 minutes)

| Category | Play | Time |
|---|---|---|
| 2026's TOP 10's | 3 lists, each team starts one | 10 min |
| THE 2026 QUIZ | 14 questions | 17 min |
| 2026 AUCTIONS | 6 objects | 10 min |

In 2026 AUCTIONS the objects come in the order of `LOTS` in `js/data.js`. All teams guess at the same time.

## Points

One right answer is one point, in every category: each answer found in a top 10 list, each right quiz answer and each event in the right place. In 2026 AUCTIONS and the "guess the month" question the closest team gets the point; equal teams all get it. The map question is the exception: the most unusual right country gives 3 points.

## Host controls

- In 2026 AUCTIONS every team chooses kroner or pounds for each guess. The price is shown in both. The exchange rates are in `js/data.js` (`RATE`).
- In 2026 AUCTIONS the **?** button shows the story of the object. It never shows the price.
- The TV shows only questions and answers. The full rules and the story behind each answer are on the host screen, for you to read aloud.
- To change points, click **Scores** at the top and use − and +. It works on every screen. Before the winner is shown in the final, it is under **More > Change points**, because it shows the scores. Click a team name to type a bigger number or give it the turn.
- **Back** (top left) goes one page back. It never changes points or answers: a question or a top 10 comes back just as you left it.
- `F` full screen, `T` 30-second timer, `U` undo. Undo takes back scores and reveals.
- Scores are saved automatically. Reloading the page continues the game.
- **More > New game** clears the points and the teams. It asks first. Click outside a pop-up to close it.

## Facts

Checked on 28 and 29 December 2026. Sources stand beside every question in `js/data.js` and on the host screen. Film totals can still move slightly.

## Files

`js/data.js` questions, answers, sources · `js/photos.js` photos and credits · `js/core.js` rules, scores, storage · `js/sound.js` audio · `js/map.js` the world map · `js/views.js` audience screen · `js/phones.js` connection to the phones · `team.html` and `js/team.js` the phone page · `js/host.js` host screen · `js/main.js` input and animation · `css/style.css`

Photos kept in the folder but no longer shown: The Black Strat by Teno (CC BY-SA 4.0) and the Thriller jacket by Julien's Auctions (CC BY-SA 3.0, enlarged), both from Wikimedia Commons; links in `js/photos.js`. The Pikachu card, the wedding trash, the T. rex, the bowler hat, the dress, the toe and the Lars Løkke picture are auction and press photos for private party use and not free to reuse.

Font: Archivo, SIL Open Font License (`assets/fonts/OFL.txt`). PeerJS and qrcode-generator, MIT License (`assets/lib/LICENSES.txt`).
