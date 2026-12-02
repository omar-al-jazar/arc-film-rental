// The R mark as data, traced from public/lighting-mark.svg (keep the two in step).
// `face` says which way each face points, so the sun view can relight it:
// top = faces up, y = faces front-left, x = faces front-right.
export type MarkFace = "top" | "y" | "x";

export const MARK_VIEWBOX = "0 0 400 541";

export const MARK_DEFS = "<linearGradient id=\"rm-g0\" gradientUnits=\"userSpaceOnUse\" x1=\"164.3\" y1=\"164.3\" x2=\"149.8\" y2=\"8.5\"><stop offset=\"0.05\" stop-color=\"#bcbcbc\"/><stop offset=\"0.15\" stop-color=\"#bfbfbf\"/><stop offset=\"0.25\" stop-color=\"#c0c0c0\"/><stop offset=\"0.35\" stop-color=\"#c0c0c0\"/><stop offset=\"0.45\" stop-color=\"#c0c0c0\"/><stop offset=\"0.55\" stop-color=\"#c0c0c0\"/><stop offset=\"0.65\" stop-color=\"#c1c1c1\"/><stop offset=\"0.75\" stop-color=\"#c1c1c1\"/><stop offset=\"0.85\" stop-color=\"#c1c1c1\"/><stop offset=\"0.95\" stop-color=\"#c0c0c0\"/></linearGradient><linearGradient id=\"rm-g5\" gradientUnits=\"userSpaceOnUse\" x1=\"63.7\" y1=\"232.6\" x2=\"0.2\" y2=\"231.6\"><stop offset=\"0.05\" stop-color=\"#e0e0e0\"/><stop offset=\"0.15\" stop-color=\"#e7e7e7\"/><stop offset=\"0.25\" stop-color=\"#e7e7e7\"/><stop offset=\"0.35\" stop-color=\"#e7e7e7\"/><stop offset=\"0.45\" stop-color=\"#e7e7e7\"/><stop offset=\"0.55\" stop-color=\"#e7e7e7\"/><stop offset=\"0.65\" stop-color=\"#e7e7e7\"/><stop offset=\"0.75\" stop-color=\"#e7e7e7\"/><stop offset=\"0.85\" stop-color=\"#e7e7e7\"/><stop offset=\"0.95\" stop-color=\"#e7e7e7\"/></linearGradient><linearGradient id=\"rm-g6\" gradientUnits=\"userSpaceOnUse\" x1=\"349.1\" y1=\"115.0\" x2=\"348.9\" y2=\"302.0\"><stop offset=\"0.05\" stop-color=\"#494949\"/><stop offset=\"0.15\" stop-color=\"#525252\"/><stop offset=\"0.25\" stop-color=\"#5a5a5a\"/><stop offset=\"0.35\" stop-color=\"#646464\"/><stop offset=\"0.45\" stop-color=\"#6c6c6c\"/><stop offset=\"0.55\" stop-color=\"#747474\"/><stop offset=\"0.65\" stop-color=\"#7c7c7c\"/><stop offset=\"0.75\" stop-color=\"#848484\"/><stop offset=\"0.85\" stop-color=\"#8a8a8a\"/><stop offset=\"0.95\" stop-color=\"#909090\"/></linearGradient><linearGradient id=\"rm-g9\" gradientUnits=\"userSpaceOnUse\" x1=\"257.7\" y1=\"459.5\" x2=\"223.6\" y2=\"179.9\"><stop offset=\"0.05\" stop-color=\"#444444\"/><stop offset=\"0.15\" stop-color=\"#515151\"/><stop offset=\"0.25\" stop-color=\"#6c6c6c\"/><stop offset=\"0.35\" stop-color=\"#848484\"/><stop offset=\"0.45\" stop-color=\"#979797\"/><stop offset=\"0.55\" stop-color=\"#909090\"/><stop offset=\"0.65\" stop-color=\"#8b8b8b\"/><stop offset=\"0.75\" stop-color=\"#8d8d8d\"/><stop offset=\"0.85\" stop-color=\"#878787\"/><stop offset=\"0.95\" stop-color=\"#878787\"/></linearGradient><linearGradient id=\"rm-g10\" gradientUnits=\"userSpaceOnUse\" x1=\"126.7\" y1=\"387.2\" x2=\"315.3\" y2=\"379.8\"><stop offset=\"0.05\" stop-color=\"#777777\"/><stop offset=\"0.15\" stop-color=\"#8a8a8a\"/><stop offset=\"0.25\" stop-color=\"#9b9b9b\"/><stop offset=\"0.35\" stop-color=\"#a9a9a9\"/><stop offset=\"0.45\" stop-color=\"#ababab\"/><stop offset=\"0.55\" stop-color=\"#ababab\"/><stop offset=\"0.65\" stop-color=\"#ababab\"/><stop offset=\"0.75\" stop-color=\"#ababab\"/><stop offset=\"0.85\" stop-color=\"#ababab\"/><stop offset=\"0.95\" stop-color=\"#ababab\"/></linearGradient><linearGradient id=\"rm-g11\" gradientUnits=\"userSpaceOnUse\" x1=\"298.0\" y1=\"335.7\" x2=\"248.9\" y2=\"325.3\"><stop offset=\"0.05\" stop-color=\"#a2a2a2\"/><stop offset=\"0.15\" stop-color=\"#a7a7a7\"/><stop offset=\"0.25\" stop-color=\"#b0b0b0\"/><stop offset=\"0.35\" stop-color=\"#b5b5b5\"/><stop offset=\"0.45\" stop-color=\"#bbbbbb\"/><stop offset=\"0.55\" stop-color=\"#bdbdbd\"/><stop offset=\"0.65\" stop-color=\"#c0c0c0\"/><stop offset=\"0.75\" stop-color=\"#c0c0c0\"/><stop offset=\"0.85\" stop-color=\"#c0c0c0\"/><stop offset=\"0.95\" stop-color=\"#bdbdbd\"/></linearGradient><linearGradient id=\"rm-g12\" gradientUnits=\"userSpaceOnUse\" x1=\"305.3\" y1=\"339.7\" x2=\"295.4\" y2=\"340.2\"><stop offset=\"0.05\" stop-color=\"#8b8b8b\"/><stop offset=\"0.15\" stop-color=\"#8c8c8c\"/><stop offset=\"0.25\" stop-color=\"#8e8e8e\"/><stop offset=\"0.35\" stop-color=\"#919191\"/><stop offset=\"0.45\" stop-color=\"#939393\"/><stop offset=\"0.55\" stop-color=\"#949494\"/><stop offset=\"0.65\" stop-color=\"#979797\"/><stop offset=\"0.75\" stop-color=\"#999999\"/><stop offset=\"0.85\" stop-color=\"#9c9c9c\"/><stop offset=\"0.95\" stop-color=\"#9c9c9c\"/></linearGradient><linearGradient id=\"rm-g13\" gradientUnits=\"userSpaceOnUse\" x1=\"348.9\" y1=\"421.9\" x2=\"348.6\" y2=\"526.1\"><stop offset=\"0.05\" stop-color=\"#707070\"/><stop offset=\"0.15\" stop-color=\"#767676\"/><stop offset=\"0.25\" stop-color=\"#7b7b7b\"/><stop offset=\"0.35\" stop-color=\"#818181\"/><stop offset=\"0.45\" stop-color=\"#868686\"/><stop offset=\"0.55\" stop-color=\"#8b8b8b\"/><stop offset=\"0.65\" stop-color=\"#909090\"/><stop offset=\"0.75\" stop-color=\"#959595\"/><stop offset=\"0.85\" stop-color=\"#9a9a9a\"/><stop offset=\"0.95\" stop-color=\"#9e9e9e\"/></linearGradient>";

