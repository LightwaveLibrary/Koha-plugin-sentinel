// Country codes (ISO 3166-1 alpha-2), flag emoji and names in the page's
// language. Windows has no flag emoji, so a small flag font (Twemoji, CC BY
// 4.0, from country-flag-emoji-polyfill) is added there; it covers only the
// flag characters and nothing else on the page.
import fontUrl from "../assets/flags.woff2?inline";
import { LANG } from "./i18n.js";

export const CODES = ("AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ " +
  "CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR " +
  "GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP " +
  "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ " +
  "NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW " +
  "SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ " +
  "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW").split(" ");

export const flag = (cc) => (/^[A-Z]{2}$/.test(cc) ? String.fromCodePoint(...[...cc].map((c) => 0x1f1a5 + c.charCodeAt(0))) : "");

let names;
try { names = new Intl.DisplayNames([LANG, "en"], { type: "region" }); } catch { names = null; }
export const countryName = (cc) => { try { return names?.of(cc) || cc; } catch { return cc; } };

let fontAdded = false;
export function useFlagFont() {
  if (fontAdded || typeof document === "undefined") return;
  fontAdded = true;
  const style = document.createElement("style");
  style.textContent = `@font-face{font-family:"KS Flags";unicode-range:U+1F1E6-1F1FF;src:url(${fontUrl}) format("woff2");font-display:swap}`;
  document.head.appendChild(style);
}
