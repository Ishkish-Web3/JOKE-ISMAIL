<<<<<<< HEAD
# Joke Ismail author website

A plain HTML, CSS and JavaScript site. No build step and no dependencies.

## Run it
Open `index.html` in a browser, or in VS Code use the Live Server extension (right-click `index.html`, then "Open with Live Server").

## Files
- `index.html` has all the pages (Home, Books, About, Journal, Events, Library, Contact). They switch with the URL hash, for example `#books`.
- `css/styles.css` has the colours and fonts at the top (`:root`), then the layout.
- `js/main.js` has the site code, the reader that flips the book, and the story text.
- `images/hero.jpg` is the open-book picture on the home page.

## Common edits (in `js/main.js`)
- **Story text:** edit the `STORY` list. Pages are laid out automatically.
- **Author name, Wattpad link, email:** the `AUTHOR`, `WATTPAD` and `EMAIL` lines at the top.
- **Reader comments shown on the site:** the `REVIEWS` list.

## Notes
- The review form saved reviews to a Claude database in the preview. On your own hosting that database does not exist, so the form shows a "copy and email it" fallback. To take reviews on a live site, connect a form service or a small backend.
- Fonts load from Google Fonts, so the site needs an internet connection to show them.
- To publish for free, push to GitHub and turn on GitHub Pages (Settings, Pages, deploy from the main branch).
=======
# JOKE-ISMAIL
Step into Joke Ismail's world of emotional journeys and unforgettable characters. Browse her books, open a story and flip the pages like a real hardcover, read what readers are saying, and follow Joke on Wattpad and TikTok to hear about new releases first.
>>>>>>> origin/main
