/* ---------- A made-up year, so people can see a building that is lived in ---------- */
function lived() {
  const s = blank(),
    end = '2027-06-18';
  s.met = 999;
  s.house = 'The Lantern';
  s.name = mine?.name || 'Sam';
  s.sound = S.sound;
  let r = 41;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 9; i++) rnd();
  s.habits = ['Walk 20 minutes', 'Read a few pages', 'Cook at home', 'In bed by 11'].map((n, i) => ({
    id: 'h' + i,
    n,
  }));
  for (let k = '2027-01-01', i = 0; k <= end; k = shift(k, 1), i++) {
    const slump = i > 38 && i < 52 ? 0.25 : 1,
      d = emptyDay();
    s.habits.forEach((h, j) => {
      if (rnd() < [0.68, 0.5, 0.55, 0.42][j] * slump && (k < end || j === 1)) d.hab[h.id] = 1;
    });
    d.w = 4 + Math.floor((i * 7) % 5);
    d.sl = 5.5 + ((i * 5) % 7) / 2;
    d.mo = 2 + ((i * 3) % 4);
    s.days[k] = d;
  }
  const t = s.days[end];
  t.en = 72;
  t.w = 5;
  t.sl = 7.5;
  t.mo = 4;
  t.top = [
    { t: 'Send the apartment papers', d: true },
    { t: 'Call the dentist back', d: false },
    { t: 'Water the plants', d: false },
  ];
  t.ev = [
    ['Gym with Theo', 420, 60, 1],
    ['Team catch-up', 570, 45, 1],
    ['Lunch outside', 750, 45, 0],
    ['Finish the slides', 840, 120, 0],
    ['Pick up groceries', 1050, 45, 0],
    ["Dinner at Maya's", 1140, 120, 0],
  ].map((e, i) => ({ id: 'e' + i, t: e[0], h: e[1], len: e[2], d: !!e[3] }));
  s.dump = ['Birthday present for Dad', 'Look up train times', 'Cancel the free trial', 'New running shoes?'].map(
    (t, i) => ({ id: 'n' + i, t }),
  );
  const G = (n, o) => ({
    id: 'g' + s.goals.length,
    n,
    type: 'num',
    from: 0,
    now: 0,
    to: 0,
    unit: '',
    why: '',
    act: '',
    feel: 'stretch',
    on: '2027-01-01',
    by: '2027-12-31',
    seen: '2027-06-16',
    steps: [],
    ...o,
  });
  s.goals.push(
    G('Read 24 books', {
      now: 13,
      to: 24,
      unit: 'books',
      why: 'I want my evenings back from my phone',
      act: 'Read on the train, not the news',
    }),
  );
  s.goals.push(
    G('Walk 600 miles', {
      now: 254,
      to: 600,
      unit: 'miles',
      why: 'It clears my head',
      act: 'Walk home from work on Tuesday',
    }),
  );
  s.goals.push(
    G('A week in Portugal', {
      type: 'steps',
      by: '2027-09-18',
      why: 'We have talked about it for years',
      act: 'Message Maya about dates off',
      steps: [
        'Pick the dates',
        'Renew the passport',
        'Book the flights',
        'Find a place to stay',
        'Learn ten phrases',
        'Go',
      ].map((t, i) => ({ id: 's' + i, t, d: i < 3 })),
    }),
  );
  s.money = { budget: 2400, tank: { name: 'A week in Portugal', goal: 2500 }, log: [] };
  const L = (d, k, a, t, c = 4) => s.money.log.push({ id: 'm' + s.money.log.length, d, k, a, t, c });
  for (let m = 1; m < 6; m++) L(`2027-0${m}-25`, 'save', 250, 'Monthly savings');
  L('2027-06-01', 'out', 1150, 'Rent', 0);
  L('2027-06-01', 'in', 3600, 'Paycheck');
  L('2027-06-03', 'out', 86.4, 'Groceries', 1);
  L('2027-06-05', 'out', 42, 'Concert ticket', 3);
  L('2027-06-08', 'out', 60, 'Train pass', 2);
  L('2027-06-10', 'out', 74.15, 'Groceries', 1);
  L('2027-06-12', 'save', 180, 'Sold the old bike');
  L('2027-06-13', 'out', 38.5, 'Pizza night', 1);
  L('2027-06-16', 'out', 29, 'Haircut', 4);
  L('2027-06-17', 'out', 12, 'Lunch', 1);
  s.wins = [
    ['01-03', 'Went for a walk in the rain anyway'],
    ['01-12', 'Said no and nothing bad happened'],
    ['01-26', 'First book of the year, done'],
    ['02-06', 'Cooked for six people'],
    ['02-27', 'Back to it after two slow weeks'],
    ['03-05', 'Fixed the kitchen faucet myself'],
    ['03-14', 'Called Grandma for an hour'],
    ['03-29', 'Ran five kilometers without stopping'],
    ['04-09', 'Asked for the raise'],
    ['04-17', 'Got the raise'],
    ['05-02', 'Whole Sunday with my phone off'],
    ['05-15', 'Booked the flights'],
    ['05-28', 'A stranger loved my jacket'],
    ['06-04', 'Halfway through my book list'],
    ['06-14', 'Finished the scary form'],
  ].map((w, i) => ({ id: 'w' + i, d: '2027-' + w[0], t: w[1] }));
  s.dreams = [
    ['Wake up by the sea in Portugal', 0, 0],
    ['See the northern lights', 2, 0],
    ['Hike above the clouds', 1, 1],
    ['Learn a whole song on guitar', 4, 0],
    ['Run a 10K without stopping', 5, 0],
    ['Grow a garden on the balcony', 6, 1],
    ['Float over the fields', 3, 0],
  ].map(([t, art, d], i) => ({ id: 'd' + i, t, art, d: !!d }));
  return s;
}
