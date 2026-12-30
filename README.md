# 2026 - The Game

A New Year's Eve gameshow in English, with Danish translations of the questions and answers, for 2 or 3 teams, run by one host from a laptop. No installation, no accounts, works offline.

## Start

1. Download the repository and open `index.html` in Chrome or Edge.
2. The start page shows the title. **Add a song** keeps a sound file in this browser and plays it until you click **Next**. Then draw the teams: **Draw a name** takes one ball, **Draw all** takes the rest. **Edit names** changes who plays (the first list is `PLAYERS` in `js/data.js`). After the draw, name the teams. The teams are blue, green and red. Click a dot to swap colours. A team without a name is called Team Blue, Team Green or Team Red. In the top 10's a wheel draws which team starts which list. After a right answer a bar climbs from number 10 to its place. In the other rounds you choose who starts, but not the team that started the last one. In the quiz all teams answer at once, so nobody starts.
3. Click **Host screen**. Drag that window to the laptop screen and keep the game on the TV. Set the TV to *extend* the desktop, not mirror it.
4. Press `F` for full screen in the game window.

The host screen shows every answer and source and can control the whole game. If you only have one mirrored screen, use the buttons in the game itself: answers are never shown before the reveal. You can open `index.html#host` on another device to read the answer key, but it is not connected to the game there.

## Team phones

In THE 2026 QUIZ every team answers every question. In PRICE IS RIGHT every team guesses. Teams can do both on a phone: click **Team phones**, scan the QR code and choose a team. No app or account. One phone per team is enough.

- The phone page (`team.html`) must be on the web, and the laptop and phones need internet. The game itself can run from the downloaded folder.
- The free public PeerJS server introduces the devices to each other; answers then go directly to the laptop, or through a PeerJS relay if the network blocks that.
- When you open THE 2026 QUIZ and a team has no phone yet, the QR code pops up by itself.
- **Add phones** at the top of the menu and the quiz shows the QR code at any time, also in the middle of a question.
- A phone that loses contact reconnects by itself.
- No phone? Teams write on paper, and the host enters the answer on the host screen, or on the TV with **Type answers**. For "Put it in order", type the letters, for example `BDACE`.
- Spelling mistakes are accepted. Click **Correct** or **Wrong** after the reveal to change a decision.

## Before the party: Music Lab

Two warm-up sounds are built in. All other sounds are yours to add, because songs are copyrighted and the AI songs are about your own guests.

Click **Photos and music**:

- **Backwards music:** add the normal song file. The game reverses it and can play it forwards after the reveal. Set the start second and length.
- **Mashup:** add one finished mashup, or two songs that the game plays together.
- **AI songs:** make them in a music tool of your choice (a text to paste is included) with facts you know about each guest, then add the files and the person's name.

Files are stored in that browser on that computer. Add them on the laptop you will use, in the same browser, and open the game from the same place. Direct links to sound files only work if the other site allows it; a file is safer.

Photos: add your own photo or short video on the same page, or click an empty **Add photo** frame in the game.

## Suggested running order (about 45 minutes)

| Category | Play | Time |
|---|---|---|
| 2026's TOP 10's | 3 lists, each team starts one | 10 min |
| THE 2026 QUIZ | 11 questions | 12 min |
| PRICE IS RIGHT | 5 of 9 objects | 10 min |
| MUSIC LAB | 5 or 6 sounds | 10 min |

In PRICE IS RIGHT, play an expensive object just before the Taylor Swift trash.

## Points

One right answer is one point, in every category: each answer found in a top 10 list, each right quiz answer, each event in the right place, each song and each artist. In PRICE IS RIGHT and the "guess the month" question the closest team gets the point; equal teams all get it.

## Host controls

- The TV shows only questions and answers. The full rules and the story behind each answer are on the host screen, for you to read aloud.
- In the quiz the standings show after every question. Everywhere else, click **Scores** at the top. Click a team there to change points or give it the turn.
- **Back** (top left) goes one page back. It never changes points or answers: a question or a top 10 comes back just as you left it.
- `F` full screen, `P` pause, `T` 30-second timer, `U` undo. Undo takes back scores and reveals.
- Scores are saved automatically. Reloading the page continues the game.
- Reset is under **More** and asks first.

## Facts

Checked on 28 and 29 December 2026. Sources stand beside every question in `js/data.js` and on the host screen. Film totals can still move slightly.

## Files

`js/data.js` questions, answers, sources · `js/photos.js` photos and credits · `js/core.js` rules, scores, storage · `js/sound.js` audio · `js/views.js` audience screen · `js/phones.js` connection to the phones · `team.html` and `js/team.js` the phone page · `js/host.js` host screen · `js/main.js` input and animation · `css/style.css`

Photos: The Black Strat by Teno (CC BY-SA 4.0) and the Thriller jacket by Julien's Auctions (CC BY-SA 3.0, enlarged), both from Wikimedia Commons; links in `js/photos.js`. The Lars Løkke picture is a press photo for private party use and is not free to reuse.

Font: Archivo, SIL Open Font License (`assets/fonts/OFL.txt`). PeerJS and qrcode-generator, MIT License (`assets/lib/LICENSES.txt`).
