/* THE 2026 GAMES: all questions, answers and sources.
   Questions and answers are pairs: [English, Danish]. Top 10 lists are English only. Names and all other text are plain English strings.
   Facts were checked against the listed sources on 28 and 29 December 2026. */
/* how: the one line shown to the audience. rules: the full rules, shown on the host screen. */
const CATS = {
  ten:   { name: "2026's TOP 10's", how: 'Give one answer at a time. Three mistakes and you are out.',
    rules: ['Pick a list. Give one answer at a time.',
            'Correct: 1 point and you go again. Wrong: you lose a life and the next team takes over.',
            'Each team has 3 lives.'] },
  quiz:  { name: 'THE 2026 QUIZ', how: 'All teams answer every question.',
    rules: ['All teams answer every question, on their phone or on paper. Keep it secret.',
            'Every team with the right answer gets 1 point.',
            'Put it in order: 1 point for each event in the right place. Emojis: 1 point for each right row.'] },
  price: { name: 'PRICE IS RIGHT', how: 'Get closest to the price without going over.',
    rules: ['All teams guess the price in secret.',
            'Closest without going over: 1 point.',
            'If everyone is too high, the closest gets the point.'] },
  music: { name: 'MUSIC LAB', how: 'Listen and write down the song and the artist.',
    rules: ['Pick a sound. Listen. All teams write down their answer.',
            '1 point for each song and 1 point for each artist.',
            'All teams can score on every sound.'] },
};

const SRC = {
  numbers: ['The Numbers', 'https://www.the-numbers.com/box-office-records/worldwide/all-movies/cumulative/released-in-2026'],
  jagran: ['Daily Jagran', 'https://www.thedailyjagran.com/entertainment/news/highest-grossing-international-movies-of-2026-spiderman-brand-new-day-to-the-odyssey-films-that-ruled-the-worldwide-box-office-10341415'],
  screenrant: ['Screen Rant', 'https://screenrant.com/domestic-box-office-chart-report-dune-part-three-avengers-doomsday-jumanji-open-world/'],
  spotify: ['Spotify Newsroom', 'https://newsroom.spotify.com/2026-12-02/2026-wrapped-top-artists-songs-albums-podcasts-audiobooks/'],
};

