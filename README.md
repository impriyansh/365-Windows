# 365 Windows

A 2027 planner drawn as an apartment building. It has 12 floors for the months and 365 windows for the days. Finish
something, and that day's window lights up.

**Try it here:** https://impriyansh.github.io/365-Windows/

![The building in the example year, with 158 windows lit](docs/building.png)

It works on phones and computers. There is no account, no sign-up and nothing to install. Not sure where to start? Press
**See a lived-in year** to look around a planner that is already full.

## What's inside

- **Home.** Your building, a greeting, today's plan and your week. New neighbors move in as more windows light up. Tap the
  view button to put cherry blossom, the sea, a lantern night or snow behind the building.
- **Today.** Three things that matter, a schedule, a place to empty your head, and a focus timer that looks like an
  elevator. Below it you can pour a glass of water, drag the moon for your sleep and tap how you feel.
- **Goals.** Five short questions turn a wish into a SMART goal, then split it into small steps with dates.
- **Dreams.** A brick wall for posters of what you want from the year, with your own photos or ours. Stamp the ones that
  come true.
- **Habits.** A string of light bulbs, one for each day. Each habit also grows a plant on the roof.
- **Money.** What you spent this month, your limit, and a savings tank on the roof that fills up.
- **Wins.** Every good thing that happens becomes a star over your building.

You can also type things the way you would say them. Try `dentist friday 3pm`, `$12 lunch` or `win: finished the report`
in the box at the top.

<p>
  <img src="docs/phone-home.png" width="260" alt="The planner's home page on a phone">
  <img src="docs/phone-today.png" width="260" alt="The Today page on a phone">
  <img src="docs/phone-goals.png" width="260" alt="The Goals page on a phone">
</p>

![The dream wall in the example year](docs/dreams.png)

## Where your data goes

Nowhere. Everything you type, and every photo you add, stays in your own browser, on your own device. That also means two things:

- Clearing your browser data erases your planner. **Settings** can save a copy, and bring it back.
- Your phone and your computer do not share a planner. Move it from one to the other with the same copy.

On a phone, the planner offers to go on your home screen the first time you open it. It then opens like an app, even without internet.

The example year is made up. It is only there to show what a full planner looks like, and it never mixes with yours.

## Run it on your computer

You need Python 3. There is nothing else to install.

```
python3 build.py
```

This makes two things: `index.html`, the whole planner in one file you can open in any browser, and `site/`, the website
version that phones can install.

To see the website version, run `npm start` and open http://localhost:8000.

## Run the tests

You need Node 22 or newer.

```
npm install
npx playwright install chromium
npm test
```

The tests open the planner in a real browser and use it like a person would: typing, ticking, dragging, copying it to
another device, going offline, and trying nine screen sizes. One of them clicks and types at
random and checks that nothing on the page stops making sense.

## How the code is laid out

```
src/page.html    the page itself
src/style.css    how everything looks
src/js/          the script, in small files that are joined in number order
src/fonts/       the two fonts and their licenses
src/app/         the icons and the files that let phones install it
build.py         joins it all into one page
test/            the tests
```

It is plain HTML, CSS and JavaScript, with no framework. The building, the neighbors and the city are all drawn in code.

## Credits

- Fonts: [Big Shoulders](https://github.com/xotypeco/big_shoulders) and
  [Instrument Sans](https://github.com/Instrument/instrument-sans), both under the SIL Open Font License.
- The idea of opening on tiles that spell 2027 came from a
  [Reel by @authenticallynana](https://www.instagram.com/reel/DhgeDUbRgxz/). The design, words, drawings and code here
  are our own.
- Made by [@build.it.with.ai](https://www.instagram.com/build.it.with.ai/).
