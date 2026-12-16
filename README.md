# The Lucarne store

Things made for [Lucarne](https://github.com/ZacharieMenetrier/lucarne) games, free to use:
sprites, tilesets, maps, fonts, music, sounds and shaders. The editor's **Store** page lists
them, and **Add** copies one into a game.

Each item is a folder of `items/`, laid out as a game folder is, with an `item.json`:

```
items/slime/
  item.json        { "title": "Slime", "author": "Ana", "license": "CC0-1.0" }   or "CC-BY-4.0"
  sprites/slime.png, sprites/slime.json
  sounds/slime-hop.json
  game.json        its tags, its layers and its tile size, when it uses some
```

## Adding an item

Open a pull request that adds its folder. The check on it runs `lucarne store`, which says what
is wrong with any item. Its maintainers, lillaiwazz and ZacharieMenetrier, review it: `main`
takes a pull request only once one of them approves it. Merging it puts the item online, within a
minute or two. An item stays
as it was added: to change one, open another pull request.

What an item may hold, and why, is the engine's `decisions/store.md`. Scripts (`actors/`,
`services/`, `code/`) are not taken yet.

## How it is put online

`npx lucarne2d store` checks every item and writes the store as plain files into `dist/`.
`.github/workflows/publish.yml` does that on every pull request (the check) and on every push
to `main`, which it then deploys to Cloudflare (`wrangler.toml`): static files only, served
for free, with no bill possible.

To try it on this computer:

```
npx lucarne2d store
npx wrangler dev --port 8787
npx lucarne2d dev my-game --local-store http://localhost:8787
```
