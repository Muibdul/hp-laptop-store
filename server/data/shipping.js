const ZONE_1 = ["FCT (Abuja)", "Niger", "Nasarawa", "Kogi", "Kaduna", "Kwara", "Plateau"];
const ZONE_3 = ["Borno", "Yobe", "Adamawa", "Taraba", "Sokoto", "Kebbi", "Zamfara"];

const ALL_STATES = [
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Lagos",
  "Nasarawa", "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto",
  "Taraba", "Yobe", "Zamfara",
];

const feeFor = (name) => (ZONE_1.includes(name) ? 3500 : ZONE_3.includes(name) ? 7000 : 5000);

export const STATES = ALL_STATES.map((name) => ({ name, fee: feeFor(name) }));

// Returns the fee, or null when the state isn't valid
export const feeForState = (state) => STATES.find((s) => s.name === state)?.fee ?? null;