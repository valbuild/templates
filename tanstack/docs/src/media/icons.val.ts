import { s, c } from "../../val.config";

/**
 * Icons: single-colour SVGs. They are drawn in the colour of the text around
 * them, so one icon works on every background and in dark mode. See `Icon`.
 */
export default c.define(
  "/src/media/icons.val.ts",
  s.imagedir("/public/val/icons", {
    accept: "image/svg+xml",
  }),
  {
    "/public/val/icons/spark.svg": {
      width: 24,
      height: 24,
      mimeType: "image/svg+xml",
      alt: null,
    },
    "/public/val/icons/leaf.svg": {
      width: 24,
      height: 24,
      mimeType: "image/svg+xml",
      alt: null,
    },
    "/public/val/icons/bolt.svg": {
      width: 24,
      height: 24,
      mimeType: "image/svg+xml",
      alt: null,
    },
    "/public/val/icons/logo-northwind.svg": {
      width: 180,
      height: 40,
      mimeType: "image/svg+xml",
      alt: "Northwind",
    },
    "/public/val/icons/logo-fjord.svg": {
      width: 120,
      height: 40,
      mimeType: "image/svg+xml",
      alt: "Fjord",
    },
    "/public/val/icons/logo-lumen.svg": {
      width: 140,
      height: 40,
      mimeType: "image/svg+xml",
      alt: "Lumen",
    },
    "/public/val/icons/logo-kvarts.svg": {
      width: 150,
      height: 40,
      mimeType: "image/svg+xml",
      alt: "Kvarts",
    },
    "/public/val/icons/logo-solberg.svg": {
      width: 160,
      height: 40,
      mimeType: "image/svg+xml",
      alt: "Solberg",
    },
  },
);
