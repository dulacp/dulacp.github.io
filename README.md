# This is the data for my personal website

My website was made with [Content Wind](https://content-wind.nuxt.space) theme.

## Cheat sheet

**Dev server**: `npm run dev`
**Static build**: `npm run generate`

## Where things are

- **Pages**: `content/*.md`
- **Projects**: `components/content/ProjectList.vue` and `OpensourceList.vue`
- **Logos**: `public/logos/`, the original files. They are trademarks: don't redraw or pixelate them.
- **Drawings**: `public/pixels/`, for projects without a logo, 22x22 pixels shown at twice their size
- **Colours and layout**: `assets/css/main.css`
- **Crane**: `lib/craneDrawing.ts` draws it, `components/content/Crane.vue` moves it. The container names are in `PLAN`.

## Contact

[Pierre Dulac](http://github.com/dulacp)  
[@dulacp](https://twitter.com/_dulacp)

## License

The following directories and their contents are Copyright Pierre Dulac. You may not reuse anything therein without my permission:

content/
public/

The [Geist](https://github.com/vercel/geist-font) fonts in `assets/fonts/` are under the SIL Open Font License.

All other directories and files are MIT Licensed.
