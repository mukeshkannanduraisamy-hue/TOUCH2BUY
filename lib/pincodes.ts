/* The state a pincode belongs to, by its first digits. Areas shared by two states are left out, so nothing wrong is filled in. */
const THREE: Record<string, string> = {
  "160": "Chandigarh", "194": "Ladakh", "248": "Uttarakhand", "249": "Uttarakhand", "403": "Goa", "737": "Sikkim", "744": "Andaman and Nicobar Islands",
  "790": "Arunachal Pradesh", "791": "Arunachal Pradesh", "792": "Arunachal Pradesh", "793": "Meghalaya", "794": "Meghalaya", "795": "Manipur", "796": "Mizoram", "797": "Nagaland", "798": "Nagaland", "799": "Tripura",
  "605": "", "396": "", "244": "", "246": "", "247": "", "262": "", "263": "", "140": "",
};
const TWO: [from: number, to: number, state: string][] = [
  [11, 11, "Delhi"], [12, 13, "Haryana"], [14, 15, "Punjab"], [17, 17, "Himachal Pradesh"], [18, 19, "Jammu and Kashmir"], [20, 28, "Uttar Pradesh"], [30, 34, "Rajasthan"], [36, 39, "Gujarat"],
  [40, 44, "Maharashtra"], [45, 48, "Madhya Pradesh"], [49, 49, "Chhattisgarh"], [50, 50, "Telangana"], [51, 53, "Andhra Pradesh"], [56, 59, "Karnataka"], [60, 64, "Tamil Nadu"], [67, 69, "Kerala"],
  [70, 74, "West Bengal"], [75, 77, "Odisha"], [78, 78, "Assam"], [84, 85, "Bihar"],
];

export function stateOf(pincode: string): string {
  const known = THREE[pincode.slice(0, 3)];
  const two = Number(pincode.slice(0, 2));
  return known ?? TWO.find(([from, to]) => two >= from && two <= to)?.[2] ?? "";
}
