<img src="web/logo.png" width="96" alt="Rewrinkle logo: a head with the top lifted off and the brain's folds showing">

# Rewrinkle

**Give your brain something to do.**

**[Open it in your browser](https://erichgg.github.io/rewrinkle/play/)**, or [download it for Windows](https://github.com/erichgg/rewrinkle/releases/latest/download/Rewrinkle.zip).

Rewrinkle is a free, open source place to learn, for the browser and for Windows. It has lessons with sources you can open, real articles to read, 30 short brain games, and a 10-question test with a calculator and a sketch pad. It's for anyone who wants to keep working things out for themselves.

There's no account, no ads, and no subscription. Your progress stays on your device.

![Rewrinkle's home screen: a lesson with a photo of the Sun, today's article, a test question, today's five games, and nine subjects down the side](docs/home.jpg)

## Nine subjects, from the basics up

![The Learn screen: nine tall photos, one for each subject from math to writing](docs/learn.jpg)

Math, biology, chemistry, physics, Earth and space, geography, history, reading, and writing. Each one is laid out in five levels, from kindergarten to college, in `web/learn/subjects/`. Each unit says what you'll be able to do and what helps to know first.

Math is open from counting to calculus, with 128 skills in 34 units. Each skill starts with a worked example, then gives you fresh questions that get harder as you get them right.

The first lessons are in: stars, atoms, light, waves, cells, the inside of the Earth, tiny particles, maps, dates and timelines, whole sentences, and reading a short passage. Outside math, most units don't have lessons yet, and they go in as they pass these checks:

- Every fact has two trusted sources from different organizations (`web/learn/trusted.json`), and the lesson links to them.
- Each lesson is checked against those sources twice before it shows. The app hides any lesson with fewer.
- No teacher has reviewed them. If something's wrong, open an issue and say where the right fact comes from.

A lesson's questions come back just before you'd likely forget them.

## Articles

Most articles are from Wikipedia's Featured and Good lists, shortened, each with a picture and a link to the version it came from. They're labeled "From Wikipedia" because they're Wikipedia's words. Three more are rewritten from Wikipedia, checked the way the lessons are, and end with questions. You can highlight any of them and add notes, and both are kept in your backpack.

## Get the Windows app

1. Get [Rewrinkle.zip](https://github.com/erichgg/rewrinkle/releases/latest/download/Rewrinkle.zip).
2. Unzip it somewhere you'll keep it. Your progress is saved in the same folder.
3. Open `Rewrinkle.exe`.

It needs Windows 11, or Windows 10 with Microsoft's WebView2. The program isn't signed, so Windows may warn you the first time. You can also build it yourself, below.

## The 30 brain games

| Skill | Games |
|---|---|
| Memory | Grid recall, Steps back, Errand list, Double back, Light path, Who's who |
| Focus | Ink color, Rule switch, Middle arrow, Keep track, One glance, Number hunt |
| Math | Quick sums, Close enough, Better deal, Missing signs, Running total, Hit the number |
| Words | On the tip, Right word, Cut it down, Unscramble, Five letters, Word sprint |
| Reasoning | Next number, Finish order, The briefing, Turn it over, Finish the grid, Crack the code |

Each day it picks five, one for each skill. Every game runs from level 1 to 20 and settles where you get about two in three right.

## The 10-question test

![A practice test math question with the graphing calculator open beside it](docs/test.png)

Pick math, reading and writing, data and science, or a mix. The questions are modeled on the SAT and ACT, and none are copied from a real test. Every answer comes with the reason. There's no clock unless you turn one on.

## Does brain training work?

You'll get better at what you practice. Beyond that, a 2016 review of the research found ["little evidence to date of real-world benefits from brain training"](https://news.illinois.edu/review-finds-little-evidence-that-brain-training-games-yield-real-world-benefits/). So Rewrinkle doesn't promise to raise your IQ or fix your memory. It gives you a reason to work things out for yourself for a few minutes a day.

## Privacy

There's no account and no tracking, and it works offline. In the browser, your progress is saved in that browser, so clearing its data clears it. Settings can save a backup file, which also moves your progress to another device or into the Windows app. GitHub hosts the website, so it sees visits the way any web host does.

## Build it yourself

You need [Rust](https://rustup.rs) and Windows.

```powershell
powershell -ExecutionPolicy Bypass -File install.ps1
```

That builds `Rewrinkle.exe` and adds shortcuts to your desktop and Start menu. `npm test` runs the quick checks, and `node test/play.mjs OUT_FOLDER 4800 memory` plays every memory game in a hidden browser (run `npm install` first, with Chrome installed).

- `web/learn.js`, `web/learn/`: lessons, subjects, and what each one is based on
- `web/read/`: the articles from Wikipedia, with their credits
- `web/mind.js`: when a question comes back
- `web/games.js`: the games and their levels
- `web/banks.js`: the words and sentences the word games use
- `web/exam.js`, `web/test/`: the test and its questions
- `site.mjs`: builds the website, with `node site.mjs OUT_FOLDER`
- `web/browser.js`: the website's storage
- `app/src/`: the window, the storage, and the database, in Rust

Fixes, new questions, and corrections to lessons are welcome. Say where a fact came from.

## Credits

Some games are new versions of ideas in [Brain Workshop](https://github.com/brain-workshop/brainworkshop), [Synapse Dojo](https://github.com/sedoglia/Synapse-Dojo), and [Braincup](https://github.com/SimonSchubert/Braincup). No code or art was copied from them. The fonts are Funnel Display and Hanken Grotesk, the menu icons are from [Lucide](https://lucide.dev), and the word list is an-array-of-english-words. Their licenses are beside them in `web/`.

The subject outlines were checked against England's national curriculum and the Australian Curriculum, and each unit names the curriculum line it follows, or says the order is our own. Every photo names its maker and license in `web/learn/CREDITS.md` and `web/read/CREDITS.md`.

Built with AI tools. There's no chatbot in it, and no AI pictures.

Rewrinkle's code and its own lessons are under the [MIT license](LICENSE). The articles from Wikipedia, and the three articles adapted from it, are under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), and each photo keeps its own license. SAT is a trademark of the College Board, and ACT is a trademark of ACT. Neither one is connected to this project.
