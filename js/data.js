/* Skagen Smackdown 2026: all questions, answers and sources.
   Questions and answers are pairs: [English, Danish]. Only the English is shown. Top 10 lists are English only. Names and all other text are plain English strings.
   Facts were checked against the listed sources on 28 and 29 December 2026. */
/* how: the one line shown to the audience. rules: the full rules, shown on the host screen. */
/* The players in the team draw. Can also be changed on the draw page itself (Edit names). */
const PLAYERS = ['Lisa', 'Bøgh', 'Dani', 'Rodriquez', 'Rame', 'Barup', 'Trine', 'Gavl', 'Smutte'];
const CATS = {
  ten:   { name: "2026's TOP 10's", how: 'Give one answer at a time. Three mistakes and you are out.',
    rules: ['Spin the wheel: it draws which team starts which list.', 'Pick a list. Give one answer at a time.',
            'Correct: 1 point and you go again. Wrong: you lose a life and the next team takes over.',
            'Each team has 3 lives.'] },
  quiz:  { name: 'THE 2026 QUIZ', how: 'All teams answer every question.',
    rules: ['All teams answer every question, on their phone or on paper. Keep it secret.',
            'Every team with the right answer gets 1 point.',
            'Put it in order: 1 point for each event in the right place.'] },
  price: { name: '2026 AUCTIONS', how: 'Guess in kroner or pounds. Get closest without going over.',
    rules: ['All teams guess the price in secret.',
            'Closest without going over: 1 point.',
            'If everyone is too high, the closest gets the point.'] },
  music: { hide: true, name: 'MUSIC LAB', how: 'Listen and write down the song and the artist.',
    rules: ['Pick a sound. Listen. All teams write down their answer.',
            '1 point for each song and 1 point for each artist.',
            'All teams can score on every sound.'] },
};
/* The categories in the game. Take out `hide: true` above to bring one back. */
const SHOWN = Object.entries(CATS).filter(([, c]) => !c.hide);

const SRC = {
  numbers: ['The Numbers', 'https://www.the-numbers.com/box-office-records/worldwide/all-movies/cumulative/released-in-2026'],
  jagran: ['Daily Jagran', 'https://www.thedailyjagran.com/entertainment/news/highest-grossing-international-movies-of-2026-spiderman-brand-new-day-to-the-odyssey-films-that-ruled-the-worldwide-box-office-10341415'],
  screenrant: ['Screen Rant', 'https://screenrant.com/domestic-box-office-chart-report-dune-part-three-avengers-doomsday-jumanji-open-world/'],
  spotify: ['Spotify Newsroom', 'https://newsroom.spotify.com/2026-12-02/2026-wrapped-top-artists-songs-albums-podcasts-audiobooks/'],
};

