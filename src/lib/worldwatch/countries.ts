/** Country names as public feeds spell them, plus US state names USGS appends. */

const ENTRIES: [string, string][] = [
  ["US", "United States"],
  ["CA", "Canada"],
  ["MX", "Mexico"],
  ["GT", "Guatemala"],
  ["BZ", "Belize"],
  ["SV", "El Salvador"],
  ["HN", "Honduras"],
  ["NI", "Nicaragua"],
  ["CR", "Costa Rica"],
  ["PA", "Panama"],
  ["CU", "Cuba"],
  ["HT", "Haiti"],
  ["DO", "Dominican Republic"],
  ["JM", "Jamaica"],
  ["BS", "Bahamas"],
  ["BB", "Barbados"],
  ["TT", "Trinidad and Tobago"],
  ["CO", "Colombia"],
  ["VE", "Venezuela"],
  ["GY", "Guyana"],
  ["SR", "Suriname"],
  ["BR", "Brazil"],
  ["EC", "Ecuador"],
  ["PE", "Peru"],
  ["BO", "Bolivia"],
  ["CL", "Chile"],
  ["AR", "Argentina"],
  ["UY", "Uruguay"],
  ["PY", "Paraguay"],
  ["GB", "United Kingdom"],
  ["IE", "Ireland"],
  ["FR", "France"],
  ["ES", "Spain"],
  ["PT", "Portugal"],
  ["DE", "Germany"],
  ["NL", "Netherlands"],
  ["BE", "Belgium"],
  ["LU", "Luxembourg"],
  ["CH", "Switzerland"],
  ["AT", "Austria"],
  ["IT", "Italy"],
  ["GR", "Greece"],
  ["NO", "Norway"],
  ["SE", "Sweden"],
  ["FI", "Finland"],
  ["DK", "Denmark"],
  ["IS", "Iceland"],
  ["PL", "Poland"],
  ["CZ", "Czech Republic"],
  ["SK", "Slovakia"],
  ["HU", "Hungary"],
  ["RO", "Romania"],
  ["BG", "Bulgaria"],
  ["UA", "Ukraine"],
  ["MD", "Moldova"],
  ["RU", "Russia"],
  ["TR", "Turkey"],
  ["CY", "Cyprus"],
  ["MT", "Malta"],
  ["AL", "Albania"],
  ["RS", "Serbia"],
  ["HR", "Croatia"],
  ["BA", "Bosnia and Herzegovina"],
  ["SI", "Slovenia"],
  ["ME", "Montenegro"],
  ["MK", "North Macedonia"],
  ["XK", "Kosovo"],
  ["EE", "Estonia"],
  ["LV", "Latvia"],
  ["LT", "Lithuania"],
  ["BY", "Belarus"],
  ["GE", "Georgia"],
  ["AM", "Armenia"],
  ["AZ", "Azerbaijan"],
  ["KZ", "Kazakhstan"],
  ["UZ", "Uzbekistan"],
  ["TM", "Turkmenistan"],
  ["KG", "Kyrgyzstan"],
  ["TJ", "Tajikistan"],
  ["AF", "Afghanistan"],
  ["PK", "Pakistan"],
  ["IN", "India"],
  ["NP", "Nepal"],
  ["BD", "Bangladesh"],
  ["LK", "Sri Lanka"],
  ["MM", "Myanmar"],
  ["TH", "Thailand"],
  ["LA", "Laos"],
  ["VN", "Vietnam"],
  ["KH", "Cambodia"],
  ["MY", "Malaysia"],
  ["SG", "Singapore"],
  ["ID", "Indonesia"],
  ["PH", "Philippines"],
  ["BN", "Brunei"],
  ["TL", "Timor-Leste"],
  ["CN", "China"],
  ["TW", "Taiwan"],
  ["HK", "Hong Kong"],
  ["MO", "Macau"],
  ["MN", "Mongolia"],
  ["KP", "North Korea"],
  ["KR", "South Korea"],
  ["JP", "Japan"],
  ["AU", "Australia"],
  ["NZ", "New Zealand"],
  ["PG", "Papua New Guinea"],
  ["SB", "Solomon Islands"],
  ["VU", "Vanuatu"],
  ["FJ", "Fiji"],
  ["NC", "New Caledonia"],
  ["WS", "Samoa"],
  ["TO", "Tonga"],
  ["MA", "Morocco"],
  ["DZ", "Algeria"],
  ["TN", "Tunisia"],
  ["LY", "Libya"],
  ["EG", "Egypt"],
  ["SD", "Sudan"],
  ["SS", "South Sudan"],
  ["ET", "Ethiopia"],
  ["ER", "Eritrea"],
  ["DJ", "Djibouti"],
  ["SO", "Somalia"],
  ["KE", "Kenya"],
  ["UG", "Uganda"],
  ["TZ", "Tanzania"],
  ["RW", "Rwanda"],
  ["BI", "Burundi"],
  ["CD", "Democratic Republic of the Congo"],
  ["CG", "Republic of the Congo"],
  ["CF", "Central African Republic"],
  ["CM", "Cameroon"],
  ["NG", "Nigeria"],
  ["NE", "Niger"],
  ["TD", "Chad"],
  ["ML", "Mali"],
  ["BF", "Burkina Faso"],
  ["SN", "Senegal"],
  ["GN", "Guinea"],
  ["SL", "Sierra Leone"],
  ["LR", "Liberia"],
  ["CI", "Côte d'Ivoire"],
  ["GH", "Ghana"],
  ["TG", "Togo"],
  ["BJ", "Benin"],
  ["MR", "Mauritania"],
  ["ZA", "South Africa"],
  ["NA", "Namibia"],
  ["BW", "Botswana"],
  ["ZW", "Zimbabwe"],
  ["ZM", "Zambia"],
  ["MW", "Malawi"],
  ["MZ", "Mozambique"],
  ["MG", "Madagascar"],
  ["AO", "Angola"],
  ["GA", "Gabon"],
  ["GQ", "Equatorial Guinea"],
  ["SA", "Saudi Arabia"],
  ["YE", "Yemen"],
  ["OM", "Oman"],
  ["AE", "United Arab Emirates"],
  ["QA", "Qatar"],
  ["BH", "Bahrain"],
  ["KW", "Kuwait"],
  ["IQ", "Iraq"],
  ["IR", "Iran"],
  ["SY", "Syria"],
  ["LB", "Lebanon"],
  ["JO", "Jordan"],
  ["IL", "Israel"],
  ["PS", "Palestine"],
];

