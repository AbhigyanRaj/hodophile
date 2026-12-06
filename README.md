# hodophile · design preview

Three homepage directions plus inner pages for the new Hodophile Travels website.

- `/` choose a direction · `/a/` Cinematic · `/b/` Editorial · `/c/` Discover
- Inner pages: `/mice/`, `/tours/japan/`, `/visa/`

## Work on it
```
python3 build.py              # src/pages + shared partials -> site root
python3 -m http.server 4321   # open http://localhost:4321
```
Design tokens live in `assets/css/tokens.css`; direction A's extra motion in `assets/css/signature.css` and `assets/js/signature.js`.
