# Learning labs

Free interactive maths, chemistry and physics labs for school students. Change a variable, predict what will happen, then test it.

**[Open the labs](https://victor-akande.github.io/learning-labs/)**

- **Steps** shows the full working for the numbers you chose, one line at a time.
- **Check my answer** tells you whether your own answer is right, and what may have gone wrong.
- **Practise** makes fresh questions at three levels. Some are answered by building or moving the model.
- **Display** changes the colours, text size and spacing.
- **Share** makes a link or QR code for exactly what is on screen. Teachers can add their own questions.

The labs run in any modern browser. There is nothing to install and no sign-in, and nothing is collected about the people who use them. If you tick “Remember on this device”, only your display choices are kept, and only on that device. The home page can also save every lab for use without the internet.

## For developers

There is no build step. Run `python3 -m http.server` and open http://localhost:8000. Tests: `npm test`, then `npm run browser` and `npm run offline`. After changing `labs.json`, run `node tools/build.mjs`.

Uses [three.js](https://threejs.org) and [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT licence), and the [Lexend](https://www.lexend.com) typeface (SIL Open Font Licence).