/* a: accepted answer; x: other spellings that also count */
const TENABLE = [
  { id: 'artists', q: 'Top artists on Spotify',
    note: 'Spotify Wrapped 2026, global list',
    items: [
      { a: 'Bad Bunny' }, { a: 'Drake' }, { a: 'Taylor Swift', x: ['taylor'] }, { a: 'The Weeknd', x: ['weeknd', 'the weekend', 'weekend'] }, { a: 'BTS' },
      { a: 'Justin Bieber', x: ['bieber'] }, { a: 'Bruno Mars' }, { a: 'Ariana Grande', x: ['ariana'] }, { a: 'Arijit Singh', x: ['arijit'] }, { a: 'Michael Jackson' },
    ], src: [SRC.spotify, ['Variety', 'https://variety.com/2026/music/news/spotify-wrapped-2026-bad-bunny-global-top-artist-fifth-time-1236962808/']],
    host: 'Bad Bunny was number 1 for a record fifth time, with more than 19.5 billion streams.' },
  { id: 'songs', q: 'Top songs on Spotify',
    note: 'Spotify Wrapped 2026, global list',
    items: [
      { a: 'End of Beginning', x: ['djo'], d: 'Djo' }, { a: 'Babydoll', x: ['baby doll', 'dominic fike'], d: 'Dominic Fike' },
      { a: 'back to friends', x: ['sombr'], d: 'sombr' }, { a: 'Beauty And A Beat', x: ['beauty and the beat'], d: 'Justin Bieber, Nicki Minaj' },
      { a: 'SWIM', d: 'BTS' }, { a: 'Man I Need', x: ['the man i need', 'olivia dean'], d: 'Olivia Dean' },
      { a: 'The Fate of Ophelia', x: ['ophelia'], d: 'Taylor Swift' }, { a: 'DtMF', x: ['debi tirar mas fotos'], d: 'Bad Bunny' },
      { a: 'Billie Jean', d: 'Michael Jackson' }, { a: 'Iris', x: ['goo goo dolls', 'the goo goo dolls'], d: 'Goo Goo Dolls' },
    ], src: [SRC.spotify, ['Good Morning America', 'https://www.goodmorningamerica.com/culture/story/spotify-wrapped-2026-top-artists-songs-138579516'], ['Consequence', 'https://consequence.net/2026/12/spotify-wrapped-2026-how-to-view/']],
    host: 'Several of these songs are old: Billie Jean is from 1982 and Iris is from 1998. End of Beginning, Billie Jean, Man I Need and Beauty And A Beat are also suggested in Music Lab, so play that category first or use other songs there.' },
  { id: 'smallest', q: 'Smallest World Cup nations by population',
    note: 'Number 1 is the smallest',
    items: [
      { a: 'Curaçao', x: ['curacao'], d: '158,000' }, { a: 'Cape Verde', x: ['kap verde', 'cabo verde', 'kapverde', 'kap verde øerne', 'de kapverdiske øer'], d: '491,000' },
      { a: 'Qatar', d: '3.37M' }, { a: 'Bosnia & Herzegovina', x: ['bosnien', 'bosnia', 'bosnien hercegovina', 'bosnien og hercegovina', 'bosnien and hercegovina', 'bosnien herzegovina', 'bosnien og herzegovina', 'bosnia and herzegovina'], d: '3.40M' },
      { a: 'Uruguay', d: '3.48M' }, { a: 'Croatia', x: ['kroatien'], d: '3.87M' }, { a: 'Panama', d: '4.06M' },
      { a: 'New Zealand', d: '5.37M' }, { a: 'Scotland', x: ['skotland'], d: '5.55M' }, { a: 'Norway', x: ['norge'], d: '5.65M' },
    ], src: [['Wikipedia: population by country, latest national figures', 'https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_population'], ['Scotland, mid-2025', 'https://www.nrscotland.gov.uk/publications/mid-2025-population-estimates/'], ['All 48 teams', 'https://blog.wego.com/full-fifa-world-cup-48-teams-list/']],
    host: 'Number 11 is Paraguay (6.1 million). Qatar and Bosnia are very close, and Yahoo Sports puts Bosnia just below Qatar. The ten countries are the same either way. Denmark did not qualify.' },
  { id: 'films', q: 'Biggest films at the box office',
    note: 'Worldwide box office, late December 2026',
    items: [
      { a: 'Spider-Man: Brand New Day', x: ['spider man', 'spiderman', 'brand new day', 'edderkoppemanden'], d: '$2.54B' },
      { a: 'The Odyssey', x: ['odyssey', 'odysseen', 'oddysey', 'oddyssey', 'odysey'], d: '$1.81B' },
      { a: 'Avengers: Doomsday', x: ['avengers', 'doomsday'], d: '$1.55B' },
      { a: 'Toy Story 5', x: ['toy story'], d: '$1.15B' },
      { a: 'Michael', x: ['michael jackson', 'michael jackson film'], d: '$1.03B' },
      { a: 'The Super Mario Galaxy Movie', x: ['super mario', 'mario', 'super mario galaxy', 'mario galaxy', 'super mario movie'], d: '$1.01B' },
      { a: 'The Devil Wears Prada 2', x: ['devil wears prada', 'djævlen går i prada', 'djævlen går i prada 2', 'prada', 'prada 2'], d: '$693M' },
      { a: 'Project Hail Mary', x: ['hail mary'], d: '$689M' },
      { a: 'Pegasus 3', x: ['pegasus'], d: '$662M' },
      { a: 'The Hunger Games: Sunrise on the Reaping', x: ['hunger games', 'the hunger games', 'sunrise on the reaping'], d: '$596M' },
    ], src: [SRC.numbers, SRC.jagran, SRC.screenrant],
    host: 'Pegasus 3 is a Chinese film and very hard: feel free to give a hint. Totals still move a little, the order does not. Avengers and Dune 3 were still in cinemas; Dune 3 was at about $349M, so it is not on the list.' },
];