/* a: accepted answer; x: other spellings that also count */
const TENABLE = [
  { id: 'artists', q: 'Top 10 artists on Spotify',
    note: 'Spotify Wrapped 2026, global list',
    items: [
      { a: 'Bad Bunny' }, { a: 'Drake' }, { a: 'Taylor Swift', x: ['taylor'] }, { a: 'The Weeknd', x: ['weeknd', 'the weekend', 'weekend'] }, { a: 'BTS' },
      { a: 'Justin Bieber', x: ['bieber'] }, { a: 'Bruno Mars' }, { a: 'Ariana Grande', x: ['ariana'] }, { a: 'Arijit Singh', x: ['arijit'] }, { a: 'Michael Jackson' },
    ], src: [SRC.spotify, ['Variety', 'https://variety.com/2026/music/news/spotify-wrapped-2026-bad-bunny-global-top-artist-fifth-time-1236962808/']],
    host: 'Bad Bunny was number 1 for a record fifth time, with more than 19.5 billion streams.' },
  { id: 'smallest', q: 'Top 10 smallest World Cup nations by population',
    note: 'Number 1 is the smallest',
    items: [
      { a: 'Curaçao', x: ['curacao'], d: '158,000' }, { a: 'Cape Verde', x: ['kap verde', 'cabo verde', 'kapverde', 'kap verde øerne', 'de kapverdiske øer'], d: '491,000' },
      { a: 'Qatar', d: '3.37M' }, { a: 'Bosnia & Herzegovina', x: ['bosnien', 'bosnia', 'bosnien hercegovina', 'bosnien og hercegovina', 'bosnien and hercegovina', 'bosnien herzegovina', 'bosnien og herzegovina', 'bosnia and herzegovina'], d: '3.40M' },
      { a: 'Uruguay', d: '3.48M' }, { a: 'Croatia', x: ['kroatien'], d: '3.87M' }, { a: 'Panama', d: '4.06M' },
      { a: 'New Zealand', d: '5.37M' }, { a: 'Scotland', x: ['skotland'], d: '5.55M' }, { a: 'Norway', x: ['norge'], d: '5.65M' },
    ], src: [['Wikipedia: population by country, latest national figures', 'https://en.wikipedia.org/wiki/List_of_countries_and_dependencies_by_population'], ['Scotland, mid-2025', 'https://www.nrscotland.gov.uk/publications/mid-2025-population-estimates/'], ['All 48 teams', 'https://blog.wego.com/full-fifa-world-cup-48-teams-list/']],
    host: 'Number 11 is Paraguay (6.1 million). Qatar and Bosnia are very close, and Yahoo Sports puts Bosnia just below Qatar. The ten countries are the same either way. Denmark did not qualify.' },
  { id: 'films', q: 'Top 10 biggest films at the box office',
    note: 'Worldwide box office, late December 2026',
    items: [
      { a: 'Spider-Man: Brand New Day', x: ['spider man', 'spiderman', 'brand new day', 'edderkoppemanden'], d: '$2.54B' },
      { a: 'The Odyssey', x: ['odyssey', 'odysseen', 'oddysey', 'oddyssey', 'odysey'], d: '$1.81B' },
      { a: 'Avengers: Doomsday', x: ['avengers', 'doomsday'], d: '$1.64B' },
      { a: 'Toy Story 5', x: ['toy story'], d: '$1.15B' },
      { a: 'Michael', x: ['michael jackson', 'michael jackson film'], d: '$1.03B' },
      { a: 'The Super Mario Galaxy Movie', x: ['super mario', 'mario', 'super mario galaxy', 'mario galaxy', 'super mario movie'], d: '$1.01B' },
      { a: 'The Devil Wears Prada 2', x: ['devil wears prada', 'djævlen går i prada', 'djævlen går i prada 2', 'prada', 'prada 2'], d: '$693M' },
      { a: 'Project Hail Mary', x: ['hail mary'], d: '$689M' },
      { a: 'Pegasus 3', x: ['pegasus'], d: '$662M' },
      { a: 'The Hunger Games: Sunrise on the Reaping', x: ['hunger games', 'the hunger games', 'sunrise on the reaping'], d: '$599M' },
    ], src: [SRC.numbers, SRC.jagran, SRC.screenrant],
    host: 'Pegasus 3 is a Chinese film and very hard: feel free to give a hint. Totals still move a little, the order does not. Avengers and Dune 3 were still in cinemas; Dune 3 was at about $349M, so it is not on the list.' },
];

