/*
 * art.js
 * The game's sprites: 24 pixels to a tile, made by tools/pixel/build.py and packed
 * into sheets under assets/pixel. Everything drawn is measured in those pixels.
 */
var Pixels = SpriteSheets(PIXEL_DATA, (document.documentElement.getAttribute('data-home') || '') + 'assets/pixel/', 24, 1, true);