const US_STATES = [
  "Alabama",
  "Alaska",
  "Arizona",
  "Arkansas",
  "California",
  "Colorado",
  "Connecticut",
  "Delaware",
  "Florida",
  "Georgia",
  "Hawaii",
  "Idaho",
  "Illinois",
  "Indiana",
  "Iowa",
  "Kansas",
  "Kentucky",
  "Louisiana",
  "Maine",
  "Maryland",
  "Massachusetts",
  "Michigan",
  "Minnesota",
  "Mississippi",
  "Missouri",
  "Montana",
  "Nebraska",
  "Nevada",
  "New Hampshire",
  "New Jersey",
  "New Mexico",
  "New York",
  "North Carolina",
  "North Dakota",
  "Ohio",
  "Oklahoma",
  "Oregon",
  "Pennsylvania",
  "Rhode Island",
  "South Carolina",
  "South Dakota",
  "Tennessee",
  "Texas",
  "Utah",
  "Vermont",
  "Virginia",
  "Washington",
  "West Virginia",
  "Wisconsin",
  "Wyoming",
  "District of Columbia",
  "Puerto Rico",
  "U.S. Virgin Islands",
];

const USPS = [
  "AL", "AK", "AZ", "AR", "CA", "CO", "CT", "DE", "FL", "GA", "HI", "ID", "IL", "IN", "IA", "KS",
  "KY", "LA", "ME", "MD", "MA", "MI", "MN", "MS", "MO", "MT", "NE", "NV", "NH", "NJ", "NM", "NY",
  "NC", "ND", "OH", "OK", "OR", "PA", "RI", "SC", "SD", "TN", "TX", "UT", "VT", "VA", "WA", "WV",
  "WI", "WY", "DC", "PR",
];