const QUIZ = [
  /* Mixed topics. The different ones break it up: map 4, photo 6, map 8, order 12, map 14. f: 'map' has the right country codes, star (the most unusual one, 3 points) and the part of the world the TV shows (west, south, east, north) */
  { id: 'q-teams', f: 'mc', q: ['The 2026 World Cup had more teams than ever before. How many teams played?', 'VM i fodbold 2026 havde flere hold end nogensinde før. Hvor mange hold var med?'], o: ['36', '40', '48', '64'], c: 2,
    more: ['There were 32 teams at every World Cup from 1998 to 2022.', 'Der var 32 hold ved alle VM fra 1998 til 2022.'],
    src: [['Wikipedia: 2026 World Cup', 'https://en.wikipedia.org/wiki/2026_FIFA_World_Cup']] },
  { id: 'q-artemis', f: 'open', q: ['Which NASA mission flew four astronauts around the Moon in April 2026, farther from Earth than anyone had been before?', 'Hvilken NASA-mission fløj fire astronauter rundt om Månen i april 2026, længere væk fra Jorden end nogen før dem?'], ans: 'Artemis II', x: ['artemis 2', 'artemis two', 'artemis to', 'artemis2', 'artemisii', 'artemis ll', 'artemis i i', 'artemis 2 mission', 'artemis ii mission', 'artimis 2', 'artimis ii', 'artemes 2', 'artemes ii', 'artemus 2', 'artemus ii', 'atemis 2', 'atemis ii', 'nasa artemis 2', 'nasa artemis ii', 'artemis 2 missionen', 'artemis ii missionen', 'artemis nummer 2'], exact: true,
    more: ['They were 406,771 km from Earth. The old record was from Apollo 13 in 1970.', 'De var 406.771 km fra Jorden. Den gamle rekord var fra Apollo 13 i 1970.'],
    host: 'If a team only says "Artemis", you decide: click Wrong to change it to Correct.',
    src: [['FAI', 'https://www.fai.org/news/artemis-ii-benchmark-space-record'], ['CBS News', 'https://www.cbsnews.com/live-updates/artemis-ii-splashdown-return/'], ['Wikipedia', 'https://en.wikipedia.org/wiki/Artemis_II']] },
  { id: 'q-gta', f: 'mc', q: ['After 13 years of waiting, the most hyped game ever, GTA 6, finally came out. About how many days off were taken in the UK to play it?', 'Efter 13 års ventetid kom det mest hypede spil nogensinde, GTA 6, endelig ud. Cirka hvor mange fridage blev der taget i Storbritannien for at spille det?'], o: ['9,000', '31,000', '83,000', '250,000'], c: 2,
    more: ['One person booked two whole weeks. In Denmark, the building company Andersen & Heegaard told its 650 workers to take the day off, so they would not call in sick. About 20 of them did.', 'En enkelt person bookede to hele uger. I Danmark opfordrede entreprenørfirmaet Andersen & Heegaard sine 650 ansatte til at tage fri, så de ikke meldte sig syge. Omkring 20 gjorde det.'],
    host: 'This is booked days, not people, for November and December. It is an estimate by the HR company BrightHR, based on data from 1.2 million UK workers.',
    src: [['NME', 'https://www.nme.com/news/gaming-news/grand-theft-auto-6-launch-holiday-uk-workforce-days-3975561'], ['Personnel Today', 'https://www.personneltoday.com/hr/grand-theft-auto-annual-leave-requests-gta-vi/'], ['DR: the Danish company', 'https://www.dr.dk/nyheder/indland/dansk-virksomhed-opfordrer-ansatte-til-tage-fri-og-spille-gta-de-har-dog-et-oenske']] },
  { id: 'q-gold', f: 'map', star: 'BR', focus: [-170, -50, 178, 78], right: ['NO', 'US', 'NL', 'IT', 'DE', 'FR', 'SE', 'CH', 'AT', 'JP', 'CA', 'CN', 'KR', 'AU', 'GB', 'CZ', 'SI', 'ES', 'BR', 'KZ'],
    q: ['Find a country that won a gold medal at the 2026 Winter Olympics!', 'Find et land, der vandt en guldmedalje ved vinter-OL i 2026!'], ans: ['20 countries won gold. Brazil was the most unusual: 3 points!', '20 lande vandt guld. Brasilien var det mest usædvanlige: 3 point!'],
    more: ['Lucas Pinheiro Braathen won the giant slalom in skiing for Brazil. It was the first Winter Olympics medal ever for a tropical country. Norway won the most: 18 gold medals. Denmark won one silver medal.', 'Lucas Pinheiro Braathen vandt storslalom på ski for Brasilien. Det var den første medalje ved et vinter-OL nogensinde til et tropisk land. Norge vandt flest: 18 guldmedaljer. Danmark vandt en enkelt sølvmedalje.'],
    host: 'Brazil gives 3 points, all the others give 1. Do not say which country it is before the reveal. Gold: Norway 18, United States 12, Netherlands 10, Italy 10, Germany 8, France 8, Sweden 8, Switzerland 6, Austria 5, Japan 5, Canada 5, China 5, South Korea 3, Australia 3, Great Britain 3, Czechia 2, Slovenia 2, Spain 1, Brazil 1, Kazakhstan 1. Finland and Poland won no gold.',
    src: [['Wikipedia: Brazil', 'https://en.wikipedia.org/wiki/Brazil_at_the_2026_Winter_Olympics'], ['Wikipedia: medal table', 'https://en.wikipedia.org/wiki/2026_Winter_Olympics_medal_table']] },
  { id: 'q-church', f: 'open', q: ['With the completion of the central spire in February 2026, what church became the tallest in the world?', 'Hvilken kirke blev verdens højeste, da det centrale spir stod færdigt i februar 2026?'], ans: 'Sagrada Família', x: ['sagrada', 'la sagrada familia', 'sagrada familia barcelona', 'basilica de la sagrada familia', 'familia sagrada', 'sagrada familia kirken', 'sagrada familia i barcelona', 'den hellige familie', 'den hellige families kirke', 'holy family'],
    more: ['It is in Barcelona and is 172.5 metres tall. They started building it in 1882, and it is still not finished.', 'Den ligger i Barcelona og er 172,5 meter høj. Byggeriet begyndte i 1882, og den er stadig ikke færdig.'],
    host: 'It passed the old record holder, Ulm Minster in Germany (161.5 metres), on 30 October 2025. The spire reached its full height on 20 February 2026.',
    src: [['Wikipedia: Sagrada Família', 'https://en.wikipedia.org/wiki/Sagrada_Fam%C3%ADlia'], ['Wikipedia: tallest churches', 'https://en.wikipedia.org/wiki/List_of_tallest_church_buildings']] },
  { id: 'q-lokke', f: 'month', m: 0, art: 'lokke', q: ['Which month was this photo taken?', 'I hvilken måned blev billedet taget?'], ans: ['January', 'Januar'],
    more: ['It was 14 January. Lars Løkke had just talked about Greenland with JD Vance and Marco Rubio at the White House. He also gave a cigarette to Greenland\'s foreign minister, Vivian Motzfeldt. Løkke later said that he was just freezing and ran to get his coat.', 'Det var den 14. januar. Lars Løkke havde lige talt om Grønland med JD Vance og Marco Rubio i Det Hvide Hus. Han gav også en cigaret til Grønlands udenrigsminister, Vivian Motzfeldt. Løkke sagde senere, at han bare frøs og løb efter sin frakke.'],
    host: 'Say this first: the closest month wins. The team or teams closest to January get 1 point. If two teams are equally close, both get the point. Trump was not at the meeting. The final deal was signed on 22 September in New York by Trump, Mette Frederiksen and Jens-Frederik Nielsen.',
    src: [['RTÉ', 'https://www.rte.ie/news/world/2026/0114/1552991-greenland-us-denmark'], ['Kristeligt Dagblad: the cigarette', 'https://www.kristeligt-dagblad.dk/danmark/loekke-og-motzfeldt-tog-en-cigaret-efter-groenland-moede-i-usa'], ['DR: the cigarette pictures', 'https://www.dr.dk/nyheder/indland/groenland/se-de-historiske-billeder-fra-moedet-mellem-usa-groenland-og-danmark'], ['Wikipedia: the deal', 'https://en.wikipedia.org/wiki/2026_US%E2%80%93Denmark%E2%80%93Greenland_agreement']] },
  { id: 'q-nolan', f: 'open', q: ['This year, a famous old story by Homer came to the big screen. Who directed the film?', 'I år kom en berømt gammel historie af Homer op på det store lærred. Hvem har instrueret filmen?'], ans: 'Christopher Nolan', x: ['nolan', 'chris nolan', 'christoffer nolan', 'kristoffer nolan'],
    more: ['The film is The Odyssey. It was the first feature film shot only with IMAX 70 mm film cameras, and it is Nolan\'s biggest hit ever, with more than 1.8 billion dollars.', 'Filmen er The Odyssey. Det var den første spillefilm, der kun er optaget med IMAX 70 mm-filmkameraer, og den er Nolans største succes nogensinde med over 1,8 milliarder dollars.'],
    host: 'Nolan also produced the film, together with his wife Emma Thomas.',
    src: [['Wikipedia: The Odyssey', 'https://en.wikipedia.org/wiki/The_Odyssey_(2026_film)']] },
  { id: 'q-formula', f: 'map', star: 'MY', focus: [35, -8, 150, 52], right: ['CN', 'JP', 'AZ', 'MY', 'SG', 'QA', 'AE'],
    q: ['Name an Asian country that hosted a Formula 1 Grand Prix in 2026', 'Nævn et asiatisk land, der var vært for et Formel 1-grandprix i 2026'], ans: ['7 countries. Malaysia was the most unusual: 3 points!', '7 lande. Malaysia var det mest usædvanlige: 3 point!'],
    more: ['The Bahrain Grand Prix was moved to Malaysia because of the war in Iran. It was the first Formula 1 race in Malaysia since 2017. The race in Saudi Arabia was cancelled.', 'Bahrains grandprix blev flyttet til Malaysia på grund af krigen i Iran. Det var det første Formel 1-løb i Malaysia siden 2017. Løbet i Saudi-Arabien blev aflyst.'],
    host: 'Right: China, Japan, Azerbaijan, Singapore, Qatar, United Arab Emirates and Malaysia. Malaysia gives 3 points, the others give 1. Do not say which country it is before the reveal. Bahrain is wrong: its race was held at Sepang in Malaysia on 4 October. Saudi Arabia is wrong: the race was cancelled. Azerbaijan lies between Europe and Asia and counts as right here.',
    src: [['Wikipedia: the season', 'https://en.wikipedia.org/wiki/2026_Formula_One_World_Championship'], ['Wikipedia: Bahrain Grand Prix in Malaysia', 'https://en.wikipedia.org/wiki/2026_Bahrain_Grand_Prix_in_Malaysia'], ['Wikipedia: Saudi Arabia, cancelled', 'https://en.wikipedia.org/wiki/2026_Saudi_Arabian_Grand_Prix']] },
  { id: 'q-usa', f: 'mc', q: ['Trump promised no new wars before he was elected. How many countries did the US military attack in 2026? Attacks on single people count too.', 'Trump lovede ingen nye krige, før han blev valgt. Hvor mange lande angreb USA\'s militær i 2026? Angreb på enkelte personer tæller også.'], o: ['2', '5', '8', '11'], c: 2,
    more: ['Venezuela, Syria, Iran, Ecuador, Iraq, Nigeria, Somalia and Cuba.', 'Venezuela, Syrien, Iran, Ecuador, Irak, Nigeria, Somalia og Cuba.'],
    host: 'Example of an attack on a single person: the capture of Maduro in Venezuela in January. Counted up to 28 December, when Cuba was hit. Some attacks were made together with the local government, for example in Nigeria and Ecuador. Yemen is not included: those attacks were in 2025. Check the news on 31 December in case the number has changed.',
    src: [['Military.com: 8 countries in 2026', 'https://www.military.com/trump-ordered-strikes-in-8-countries-in-2026-more-than-obamas-peak-of-7'], ['The Diplomatic Insight', 'https://thediplomaticinsight.com/us-military-strikes-span-eight-countries-in-2026/'], ['CNN: the promise', 'https://www.cnn.com/2026/06/08/politics/fact-check-trump-new-wars'], ['Snopes: the promise', 'https://www.snopes.com/fact-check/trump-no-new-wars/']] },
  { id: 'q-final', f: 'mc', q: ['Spain won the World Cup final 1-0 against Argentina. Who scored the goal?', 'Spanien vandt VM-finalen 1-0 over Argentina. Hvem scorede målet?'], o: ['Lamine Yamal', 'Ferran Torres', 'Rodri', 'Pedri'], c: 1,
    more: ['Ferran Torres scored in extra time, in the 106th minute, on 19 July.', 'Ferran Torres scorede i forlænget spilletid, i det 106. minut, den 19. juli.'],
    src: [['Match Highlights', 'https://matchhighlights.live/blog/who-won-2026-world-cup-results-golden-boot/'], ['Sky Sports', 'https://www.skysports.com/football/news/13481245/world-cup-2026-fixture-schedule-and-uk-kick-off-times-day-by-day-breakdown-of-all-104-matches-including-england']] },
  { id: 'q-huang', f: 'open', q: ['Which businessman, known for his leather jackets, was at the centre of a world-famous scandal in 2026?', 'Hvilken forretningsmand, kendt for sine læderjakker, var midtpunkt i en verdenskendt skandale i 2026?'], ans: 'Jensen Huang', x: ['jensen', 'huang', 'jenson huang', 'jensen wang'],
    more: ['The boss of Nvidia. He resigned in November after news of an affair, but got his job back 11 days later. In July, one of his leather jackets sold for 960,000 dollars.', 'Chefen for Nvidia. Han trak sig i november efter historier om en affære, men fik jobbet tilbage 11 dage senere. I juli blev en af hans læderjakker solgt for 960.000 dollars.'],
    host: '"The boss of Nvidia" is not enough: ask for the name. If all teams are stuck, give the hint "He runs Nvidia". The resignation was announced on 12 November and he was back on 23 November. The spy stories in the news are not proven.',
    src: [['CNBC: back as CEO', 'https://www.cnbc.com/2026/12/21/nvidia-jensen-huang-holiday-letter-employees-trust.html'], ['Al Jazeera: Senate hearing', 'https://www.aljazeera.com/news/2026/12/3/nvidia-ceo-jensen-huang-testifies-before-us-senate-key-takeaways'], ['Wikipedia: the scandal', 'https://en.wikipedia.org/wiki/Jensen_Huang_scandal'], ['CNBC: the jacket', 'https://www.cnbc.com/2026/07/17/leather-jacket-worn-by-nvidia-ceo-goes-for-just-under-1-million-at-sothebys-auction-.html']] },
  { id: 'q-order', f: 'order', q: ['Put these 2026 events in order, first to last', 'Sæt disse begivenheder fra 2026 i rækkefølge, fra først til sidst'],
    ev: [ // in the correct order; "s" is the shuffled position on screen
      { t: ["Denmark wins the men's European handball title", 'Danmark vinder EM i håndbold for herrer'], d: '1 February', s: 3 },
      { t: ['Denmark votes in the general election', 'Danmark stemmer til folketingsvalget'], d: '24 March', s: 5 },
      { t: ['Taylor Swift and Travis Kelce get married', 'Taylor Swift og Travis Kelce bliver gift'], d: '3 July', s: 0 },
      { t: ['The World Cup final', 'VM-finalen i fodbold'], d: '19 July', s: 2 },
      { t: ['Felix is born', 'Felix bliver født'], d: 'October', s: 4 },
      { t: ['GTA 6 comes out', 'GTA 6 udkommer'], d: '19 November', s: 1 } ],
    more: ['1 point for each event in the right place.', '1 point for hver begivenhed på den rigtige plads.'],
    src: [['DR: EM-guld', 'https://www.dr.dk/nyheder/indland/danmarks-em-forbandelse-er-brudt'], ['House of Commons Library: Danish election', 'https://commonslibrary.parliament.uk/research-briefings/cbp-10847/'], ['CBS News: wedding', 'https://www.cbsnews.com/news/taylor-swift-travis-kelce-wedding-day-madison-square-garden-nyc/'], ['Take-Two: GTA 6', 'https://www.take2games.com/ir/news/grand-theft-auto-vi-shatters-entertainment-box-office-records']] },
  { id: 'q-pattinson', f: 'open', q: ["People joked online that AI won't take your job, but this actor/actress will. He/she was in four films in 2026. Who is it?", 'Folk jokede på nettet med, at det ikke er AI, der tager dit job, men denne skuespiller/skuespillerinde. Han/hun var med i fire film i 2026. Hvem er det?'], ans: 'Robert Pattinson', x: ['pattinson', 'rob pattinson'],
    more: ['The four films are The Drama, The Odyssey, Primetime and Dune: Part Three. In November he also got the job as James Bond. His answer to the jokes: "What am I supposed to do, say no?"', 'De fire film er The Drama, The Odyssey, Primetime og Dune: Part Three. I november fik han også jobbet som James Bond. Hans svar på vittighederne: "Hvad skal jeg gøre, sige nej?"'],
    host: 'Hint if everyone is stuck: he is also the new James Bond, and he became famous as a vampire.',
    src: [['Yahoo: his answer to the jokes', 'https://www.yahoo.com/entertainment/celebrity/articles/robert-pattinson-reacts-people-saying-133100691.html'], ['Know Your Meme', 'https://knowyourmeme.com/memes/robert-pattinson-casting-announcement-parodies-robert-pattinson-taking-jobs'], ['Wikipedia: his films', 'https://en.wikipedia.org/wiki/Robert_Pattinson_filmography']] },
  { id: 'q-eclipse', f: 'map', star: 'RU', focus: [-60, 34, 125, 80], right: ['GL', 'IS', 'ES', 'PT', 'RU'],
    q: ['Name a country or territory that experienced a total solar eclipse on 12 August 2026', 'Nævn et land eller territorium, hvor man oplevede en total solformørkelse den 12. august 2026'], ans: ['Greenland, Iceland, Spain, Portugal and Russia. Russia was the most unusual: 3 points!', 'Grønland, Island, Spanien, Portugal og Rusland. Rusland var det mest usædvanlige: 3 point!'],
    more: ['It started in the far north of Siberia in Russia. The longest darkness was close to Iceland: 2 minutes and 18 seconds. In Portugal, only a tiny corner in the northeast went completely dark.', 'Den begyndte helt mod nord i Sibirien i Rusland. Det længste mørke var tæt på Island: 2 minutter og 18 sekunder. I Portugal var det kun et lille hjørne mod nordøst, der blev helt mørkt.'],
    host: 'Russia gives 3 points, the others give 1. Do not say which country it is before the reveal. Many countries, also Denmark and the United Kingdom, only saw a partial eclipse: that is wrong here. If a team says Denmark because of Greenland, you decide: click Wrong to change it to Correct.',
    src: [['Wikipedia: the eclipse', 'https://en.wikipedia.org/wiki/Solar_eclipse_of_August_12,_2026']] },
];

