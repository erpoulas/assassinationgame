# Assassination Game

A small 2D stealth platformer that runs in the browser. You are a hooded assassin on the rooftops: sneak up behind all five people without being seen.

**[Play it here](https://erpoulas.github.io/assassinationgame/)**, on a computer or a phone held sideways.

![The rooftop level, with the assassin on the left and five people looking around](docs/screenshot.png)

## The story

This is one of the first things I ever made. I built it with a team at the University of Texas at Austin game development camp in July 2022, when I was in high school. We had about four days. I always thought it was a cute idea, so I recently revisited it to iron out some of the bugs and make it playable for anyone again.

The level, the characters and the hand-drawn "YOU WIN" are from camp. Since then I have:

- Added vision cones, a warning before you are caught, and a knife
- Brought back sprinting, which had only made it into one of our test versions
- Added a stopwatch that remembers your fastest time
- Added touch controls and made the game fit any screen
- Fixed the bugs, including one that kept adding collision checks and slowed the game down the longer you played
- Split one long file into small classes, with tests for the game rules
- Cleaned up the art so the pixels are sharp and the buildings match where you can stand

## How to play

| | Keyboard | Phone |
|---|---|---|
| Walk | A and D, or the left and right arrows | Arrow buttons |
| Jump | Space, and again in the air for a double jump | JUMP |
| Sprint | Hold Shift | Hold RUN |

- Touch someone from behind, facing the same way as them, to take them out.
- Stay out of the vision cones. If one turns red, you have half a second to get out of sight.
- Walls and floors block their view. Police see farther than everyone else.
- Sprinting wears you out, so watch the bar over your head.
- Don't fall off the buildings.
- The stopwatch starts on your first move. Your fastest win is saved in your browser, so try to beat it.

## Run it

There is nothing to install, but the game has to be opened through a local server, because browsers block it from loading its images straight from a folder:

```
python3 -m http.server
```

Then open http://localhost:8000.

To run the tests, open `tests/index.html` in a browser.

## How it works

It is plain HTML and JavaScript with [Phaser 3](https://phaser.io), a 2D game library.

| File | What it does |
|---|---|
| `js/rules.js` | The rules: who sees what, what counts as a kill, jumping and sprinting. Doesn't use Phaser, so it can be tested on its own |
| `js/levels.js` | Where the platforms and people are |
| `js/best-times.js` | Remembers your fastest time |
| `js/controls.js` | Turns the keyboard and touch buttons into one set of controls |
| `js/characters.js` | The player and the people to sneak up on |
| `js/game.js` | Builds the level and handles winning and losing |

The other HTML file and the files without an extension are our old versions from camp.

## Credits

Made at camp by [justinlai44](https://github.com/justinlai44), [annaxguan](https://github.com/annaxguan), SeaKayAy, [H-boat](https://github.com/H-boat) and [erpoulas](https://github.com/erpoulas). This is my fork of [the original](https://github.com/justinlai44/assassinationgame), and the 2026 changes are mine.