export const MARK_POLYGONS: { points: string; paint: string; face: MarkFace }[] = [
  {
    "points": "188,5 379,115 318,150 189,76 77,144 64,151 59,150 2,113",
    "paint": "url(#rm-g0)",
    "face": "top"
  },
  {
    "points": "131,111 190,147 123,186 123,374 61,405 63,151",
    "paint": "#4f4f4f",
    "face": "x"
  },
  {
    "points": "123,243 157,262 318,449 319,525 285,505 124,317",
    "paint": "url(#rm-g10)",
    "face": "y"
  },
  {
    "points": "190,184 258,224 259,247 204,278 239,343 299,350 306,336 378,423 319,452 157,262 123,243 123,225",
    "paint": "url(#rm-g9)",
    "face": "top"
  },
  {
    "points": "2,116 4,114 63,151 61,406 2,373",
    "paint": "url(#rm-g5)",
    "face": "y"
  },
  {
    "points": "318,150 319,304 241,345 204,278 259,247 256,184",
    "paint": "#e9e9e9",
    "face": "y"
  },
  {
    "points": "377,115 379,269 320,302 320,149",
    "paint": "url(#rm-g6)",
    "face": "x"
  },
  {
    "points": "191,77 318,151 259,184 252,183 191,147",
    "paint": "#b6b6b6",
    "face": "y"
  },
  {
    "points": "378,422 379,491 319,526 319,452",
    "paint": "url(#rm-g13)",
    "face": "x"
  },
  {
    "points": "189,76 190,145 133,113 133,109",
    "paint": "#848484",
    "face": "x"
  },
  {
    "points": "286,321 293,321 298,327 295,350 245,344",
    "paint": "url(#rm-g11)",
    "face": "y"
  },
  {
    "points": "296,330 299,328 305,335 303,347 299,350 296,350",
    "paint": "url(#rm-g12)",
    "face": "x"
  }
];