/* info: the text behind the ? button. It is shown before the reveal, so never write a price in it. more: added there after the reveal. */
/* Teams guess in Danish kroner or British pounds. Value of one dollar and one pound in kroner, late December 2026 (dollar: Danmarks Nationalbank, 29 December). */
const CURS = ['kr. ', '£'], RATE = { 'kr. ': 1, '$': 7.01, '£': 8.94 };
const LOTS = [
  { id: 'hat', art: 'hat', cur: 'kr. ', name: ["Egon Olsen's bowler hat", 'Egon Olsens bowlerhat'], desc: ['From the film Olsen-banden ser rødt (1976). It is only the stunt hat. The auction house expected 15,000 to 25,000 kroner.', 'Fra filmen Olsen-banden ser rødt (1976). Det er kun stunt-hatten. Auktionshuset forventede 15.000 til 25.000 kroner.'],
    info: ["Egon Olsen is the boss of the Olsen Gang, Denmark's most famous film criminals. He was played by Ove Sprogøe. The hat is grey felt and has the letters NF inside, for Nordisk Film. Bruun Rasmussen sold it online on 17 December 2026, together with other costumes and props from old Danish films.", "Egon Olsen er chefen for Olsen-banden, Danmarks mest berømte filmforbrydere. Han blev spillet af Ove Sprogøe. Hatten er af grå filt og har bogstaverne NF indeni for Nordisk Film. Bruun Rasmussen solgte den online den 17. december 2026 sammen med andre kostumer og rekvisitter fra gamle danske film."],
    price: 95000, date: '17 December 2026', more: ["The buyer wants to stay secret. One of Yvonne's dresses sold for 55,000 kroner.", 'Køberen vil være anonym. En af Yvonnes kjoler blev solgt for 55.000 kroner.'],
    src: [['DR', 'https://www.dr.dk/nyheder/kultur/egon-olsens-bowlerhat-solgt-95-000-kroner'], ['Bruun Rasmussen', 'https://www.mynewsdesk.com/dk/bruun-rasmussen-kunstauktioner/pressreleases/egon-olsens-stunt-bowlerhat-solgt-for-95-punktum-000-kroner-3490366']], host: 'Bruun Rasmussen online auction. Hammer price, without fees. For the guest from the UK: Egon Olsen is the boss of the most famous gang in Danish film.' },
  { id: 'card', art: 'card', cur: '$', name: ['A Pikachu card with a trophy', 'Et Pikachu-kort med en pokal'], desc: ['The prize for third place at a Pokémon tournament in Japan in 1998. The only one in the world in perfect condition.', 'Præmien for tredjepladsen ved en Pokémon-turnering i Japan i 1998. Det eneste i verden i perfekt stand.'],
    info: ["Only the best players at the tournament won a card like this, and nobody could buy one in a shop. Pikachu is holding a bronze cup for third place. Experts gave the card 10 out of 10. The American auction house Goldin sold it in May 2026.", "Kun de bedste spillere ved turneringen vandt et kort som dette, og ingen kunne købe det i en butik. Pikachu holder en bronzepokal for tredjepladsen. Eksperter gav kortet 10 ud af 10. Det amerikanske auktionshus Goldin solgte det i maj 2026."],
    price: 1769000, date: '18 May 2026', more: ['And that was only third place. In February an even rarer Pikachu card sold for about 13 million pounds.', 'Og det var kun tredjepladsen. I februar blev et endnu sjældnere Pikachu-kort solgt for cirka 116 millioner kroner.'],
    src: [['Wargamer', 'https://www.wargamer.com/pokemon-trading-card-game/pikachu-trophy-3-psa-10'], ['Sports Illustrated', 'https://www.si.com/collectibles/another-record-pokemon-sale-pikachu-market-on-fire']], host: 'Goldin. Includes fees; the hammer price was $1.45 million. The photo shows this exact card (Trophy Pikachu Bronze, PSA 10).' },
  { id: 'trash', art: 'trash', cur: '$', name: ["Trash from Taylor Swift's wedding", 'Affald fra Taylor Swifts bryllup'], desc: ['Real street trash from outside the wedding in New York, in a small clear cube. Price for one small cube?', 'Ægte affald fra gaden uden for brylluppet i New York i en lille gennemsigtig terning. Hvad kostede én lille terning?'],
    info: ["Taylor Swift got married at Madison Square Garden in New York on 3 July 2026. The artist Justin Gignac picked up rubbish from the street outside and put it in small clear cubes. He sold them on his own website, not at an auction.", "Taylor Swift blev gift i Madison Square Garden i New York den 3. juli 2026. Kunstneren Justin Gignac samlede affald op på gaden udenfor og lagde det i små gennemsigtige terninger. Han solgte dem på sin egen hjemmeside, ikke på auktion."],
    price: 25, date: 'July 2026', more: ['The artist Justin Gignac collected it. The cubes sold out in less than a day.', 'Kunstneren Justin Gignac samlede det op. Terningerne blev udsolgt på under et døgn.'],
    src: [['Yahoo Finance', 'https://finance.yahoo.com/media-advertising/articles/taylor-swift-fans-paid-25-211500859.html'], ['¡HOLA!', 'https://www.hola.com/us/celebrities/20260711912283/taylor-swift-wedding-trash-sold-out/']], host: 'A shop price, not an auction. Teams that have just seen million-dollar lots will go far too high. Larger cubes cost $100.' },
  { id: 'dress', art: 'dress', cur: '$', name: ["Princess Diana's revenge dress", 'Prinsesse Dianas hævnkjole'], desc: ['The black dress she wore on the night Charles told TV viewers that he had been unfaithful. Experts expected up to about 235,000 pounds.', 'Den sorte kjole, hun havde på den aften, Charles fortalte på tv, at han havde været utro. Eksperterne forventede op til cirka 2,1 millioner kroner.'],
    info: ["Diana wore it to a party in London on 29 June 1994. The next day the photos were everywhere, and people called it the revenge dress. She sold it herself for charity in 1997, two months before she died. Sotheby's in New York sold it again on 9 December 2026.", "Diana havde den på til en fest i London den 29. juni 1994. Dagen efter var billederne overalt, og folk kaldte den hævnkjolen. Hun solgte den selv til fordel for velgørenhed i 1997, to måneder før hun døde. Sotheby's i New York solgte den igen den 9. december 2026."],
    price: 7200000, approx: true, date: '9 December 2026', more: ['The most expensive dress ever sold at auction. A museum in Chile bought it.', 'Den dyreste kjole, der nogensinde er solgt på auktion. Et museum i Chile købte den.'],
    src: [['CNBC', 'https://www.cnbc.com/2026/12/10/princess-diana-revenge-dress-auction-record.html'], ['NPR', 'https://www.npr.org/2026/12/10/nx-s1-6070767/princess-diana-revenge-dress-auction-sothebys']], host: "Sotheby's New York. Includes fees; the hammer price was $5.8 million." },
  { id: 'toe', art: 'toe', cur: '£', name: ["A darts legend's amputated toe", 'En dartlegendes amputerede tå'], desc: ['It belonged to Bobby George from England. He kept it in vodka behind his bar. The bidding started at 1 pound.', 'Den tilhørte Bobby George fra England. Han havde den i vodka bag sin bar. Budrunden startede ved 1 pund.'],
    info: ["Bobby George is one of the most famous darts players in Britain. The toe was painful, so doctors removed it in 1999. He put it in vodka and kept it behind the bar in his home for more than 20 years. In December 2026 he sold it in an online auction to help people with cancer.", "Bobby George er en af Storbritanniens mest kendte dartspillere. Tåen gjorde ondt, så lægerne fjernede den i 1999. Han lagde den i vodka og havde den stående bag baren i sit hjem i mere end 20 år. I december 2026 solgte han den på en onlineauktion til fordel for kræftramte."],
    price: 5000, date: '28 December 2026', more: ['The money goes to Macmillan Cancer Support. The buyer wants to show the toe to help another charity.', 'Pengene går til Macmillan Cancer Support. Køberen vil vise tåen frem for at hjælpe en anden velgørende organisation.'],
    src: [['Gazette', 'https://www.gazette-news.co.uk/news/26849354.darts-legend-bobby-georges-amputated-toe-sells-auction/'], ['Yahoo News UK', 'https://uk.news.yahoo.com/darts-legend-bobby-george-auctions-121701087.html']], host: 'Online charity auction on FanBid. Winning bid. Many headlines show the price, so do not use a photo with text.' },
  { id: 'trex', art: 'trex', cur: '$', name: ['Gus, a Tyrannosaurus rex', 'Gus, en Tyrannosaurus rex'], desc: ['A real T. rex skeleton, found by a rancher in South Dakota. The auction house expected about 16 to 24 million pounds.', 'Et ægte T. rex-skelet, fundet af en kvægavler i South Dakota. Auktionshuset forventede cirka 140 til 210 millioner kroner.'],
    info: ["A real skeleton, about 67 million years old. It is almost 12 metres long and nearly 4 metres tall. It was found in South Dakota and is named after the rancher, Gary 'Gus' Licking. Sotheby's in New York sold it on 14 July 2026 after ten minutes of bidding.", "Et ægte skelet, cirka 67 millioner år gammelt. Det er næsten 12 meter langt og knap 4 meter højt. Det blev fundet i South Dakota og er opkaldt efter kvægavleren Gary 'Gus' Licking. Sotheby's i New York solgte det den 14. juli 2026 efter ti minutters budkrig."],
    price: 50100000, approx: true, date: '14 July 2026', more: ['The most expensive dinosaur ever sold at auction. Nobody knows who bought it.', 'Den dyreste dinosaur, der nogensinde er solgt på auktion. Ingen ved, hvem der købte den.'],
    src: [['ARTnews', 'https://www.artnews.com/art-news/market/sothebys-gus-t-rex-record-50-million-dinosaur-auction-1234792060/'], ['Luxurylaunches', 'https://luxurylaunches.com/auctions/the-most-expensive-item-on-2026-sothebys-list-12222026.php']], host: "Sotheby's New York. Includes fees; the hammer price was $43 million." },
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
