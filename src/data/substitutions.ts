export interface SubstitutionItem {
  ingredient: string;
  substitute: string;
  ratio: string;
  category: 'Dairy & Eggs' | 'Baking' | 'Acids & Aromatics' | 'Sweeteners & Oils';
  notes: string;
}

export const INGREDIENT_SUBSTITUTIONS: SubstitutionItem[] = [
  { ingredient: 'Buttermilk (1 cup)', substitute: 'Whole milk + lemon juice or white vinegar', ratio: '1 cup milk minus 1 tbsp + 1 tbsp acid', category: 'Dairy & Eggs', notes: 'Rest 5–10 minutes until lightly thickened before using.' },
  { ingredient: 'Heavy cream (1 cup)', substitute: 'Whole milk + melted unsalted butter', ratio: '3/4 cup milk + 1/4 cup butter', category: 'Dairy & Eggs', notes: 'Works for baking, soups, and sauces; will not whip stiffly.' },
  { ingredient: 'Sour cream (1 cup)', substitute: 'Plain full-fat Greek yogurt', ratio: '1:1', category: 'Dairy & Eggs', notes: 'Gives comparable tang and moisture in biscuits and dips.' },
  { ingredient: 'Unsalted butter (1 cup)', substitute: 'Salted butter (reduce added salt)', ratio: '1:1, omit 1/4 tsp salt per stick', category: 'Dairy & Eggs', notes: 'Maintain same chill level when making pastry.' },
  { ingredient: 'Large egg (binding in baking)', substitute: 'Ground flaxseed + warm water', ratio: '1 tbsp flax + 3 tbsp water per egg', category: 'Dairy & Eggs', notes: 'Let sit 5 minutes until gelatinous; best for dense muffins and pancakes.' },
  { ingredient: 'Cake flour (1 cup)', substitute: 'All-purpose flour + cornstarch', ratio: '1 cup minus 2 tbsp AP flour + 2 tbsp cornstarch', category: 'Baking', notes: 'Sift together twice to lighten.' },
  { ingredient: 'Self-rising flour (1 cup)', substitute: 'All-purpose flour + baking powder + salt', ratio: '1 cup flour + 1 1/2 tsp baking powder + 1/4 tsp salt', category: 'Baking', notes: 'Whisk thoroughly before measuring wet ingredients.' },
  { ingredient: 'Baking powder (1 tsp)', substitute: 'Baking soda + cream of tartar', ratio: '1/4 tsp baking soda + 1/2 tsp cream of tartar', category: 'Baking', notes: 'Use immediately once mixed with liquid.' },
  { ingredient: 'Bread crumbs (1 cup)', substitute: 'Crushed saltine crackers or rolled oats', ratio: '1:1', category: 'Baking', notes: 'Saltines add crisp seasoning to crab cakes and meatloaf.' },
  { ingredient: 'Brown sugar (1 cup)', substitute: 'Granulated sugar + unsulphured molasses', ratio: '1 cup sugar + 1 tbsp molasses (light) or 2 tbsp (dark)', category: 'Sweeteners & Oils', notes: 'Mix thoroughly with fingers or fork until uniform.' },
  { ingredient: 'Honey (1 cup)', substitute: 'Pure maple syrup or corn syrup', ratio: '1:1', category: 'Sweeteners & Oils', notes: 'Reduce other liquids slightly if batter appears thin.' },
  { ingredient: 'Wine for deglazing (1 cup)', substitute: 'Low-sodium stock + splash of vinegar', ratio: '1 cup stock + 1 tbsp cider or red wine vinegar', category: 'Acids & Aromatics', notes: 'Preserves acidity and pan-sauce balance without alcohol.' },
  { ingredient: 'Fresh herbs (1 tbsp)', substitute: 'Dried herbs (crushed between palms)', ratio: '1 tsp dried per 1 tbsp fresh', category: 'Acids & Aromatics', notes: 'Add dried herbs earlier in simmering; reserve fresh for finishing.' },
  { ingredient: 'Shallot (1 medium)', substitute: 'Yellow onion + pinch of minced garlic', ratio: '2 tbsp finely diced onion + 1/4 clove garlic', category: 'Acids & Aromatics', notes: 'Cook gently to mimic mild sweetness.' },
  { ingredient: 'Lemon juice (1 tbsp)', substitute: 'Apple cider vinegar or white wine vinegar', ratio: '1:1 for savory; 1/2 tbsp for delicate desserts', category: 'Acids & Aromatics', notes: 'Best for bright dressings, slaws, and marinades.' },
];

export interface CookingTimeGuide {
  item: string;
  method: string;
  temperature: string;
  timeRange: string;
  safeInternalTemp: string;
}

export const COOKING_TIME_GUIDES: CookingTimeGuide[] = [
  { item: 'Chicken breast (boneless)', method: 'Roast / Bake', temperature: '400°F (205°C)', timeRange: '20–25 min', safeInternalTemp: '165°F (74°C)' },
  { item: 'Whole chicken (4 lb)', method: 'Roast', temperature: '425°F (220°C)', timeRange: '60–75 min', safeInternalTemp: '165°F (74°C)' },
  { item: 'Beef chuck pot roast (3.5 lb)', method: 'Dutch oven braise', temperature: '325°F (165°C)', timeRange: '3–3.5 hrs', safeInternalTemp: 'Fork-tender (~200°F)' },
  { item: 'Beef brisket (10–12 lb)', method: 'Smoke low & slow', temperature: '250°F (120°C)', timeRange: '10–13 hrs', safeInternalTemp: 'Probe-tender (200–205°F)' },
  { item: 'Pork tenderloin (1 lb)', method: 'Sear & roast', temperature: '400°F (205°C)', timeRange: '18–22 min', safeInternalTemp: '145°F (63°C)' },
  { item: 'Salmon fillet (1-inch thick)', method: 'Bake / Roast', temperature: '400°F (205°C)', timeRange: '12–15 min', safeInternalTemp: '145°F (63°C)' },
  { item: 'Baked russet potatoes (large)', method: 'Oven direct rack', temperature: '400°F (205°C)', timeRange: '50–60 min', safeInternalTemp: '205–210°F' },
  { item: 'Long-grain white rice (1 cup dry)', method: 'Covered stovetop', temperature: 'Low simmer', timeRange: '18 min + 5 rest', safeInternalTemp: 'Tender & fluffy' },
  { item: 'Dried beans (soaked overnight)', method: 'Stovetop simmer', temperature: 'Gentle simmer', timeRange: '60–90 min', safeInternalTemp: 'Creamy tender' },
  { item: 'Sourdough boule (1.5 lb)', method: 'Preheated Dutch oven', temperature: '450°F (230°C)', timeRange: '20 covered + 22 open', safeInternalTemp: '205–210°F' },
];

export const INGREDIENT_DENSITIES_G_PER_CUP: Array<{ name: string; gramsPerCup: number }> = [
  { name: 'All-purpose flour', gramsPerCup: 120 },
  { name: 'Stone-ground cornmeal', gramsPerCup: 145 },
  { name: 'Granulated sugar', gramsPerCup: 200 },
  { name: 'Packed brown sugar', gramsPerCup: 213 },
  { name: 'Unsalted butter', gramsPerCup: 227 },
  { name: 'Whole milk / Buttermilk', gramsPerCup: 242 },
  { name: 'Water', gramsPerCup: 237 },
  { name: 'Rolled oats', gramsPerCup: 90 },
  { name: 'Honey / Molasses', gramsPerCup: 340 },
  { name: 'Uncooked white rice', gramsPerCup: 185 },
];