const ALIASES: Record<string, string> = {
  usa: "US",
  "u.s.": "US",
  "u.s.a.": "US",
  "united states of america": "US",
  "united states": "US",
  uk: "GB",
  "u.k.": "GB",
  britain: "GB",
  "great britain": "GB",
  england: "GB",
  scotland: "GB",
  wales: "GB",
  "northern ireland": "GB",
  "russian federation": "RU",
  "republic of korea": "KR",
  "korea, republic of": "KR",
  "south korea": "KR",
  "north korea": "KP",
  "dprk": "KP",
  "viet nam": "VN",
  "czechia": "CZ",
  "burma": "MM",
  "myanmar (burma)": "MM",
  "ivory coast": "CI",
  "cote d'ivoire": "CI",
  "côte d'ivoire": "CI",
  "dr congo": "CD",
  "drc": "CD",
  "democratic republic of congo": "CD",
  "congo": "CG",
  türkiye: "TR",
  turkiye: "TR",
  "uae": "AE",
  "bosnia": "BA",
  "bosnia and herzegovina": "BA",
  macedonia: "MK",
  "republic of north macedonia": "MK",
  "taiwan, province of china": "TW",
  "republic of china": "TW",
  "people's republic of china": "CN",
  "hong kong sar": "HK",
  "macao": "MO",
  "macau": "MO",
  "palestinian territory": "PS",
  "occupied palestinian territory": "PS",
  "state of palestine": "PS",
  "gaza": "PS",
  "west bank": "PS",
  "the bahamas": "BS",
  "the gambia": "GM",
  gambia: "GM",
  "cabo verde": "CV",
  "cape verde": "CV",
  eswatini: "SZ",
  swaziland: "SZ",
  "papua new guinea": "PG",
  "new caledonia": "NC",
  "solomon islands": "SB",
  "south sandwich islands": "GS",
  "falkland islands": "FK",
  greenland: "GL",
  "french polynesia": "PF",
  reunion: "RE",
  "réunion": "RE",
  guadeloupe: "GP",
  martinique: "MQ",
  "canary islands": "ES",
  "azores": "PT",
  sicily: "IT",
  sardinia: "IT",
};

const lookup = new Map<string, string>();
const names = new Map<string, string>();

for (const [code, name] of ENTRIES) {
  names.set(code, name);
  lookup.set(name.toLowerCase(), code);
  lookup.set(code.toLowerCase(), code);
}
names.set("GM", "Gambia");
names.set("CV", "Cabo Verde");
names.set("SZ", "Eswatini");
names.set("GS", "South Sandwich Islands");
names.set("FK", "Falkland Islands");
names.set("GL", "Greenland");
names.set("PF", "French Polynesia");
names.set("RE", "Réunion");
names.set("GP", "Guadeloupe");
names.set("MQ", "Martinique");

for (const [alias, code] of Object.entries(ALIASES)) lookup.set(alias, code);
for (const state of US_STATES) {
  if (state.toLowerCase() === "georgia") continue;
  lookup.set(state.toLowerCase(), "US");
}
for (const abbr of USPS) lookup.set(abbr.toLowerCase(), "US");
// "Georgia" is both a US state and a country. Leave it unassigned.
lookup.delete("georgia");

export function countryName(code: string | undefined | null): string | null {
  if (!code) return null;
  return names.get(code.toUpperCase()) ?? null;
}

export function countryByCode(code: string | undefined | null): { code: string; name: string } | null {
  const name = countryName(code);
  if (!code || !name) return null;
  return { code: code.toUpperCase(), name };
}

/**
 * Resolve a country only from an explicit place label the source already
 * published (typically the segment after the last comma). Coordinates are
 * never used, so a point near a border is not assigned.
 */
export function countryFromPlace(place: string | null | undefined): { code: string; name: string } | null {
  if (!place) return null;
  const cleaned = place.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  const parts = cleaned.split(",").map((part) => part.trim()).filter(Boolean);
  const candidates = parts.length > 0 ? [parts[parts.length - 1], cleaned] : [cleaned];
  for (const candidate of candidates) {
    const key = candidate.replace(/\./g, "").toLowerCase();
    const code = lookup.get(key);
    if (!code) continue;
    const name = names.get(code);
    if (name) return { code, name };
  }
  return null;
}

export function allCountries(): { code: string; name: string }[] {
  return [...names.entries()]
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name));
}
