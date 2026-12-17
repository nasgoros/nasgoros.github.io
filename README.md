# nasgoros.github.io

Website of nasgorOS, built with [Hugo](https://gohugo.io/) and published to GitHub
Pages by `.github/workflows/hugo.yml` on every push to `main`. ROM files are hosted on
SourceForge; the site only links to them.

## Adding a device (maintainers)

Each device is a folder `content/device/<codename>/`:

```
content/device/merlinx/
├── _index.md   device page: name, codename, SoC, maintainer, SourceForge folder, kernel source
└── 17.0.md     one page per nasgorOS version: install guide for this device
```

1. Copy `content/device/merlinx/` to `content/device/<codename>/`.
2. In `_index.md` set `title`, `codename`, `soc`, `maintainer`, `maintainer_url`,
   `kernel_source` and `sourceforge_folder` (the folder name under
   `sourceforge.net/projects/nasgoros/files/`).
3. In `<version>.md` (e.g. `17.0.md`) set `title` to the version, `android`, and
   `weight` (version x10, newest first), then write the install steps for the device.
   **Download** opens `files/<sourceforge_folder>/` (all Android versions); version pages
   link `files/<sourceforge_folder>/<version>/` and `.../recovery/`.
4. In `_index.md` list extra search words in `keywords`: variants, model numbers and the
   name without spaces (`pocox3`). The name, codename and chip are searchable already.
5. Preview (below), then open a pull request.

## Design

- [BeerCSS](https://www.beercss.com/) 5.0.3 (MIT) is stored in `assets/vendor/beercss/`, CSS only.
  It is loaded in `@layer beer`, so `assets/css/site.css` (the nasgorOS theme) always wins. Its
  icon fonts are not used; icons are inline SVG. To upgrade, replace `beer.min.css`.
- The font is Plus Jakarta Sans (OFL), stored in `static/fonts/`. Nothing loads from a CDN.

## Device search

[Pagefind](https://pagefind.app/) indexes the `data-pagefind-body` part of the device pages after
the Hugo build. Device names are not English words, so stemming is turned off with
`--force-language xx`. `hugo server` alone has no search index; to preview with search:

```
hugo --baseURL http://localhost:1414/ && npx pagefind@1.6.0 --site public --force-language xx --serve
```

`hugo.toml` holds the GitHub, Telegram and SourceForge links and the "Supported by"
list.
