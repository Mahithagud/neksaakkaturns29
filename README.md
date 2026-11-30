# Nekka Turns 29

A 12-page birthday flip-book. Scroll or swipe to turn the pages.

## What's in here

```
index.html      the page
css/style.css   all the styling
js/main.js      all the animation and interaction (GSAP + ScrollTrigger load from cdnjs)
assets/         images: clay letters, the cut-out props, the cake and the 13 candles
assets/photos/  put the six photos here (see the README inside)
```

## Put it online

Upload the whole `nekka-turns-29` folder to any static host. There is no build step.

- **Netlify:** drag the folder onto app.netlify.com/drop.
- **Vercel:** import it as a project, choose the "Other" framework preset, and leave the build command empty.

To try it on your computer, run `python3 -m http.server` inside the folder and open http://localhost:8000. Opening the file directly also works.

## Make it yours

- **Photos:** save six photos as `assets/photos/01.jpg` to `06.jpg`. Captions are the `data-caption` attributes in `index.html`.
- **Wishes:** the `WISHES` list at the top of `js/main.js`. The current eight are samples.
- **Letter:** the "Dear Nekka" text in `index.html`.