const QUIZ = [
  /* Football */
  { id: 'q-teams', f: 'mc', q: ['The 2026 World Cup had more teams than ever before. How many teams played?', 'VM i fodbold 2026 havde flere hold end nogensinde før. Hvor mange hold var med?'], o: ['36', '40', '48', '64'], c: 2,
    more: ['There were 32 teams at every World Cup from 1998 to 2022.', 'Der var 32 hold ved alle VM fra 1998 til 2022.'],
    src: [['Wikipedia: 2026 World Cup', 'https://en.wikipedia.org/wiki/2026_FIFA_World_Cup']] },
  { id: 'q-final', f: 'mc', q: ['Spain won the World Cup final 1-0 against Argentina. Who scored the goal?', 'Spanien vandt VM-finalen 1-0 over Argentina. Hvem scorede målet?'], o: ['Lamine Yamal', 'Ferran Torres', 'Rodri', 'Pedri'], c: 1,
    more: ['Ferran Torres scored in extra time, in the 106th minute, on 19 July.', 'Ferran Torres scorede i forlænget spilletid, i det 106. minut, den 19. juli.'],
    src: [['Match Highlights', 'https://matchhighlights.live/blog/who-won-2026-world-cup-results-golden-boot/'], ['Sky Sports', 'https://www.skysports.com/football/news/13481245/world-cup-2026-fixture-schedule-and-uk-kick-off-times-day-by-day-breakdown-of-all-104-matches-including-england']] },
  /* Politics */
  { id: 'q-usa', f: 'mc', q: ['Trump promised no new wars before he was elected. How many countries did the US military attack in 2026? Attacks on single people count too.', 'Trump lovede ingen nye krige, før han blev valgt. Hvor mange lande angreb USA\'s militær i 2026? Angreb på enkelte personer tæller også.'], o: ['2', '5', '8', '11'], c: 2,
    more: ['Venezuela, Syria, Iran, Ecuador, Iraq, Nigeria, Somalia and Cuba.', 'Venezuela, Syrien, Iran, Ecuador, Irak, Nigeria, Somalia og Cuba.'],
    host: 'Example of an attack on a single person: the capture of Maduro in Venezuela in January. Counted up to 28 December, when Cuba was hit. Some attacks were made together with the local government, for example in Nigeria and Ecuador. Yemen is not included: those attacks were in 2025. Check the news on 31 December in case the number has changed.',
    src: [['Military.com: 8 countries in 2026', 'https://www.military.com/trump-ordered-strikes-in-8-countries-in-2026-more-than-obamas-peak-of-7'], ['The Diplomatic Insight', 'https://thediplomaticinsight.com/us-military-strikes-span-eight-countries-in-2026/'], ['CNN: the promise', 'https://www.cnn.com/2026/06/08/politics/fact-check-trump-new-wars'], ['Snopes: the promise', 'https://www.snopes.com/fact-check/trump-no-new-wars/']] },
  { id: 'q-lokke', f: 'month', m: 0, art: 'lokke', q: ['Which month was this photo taken?', 'I hvilken måned blev billedet taget?'], ans: ['January', 'Januar'],
    more: ['It was 14 January. Lars Løkke had just talked about Greenland with JD Vance and Marco Rubio at the White House. He also gave a cigarette to Greenland\'s foreign minister, Vivian Motzfeldt. Løkke later said that he was just freezing and ran to get his coat.', 'Det var den 14. januar. Lars Løkke havde lige talt om Grønland med JD Vance og Marco Rubio i Det Hvide Hus. Han gav også en cigaret til Grønlands udenrigsminister, Vivian Motzfeldt. Løkke sagde senere, at han bare frøs og løb efter sin frakke.'],
    host: 'Say this first: the closest month wins. The team or teams closest to January get 1 point. If two teams are equally close, both get the point. Trump was not at the meeting. The final deal was signed on 22 September in New York by Trump, Mette Frederiksen and Jens-Frederik Nielsen.',
    src: [['RTÉ', 'https://www.rte.ie/news/world/2026/0114/1552991-greenland-us-denmark'], ['Kristeligt Dagblad: the cigarette', 'https://www.kristeligt-dagblad.dk/danmark/loekke-og-motzfeldt-tog-en-cigaret-efter-groenland-moede-i-usa'], ['DR: the cigarette pictures', 'https://www.dr.dk/nyheder/indland/groenland/se-de-historiske-billeder-fra-moedet-mellem-usa-groenland-og-danmark'], ['Wikipedia: the deal', 'https://en.wikipedia.org/wiki/2026_US%E2%80%93Denmark%E2%80%93Greenland_agreement']] },
  /* Records */
  { id: 'q-artemis', f: 'open', q: ['Which NASA mission flew four astronauts around the Moon in April 2026, farther from Earth than anyone had been before?', 'Hvilken NASA-mission fløj fire astronauter rundt om Månen i april 2026, længere væk fra Jorden end nogen før dem?'], ans: 'Artemis 2', x: ['artemis ii', 'artemis two', 'artemis to', 'artemis2', 'artemis 2 missionen', 'artemis ii missionen', 'artemis nummer 2'], exact: true,
    more: ['They were 406,771 km from Earth. The old record was from Apollo 13 in 1970.', 'De var 406.771 km fra Jorden. Den gamle rekord var fra Apollo 13 i 1970.'],
    host: 'If a team only says "Artemis", you decide: click Wrong to change it to Correct.',
    src: [['FAI', 'https://www.fai.org/news/artemis-ii-benchmark-space-record'], ['CBS News', 'https://www.cbsnews.com/live-updates/artemis-ii-splashdown-return/'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Artemis_II']] },
  { id: 'q-church', f: 'open', q: ['With the completion of the central spire in February 2026, what church became the tallest in the world?', 'Hvilken kirke blev verdens højeste, da det centrale spir stod færdigt i februar 2026?'], ans: 'Sagrada Família', x: ['sagrada', 'la sagrada familia', 'sagrada familia barcelona', 'basilica de la sagrada familia', 'familia sagrada', 'sagrada familia kirken', 'sagrada familia i barcelona', 'den hellige familie', 'den hellige families kirke', 'holy family'],
    more: ['It is in Barcelona and is 172.5 metres tall. They started building it in 1882, and it is still not finished.', 'Den ligger i Barcelona og er 172,5 meter høj. Byggeriet begyndte i 1882, og den er stadig ikke færdig.'],
    host: 'It passed the old record holder, Ulm Minster in Germany (161.5 metres), on 30 October 2025. The spire reached its full height on 20 February 2026.',
    src: [['Wikipedia: Sagrada Família', 'https://en.wikipedia.org/wiki/Sagrada_Fam%C3%ADlia'], ['Wikipedia: tallest churches', 'https://en.wikipedia.org/wiki/List_of_tallest_church_buildings']] },
  /* Tech, games and film */
  { id: 'q-huang', f: 'open', q: ['Which businessman, known for his leather jackets, was at the centre of a world-famous scandal in 2026?', 'Hvilken forretningsmand, kendt for sine læderjakker, var midtpunkt i en verdenskendt skandale i 2026?'], ans: 'Jensen Huang', x: ['jensen', 'huang', 'jenson huang', 'jensen wang'],
    more: ['The boss of Nvidia. He resigned in November after news of an affair, but got his job back 11 days later. In July, one of his leather jackets sold for 960,000 dollars.', 'Chefen for Nvidia. Han trak sig i november efter historier om en affære, men fik jobbet tilbage 11 dage senere. I juli blev en af hans læderjakker solgt for 960.000 dollars.'],
    host: '"The boss of Nvidia" is not enough: ask for the name. If all teams are stuck, give the hint "He runs Nvidia". The resignation was announced on 12 November and he was back on 23 November. The spy stories in the news are not proven.',
    src: [['CNBC: back as CEO', 'https://www.cnbc.com/2026/12/21/nvidia-jensen-huang-holiday-letter-employees-trust.html'], ['Al Jazeera: Senate hearing', 'https://www.aljazeera.com/news/2026/12/3/nvidia-ceo-jensen-huang-testifies-before-us-senate-key-takeaways'], ['Wikipedia: the scandal', 'https://en.wikipedia.org/wiki/Jensen_Huang_scandal'], ['CNBC: the jacket', 'https://www.cnbc.com/2026/07/17/leather-jacket-worn-by-nvidia-ceo-goes-for-just-under-1-million-at-sothebys-auction-.html']] },
  /* Something different in the middle; it ends with GTA 6, the next topic */
  { id: 'q-order', f: 'order', q: ['Put these 2026 events in order, first to last', 'Sæt disse begivenheder fra 2026 i rækkefølge, fra først til sidst'],
    ev: [ // in the correct order; "s" is the shuffled position on screen
      { t: ["Denmark wins the men's European handball title", 'Danmark vinder EM i håndbold for herrer'], d: '1 February', s: 3 },
      { t: ['Denmark votes in the general election', 'Danmark stemmer til folketingsvalget'], d: '24 March', s: 4 },
      { t: ['Taylor Swift and Travis Kelce get married', 'Taylor Swift og Travis Kelce bliver gift'], d: '3 July', s: 0 },
      { t: ['The World Cup final', 'VM-finalen i fodbold'], d: '19 July', s: 2 },
      { t: ['GTA 6 comes out', 'GTA 6 udkommer'], d: '19 November', s: 1 } ],
    more: ['1 point for each event in the right place.', '1 point for hver begivenhed på den rigtige plads.'],
    src: [['DR: EM-guld', 'https://www.dr.dk/nyheder/indland/danmarks-em-forbandelse-er-brudt'], ['House of Commons Library: Danish election', 'https://commonslibrary.parliament.uk/research-briefings/cbp-10847/'], ['CBS News: wedding', 'https://www.cbsnews.com/news/taylor-swift-travis-kelce-wedding-day-madison-square-garden-nyc/'], ['Take-Two: GTA 6', 'https://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records']] },
  { id: 'q-gta', f: 'mc', q: ['After 13 years of waiting, the most hyped game ever, GTA 6, finally came out. About how many days off were taken in the UK to play it?', 'Efter 13 års ventetid kom det mest hypede spil nogensinde, GTA 6, endelig ud. Cirka hvor mange fridage blev der taget i Storbritannien for at spille det?'], o: ['9,000', '31,000', '83,000', '250,000'], c: 2,
    more: ['One person booked two whole weeks. In Denmark, the building company Andersen & Heegaard told its 650 workers to take the day off, so they would not call in sick. About 20 of them did.', 'En enkelt person bookede to hele uger. I Danmark opfordrede entreprenørfirmaet Andersen & Heegaard sine 650 ansatte til at tage fri, så de ikke meldte sig syge. Omkring 20 gjorde det.'],
    host: 'This is booked days, not people, for November and December. It is an estimate by the HR company BrightHR, based on data from 1.2 million UK workers.',
    src: [['NME', 'https://www.nme.com/news/gaming-news/grand-theft-auto-6-launch-holiday-uk-workforce-days-3975561'], ['Personnel Today', 'https://www.personneltoday.com/hr/grand-theft-auto-annual-leave-requests-gta-vi/'], ['DR: the Danish company', 'https://www.dr.dk/nyheder/indland/dansk-virksomhed-opfordrer-ansatte-til-tage-fri-og-spille-gta-de-har-dog-et-oenske']] },
  { id: 'q-nolan', f: 'open', q: ['This year, a famous old story by Homer came to the big screen. Who directed the film?', 'I år kom en berømt gammel historie af Homer op på det store lærred. Hvem har instrueret filmen?'], ans: 'Christopher Nolan', x: ['nolan', 'chris nolan', 'christoffer nolan', 'kristoffer nolan'],
    more: ['The film is The Odyssey. It was the first feature film shot only with IMAX 70 mm film cameras, and it is Nolan\'s biggest hit ever, with more than 1.8 billion dollars.', 'Filmen er The Odyssey. Det var den første spillefilm, der kun er optaget med IMAX 70 mm-filmkameraer, og den er Nolans største succes nogensinde med over 1,8 milliarder dollars.'],
    host: 'Nolan also produced the film, together with his wife Emma Thomas.',
    src: [['Wikipedia: The Odyssey', 'https://en.wikipedia.org/wiki/The_Odyssey_(2026_film)']] },
  /* Something different before the last question */
  { id: 'q-emoji', f: 'emoji', q: ['Which film, person or event from 2026 is it?', 'Hvilken film, person eller begivenhed fra 2026 er det?'],
    rows: [ // e: file names in assets/emoji
      { e: ['1f31e', '1f311', '1f60e'], k: ['Event', 'Begivenhed'], a: ['The solar eclipse', 'Solformørkelsen'], x: ['solar eclipse', 'eclipse', 'total eclipse', 'solformørkelse', 'total solformørkelse', 'sun eclipse'] },
      { e: ['1f355', '26f7', '1f947'], k: ['Event', 'Begivenhed'], a: ['The Winter Olympics in Italy', 'Vinter-OL i Italien'], x: ['winter olympics', 'winter olympic games', 'olympics', 'olympic games', 'winter games', 'ol', 'ol 2026', 'olympics 2026', 'winter olympics 2026', 'vinter ol i italien', 'vinter ol 2026', 'vinter ol', 'vinterol', 'ol i italien', 'vinter ol i milano', 'de olympiske lege', 'vinterlegene', 'olympics in italy', 'milano cortina', 'milan cortina', 'winter olympics milano cortina'] },
      { e: ['1f3dc', '1fab1', '33-20e3'], k: ['Film', 'Film'], a: 'Dune: Part Three', x: ['dune', 'dune 3', 'dune part 3', 'dune three', 'dune del 3', 'dune iii'] },
      { e: ['26a1', '1f453', '1f487-200d-2642-fe0f'], k: ['Person', 'Person'], a: 'Harry Styles', x: ['styles', 'harry style'] },
      { e: ['1f1e9-1f1f0', '1f6b4', '1f41f'], k: ['Person', 'Person'], a: 'Jonas Vingegaard', x: ['vingegaard', 'vingegård', 'vinnegaard', 'jonas vinnegaard'] },
    ],
    more: ['Pizza stands for Italy. Harry Styles is Harry Potter plus a new hairstyle. And Jonas Vingegaard, who won the Giro d\'Italia this year, used to work in a fish factory.', 'Pizzaen står for Italien. Harry Styles er Harry Potter plus en ny frisure. Og Jonas Vingegaard, som vandt Giro d\'Italia i år, arbejdede engang på en fiskefabrik.'],
    host: '1 point for each right row. After the reveal, click a team\'s answer to switch it between right and wrong. If you type for a team, put a comma between the answers.',
    src: [['Eclipse', 'https://en.wikipedia.org/wiki/Solar_eclipse_of_August_12,_2026'], ['Winter Olympics', 'https://en.wikipedia.org/wiki/2026_Winter_Olympics'], ['Dune: Part Three', 'https://en.wikipedia.org/wiki/Dune:_Part_Three'], ['Harry Styles', 'https://en.wikipedia.org/wiki/Harry_Styles'], ['Giro d\'Italia', 'https://en.wikipedia.org/wiki/2026_Giro_d%27Italia'], ['Jonas Vingegaard', 'https://en.wikipedia.org/wiki/Jonas_Vingegaard']] },
  { id: 'q-pattinson', f: 'open', q: ["People joked online that AI won't take your job, but this actor/actress will. He/she was in four films in 2026. Who is it?", 'Folk jokede på nettet med, at det ikke er AI, der tager dit job, men denne skuespiller/skuespillerinde. Han/hun var med i fire film i 2026. Hvem er det?'], ans: 'Robert Pattinson', x: ['pattinson', 'rob pattinson'],
    more: ['The four films are The Drama, The Odyssey, Primetime and Dune: Part Three. In November he also got the job as James Bond. His answer to the jokes: "What am I supposed to do, say no?"', 'De fire film er The Drama, The Odyssey, Primetime og Dune: Part Three. I november fik han også jobbet som James Bond. Hans svar på vittighederne: "Hvad skal jeg gøre, sige nej?"'],
    host: 'Hint if everyone is stuck: he is also the new James Bond, and he became famous as a vampire.',
    src: [['Yahoo: his answer to the jokes', 'https://www.yahoo.com/entertainment/celebrity/articles/robert-pattinson-reacts-people-saying-133100691.html'], ['Know Your Meme', 'https://knowyourmeme.com/memes/robert-pattinson-casting-announcement-parodies-robert-pattinson-taking-jobs'], ['Wikipedia: his films', 'https://en.wikipedia.org/wiki/Robert_Pattinson_filmography']] },
];

const LOTS = [
  { id: 'tuna', art: 'tuna', cur: '$', name: ['A bluefin tuna', 'En blåfinnet tun'], desc: ['One fish. 243 kilos. Sold at the first auction of the year at the fish market in Tokyo.', 'Én fisk. 243 kilo. Solgt på årets første auktion på fiskemarkedet i Tokyo.'],
    price: 3200000, approx: true, date: '5 January 2026', more: ['A record: 510 million yen. The buyer runs a chain of sushi restaurants.', 'Rekord: 510 millioner yen. Køberen driver en kæde af sushirestauranter.'],
    src: [['CNN', 'https://edition.cnn.com/2026/01/05/travel/japan-bluefin-tuna-record-auction-intl-hnk'], ['CBS News', 'https://www.cbsnews.com/news/bluefin-tuna-record-3-2-million-tokyo-auction-massive/']], host: 'Paid in yen (¥510 million). $3.2 million is the rounded amount used by AP, CNN and CBS.' },
  { id: 'card', art: 'card', cur: '$', name: ["Logan Paul's Pokémon card", 'Logan Pauls Pokémon-kort'], desc: ['A Pikachu Illustrator card in perfect condition. The only one in the world with the top grade.', 'Et Pikachu Illustrator-kort i perfekt stand. Det eneste i verden med topkarakter.'],
    price: 16492000, date: '16 February 2026', more: ['A world record for a trading card. A diamond necklace was included.', 'Verdensrekord for et samlekort. En diamanthalskæde fulgte med.'],
    src: [['Guinness World Records', 'https://www.guinnessworldrecords.com/news/2026/2/logan-pauls-rare-pokemon-card-becomes-most-expensive-ever-sold-in-record-setting-auction'], ['CNN', 'https://www.cnn.com/2026/02/16/americas/pokemon-card-logan-paul-record-auction-intl-hnk']], host: 'Sold by Goldin. The price includes the buyer\'s premium.' },
  { id: 'trash', art: 'trash', cur: '$', name: ["Trash from Taylor Swift's wedding", 'Affald fra Taylor Swifts bryllup'], desc: ['Real street trash from outside the wedding in New York, in a small clear cube. Price for one small cube?', 'Ægte affald fra gaden uden for brylluppet i New York i en lille gennemsigtig terning. Hvad kostede én lille terning?'],
    price: 25, date: 'July 2026', more: ['The artist Justin Gignac collected it. The cubes sold out in less than a day.', 'Kunstneren Justin Gignac samlede det op. Terningerne blev udsolgt på under et døgn.'],
    src: [['Yahoo Finance', 'https://finance.yahoo.com/media-advertising/articles/taylor-swift-fans-paid-25-211500859.html'], ['¡HOLA!', 'https://www.hola.com/us/celebrities/20260711912283/taylor-swift-wedding-trash-sold-out/']], host: 'A shop price, not an auction. Teams that have just seen million-dollar lots will go far too high. Larger cubes cost $100.' },
  { id: 'trex', art: 'trex', cur: '$', name: ['Gus, a Tyrannosaurus rex', 'Gus, en Tyrannosaurus rex'], desc: ['A real T. rex skeleton, found by a rancher in South Dakota. The auction house expected 20 to 30 million.', 'Et ægte T. rex-skelet, fundet af en kvægavler i South Dakota. Auktionshuset forventede 20 til 30 millioner.'],
    price: 50100000, approx: true, date: '14 July 2026', more: ['The most expensive dinosaur ever sold at auction. Nobody knows who bought it.', 'Den dyreste dinosaur, der nogensinde er solgt på auktion. Ingen ved, hvem der købte den.'],
    src: [['ARTnews', 'https://www.artnews.com/art-news/market/sothebys-gus-t-rex-record-50-million-dinosaur-auction-1234792060/'], ['Luxurylaunches', 'https://luxurylaunches.com/auctions/the-most-expensive-item-on-2026-sothebys-list-12222026.php']], host: "Sotheby's New York. Includes fees; the hammer price was $43 million." },
  { id: 'eyes', art: 'eyes', cur: '$', name: ['171 glass eyes', '171 glasøjne'], desc: ['A wooden drawer full of brown glass eyes, about 100 years old. They are all looking at you.', 'En træskuffe fuld af brune glasøjne, cirka 100 år gamle. De kigger alle sammen på jer.'],
    price: 2640, date: '1 October 2026', more: ['About 15 dollars for each eye.', 'Cirka 15 dollars per øje.'],
    src: [['Potter & Potter', 'https://auction.potterauctions.com/auctions/potter-potter/weird-tales-ufos-curiosities-and-tattoos-23647'], ['PYMNTS', 'https://www.pymnts.com/pymnts-features/the-weekender/2026/online-auctions-put-a-price-on-strange/']], host: 'Potter & Potter, "Weird Tales!" sale, Chicago. Includes the buyer\'s premium. Estimate $1,000 to $2,000.' },
  { id: 'teapot', art: 'teapot', cur: '£', name: ['A broken teapot', 'En ødelagt tepotte'], desc: ['The lid is damaged and the spout fell off before the auction. The auction house expected 60 to 100 pounds.', 'Låget er beskadiget, og tuden faldt af før auktionen. Auktionshuset forventede 60 til 100 pund.'],
    price: 18200, date: '4 December 2026', more: ['It is from the 1760s and has a rare protest text: "No Stamp Act".', 'Den er fra 1760\'erne og har en sjælden protesttekst: "No Stamp Act".'],
    src: [['Just Collecting', 'https://news.justcollecting.com/top-10-auction-surprises-of-2026-lots-that-sold-for-more-than-ten-times-their-estimate/'], ['inkl', 'https://www.inkl.com/news/a-damaged-teapot-estimated-at-ps60-to-ps100-sold-for-ps18-200-after-its-rare-no-stamp-act-slogan']], host: "Ewbank's, England. The lot also included two small Derby porcelain figures." },
  { id: 'guitar', art: 'guitar', cur: '$', name: ['The Black Strat', 'The Black Strat'], desc: ["David Gilmour's electric guitar from Pink Floyd. Experts expected 2 to 4 million.", 'David Gilmours elguitar fra Pink Floyd. Eksperterne forventede 2 til 4 millioner.'],
    price: 14550000, approx: true, date: '12 March 2026', more: ['The most expensive guitar ever sold at auction. The bidding took 21 minutes.', 'Den dyreste guitar, der nogensinde er solgt på auktion. Budkrigen varede 21 minutter.'],
    src: [['Rolling Stone', 'https://www.rollingstone.com/music/music-news/david-gilmour-black-strat-sells-14-million-auction-1235529794/'], ['CBC', 'https://www.cbc.ca/news/entertainment/auction-christies-black-strat-9.7127706']], host: "Christie's New York, Jim Irsay collection." },
  { id: 'cushion', art: 'cushion', cur: '£', name: ['A seat cushion from a Titanic lifeboat', 'En siddehynde fra en redningsbåd på Titanic'], desc: ['Old, flat and not very comfortable. Bought by the owners of two Titanic museums.', 'Gammel, flad og ikke særlig behagelig. Købt af ejerne af to Titanic-museer.'],
    price: 390000, date: '18 April 2026', more: ['A life jacket from the Titanic sold for 670,000 pounds on the same day.', 'En redningsvest fra Titanic blev solgt for 670.000 pund samme dag.'],
    src: [['OPB / AP', 'https://www.opb.org/article/2026/04/19/life-jacket-worn-by-a-passenger-who-survived-the-titanic-auctioned-off-for-over-dollar900000/'], ['Boston.com / AP', 'https://www.boston.com/culture/entertainment/2026/04/19/life-jacket-worn-by-passenger-who-survived-titanic-auctioned-off-for-over-900000/']], host: 'Henry Aldridge & Son, Devizes, England. About $527,000.' },
  { id: 'jacket', art: 'jacket', cur: '$', name: ["Michael Jackson's Thriller jacket", 'Michael Jacksons Thriller-jakke'], desc: ['The red jacket from the 1983 music video. It cost 1.8 million the last time, in 2011.', 'Den røde jakke fra musikvideoen fra 1983. Den kostede 1,8 millioner sidste gang, i 2011.'],
    price: 13300000, approx: true, date: '7 December 2026', more: ['More than seven times the 2011 price. It was sold in Abu Dhabi.', 'Mere end syv gange så meget som i 2011. Den blev solgt i Abu Dhabi.'],
    src: [['WISH-TV / CNN', 'https://www.wishtv.com/news/entertainment-news/michael-jacksons-thriller-jacket-sells-for-13-3-million-smashes-auction-record/'], ['Newser', 'https://www.newser.com/story/401271/sale-of-michael-jacksons-thriller-jacket-breaks-record.html']], host: "Julien's Auctions." },
];

const MF = {
  back: 'Backwards music', ai: 'AI song challenge', mash: 'Mashup challenge',
};
/* Default Music Lab slots. The host adds the sound files. p: the parts that give points. */
const MUSIC = [
  { id: 'm1', f: 'back', demo: 'auld', warm: true, a: 'Auld Lang Syne', b: '', note: 'Built-in warm-up played by the game itself. Danish title: "Skuld gammel venskab".' },
  { id: 'm2', f: 'mash', demo: 'mash', warm: true, a: 'Jingle Bells', b: '', a2: 'Ode to Joy', b2: 'Beethoven', note: 'Built-in warm-up played by the game itself.' },
  { id: 'm3', f: 'back', a: 'End of Beginning', b: 'Djo', note: "Spotify's most-streamed song in the world in 2026." },
  { id: 'm4', f: 'back', a: 'Vil du noget?', b: 'Guldimund & Saveus', note: "Denmark's most-streamed song on Spotify in 2026." },
  { id: 'm5', f: 'back', a: 'Billie Jean', b: 'Michael Jackson', note: "Number 9 on Spotify's global list in 2026, the year of the film Michael." },
  { id: 'm6', f: 'mash', a: 'Man I Need', b: 'Olivia Dean', a2: 'Beauty And A Beat', b2: 'Justin Bieber & Nicki Minaj', note: "Both in Spotify's global top 10 in 2026." },
  { id: 'm7', f: 'mash', a: 'Lush Life', b: 'Zara Larsson', a2: 'Ham Med Guitaren', b2: 'Christopher', note: 'Lush Life came back on TikTok in 2026. Ham Med Guitaren was number 3 in Denmark on Spotify.' },
  { id: 'm8', f: 'ai', a: '', b: '', note: '' }, { id: 'm9', f: 'ai', a: '', b: '', note: '' }, { id: 'm10', f: 'ai', a: '', b: '', note: '' },
];
