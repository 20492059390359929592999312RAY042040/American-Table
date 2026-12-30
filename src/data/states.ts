import type { StateDefinition } from '../types/models';

export const US_STATES: StateDefinition[] = [
  {
    name: 'Alabama', slug: 'alabama', code: 'AL', region: 'Southeast',
    tagline: 'Pit-smoked pork, white barbecue sauce, and Gulf coast seafood.',
    traditions: [
      { title: 'White Barbecue Sauce', description: 'Developed in northern Alabama smokehouses during the 1920s, blending mayonnaise, cider vinegar, cracked pepper, and horseradish for smoked poultry.' },
      { title: 'Black Belt & Wiregrass Cooking', description: 'Field peas, stone-ground cornmeal, okra, and braised greens anchor home cooking alongside Gulf shrimp and oysters near Mobile Bay.' },
    ],
    categories: ['BBQ & Smoked', 'Sides & Salads', 'Seafood', 'Breads & Biscuits'],
    signatureIngredients: ['Mayonnaise', 'Cider vinegar', 'Gulf shrimp', 'Field peas', 'Pecans'],
  },
  {
    name: 'Alaska', slug: 'alaska', code: 'AK', region: 'Non-Contiguous',
    tagline: 'Wild-caught salmon, sourdough baking, and northern foraging.',
    traditions: [
      { title: 'Wild Salmon & Halibut', description: 'Sockeye, king, and coho salmon smoked, plank-roasted, or preserved remain central to coastal and Indigenous Alaskan foodways.' },
      { title: 'Sourdough Starter Culture', description: 'Gold-rush era sourdough starters remain prized for pancakes, hearth loaves, and camp bread across long winters.' },
    ],
    categories: ['Seafood', 'Breads & Biscuits', 'Breakfast & Brunch', 'Soups & Stews'],
    signatureIngredients: ['Wild salmon', 'Halibut', 'Sourdough starter', 'Wild blueberries', 'Reindeer sausage'],
  },
  {
    name: 'Arizona', slug: 'arizona', code: 'AZ', region: 'Southwest & Texas',
    tagline: 'Sonoran wheat, roasted chiles, and desert harvest cooking.',
    traditions: [
      { title: 'Sonoran Heritage Wheat', description: 'White Sonora wheat cultivated in the Southwest since the colonial era produces supple, nutty flour tortillas and flat loaves.' },
      { title: 'Tepary Beans & Prickly Pear', description: 'Indigenous O’odham and Hopi agriculture continues to shape dishes featuring drought-adapted tepary beans, squash, and desert syrups.' },
    ],
    categories: ['Main Dishes', 'Breads & Biscuits', 'Sides & Salads', 'Drinks & Preserves'],
    signatureIngredients: ['Green chiles', 'White Sonora flour', 'Tepary beans', 'Prickly pear', 'Masa'],
  },
  {
    name: 'Arkansas', slug: 'arkansas', code: 'AR', region: 'Southeast',
    tagline: 'Delta rice paddies, Ozark cast-iron cooking, and fried catfish.',
    traditions: [
      { title: 'Grand Prairie Rice', description: 'Arkansas produces a major share of American long-grain rice, supporting pilafs, jambalaya-style suppers, and comforting puddings.' },
      { title: 'River Fish & Cast Iron', description: 'Cornmeal-dredged catfish, pickled green tomatoes, and Ozark bean pots are staples at community fish fries.' },
    ],
    categories: ['Seafood', 'Main Dishes', 'Breads & Biscuits', 'Sides & Salads'],
    signatureIngredients: ['Long-grain rice', 'Catfish', 'Yellow cornmeal', 'Green tomatoes', 'Pinkeye peas'],
  },
  {
    name: 'California', slug: 'california', code: 'CA', region: 'Pacific Coast',
    tagline: 'Year-round orchard produce, coastal sourdough, and oak-grilled meats.',
    traditions: [
      { title: 'San Francisco Sourdough', description: 'Naturally leavened coastal boules developed a distinct tang popularized during the California Gold Rush.' },
      { title: 'Central Coast Santa Maria Barbecue', description: 'Tri-tip seasoned simply with salt, pepper, and garlic, seared over native red oak coals and served with pinquito beans.' },
    ],
    categories: ['Breads & Biscuits', 'BBQ & Smoked', 'Sides & Salads', 'Seafood'],
    signatureIngredients: ['Sourdough', 'Avocado', 'Dungeness crab', 'Pinquito beans', 'Artichokes'],
  },
  {
    name: 'Colorado', slug: 'colorado', code: 'CO', region: 'Mountain West',
    tagline: 'Pueblo green chile, Palisade peaches, and high-altitude baking.',
    traditions: [
      { title: 'Green Chile Stew', description: 'Roasted Pueblo and Anaheim chiles simmered with pork shoulder and tomatoes serve as a warming staple across the Front Range.' },
      { title: 'Western Slope Orchards', description: 'Sunny days and cool mountain nights yield prized Palisade peaches baked into late-summer cobblers and crisps.' },
    ],
    categories: ['Soups & Stews', 'Desserts & Pies', 'Main Dishes', 'BBQ & Smoked'],
    signatureIngredients: ['Pueblo chiles', 'Palisade peaches', 'Bison', 'Rainbow trout', 'Sweet corn'],
  },
  {
    name: 'Connecticut', slug: 'connecticut', code: 'CT', region: 'New England',
    tagline: 'Warm buttered lobster rolls, New Haven coal-oven pizza, and hearth stews.',
    traditions: [
      { title: 'Warm Lobster Rolls', description: 'Coastal Connecticut shacks serve freshly picked lobster warmed simply in drawn butter inside a toasted split-top bun.' },
      { title: 'Coal-Fired Apizza', description: 'Early twentieth-century Italian immigrant bakers in New Haven pioneered thin, blistered crusts baked in coal-fired brick ovens.' },
    ],
    categories: ['Seafood', 'Main Dishes', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Maine/Atlantic lobster', 'Unsalted butter', 'Littleneck clams', 'Apples', 'Cider'],
  },
  {
    name: 'Delaware', slug: 'delaware', code: 'DE', region: 'Mid-Atlantic',
    tagline: 'Chesapeake blue crabs, scrapple, and orchard fruit baking.',
    traditions: [
      { title: 'Mid-Atlantic Scrapple', description: 'Rooted in Pennsylvania Dutch traditions shared across Delaware, seasoned pork trimmings and cornmeal are chilled, sliced, and pan-fried crisp.' },
      { title: 'Coastal Crab & Peach Desserts', description: 'Summer gatherings center on steamed blue crabs seasoned with celery salt and paprika alongside orchard peach pies.' },
    ],
    categories: ['Seafood', 'Breakfast & Brunch', 'Desserts & Pies', 'Sides & Salads'],
    signatureIngredients: ['Blue crab', 'Scrapple', 'Peaches', 'Sweet corn', 'Lima beans'],
  },
  {
    name: 'Florida', slug: 'florida', code: 'FL', region: 'Southeast',
    tagline: 'Key lime citrus, Cuban-American flavors, and Gulf seafood.',
    traditions: [
      { title: 'Key Lime Pie', description: 'Combining tart Florida Keys lime juice, sweetened condensed milk, and egg yolks, chilled in a crisp graham or pastry shell.' },
      { title: 'Tampa & Miami Traditions', description: 'Mojo-marinated roast pork, pressed Cuban sandwiches, and smoked mullet reflect Caribbean and Gulf coastal heritage.' },
    ],
    categories: ['Desserts & Pies', 'Seafood', 'Main Dishes', 'Drinks & Preserves'],
    signatureIngredients: ['Key limes', 'Stone crab', 'Citrus', 'Black beans', 'Plantains'],
  },
  {
    name: 'Georgia', slug: 'georgia', code: 'GA', region: 'Southeast',
    tagline: 'Sweet Vidalia onions, Lowcountry shrimp, peaches, and pecans.',
    traditions: [
      { title: 'Piedmont Baking & Cobblers', description: 'Summer peaches, toasted pecans, and flaky buttermilk biscuits feature prominently across Georgia kitchens.' },
      { title: 'Savannah & Coastal Fare', description: 'Lowcountry shrimp and stone-ground grits, Brunswick stew, and boiled peanuts anchor community tables.' },
    ],
    categories: ['Desserts & Pies', 'Breads & Biscuits', 'Seafood', 'Soups & Stews'],
    signatureIngredients: ['Peaches', 'Vidalia onions', 'Pecans', 'Stone-ground grits', 'Buttermilk'],
  },
  {
    name: 'Hawaii', slug: 'hawaii', code: 'HI', region: 'Non-Contiguous',
    tagline: 'Native Hawaiian taro, Pacific poke, and plantation plate lunches.',
    traditions: [
      { title: 'Poke & Kalua Pork', description: 'Seasoned raw ahi tuna and slow-cooked shredded pork carry deep roots in Native Hawaiian culinary practices.' },
      { title: 'Plate Lunch Heritage', description: 'Developed during the plantation era, blending Japanese, Chinese, Portuguese, Filipino, and Hawaiian dishes over rice.' },
    ],
    categories: ['Seafood', 'Main Dishes', 'Sides & Salads', 'Desserts & Pies'],
    signatureIngredients: ['Ahi tuna', 'Taro', 'Shoyu', 'Macadamia nuts', 'Pineapple'],
  },
  {
    name: 'Idaho', slug: 'idaho', code: 'ID', region: 'Mountain West',
    tagline: 'Russet potatoes, cold-water trout, and wild huckleberries.',
    traditions: [
      { title: 'Idaho Potato Craft', description: 'Volcanic soil and warm days with cool nights produce starchy russet potatoes prized for crisp frying, baking, and hearty chowders.' },
      { title: 'Wild Huckleberries', description: 'Foraged in northern mountain forests each summer for jams, griddle cakes, and deep-dish pies.' },
    ],
    categories: ['Sides & Salads', 'Breakfast & Brunch', 'Seafood', 'Desserts & Pies'],
    signatureIngredients: ['Russet potatoes', 'Huckleberries', 'Rainbow trout', 'Lentils', 'Onions'],
  },
  {
    name: 'Illinois', slug: 'illinois', code: 'IL', region: 'Midwest',
    tagline: 'Chicago deep-dish pizza, Italian beef, and prairie grain baking.',
    traditions: [
      { title: 'Chicago Neighborhood Classics', description: 'Thin-crust tavern pizza, rich deep-dish pies, and slow-roasted sliced beef dipped in herb jus define urban Illinois dining.' },
      { title: 'Central Illinois Horseshoes', description: 'An open-faced Springfield diner staple layering toasted bread, meat, crisp fries, and warm cheese sauce.' },
    ],
    categories: ['Main Dishes', 'Breads & Biscuits', 'Sides & Salads', 'Desserts & Pies'],
    signatureIngredients: ['Beef chuck', 'Giardiniera', 'Sweet corn', 'Pumpkins', 'Wheat flour'],
  },
  {
    name: 'Indiana', slug: 'indiana', code: 'IN', region: 'Midwest',
    tagline: 'Sugar cream pie, crispy pork tenderloin, and Hoosier cornfields.',
    traditions: [
      { title: 'Hoosier Sugar Cream Pie', description: 'Historically known as a desperation pie made with pantry staples—heavy cream, sugar, butter, flour, and warm nutmeg.' },
      { title: 'Breaded Pork Tenderloin', description: 'Pounded wide, dredged in saltine cracker crumbs, and fried golden for classic diner sandwiches.' },
    ],
    categories: ['Desserts & Pies', 'Main Dishes', 'Breads & Biscuits', 'Sides & Salads'],
    signatureIngredients: ['Heavy cream', 'Pork tenderloin', 'Nutmeg', 'Sweet corn', 'Tomatoes'],
  },
  {
    name: 'Iowa', slug: 'iowa', code: 'IA', region: 'Midwest',
    tagline: 'Sweet corn harvests, heritage pork, and church-supper hotdishes.',
    traditions: [
      { title: 'Late-Summer Sweet Corn', description: 'Boiled or fire-roasted ears served with farm butter and salt anchor county fairs and family cookouts.' },
      { title: 'Loose Meat & Pork Suppers', description: 'Seasoned crumbled beef sandwiches and bone-in pork chops reflect Iowa’s long agricultural heritage.' },
    ],
    categories: ['Main Dishes', 'Sides & Salads', 'Breakfast & Brunch', 'Desserts & Pies'],
    signatureIngredients: ['Sweet corn', 'Pork chops', 'Farm butter', 'Oats', 'Rhubarb'],
  },
  {
    name: 'Kansas', slug: 'kansas', code: 'KS', region: 'Midwest',
    tagline: 'Smoked burnt ends, winter wheat bread, and Czech-American pastries.',
    traditions: [
      { title: 'Kansas City Barbecue', description: 'Slow-smoked brisket point cubes tossed in balanced sweet-tangy tomato-molasses sauce are a hallmark of the region.' },
      { title: 'Wheat Belt Baking', description: 'Hard red winter wheat supports handmade dinner rolls, bierocks (savory cabbage-beef buns), and fruit kolaches.' },
    ],
    categories: ['BBQ & Smoked', 'Breads & Biscuits', 'Main Dishes', 'Desserts & Pies'],
    signatureIngredients: ['Beef brisket', 'Molasses', 'Winter wheat flour', 'Cabbage', 'Sunflowers'],
  },
  {
    name: 'Kentucky', slug: 'kentucky', code: 'KY', region: 'Southeast',
    tagline: 'Burgoo stew, beer cheese, beaten biscuits, and bourbon baking.',
    traditions: [
      { title: 'Kentucky Burgoo', description: 'A slow-simmered communal stew combining mixed meats with corn, lima beans, okra, and potatoes.' },
      { title: 'Derby & Bluegrass Pantry', description: 'Sharp cheddar beer cheese, hot brown open-faced sandwiches, and rich pecan-chocolate tarts shape Kentucky entertaining.' },
    ],
    categories: ['Soups & Stews', 'Main Dishes', 'Desserts & Pies', 'Breads & Biscuits'],
    signatureIngredients: ['Country ham', 'Sharp cheddar', 'Pecans', 'Sorghum syrup', 'Cornmeal'],
  },
  {
    name: 'Louisiana', slug: 'louisiana', code: 'LA', region: 'Gulf & Cajun',
    tagline: 'Dark mahogany roux, Creole gumbo, jambalaya, and French-market beignets.',
    traditions: [
      { title: 'Cajun & Creole Gumbo', description: 'Layered cooking uniting West African okra, Choctaw filé, French roux technique, and the aromatic trinity of onion, celery, and bell pepper.' },
      { title: 'Monday Red Beans & Rice', description: 'Slow-simmered kidney beans enriched with smoked ham hock or andouille sausage traditionally cooked alongside Sunday roast leftovers.' },
    ],
    categories: ['Soups & Stews', 'Seafood', 'Main Dishes', 'Breakfast & Brunch'],
    signatureIngredients: ['Andouille sausage', 'Okra', 'Filé powder', 'Crawfish', 'Long-grain rice'],
  },
  {
    name: 'Maine', slug: 'maine', code: 'ME', region: 'New England',
    tagline: 'Cold-water lobster, wild blueberry pies, and slow-baked bean suppers.',
    traditions: [
      { title: 'Maine Wild Blueberries', description: 'Small, intensely flavored lowbush blueberries harvested on coastal barrens baked into lattice pies and Saturday griddle cakes.' },
      { title: 'Saturday Night Baked Beans', description: 'Yellow-eye beans baked low and slow with salt pork, mustard, and molasses in stoneware bean pots.' },
    ],
    categories: ['Seafood', 'Desserts & Pies', 'Sides & Salads', 'Soups & Stews'],
    signatureIngredients: ['Cold-water lobster', 'Wild blueberries', 'Molasses', 'Yellow-eye beans', 'Potatoes'],
  },
  {
    name: 'Maryland', slug: 'maryland', code: 'MD', region: 'Mid-Atlantic',
    tagline: 'Chesapeake lump crab cakes, celery-salt spice blends, and beaten biscuits.',
    traditions: [
      { title: 'Chesapeake Crab Cakes', description: 'Minimal-filler jumbo lump crab held gently with mayonnaise, Dijon mustard, lemon, and crushed crackers or bread crumbs.' },
      { title: 'Smith Island Layer Cake', description: 'A celebrated multi-layer yellow cake finished with thin, glossy cooked chocolate fudge frosting.' },
    ],
    categories: ['Seafood', 'Desserts & Pies', 'Soups & Stews', 'Breads & Biscuits'],
    signatureIngredients: ['Jumbo lump crab', 'Celery salt seasoning', 'Sweet corn', 'Oysters', 'Cocoa'],
  },
  {
    name: 'Massachusetts', slug: 'massachusetts', code: 'MA', region: 'New England',
    tagline: 'Creamy clam chowder, Cape Cod cranberries, and brown bread.',
    traditions: [
      { title: 'New England Clam Chowder', description: 'Salt pork, potatoes, onions, quahog clams, and sweet cream thickened gently and finished with oyster crackers.' },
      { title: 'Cranberry Harvest & Boston Brown Bread', description: 'Steamed rye-and-molasses loaves served alongside bog-harvested cranberry sauces, chutneys, and holiday pies.' },
    ],
    categories: ['Soups & Stews', 'Seafood', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Quahog clams', 'Cranberries', 'Salt pork', 'Molasses', 'Heavy cream'],
  },
  {
    name: 'Michigan', slug: 'michigan', code: 'MI', region: 'Midwest',
    tagline: 'Upper Peninsula pasties, tart Traverse City cherries, and Great Lakes fish.',
    traditions: [
      { title: 'Cornish-American Pasties', description: 'Brought by nineteenth-century miners to the Upper Peninsula, sturdy hand pies filled with beef, rutabaga, potato, and onion.' },
      { title: 'Northern Michigan Tart Cherries', description: 'Montmorency cherries harvested along Lake Michigan shine in lattice pies, preserves, and savory glazes.' },
    ],
    categories: ['Main Dishes', 'Desserts & Pies', 'Seafood', 'Breakfast & Brunch'],
    signatureIngredients: ['Tart cherries', 'Rutabaga', 'Whitefish', 'Maple syrup', 'Apples'],
  },
  {
    name: 'Minnesota', slug: 'minnesota', code: 'MN', region: 'Midwest',
    tagline: 'Wild rice soups, Scandinavian-American lefse, and community hotdishes.',
    traditions: [
      { title: 'Indigenous Wild Rice', description: 'Hand-harvested manoomin (wild rice) imparts nutty aroma to autumn soups, stuffings, and breakfast porridges.' },
      { title: 'Nordic Baking Traditions', description: 'Potato lefse, cardamom buns, and warming oven-baked casseroles remain central to winter gatherings.' },
    ],
    categories: ['Soups & Stews', 'Main Dishes', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Wild rice', 'Walleye', 'Cardamom', 'Potatoes', 'Cream'],
  },
  {
    name: 'Mississippi', slug: 'mississippi', code: 'MS', region: 'Southeast',
    tagline: 'Delta hot tamales, braised collards, catfish, and mud pie.',
    traditions: [
      { title: 'Mississippi Delta Tamales', description: 'Simmered in seasoned broth using coarser cornmeal and spiced beef or pork, reflecting deep cultural exchange in the Delta.' },
      { title: 'Cornmeal & Cast-Iron Baking', description: 'Crispy lace hoecakes, skillet cornbread, and braised leafy greens with pot liquor define everyday home cooking.' },
    ],
    categories: ['Main Dishes', 'Breads & Biscuits', 'Seafood', 'Desserts & Pies'],
    signatureIngredients: ['Yellow cornmeal', 'Catfish', 'Collard greens', 'Pecans', 'Sweet potatoes'],
  },
  {
    name: 'Missouri', slug: 'missouri', code: 'MO', region: 'Midwest',
    tagline: 'Toasted ravioli, Ozark blackberry cobblers, and slow-smoked ribs.',
    traditions: [
      { title: 'St. Louis The Hill Classics', description: 'Crisp fried beef ravioli dusted with Parmesan and served alongside bright marinara sauce.' },
      { title: 'Ozark Fruit & Gooey Butter Cake', description: 'Tender yeast-based coffee cake topped with a rich vanilla-butter layer alongside summer berry cobblers.' },
    ],
    categories: ['Desserts & Pies', 'BBQ & Smoked', 'Main Dishes', 'Sides & Salads'],
    signatureIngredients: ['Pork ribs', 'Blackberries', 'Butter', 'Parmesan', 'Tomatoes'],
  },
  {
    name: 'Montana', slug: 'montana', code: 'MT', region: 'Mountain West',
    tagline: 'Pasture-raised beef, Flathead cherries, and cast-iron camp cooking.',
    traditions: [
      { title: 'Ranch & Hearth Suppers', description: 'Dry-aged steaks, slow-braised chuck roasts, and Dutch-oven sourdough biscuits reflect wide-open ranchland cooking.' },
      { title: 'Flathead Lake Cherries', description: 'Sweet dark cherries grown beside glacial waters appear in preserves, sauces, and summer desserts.' },
    ],
    categories: ['Main Dishes', 'Breads & Biscuits', 'Desserts & Pies', 'Soups & Stews'],
    signatureIngredients: ['Beef', 'Flathead cherries', 'Huckleberries', 'Lentils', 'Barley'],
  },
  {
    name: 'Nebraska', slug: 'nebraska', code: 'NE', region: 'Midwest',
    tagline: 'Savory runzas, Great Plains beef, and sweet summer melons.',
    traditions: [
      { title: 'German-Russian Runza', description: 'Soft yeasted bread pockets filled with seasoned ground beef, tender cabbage, and caramelized onions.' },
      { title: 'Cornhusker Beef & Chili', description: 'Generous bowls of ground-beef chili famously paired with warm frosted cinnamon rolls at community lunches.' },
    ],
    categories: ['Breads & Biscuits', 'Main Dishes', 'Soups & Stews', 'Desserts & Pies'],
    signatureIngredients: ['Ground beef', 'Cabbage', 'Sweet corn', 'Cinnamon', 'Yeast dough'],
  },
  {
    name: 'Nevada', slug: 'nevada', code: 'NV', region: 'Mountain West',
    tagline: 'Basque sheepherder stews, pinyon pine nuts, and ranch cooking.',
    traditions: [
      { title: 'Basque Family-Style Dinners', description: 'In northern Nevada, historic boardinghouses serve generous communal spreads of lamb stew, garlicky green beans, and crusty bread.' },
      { title: 'Great Basin Pine Nuts', description: 'Toasted pinyon nuts add earthy richness to winter squashes, dressings, and savory pestos.' },
    ],
    categories: ['Soups & Stews', 'Main Dishes', 'Breads & Biscuits', 'Sides & Salads'],
    signatureIngredients: ['Lamb', 'Pine nuts', 'Garlic', 'Potatoes', 'Bell peppers'],
  },
  {
    name: 'New Hampshire', slug: 'new-hampshire', code: 'NH', region: 'New England',
    tagline: 'Maple sugarhouse suppers, apple cider doughnuts, and boiled dinners.',
    traditions: [
      { title: 'Maple Syrup Craft', description: 'Early spring sugarbush harvests supply amber syrup for pancakes, glazed root vegetables, and baked beans.' },
      { title: 'Granite State Orchard Baking', description: 'Crisp autumn cider doughnuts and spiced apple cakes fill farmstands throughout the Lakes and Monadnock regions.' },
    ],
    categories: ['Breakfast & Brunch', 'Desserts & Pies', 'Soups & Stews', 'Breads & Biscuits'],
    signatureIngredients: ['Maple syrup', 'Apples', 'Cider', 'Turnips', 'Sharp cheddar'],
  },
  {
    name: 'New Jersey', slug: 'new-jersey', code: 'NJ', region: 'Mid-Atlantic',
    tagline: 'Garden State tomatoes, sweet Jersey corn, and classic boardwalk bakeries.',
    traditions: [
      { title: 'August Tomato Harvest', description: 'Sun-ripened heirloom tomatoes sliced thickly on crusty Italian bread with sea salt, herbs, and olive oil.' },
      { title: 'Diner & Shore Classics', description: 'Crisp salt water taffy, pork roll egg-and-cheese breakfast sandwiches, and blueberry crumb cakes define the Garden State.' },
    ],
    categories: ['Sides & Salads', 'Breakfast & Brunch', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Jersey tomatoes', 'Sweet corn', 'Blueberries', 'Basil', 'Peaches'],
  },
  {
    name: 'New Mexico', slug: 'new-mexico', code: 'NM', region: 'Southwest & Texas',
    tagline: 'Hatch red and green chiles, blue corn posole, and adobe-baked bread.',
    traditions: [
      { title: 'Red & Green Chile Sauces', description: 'Dried red chile pods and flame-roasted green Hatch chiles anchor enchiladas, stews, and breakfast burritos.' },
      { title: 'Pueblo Culinary Heritage', description: 'Blue cornmeal, hominy posole, calabacitas squash, and fragrant cinnamon-anise biscochitos carry centuries of tradition.' },
    ],
    categories: ['Main Dishes', 'Soups & Stews', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Hatch chiles', 'Hominy', 'Blue cornmeal', 'Pinon nuts', 'Anise'],
  },
  {
    name: 'New York', slug: 'new-york', code: 'NY', region: 'Mid-Atlantic',
    tagline: 'Hudson Valley apples, kettle-boiled bagels, and Upstate comfort fare.',
    traditions: [
      { title: 'NYC Bakery Craft', description: 'Hand-rolled, barley-malt boiled bagels and classic dense cheesecake define metropolitan New York baking.' },
      { title: 'Upstate & Finger Lakes Harvest', description: 'Orchard apples, aged cheddar, salt potatoes, and crisp Buffalo-style hot sauce wings span the state’s diverse regions.' },
    ],
    categories: ['Breads & Biscuits', 'Desserts & Pies', 'Main Dishes', 'Breakfast & Brunch'],
    signatureIngredients: ['Barley malt', 'Apples', 'New Potatoes', 'Sharp cheddar', 'Cayenne'],
  },
  {
    name: 'North Carolina', slug: 'north-carolina', code: 'NC', region: 'Southeast',
    tagline: 'Whole-hog vinegar barbecue, sweet potatoes, and Carolina Gold rice.',
    traditions: [
      { title: 'Eastern vs. Lexington Barbecue', description: 'Eastern North Carolina champions peppered apple-cider vinegar over pulled pork, while the Piedmont adds a touch of tomato.' },
      { title: 'Sweet Potatoes & Hushpuppies', description: 'Fried cornmeal hushpuppies, flaky cathead biscuits, and spiced sweet potato pies anchor family tables.' },
    ],
    categories: ['BBQ & Smoked', 'Breads & Biscuits', 'Sides & Salads', 'Desserts & Pies'],
    signatureIngredients: ['Pork shoulder', 'Apple cider vinegar', 'Sweet potatoes', 'Cornmeal', 'Peanuts'],
  },
  {
    name: 'North Dakota', slug: 'north-dakota', code: 'ND', region: 'Midwest',
    tagline: 'German-Russian knoephla soup, chokecherry jams, and prairie wheat.',
    traditions: [
      { title: 'Knoephla Soup', description: 'Silky potato soup studded with chewy drop dumplings, celery, carrots, and cream brought by German-Russian settlers.' },
      { title: 'Plains Pantry Preserves', description: 'Wild chokecherries, Juneberries, and golden honey turn into treasured syrups and winter jellies.' },
    ],
    categories: ['Soups & Stews', 'Drinks & Preserves', 'Breads & Biscuits', 'Desserts & Pies'],
    signatureIngredients: ['Potatoes', 'Flour dumplings', 'Heavy cream', 'Chokecherries', 'Honey'],
  },
  {
    name: 'Ohio', slug: 'ohio', code: 'OH', region: 'Midwest',
    tagline: 'Buckeye confections, spiced Cincinnati chili, and farm-stand corn.',
    traditions: [
      { title: 'Midwestern Chili Traditions', description: 'Cincinnati-style meat sauce infused with warm cinnamon, clove, and allspice served generously over spaghetti with finely shredded cheddar.' },
      { title: 'Appalachian & Amish Pantry', description: 'Homemade apple butter, crisp sauerkraut balls, and peanut-butter chocolate buckeyes celebrate Ohio’s crossroads heritage.' },
    ],
    categories: ['Main Dishes', 'Desserts & Pies', 'Drinks & Preserves', 'Sides & Salads'],
    signatureIngredients: ['Cinnamon', 'Peanut butter', 'Dark chocolate', 'Apples', 'Cabbage'],
  },
  {
    name: 'Oklahoma', slug: 'oklahoma', code: 'OK', region: 'Southwest & Texas',
    tagline: 'Onion-smash burgers, Native fry bread, and chicken-fried steak.',
    traditions: [
      { title: 'Oklahoma Onion Burgers', description: 'Born in the 1920s to stretch beef, paper-thin yellow onions are pressed directly into sizzling beef patties until caramelized.' },
      { title: 'Skillet Comfort & Fry Bread', description: 'Golden puffy fry bread, black-eyed peas, okra, and cream-gravy steak unite Plains and Indigenous kitchens.' },
    ],
    categories: ['Main Dishes', 'Breads & Biscuits', 'Sides & Salads', 'Desserts & Pies'],
    signatureIngredients: ['Yellow onions', 'Ground beef', 'Black-eyed peas', 'Pecans', 'Buttermilk'],
  },
  {
    name: 'Oregon', slug: 'oregon', code: 'OR', region: 'Pacific Coast',
    tagline: 'Willamette hazelnuts, marionberry pies, and cedar-planked salmon.',
    traditions: [
      { title: 'Marionberry & Hazelnut Baking', description: 'Developed in Oregon, jewel-dark marionberries pair with roasted Willamette Valley hazelnuts in crisp tarts and crumbles.' },
      { title: 'Pacific Northwest Foraging', description: 'Autumn chanterelle mushrooms, fresh Dungeness crab, and Chinook salmon highlight the state’s lush forests and coast.' },
    ],
    categories: ['Desserts & Pies', 'Seafood', 'Sides & Salads', 'Main Dishes'],
    signatureIngredients: ['Marionberries', 'Hazelnuts', 'Chanterelles', 'Salmon', 'Pears'],
  },
  {
    name: 'Pennsylvania', slug: 'pennsylvania', code: 'PA', region: 'Mid-Atlantic',
    tagline: 'Pennsylvania Dutch baking, shoofly pie, soft pretzels, and hearty soups.',
    traditions: [
      { title: 'Shoofly Pie & Soft Pretzels', description: 'Rich dark molasses crumb pies and lye-dipped soft pretzels reflect centuries of Lancaster and Philadelphia baking traditions.' },
      { title: 'Chicken Corn Soup', description: 'Slow-simmered broth with sweet corn, pulled chicken, and rivels (small handmade egg-and-flour noodles).' },
    ],
    categories: ['Desserts & Pies', 'Breads & Biscuits', 'Soups & Stews', 'Main Dishes'],
    signatureIngredients: ['Molasses', 'Sweet corn', 'Brown butter', 'Mushrooms', 'Apples'],
  },
  {
    name: 'Rhode Island', slug: 'rhode-island', code: 'RI', region: 'New England',
    tagline: 'Clear-broth clam chowder, crispy calamari, and johnnycakes.',
    traditions: [
      { title: 'Clear Clam Chowder & Stuffies', description: 'Narragansett Bay quahogs baked in their shells with linguica and breadcrumbs, plus clean savory clam broth without cream.' },
      { title: 'Narragansett Johnnycakes', description: 'Stone-ground flint cornmeal griddled crisp on cast iron and served with salted butter or maple syrup.' },
    ],
    categories: ['Seafood', 'Soups & Stews', 'Breads & Biscuits', 'Breakfast & Brunch'],
    signatureIngredients: ['Quahogs', 'Flint cornmeal', 'Calamari', 'Linguica', 'Thyme'],
  },
  {
    name: 'South Carolina', slug: 'south-carolina', code: 'SC', region: 'Southeast',
    tagline: 'Lowcountry shrimp & grits, Carolina Gold rice, and mustard barbecue.',
    traditions: [
      { title: 'Carolina Gold Rice & Lowcountry Pots', description: 'Frogmore stew, red rice, and pilau carry deep Gullah Geechee and African culinary heritage along the Sea Islands.' },
      { title: 'Midlands Mustard Barbecue', description: 'Tangy golden mustard sauce enriches slow-cooked pork shoulder alongside braised greens and crisp benne wafers.' },
    ],
    categories: ['Seafood', 'BBQ & Smoked', 'Main Dishes', 'Sides & Salads'],
    signatureIngredients: ['Carolina Gold rice', 'Heirloom grits', 'Gulf shrimp', 'Yellow mustard', 'Benne seeds'],
  },
  {
    name: 'South Dakota', slug: 'south-dakota', code: 'SD', region: 'Midwest',
    tagline: 'Kuchen custard tarts, chislic skewers, and bison stews.',
    traditions: [
      { title: 'German-Russian Kuchen', description: 'A tender sweet-dough crust filled with silky cinnamon custard and orchard fruits such as peach, prune, or apple.' },
      { title: 'Plains Chislic & Wojapi', description: 'Crisp cubed beef or lamb tossed in garlic salt alongside traditional berry wojapi sauce.' },
    ],
    categories: ['Desserts & Pies', 'Main Dishes', 'Soups & Stews', 'Breads & Biscuits'],
    signatureIngredients: ['Bison', 'Plums & berries', 'Peaches', 'Garlic', 'Cream'],
  },
  {
    name: 'Tennessee', slug: 'tennessee', code: 'TN', region: 'Southeast',
    tagline: 'Memphis dry-rub ribs, Nashville hot chicken, and cast-iron cornbread.',
    traditions: [
      { title: 'Memphis Smokehouses', description: 'Pork ribs seasoned heavily with paprika, black pepper, and garlic, slow-cooked over hickory coals.' },
      { title: 'Skillet Cornbread & Hot Chicken', description: 'Unsweetened buttermilk cornbread baked in blazing-hot lard-greased cast iron, and cayenne-glazed crisp fried chicken.' },
    ],
    categories: ['BBQ & Smoked', 'Breads & Biscuits', 'Main Dishes', 'Sides & Salads'],
    signatureIngredients: ['Pork ribs', 'Cayenne', 'White cornmeal', 'Buttermilk', 'Cast iron lard'],
  },
  {
    name: 'Texas', slug: 'texas', code: 'TX', region: 'Southwest & Texas',
    tagline: 'Post-oak smoked brisket, Tex-Mex breakfast tacos, and pecan pies.',
    traditions: [
      { title: 'Central Texas Barbecue', description: 'Beef brisket trimmed, rubbed simply with coarse black pepper and kosher salt, and smoked low and slow over post oak wood.' },
      { title: 'Tex-Mex & Pecan Heritage', description: 'Flour tortillas, slow-simmered bean-free chili con carne, and toasted Texas pecan pies bridge borderland and ranch kitchens.' },
    ],
    categories: ['BBQ & Smoked', 'Main Dishes', 'Desserts & Pies', 'Breakfast & Brunch'],
    signatureIngredients: ['Beef brisket', 'Coarse black pepper', 'Post oak', 'Pecans', 'Dried chiles'],
  },
  {
    name: 'Utah', slug: 'utah', code: 'UT', region: 'Mountain West',
    tagline: 'Dutch-oven potatoes, honey butter scones, and orchard fruit preserves.',
    traditions: [
      { title: 'Warm Utah Scones & Honey Butter', description: 'Puffy fried yeast breads brushed generously with whipped mountain honey butter.' },
      { title: 'Pioneer Pantry Baking', description: 'Hearty casserole suppers, tart cherries, raspberries, and golden apricots preserved for winter months.' },
    ],
    categories: ['Breads & Biscuits', 'Sides & Salads', 'Desserts & Pies', 'Drinks & Preserves'],
    signatureIngredients: ['Raw honey', 'Potatoes', 'Apricots', 'Raspberries', 'Cheddar'],
  },
  {
    name: 'Vermont', slug: 'vermont', code: 'VT', region: 'New England',
    tagline: 'Aged sharp cheddar, wood-fired maple syrup, and orchard apple pie.',
    traditions: [
      { title: 'Maple & Aged Cheddar', description: 'Classic New England apple pie baked crisp and served alongside a slice of sharp Vermont clothbound cheddar.' },
      { title: 'Farmstead Pantry', description: 'Heirloom winter squash soups, stone-milled whole grain loaves, and cider reductions define cool-weather cooking.' },
    ],
    categories: ['Desserts & Pies', 'Breakfast & Brunch', 'Soups & Stews', 'Breads & Biscuits'],
    signatureIngredients: ['Maple syrup', 'Aged cheddar', 'Apples', 'Butternut squash', 'Whole wheat'],
  },
  {
    name: 'Virginia', slug: 'virginia', code: 'VA', region: 'Southeast',
    tagline: 'Salt-cured country ham, Brunswick stew, peanuts, and apple cider.',
    traditions: [
      { title: 'Virginia Country Ham & Biscuits', description: 'Dry-cured, aged ham shaved paper thin and tucked into warm tender buttermilk biscuits.' },
      { title: 'Shenandoah Orchard Cooking', description: 'Autumn apples simmered into deeply caramelized dark apple butter alongside smoky tomato-corn Brunswick stew.' },
    ],
    categories: ['Breads & Biscuits', 'Soups & Stews', 'Main Dishes', 'Drinks & Preserves'],
    signatureIngredients: ['Country ham', 'Virginia peanuts', 'Apples', 'Buttermilk', 'Tomatoes'],
  },
  {
    name: 'Washington', slug: 'washington', code: 'WA', region: 'Pacific Coast',
    tagline: 'Puget Sound oysters, Yakima orchard fruit, and rain-shadow grains.',
    traditions: [
      { title: 'Pacific Shellfish & Cedar Salmon', description: 'Briny Puget Sound oysters, Manila clams steamed in broth, and wild Chinook salmon cooked over glowing coals.' },
      { title: 'Yakima & Palouse Harvest', description: 'Crisp Honeycrisp apples, sweet Rainier cherries, and heritage wheat and lentils from eastern Washington.' },
    ],
    categories: ['Seafood', 'Desserts & Pies', 'Sides & Salads', 'Soups & Stews'],
    signatureIngredients: ['Manila clams', 'Salmon', 'Apples', 'Rainier cherries', 'Lentils'],
  },
  {
    name: 'West Virginia', slug: 'west-virginia', code: 'WV', region: 'Southeast',
    tagline: 'Pepperoni rolls, spring wild ramps, and skillet-baked cornbread.',
    traditions: [
      { title: 'Appalachian Pepperoni Rolls', description: 'Invented in the 1920s for coal miners’ lunch pails: soft white bread baked around spiced pepperoni so oils soak into the crumb.' },
      { title: 'Spring Ramps & Bean Pots', description: 'Foraged wild mountain leeks sautéed with potatoes and bacon alongside simmering pinto beans and cornbread.' },
    ],
    categories: ['Breads & Biscuits', 'Sides & Salads', 'Soups & Stews', 'Main Dishes'],
    signatureIngredients: ['Wild ramps', 'Pepperoni', 'Pinto beans', 'Cornmeal', 'Apples'],
  },
  {
    name: 'Wisconsin', slug: 'wisconsin', code: 'WI', region: 'Midwest',
    tagline: 'Artisan dairy cheeses, Friday fish fries, and Dane County kringle.',
    traditions: [
      { title: 'Friday Night Fish Fry', description: 'Lake perch or walleye dipped in crisp beer batter and served with marble rye, coleslaw, and tartar sauce.' },
      { title: 'Dairy & Kringle Baking', description: 'Flaky ring-shaped Danish pastries filled with tart cherry or almond paste, plus sharp aged cheddar soups.' },
    ],
    categories: ['Seafood', 'Desserts & Pies', 'Soups & Stews', 'Breakfast & Brunch'],
    signatureIngredients: ['Aged cheddar', 'Butter', 'Walleye', 'Cranberries', 'Marble rye'],
  },
  {
    name: 'Wyoming', slug: 'wyoming', code: 'WY', region: 'Mountain West',
    tagline: 'Cast-iron camp bread, slow-simmered chili, and chokecherry preserves.',
    traditions: [
      { title: 'Range & Dutch Oven Cooking', description: 'Sturdy stews, braised bison roasts, and coal-baked biscuits remain essential to ranch and backcountry kitchens.' },
      { title: 'Mountain Berry Pantry', description: 'Late-summer chokecherries and buffalo berries simmered into tart syrups for sourdough griddle cakes.' },
    ],
    categories: ['Main Dishes', 'Soups & Stews', 'Breads & Biscuits', 'Drinks & Preserves'],
    signatureIngredients: ['Bison', 'Pinto beans', 'Chokecherries', 'Sourdough', 'Potatoes'],
  },
];

export const STATE_BY_SLUG = new Map<string, StateDefinition>(
  US_STATES.map((s) => [s.slug, s]),
);

export function getStateName(slug: string): string {
  return STATE_BY_SLUG.get(slug)?.name ?? slug;
}
