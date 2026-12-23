// Fridge Brain: foods, recipes and matching (no drawing), so it can be tested on its own.

// ===== FOODS =====
// id: [name, icon, place, days it keeps, strict, other names, easy way to get it]
// place: f = fridge, c = counter, p = cupboard, z = freezer.  days 0 = no countdown.
// strict 1 = unsafe after its days, so it's never put in a recipe. strict 0 = look and smell first.
// Meat, fish and leftover times follow the FoodSafety.gov cold storage chart. The rest are rough guides.
const FOODS = {
  chicken: ["Chicken","🍗","f",2,1,"turkey wings|turkey thighs|turkey thigh|turkey legs|turkey drumsticks|turkey fillets|turkey neck|turkey cutlets|turkey tenderloin|chicken|chicken breast|chicken breasts|chicken thigh|chicken thighs|chicken tenders|chicken legs|drumsticks|chicken wings","Meat aisle, or a frozen bag that keeps for months"],
  rotisserie: ["Cooked chicken","🍗","f",3,1,"rotisserie chicken|cooked chicken|shredded chicken|grilled chicken|pulled chicken|leftover chicken","Rotisserie chicken by the deli"],
  gbeef: ["Ground beef","🥩","f",2,1,"ground beef|hamburger|hamburger meat|beef mince|ground meat","Meat aisle, and it freezes well"],
  patties: ["Burger patties","🍔","f",2,1,"burger patties|burger patty|hamburger patties|beef patties|hamburger beef patties|burgers|beef burgers|cheeseburgers|angus burgers|angus patties|angus beef patties|bubba burgers|turkey burgers|turkey patties|turkey burger patties|quarter pound patties","Freezer aisle, or fresh in the meat aisle"],
  gturkey: ["Ground turkey","🦃","f",2,1,"ground turkey|ground chicken|ground pork|turkey mince","Meat aisle, next to ground beef"],
  steak: ["Steak","🥩","f",4,1,"steak|steaks|beef|stir fry beef|roast beef cut|chuck roast","Meat aisle"],
  pork: ["Pork chops","🥓","f",4,1,"pork|pork chop|pork chops|pork loin|pork tenderloin|ribs|pork ribs|pork shoulder|pork roast","Meat aisle, often cheaper than beef"],
  sausage: ["Raw sausage","🌭","f",2,1,"sausage|sausages|breakfast sausage|sausage patties|sausage links|italian sausage|raw sausage|chorizo|bratwurst|brats","Meat aisle"],
  smoked: ["Smoked sausage","🌭","f",7,1,"smoked sausage|kielbasa|cooked sausage|andouille|hot dogs|hot dog|hotdogs|hot links|cocktail sausages|little smokies","Near the hot dogs, already cooked"],
  bacon: ["Bacon","🥓","f",7,1,"bacon|turkey bacon","Near the hot dogs"],
  ham: ["Deli meat","🥪","f",5,1,"ham|deli meat|lunch meat|turkey|sliced turkey|salami|pepperoni|deli turkey|deli ham|pastrami|bologna|prosciutto|spam|sliced ham|roast beef|corned beef","Deli section"],
  fish: ["Fish","🐟","f",2,1,"fish|salmon|tilapia|cod|fish fillets|trout|catfish|halibut|mahi|swai|frozen fish","Frozen fillets are the easy option"],
  shrimp: ["Shrimp","🍤","f",2,1,"shrimp|prawns","Freezer aisle, thaws fast in cold water"],
  leftovers: ["Leftovers","🍱","f",3,1,"lasagna|leftovers|leftover food|takeout|pulled pork",""],
  crice: ["Cooked rice","🍚","f",3,1,"cooked rice|leftover rice|day old rice","Cook a pot, or grab a microwave pouch"],
  meat: ["Other meat or seafood","🥩","f",2,1,"meat|lamb|veal|duck|crab|lobster|scallops|clams|mussels|liver|beef stew meat|stew meat","Meat aisle"],
  tofu: ["Tofu","⬜","f",5,1,"tofu","Produce section"],
  eggs: ["Eggs","🥚","f",28,0,"egg|eggs|carton of eggs|dozen eggs|egg whites|liquid eggs","Any grocery or corner store"],
  milk: ["Milk","🥛","f",7,0,"milk|oat milk|almond milk|soy milk|gallon of milk","Any grocery or corner store"],
  butter: ["Butter","🧈","f",60,0,"butter|margarine","Any grocery or corner store"],
  cheese: ["Cheese","🧀","f",14,0,"cheese|shredded cheese|cheddar|mozzarella|mexican cheese|cheddar cheese|mozzarella cheese|string cheese|feta|feta cheese|pepper jack|monterey jack|colby jack|gouda|goat cheese|cotija|parmesan blend","Dairy aisle, and it freezes fine"],
  slices: ["Sliced cheese","🧀","f",21,0,"sliced cheese|cheese slices|cheese singles|singles|singles cheese|kraft singles|kraft singles cheese|kraft cheese singles|kraft slices|kraft cheese|kraft american cheese|american cheese|american cheese slices|american slices|american singles|velveeta|velveeta slices|provolone|provolone cheese|swiss|swiss cheese","Deli or dairy aisle"],
  parm: ["Parmesan","🧀","f",45,0,"parmesan|parmesan cheese|parm","Pasta aisle or dairy"],
  crcheese: ["Cream cheese","🧀","f",14,0,"cream cheese","Dairy aisle"],
  sourcream: ["Sour cream","🥣","f",14,0,"sour cream","Dairy aisle"],
  yogurt: ["Yogurt","🥣","f",10,0,"yogurt|greek yogurt|yogurts","Dairy aisle"],
  cream: ["Heavy cream","🥛","f",7,0,"cream|heavy cream|half and half|whipping cream|whipped cream|coffee creamer|creamer","Dairy aisle"],
  peppers: ["Bell peppers","🫑","f",8,0,"pepper|peppers|bell pepper|bell peppers|red pepper|green pepper|red peppers|green peppers","Produce, or a frozen sliced bag"],
  broccoli: ["Broccoli","🥦","f",5,0,"broccoli","Produce, or a frozen bag"],
  spinach: ["Spinach","🥬","f",5,0,"spinach|baby spinach|kale","Produce, or a frozen block"],
  lettuce: ["Lettuce","🥬","f",6,0,"lettuce|salad mix|salad|romaine|bagged salad","Produce, bagged is easiest"],
  carrots: ["Carrots","🥕","f",21,0,"carrot|carrots|baby carrots","Produce, cheap and keeps for weeks"],
  celery: ["Celery","🥬","f",14,0,"celery","Produce"],
  mushrooms: ["Mushrooms","🍄","f",6,0,"mushroom|mushrooms","Produce, or canned"],
  zucchini: ["Zucchini","🥒","f",6,0,"zucchini|squash|zucchinis","Produce"],
  cabbage: ["Cabbage","🥬","f",21,0,"cabbage|coleslaw mix|slaw mix","Produce, bagged slaw mix is easiest"],
  greenbeans: ["Green beans","🫛","f",6,0,"green beans|green bean","Produce, canned or frozen"],
  cucumber: ["Cucumber","🥒","f",7,0,"cucumber|cucumbers","Produce"],
  gonion: ["Green onions","🌱","f",8,0,"green onion|green onions|scallions","Produce, usually very cheap"],
  cilantro: ["Cilantro","🌿","f",6,0,"cilantro|parsley|basil|fresh herbs","Produce"],
  tomatoes: ["Tomatoes","🍅","c",6,0,"tomato|tomatoes|cherry tomatoes|grape tomatoes","Produce"],
  avocado: ["Avocado","🥑","c",4,0,"avocado|avocados","Produce, or a guacamole cup"],
  banana: ["Bananas","🍌","c",5,0,"banana|bananas","Any grocery or corner store"],
  apples: ["Apples","🍎","f",28,0,"apple|apples","Produce"],
  berries: ["Berries","🍓","f",4,0,"berries|strawberries|blueberries|raspberries|strawberry|blueberry","Produce, or a frozen bag"],
  lemon: ["Lemon or lime","🍋","f",21,0,"lemon|lemons|lime|limes|lemon juice|lime juice","Produce, or a squeeze bottle"],
  onion: ["Onion","🧅","c",30,0,"onion|onions|red onion|yellow onion","Produce, cheap and keeps for weeks"],
  potatoes: ["Potatoes","🥔","c",21,0,"potato|potatoes|sweet potato|sweet potatoes|mashed potatoes|instant mashed potatoes|red potatoes|russet potatoes|baby potatoes","Produce, cheap and keeps for weeks"],
  garlic: ["Garlic","🧄","c",45,0,"garlic|minced garlic|garlic cloves","Produce, or a jar of minced"],
  bread: ["Bread","🍞","c",6,0,"bread|loaf of bread|pizza dough|pizza crust|toast|sandwich bread|buns|hamburger buns|rolls|bagels|bagel|english muffins|english muffin|naan|pita|pita bread|croissants|biscuits|waffles|hoagie rolls|baguette|french bread|sourdough|hot dog buns|texas toast","Any grocery or corner store"],
  tortillas: ["Tortillas","🫓","c",10,0,"tortilla|tortillas|flour tortillas|corn tortillas|wraps","Bread aisle or by the salsa"],
  salsa: ["Salsa","🥫","f",14,0,"salsa|pico de gallo|pico","Chip aisle"],
  hummus: ["Hummus","🥣","f",7,0,"hummus","Deli section"],
  rice: ["Rice","🍚","p",0,0,"rice|white rice|brown rice|jasmine rice","Dry goods, a big bag lasts ages"],
  pasta: ["Pasta","🍝","p",0,0,"pasta|spaghetti|noodles|penne|macaroni|egg noodles|rotini|lasagna noodles|lasagna noodles|lasagna sheets|fettuccine|fettuccini|linguine|bowtie pasta|elbow macaroni|angel hair|orzo|rice noodles|udon|soba|lo mein noodles","Pasta aisle"],
  ramen: ["Ramen","🍜","p",0,0,"ramen|instant ramen|instant noodles|ramen noodles|cup noodles|top ramen|instant noodle","Soup aisle, one of the cheapest things there"],
  psauce: ["Pasta sauce","🥫","p",0,0,"pasta sauce|spaghetti sauce|marinara|marinara sauce|tomato sauce","Pasta aisle"],
  ctomato: ["Canned tomatoes","🥫","p",0,0,"canned tomatoes|diced tomatoes|crushed tomatoes|can of tomatoes|tomato paste|stewed tomatoes|rotel","Canned aisle"],
  beans: ["Canned beans","🥫","p",0,0,"beans|black beans|kidney beans|pinto beans|canned beans|refried beans|chickpeas|garbanzo beans|chili beans|baked beans|white beans|great northern beans|black eyed peas","Canned aisle"],
  corn: ["Corn","🌽","p",0,0,"corn|corn on the cob|canned corn|frozen corn","Canned or frozen"],
  peas: ["Frozen peas","🫛","z",0,0,"peas|frozen peas|frozen veggies|frozen vegetables|mixed vegetables|frozen mixed vegetables|edamame|stir fry vegetables|frozen stir fry","Freezer aisle, keeps for months"],
  icecream: ["Ice cream","🍨","z",0,0,"ice cream|popsicles|popsicle|ice cream sandwiches",""],
  tuna: ["Canned tuna","🐟","p",0,0,"tuna|canned tuna|tuna fish|canned chicken|canned salmon|sardines|canned crab","Canned aisle"],
  broth: ["Broth","🥣","p",0,0,"broth|chicken broth|beef broth|vegetable broth|stock|chicken stock|bouillon|bouillon cubes","Soup aisle, bouillon cubes last longest"],
  oats: ["Oats","🌾","p",0,0,"oats|oatmeal","Cereal aisle"],
  pbutter: ["Peanut butter","🥜","p",0,0,"peanut butter","Bread aisle"],
  chips: ["Tortilla chips","🔺","p",0,0,"tortilla chips|corn chips","Chip aisle"],
  gnocchi: ["Gnocchi","🥟","p",0,0,"gnocchi","Pasta aisle, cooks in minutes"],
  alfredo: ["Alfredo sauce","🥣","p",0,0,"alfredo sauce|alfredo|jar of alfredo|white sauce|white pasta sauce","Next to the pasta sauce"],
  pesto: ["Pesto","🌿","p",0,0,"pesto|pesto sauce|basil pesto","Pasta aisle"],
  ravioli: ["Ravioli or tortellini","🥟","f",5,0,"ravioli|tortellini|stuffed pasta|raviolis","Fridge case by the pasta, or frozen"],
  mac: ["Boxed mac and cheese","🧀","p",0,0,"macncheese|boxed mac|velveeta shells","Pasta aisle"],
  csoup: ["Canned soup","🥫","p",0,0,"soup|canned soup|can of soup|tomato soup|vegetable soup|chicken noodle soup|chicken soup|cream of mushroom soup|cream of chicken soup|cream of mushroom|cream of chicken|clam chowder","Soup aisle"],
  lentils: ["Lentils","🟤","p",0,0,"lentils|dried lentils|split peas","By the dry beans, very cheap"],
  quinoa: ["Quinoa or couscous","🌾","p",0,0,"quinoa|couscous|farro|barley","By the rice"],
  fries: ["Frozen fries or tots","🍟","z",0,0,"fries|french fries|tater tots|tots|hash browns|hashbrowns|frozen potatoes|frozen fries","Freezer aisle"],
  meatballs: ["Frozen meatballs","🧆","z",0,0,"meatballs|frozen meatballs|meatball","Freezer aisle, already cooked"],
  nuggets: ["Frozen nuggets or fish sticks","🍗","z",0,1,"nuggets|chicken nuggets|fish sticks|chicken strips|popcorn chicken|corn dogs|frozen chicken patties|chicken patties","Freezer aisle"],
  pizza: ["Pizza","🍕","z",0,1,"pizza|frozen pizza|hot pockets|pizza rolls|frozen dinner|frozen dinners|tv dinner|tv dinners|frozen burritos","Freezer aisle"],
  cauliflower: ["Cauliflower","🥦","f",6,0,"cauliflower|cauliflower rice|romanesco","Produce, or a frozen bag"],
  asparagus: ["Other vegetables","🌱","f",4,0,"asparagus|brussels sprouts|brussel sprouts|bok choy|eggplant|beets|leeks|snap peas|snow peas|bean sprouts|radishes|turnips|okra|artichokes","Produce"],
  jalapeno: ["Hot peppers","🌶️","f",10,0,"jalapeno|jalapenos|serrano|serranos|hot peppers|poblano|poblanos","Produce"],
  ginger: ["Ginger","🫚","f",21,0,"ginger|fresh ginger|ginger root","Produce"],
  cottage: ["Cottage cheese or ricotta","🥣","f",7,0,"cottage cheese|ricotta|ricotta cheese","Dairy aisle"],
  fruit: ["Fruit","🍇","f",6,0,"fruit|oranges|orange|grapes|pineapple|mango|mangos|mangoes|peaches|peach|pears|pear|watermelon|melon|cantaloupe|kiwi|kiwis|cherries|plums|tangerines|mandarins|clementines|grapefruit|pomegranate","Produce"],
  pickled: ["Pickles or olives","🥒","f",60,0,"pickles|pickle|olives|relish|sauerkraut|kimchi|capers|banana peppers|pickled jalapenos","Condiment aisle"],
  dressing: ["Salad dressing","🥗","f",60,0,"ranch|ranch dressing|salad dressing|dressing|italian dressing|caesar dressing|blue cheese dressing|vinaigrette|thousand island","Salad dressing aisle"],
  sauce: ["Sauce","🥫","f",30,0,"teriyaki sauce|enchilada sauce|worcestershire|worcestershire sauce|steak sauce|sweet-sour sauce|sweet chili sauce|hoisin|hoisin sauce|oyster sauce|fish sauce|stir fry sauce|curry sauce|curry paste|cranberry sauce|tartar sauce|gravy|sauce|vinegar|apple cider vinegar|balsamic vinegar","Condiment aisle"],
  dip: ["Dip","🥣","f",7,0,"queso|guacamole|guac|tzatziki|dip|french onion dip|spinach dip|bean dip","Deli or chip aisle"],
  jam: ["Jam or spread","🍓","f",90,0,"jam|jelly|preserves|nutella|marmalade|grape jelly|strawberry jam","Bread aisle"],
  nuts: ["Nuts","🥜","p",0,0,"nuts|almonds|walnuts|peanuts|cashews|pecans|mixed nuts|trail mix|sunflower seeds","Snack or baking aisle"],
  cmilk: ["Coconut milk","🥥","p",0,0,"coconut milk|coconut cream|can of coconut milk","Asian foods aisle"],
  crumbs: ["Breadcrumbs or stuffing","🍞","p",0,0,"breadcrumbs|bread crumbs|panko|croutons|stuffing|stuffing mix","Baking aisle"],
  cereal: ["Cereal or granola","🥣","p",0,0,"cereal|granola|granola bars|protein bars|pop tarts","Cereal aisle"],
  snack: ["Snacks","🍿","p",0,0,"chips|potato chips|crackers|pretzels|popcorn|cookies|candy|chocolate|chocolate chips|snacks|pudding|jello|brownie mix|cake mix|cornbread mix|baking mix","Snack aisle"],
  drink: ["Juice and cold drinks","🥤","f",10,0,"juice|orange juice|apple juice|cranberry juice|grape juice|lemonade|iced tea","Drinks aisle"],
  shelf: ["Soda, coffee and tea","🥤","p",0,0,"soda|water|bottled water|sparkling water|coffee|tea|beer|wine|energy drinks|gatorade|sports drinks","Drinks aisle"],
  spice: ["Spices and seasoning","🌿","p",0,0,"spices|seasoning|paprika|smoked paprika|cinnamon|thyme|rosemary|turmeric|curry powder|garam masala|cayenne|red pepper flakes|onion powder|nutmeg|bay leaves|ranch seasoning|everything bagel seasoning|lemon pepper|old bay|steak seasoning|cajun seasoning|sesame seeds|bouillon powder","Spice aisle"],
  baking: ["Baking supplies","🧁","p",0,0,"baking powder|baking soda|yeast|vanilla|vanilla extract|cornstarch|corn starch|cocoa powder|cornmeal|almond flour|powdered sugar|sprinkles|frosting|food coloring|gelatin|condensed milk|evaporated milk|powdered milk|pie crust|masa|bisquick","Baking aisle"],
  // Basics: switched on or off in the Basics list
  oil: ["Cooking oil","🫒","b",0,0,"oil|olive oil|vegetable oil|canola oil|cooking spray|sesame oil|avocado oil|coconut oil","Baking aisle"],
  salt: ["Salt and pepper","🧂","b",0,0,"salt|black pepper|salt and pepper","Spice aisle"],
  gpowder: ["Garlic powder","🧄","b",0,0,"garlic powder|garlic salt","Spice aisle"],
  chili: ["Chili powder or taco seasoning","🌶️","b",0,0,"chili powder|taco seasoning|cumin|chili seasoning","Spice aisle, a packet is cheap"],
  italian: ["Italian seasoning","🌿","b",0,0,"italian seasoning|oregano|dried basil","Spice aisle"],
  soy: ["Soy sauce","🍶","b",0,0,"soy sauce","Asian foods aisle"],
  hot: ["Hot sauce","🌶️","b",0,0,"hot sauce|sriracha|buffalo sauce","Condiment aisle"],
  mayo: ["Mayo","🥚","b",0,0,"mayo|mayonnaise","Condiment aisle"],
  mustard: ["Mustard","🟡","b",0,0,"mustard|dijon|dijon mustard","Condiment aisle"],
  ketchup: ["Ketchup","🍅","b",0,0,"ketchup","Condiment aisle"],
  honey: ["Honey or sugar","🍯","b",0,0,"honey|sugar|brown sugar|syrup|maple syrup","Baking aisle"],
  flour: ["Flour","🌾","b",0,0,"flour|pancake mix","Baking aisle"],
  bbq: ["BBQ sauce","🍖","b",0,0,"bbq sauce|barbecue sauce|bbq","Condiment aisle"],
};
const DEFAULT_BASICS = ["oil", "salt"];

// If you're missing the first thing, one of these works instead
const SWAPS = { gbeef: ["patties"], patties: ["gbeef"], ravioli: ["pasta", "gnocchi"], gnocchi: ["ravioli"], sourcream: ["yogurt"], parm: ["cheese"], cream: ["milk","crcheese"], broth: ["ramen"], garlic: ["gpowder"], gpowder: ["garlic"], gonion: ["onion"], tortillas: ["bread"], butter: ["oil"], lettuce: ["cabbage","spinach"], salsa: ["tomatoes","ctomato"], bread: ["tortillas"], mayo: ["yogurt"], psauce: ["ctomato"], crice: ["rice"], tomatoes: ["salsa"] };

// ===== RECIPES =====
// need: every line is required; "a|b" means either one works.  extra: nice if you have it.
const R = (name, icon, mins, need, extra, steps) => ({ id: name.toLowerCase().replace(/[^a-z]+/g, "-"), name, icon, mins, need: need.split(" ").map(s => s.split("|")), extra: extra ? extra.split(" ") : [], steps });
const RECIPES = [
  // Jars, boxes and freezer food turned into real meals
  R("Chicken alfredo","🍝",25,"alfredo pasta|ravioli chicken|rotisserie|shrimp","broccoli spinach peas mushrooms parm garlic bacon",["Boil the pasta and save half a cup of the water. Broccoli can go in for the last 3 minutes.","Cut up the raw chicken and cook in an oiled pan 6 to 8 minutes, until 165°F inside (shrimp needs 145°F). Already-cooked chicken just needs warming.","Turn the heat to low and stir in the Alfredo sauce with a splash of pasta water.","Add the pasta, toss and heat until steaming."]),
  R("Veggie alfredo pasta","🥦",15,"alfredo pasta|gnocchi|ravioli broccoli|spinach|peas|mushrooms|cauliflower|asparagus|zucchini","garlic parm ham bacon rotisserie",["Boil the pasta. Chopped broccoli or frozen peas can go in the same pot for the last 3 minutes.","Drain it all together.","Stir in the Alfredo sauce on low until steaming."]),
  R("White pizza","🍕",15,"alfredo tortillas|bread cheese","rotisserie bacon spinach mushrooms garlic tomatoes",["Heat the oven to 425°F.","Spread a thin layer of Alfredo on tortillas or bread and add the cheese. Any chicken or bacon should already be cooked.","Bake 6 to 8 minutes, until bubbly and crisp at the edges."]),
  R("Ravioli night","🥟",10,"ravioli psauce|alfredo|pesto|butter","parm spinach mushrooms garlic sausage",["Boil the ravioli until they float and are hot in the middle, about 4 to 7 minutes. Check the package.","Warm the sauce in a pan, or melt the butter with garlic.","Toss gently and top with cheese."]),
  R("Pesto pasta","🌿",20,"pesto pasta|gnocchi|ravioli chicken|rotisserie|tomatoes|shrimp|spinach|peas","parm lemon mushrooms",["Boil the pasta and save a little water.","Cook any raw chicken to 165°F or shrimp to 145°F.","Off the heat, toss everything with the pesto and a splash of pasta water."]),
  R("Loaded mac and cheese","🧀",15,"mac broccoli|peas|ham|tuna|bacon|smoked|gbeef|patties|rotisserie","cheese hot onion milk butter",["Make the mac and cheese like the box says. Broccoli or peas can boil with the noodles for the last 3 minutes.","Cook any bacon or ground beef first (160°F for beef).","Stir it all in and heat until steaming."]),
  R("Meatball subs","🥖",15,"meatballs bread psauce|alfredo|bbq","cheese peppers onion parm",["Simmer the frozen meatballs in the sauce about 12 minutes, until 165°F in the middle.","Toast the bread.","Load it up and add cheese while it's hot."]),
  R("Loaded fries","🍟",25,"fries cheese bacon|gbeef|patties|gturkey|beans|smoked|rotisserie","sourcream gonion hot jalapeno dressing",["Bake the fries like the bag says, until crisp.","Meanwhile cook the meat (160°F ground beef, 165°F turkey) or warm the beans.","Top the fries with the meat and cheese and bake 3 more minutes."]),
  R("Soup and grilled cheese","🍲",10,"csoup bread cheese butter|mayo|oil","ham tomatoes",["Heat the soup until it's steaming.","Butter the outsides of the bread and fill it with cheese.","Cook on medium-low 3 to 4 minutes a side, then dip."]),
  R("Lentil soup","🥣",35,"lentils broth onion|carrots|celery|garlic","ctomato potatoes spinach smoked italian",["Cook the chopped veggies in a little oil for 5 minutes.","Add 1 cup of rinsed lentils and 4 cups of broth.","Simmer 25 minutes, until soft. Spinach can go in at the end."]),
  // Cook once: plain batches that turn later meals into 5-minute ones
  R("Batch of shredded chicken","🍗",30,"chicken salt","gpowder onion broth",["Put the chicken in a pot, cover with water and add salt.","Bring to a boil, then simmer 15 to 20 minutes, until 165°F inside. Go do something else.","Shred it with two forks and split into single portions.","Keep 3 days' worth in the fridge and freeze the rest flat in bags."]),
  R("Batch of taco meat","🌮",20,"gbeef|gturkey chili","onion beans garlic",["Brown the meat in a pan until no pink is left (160°F beef, 165°F turkey). Drain it.","Stir in the seasoning and a splash of water. A can of beans stretches it further.","Split into single portions and freeze what you won't eat in 3 days."]),
  R("Batch of rice","🍚",25,"rice","salt butter",["Cook a big pot: 1 part rice to 2 parts water, covered on low for about 18 minutes.","Spread it out to cool, then get it in the fridge or freezer within an hour.","Portion into bags or bowls. Reheat with a splash of water until steaming hot."]),
  // 5 to 10 minutes from basic ingredients
  R("Microwave scramble","🍳",5,"eggs cheese|ham|spinach|salsa|rotisserie","milk peppers onion bread tortillas hot",["Beat 2 eggs in a mug or bowl with a splash of milk and any fillings.","Microwave 45 seconds, stir, then 30 seconds at a time until fully set with no liquid left.","Eat it as is, on toast or in a tortilla."]),
  R("Bean and rice bowl","🍚",5,"beans crice salsa|cheese|hot","corn avocado sourcream lettuce chili rotisserie",["Drain the beans and put them in a bowl with the cooked rice.","Microwave 2 minutes, stirring once, until steaming hot.","Top with salsa, cheese or whatever you have."]),
  R("Egg rice bowl","🍳",8,"eggs crice soy","gonion hot butter spinach peas",["Microwave the rice until steaming hot.","Fry or scramble 2 eggs until set.","Put them on the rice with soy sauce and hot sauce."]),
  R("Chicken rice bowl","🍗",5,"rotisserie crice salsa|soy|bbq|hot","beans corn cheese broccoli peppers avocado",["Put the cooked chicken and rice in a bowl. Both can go in straight from frozen.","Microwave 2 to 4 minutes, stirring halfway, until 165°F and steaming.","Add the sauce and any toppings."]),
  R("Tuna rice bowl","🐟",5,"tuna crice mayo|soy","hot corn cucumber avocado gonion",["Microwave the rice until steaming hot.","Mix the drained tuna with mayo and hot sauce.","Spoon it on the rice with soy sauce."]),
  R("Bean quesadilla","🫓",8,"beans tortillas cheese","salsa peppers corn sourcream",["Mash some drained beans onto half of a tortilla and add cheese.","Fold it and cook in a dry pan 2 to 3 minutes a side, until crisp and hot inside."]),
  R("Egg tacos","🌮",8,"eggs tortillas","cheese salsa hot beans avocado potatoes",["Scramble the eggs until set.","Warm the tortillas in the same pan or microwave.","Fill and top with salsa and cheese."]),
  R("Garlic butter noodles","🍜",10,"ramen|pasta butter garlic|gpowder","eggs parm soy hot peas spinach",["Boil the noodles and drain. Frozen peas can go in for the last minute.","Stir in butter, garlic and a little of the seasoning packet or salt.","Top with a fully cooked egg to make it a meal."]),
  R("Cabbage and egg stir fry","🥬",10,"cabbage eggs soy oil","carrots ramen gonion hot ham",["Cook a few handfuls of shredded cabbage in hot oil for 5 minutes. A bag of slaw mix skips the chopping.","Push it aside and scramble 2 eggs in the same pan until set.","Mix with soy sauce."]),
  R("Bean salad","🥗",8,"beans cucumber|tomatoes|peppers|corn|onion lemon|mustard|salsa","oil cheese tuna cilantro",["Rinse the beans.","Chop the veggies and mix it all with oil, salt and lemon or mustard.","No cooking, and it's still good tomorrow."]),
  // Step-ups from everyday food: tuna sandwich, instant ramen, ham and cheese, breakfast burritos
  R("Crispy tuna patties","🐟",20,"tuna eggs bread|oats|flour oil","onion mayo lemon mustard gonion lettuce",["Drain 2 cans of tuna really well.","Mix with 1 egg, a handful of torn-up bread or oats, salt, pepper and chopped onion if you have it.","Shape into 4 patties, pressing firmly so they hold together.","Fry in oil on medium 3 to 4 minutes a side, until browned and 160°F inside. Leave them alone until it's time to flip."]),
  R("Ramen stir fry","🍜",20,"ramen eggs|chicken|gbeef|gturkey|pork|shrimp|steak carrots|cabbage|peppers|broccoli|peas|mushrooms soy oil","garlic gonion honey hot",["Boil the noodles 1 minute less than the packet says, then drain. Save the seasoning.","Cook the egg or meat in a hot oiled pan until done (165°F chicken or turkey, 160°F ground beef or egg, 145°F the rest). Take it out.","Cook the chopped veggies on high for 3 to 4 minutes.","Add the noodles, 2 spoons of soy sauce and half the packet. Toss for a minute, then put the meat back in."]),
  R("Ham and cheese breakfast bake","🥧",55,"ham bread eggs milk cheese","mustard onion spinach peppers mushrooms butter",["Heat the oven to 350°F and grease a baking dish.","Tear up 6 slices of bread and mix with the chopped ham and cheese in the dish.","Beat 6 eggs with 2 cups of milk, salt and pepper. Pour it over and press the bread down to soak.","Bake 40 to 45 minutes, until puffed, golden and 160°F in the middle."]),
  R("Sausage and egg hash bake","🍳",50,"sausage potatoes eggs","cheese onion peppers hot spinach",["Heat the oven to 400°F.","Dice the potatoes small, toss with oil and salt, and roast 25 minutes.","Meanwhile brown the sausage in a pan until cooked through (160°F, or 165°F if it's chicken or turkey).","Mix the sausage into the potatoes, crack 4 eggs on top and bake about 10 more minutes, until the whites and yolks are firm."]),
  R("Chicken stir fry","🥘",25,"chicken peppers|broccoli|carrots|zucchini|cabbage|greenbeans|mushrooms rice|crice|ramen soy oil","garlic onion honey gonion",["Start the rice or noodles.","Cut the chicken into bite-size pieces. Cook in a hot oiled pan 6 to 8 minutes, until 165°F inside.","Take the chicken out. Cook the chopped veggies 4 to 5 minutes, until they soften but still have some bite.","Put the chicken back with 3 tablespoons of soy sauce and a spoon of honey if you have it. Stir 1 minute and serve."]),
  R("Sheet pan chicken and veggies","🍗",35,"chicken potatoes|broccoli|carrots|peppers|zucchini|greenbeans|cauliflower|asparagus oil salt","gpowder onion italian lemon",["Heat the oven to 425°F.","Cut the chicken and veggies into even chunks. Cut potatoes and carrots smaller, since they take longer.","Toss everything with oil, salt, pepper and any seasoning. Spread out on one pan.","Bake 25 to 30 minutes, until the chicken is 165°F inside."]),
  R("Chicken quesadillas","🫓",20,"chicken|rotisserie tortillas cheese","peppers onion salsa sourcream chili",["If the chicken is raw, slice it thin and cook in an oiled pan until 165°F inside.","Put cheese and chicken on half of a tortilla and fold it over.","Cook in a dry pan on medium, 2 to 3 minutes a side, until crisp and melted."]),
  R("Creamy chicken pasta","🍝",30,"chicken|rotisserie pasta cream|crcheese|milk parm|cheese","garlic spinach broccoli mushrooms butter",["Boil the pasta. Save a cup of the water before draining.","If the chicken is raw, cut it up and cook in an oiled pan until 165°F inside.","Turn the heat to low. Stir in the cream or cream cheese, then the cheese, thinning with pasta water.","Add the pasta and any veggies, and stir until coated."]),
  R("Chicken and rice soup","🍲",35,"chicken|rotisserie broth rice|crice|pasta carrots|celery|onion|peas","garlic lemon spinach",["Cook the chopped veggies in a little oil for 5 minutes.","Add about 6 cups of broth and the chicken. Simmer raw chicken 15 minutes, until 165°F inside, then shred it.","Add half a cup of dry rice and simmer 15 more minutes. Already-cooked rice only needs a few."]),
  R("BBQ chicken sandwiches","🥪",20,"chicken|rotisserie bbq bread","cheese cabbage onion",["Simmer raw chicken in water about 15 minutes, until 165°F inside. Skip this if it's already cooked.","Shred it with two forks and warm it in a pan with BBQ sauce.","Pile onto bread with cheese or slaw."]),
  R("Tacos","🌮",20,"gbeef|gturkey|steak|shrimp|fish tortillas|chips chili","cheese lettuce tomatoes salsa sourcream onion avocado",["Cook the meat in a hot pan. Ground beef needs 160°F, ground turkey 165°F, and steak, fish or shrimp 145°F.","Drain the fat. Stir in the seasoning and a splash of water, and simmer 2 minutes.","Warm the tortillas and top with whatever you've got."]),
  R("Chili","🌶️",40,"gbeef|gturkey beans ctomato|psauce chili","onion garlic peppers corn cheese",["Brown the meat with any onion or pepper until no pink is left (160°F beef, 165°F turkey).","Add the beans, tomatoes and 2 tablespoons of chili powder.","Simmer 25 minutes, stirring now and then. It's even better tomorrow."]),
  R("Spaghetti with meat sauce","🍝",25,"gbeef|gturkey|sausage pasta psauce|ctomato","onion garlic parm italian mushrooms",["Boil the pasta.","Brown the meat until no pink is left (160°F beef or pork, 165°F turkey). Drain the fat.","Add the sauce, simmer 10 minutes and spoon over the pasta."]),
  R("Patty melt","🥪",12,"patties bread slices|cheese","onion butter pickled mustard",["Cook the patties on medium-high, about 4 minutes a side, or 5 to 6 from frozen. They're done at 160°F in the middle (165°F for turkey).","Put each one between two slices of bread with cheese on both sides.","Toast the sandwich in butter or oil in the same pan until golden and melty. Cook sliced onion first if you want it."]),
  R("Cheeseburger wrap","🌯",10,"patties tortillas slices|cheese","lettuce tomatoes pickled onion ketchup mustard mayo",["Cook the patties, about 4 minutes a side, or 5 to 6 from frozen, until 160°F in the middle (165°F for turkey).","Chop them up and pile onto a tortilla with cheese and whatever burger toppings you have.","Roll it up. Toast it in the pan for a minute if you like it crisp."]),
  R("Burger bowl","🥗",12,"patties lettuce|rice|crice|fries|potatoes","cheese slices tomatoes pickled onion avocado dressing ketchup mustard",["Cook the patties, about 4 minutes a side, or 5 to 6 from frozen, until 160°F in the middle (165°F for turkey).","Heat up your rice or potatoes, or chop the lettuce, and put it in a bowl.","Chop the patties on top with cheese, toppings and a little dressing."]),
  R("Smash burgers","🍔",15,"gbeef|gturkey bread salt","cheese onion lettuce tomatoes ketchup mustard",["Roll the meat into loose balls and salt them.","Get a pan very hot. Put a ball in and smash it flat with a spatula.","Cook 2 minutes, flip, add cheese and cook until 160°F inside (165°F for turkey).","Toast the bread in the same pan."]),
  R("Beef and rice bowl","🍚",20,"gbeef|gturkey|steak rice|crice soy","garlic gonion honey broccoli carrots eggs hot",["Start the rice.","Brown the meat (160°F ground beef, 165°F turkey, 145°F steak) and drain it.","Add 3 tablespoons of soy sauce, plus garlic and a spoon of honey if you have them. Cook 2 minutes.","Serve over rice."]),
  R("Stuffed pepper skillet","🫑",30,"gbeef|gturkey peppers rice|crice ctomato|psauce|salsa","onion cheese garlic",["Brown the meat with the chopped peppers until cooked through (160°F beef, 165°F turkey).","Add the tomatoes, a cup of dry rice and 2 cups of water. Use no water if the rice is already cooked.","Cover and simmer 18 minutes, or 5 for cooked rice. Top with cheese."]),
  R("Steak and potatoes","🥩",35,"steak potatoes butter|oil salt","garlic greenbeans broccoli",["Cut the potatoes small and roast at 425°F with oil and salt for 30 minutes.","Salt the steak and cook in a very hot pan, 3 to 5 minutes a side, until 145°F inside.","Rest it at least 3 minutes before cutting. Melt butter and garlic over the top."]),
  R("Pork chops with veggies","🍽️",25,"pork broccoli|greenbeans|carrots|potatoes|apples|zucchini oil salt","gpowder honey mustard butter",["Season the chops with salt, pepper and garlic powder.","Cook in a hot oiled pan 4 to 6 minutes a side, until 145°F inside, then rest 3 minutes.","Cook the chopped veggies in the same pan so they pick up the flavor."]),
  R("Sausage and peppers","🌭",25,"sausage|smoked peppers onion","rice pasta bread garlic mustard",["Cook the sausage in a pan until browned. Raw sausage needs 160°F inside, or 165°F if it's chicken or turkey.","Take it out and cook the sliced peppers and onion until soft, about 8 minutes.","Slice the sausage back in. Serve on bread, rice or pasta."]),
  R("Smoked sausage skillet","🍳",30,"smoked potatoes oil","peppers onion cabbage cheese eggs",["Dice the potatoes small and cook in oil, covered, 12 to 15 minutes. Stir now and then.","Add sliced sausage and any veggies. Cook 8 more minutes until browned and steaming hot."]),
  R("Baked fish","🐟",20,"fish butter|oil lemon|gpowder|garlic","rice broccoli potatoes greenbeans",["Heat the oven to 400°F.","Put the fish on a pan with butter or oil, salt, and lemon or garlic.","Bake 10 to 15 minutes, until 145°F and it flakes with a fork."]),
  R("Garlic butter shrimp","🍤",15,"shrimp butter garlic|gpowder","pasta rice lemon parm hot",["Pat the shrimp dry.","Melt the butter with the garlic, 1 minute.","Cook the shrimp about 2 minutes a side, until pink and firm all the way through. Serve over pasta or rice."]),
  R("Egg fried rice","🍳",15,"eggs crice|rice soy oil","peas carrots gonion garlic ham bacon",["If you only have dry rice, cook it first and let it cool a bit.","Scramble the eggs in a hot oiled pan until set, then take them out.","Fry the rice and any veggies on high for 5 minutes, until steaming hot.","Stir in the soy sauce and the eggs."]),
  R("Loaded omelette","🍳",10,"eggs cheese|spinach|mushrooms|peppers|ham|tomatoes butter|oil","onion bacon salsa",["Cook any veggies in a pan until soft, then set them aside.","Beat 3 eggs with salt and pour into the buttered pan on medium-low.","When the top is nearly set, add the fillings, fold and cook 1 more minute until no liquid egg is left."]),
  R("Breakfast burritos","🌯",20,"eggs tortillas cheese","potatoes bacon sausage salsa beans peppers",["Cook any potatoes, bacon or sausage first, all the way through.","Scramble the eggs until set.","Wrap it all with cheese, and toast the burrito in a dry pan."]),
  R("Bacon and egg pasta","🥓",20,"bacon eggs pasta parm|cheese","peas garlic",["Boil the pasta and save a cup of the water.","Crisp the chopped bacon. Beat 2 eggs with a handful of cheese.","Turn the heat to low. Add the pasta and egg mix with a splash of water, stirring until thick and steaming (160°F)."]),
  R("Frittata","🥧",25,"eggs spinach|peppers|broccoli|zucchini|mushrooms|potatoes|tomatoes cheese","milk onion bacon ham",["Heat the oven to 375°F.","Cook the chopped veggies in an oven-safe pan until soft.","Pour in 8 beaten eggs with cheese and salt.","Bake 12 to 15 minutes, until the middle is set (160°F)."]),
  R("French toast","🍞",15,"bread eggs milk","butter honey berries banana",["Beat 2 eggs with half a cup of milk.","Dip the bread on both sides.","Fry in butter on medium, about 3 minutes a side, until golden and no longer wet inside."]),
  R("Grilled cheese and tomato","🧀",10,"bread cheese butter|mayo|oil","tomatoes ham bacon psauce",["Butter the outsides of the bread.","Fill with cheese and anything extra.","Cook on medium-low 3 to 4 minutes a side, until golden and melted."]),
  R("Bean and cheese burritos","🌯",15,"beans tortillas cheese","rice salsa sourcream chili peppers",["Drain the beans and warm them in a pan with seasoning, mashing some.","Fill the tortillas with beans, cheese and any extras.","Roll them up and toast in a dry pan."]),
  R("Nachos","🔺",15,"chips cheese beans|gbeef|gturkey|rotisserie","salsa sourcream avocado tomatoes gonion",["Cook any ground meat first (160°F beef, 165°F turkey).","Spread the chips on a pan. Add the toppings and cheese.","Bake at 400°F about 6 minutes, until melted. Add the cold stuff after."]),
  R("Black bean soup","🍲",25,"beans broth onion|peppers|carrots|celery","garlic chili salsa sourcream corn",["Cook the chopped veggies in oil until soft.","Add 2 cans of beans and 2 cups of broth. Simmer 15 minutes.","Mash about half of it so it thickens."]),
  R("Loaded baked potatoes","🥔",15,"potatoes cheese|sourcream|butter|beans","bacon broccoli gonion smoked",["Poke the potatoes with a fork and microwave 6 to 10 minutes, turning halfway, until soft.","Split them open and pile on the toppings.","Microwave 1 more minute to melt the cheese."]),
  R("Better ramen","🍜",10,"ramen eggs|spinach|mushrooms|carrots|cabbage|rotisserie|tofu","gonion soy hot garlic corn",["Boil the noodles with the packet.","Add thin veggies or cooked meat for the last 2 minutes.","Crack in an egg and simmer until the white and yolk are firm."]),
  R("Garlic veggie pasta","🍝",20,"pasta broccoli|spinach|zucchini|tomatoes|mushrooms|peppers|peas garlic|gpowder oil|butter","parm lemon cheese",["Boil the pasta and save a cup of the water.","Cook the veggies in oil with the garlic until soft.","Toss with the pasta, a splash of water and cheese."]),
  R("Tuna melt","🥪",10,"tuna bread mayo cheese","celery onion tomatoes mustard",["Mix the drained tuna with mayo and any chopped celery or onion.","Pile on bread with cheese.","Toast in a pan or under the broiler until melted."]),
  R("Tuna pasta","🐟",20,"tuna pasta cream|crcheese|milk|mayo","peas cheese lemon celery",["Boil the pasta, adding peas for the last 2 minutes.","Drain, then stir in the tuna and the creamy part on low heat.","Top with cheese."]),
  R("Tofu stir fry","🥘",25,"tofu peppers|broccoli|carrots|mushrooms|cabbage|greenbeans rice|crice|ramen soy oil","garlic honey gonion",["Press the tofu dry with a towel and cube it.","Fry in hot oil without moving it much, about 8 minutes, until golden.","Add the veggies for 4 minutes, then the soy sauce. Serve over rice."]),
  R("Big chopped salad","🥗",10,"lettuce|spinach|cabbage rotisserie|ham|eggs|beans|tuna","cucumber tomatoes carrots cheese avocado bacon",["Chop everything up.","Add the protein. Hard-boiled eggs take about 12 minutes.","Dress it with oil and lemon, or any dressing you have."]),
  R("Deli wrap","🌯",5,"ham tortillas|bread cheese|lettuce|hummus|crcheese","mustard mayo tomatoes cucumber",["Spread on the mustard, mayo or hummus.","Layer the meat, cheese and veggies.","Roll it tight and cut in half."]),
  R("Veggie fried cabbage","🥬",20,"cabbage onion|garlic|gpowder butter|oil","bacon smoked soy carrots",["Slice the cabbage thin.","Cook on medium-high in butter or oil about 12 minutes, until the edges brown.","Season well. Bacon or smoked sausage makes it a full meal."]),
  R("Gnocchi skillet","🥟",15,"gnocchi psauce|ctomato|butter spinach|tomatoes|mushrooms|cheese|sausage","parm garlic",["If you're using raw sausage, cook it through first (160°F, or 165°F if chicken or turkey).","Pan-fry the gnocchi in oil until crisp, about 6 minutes.","Add the sauce and veggies, simmer 3 minutes and top with cheese."]),
  R("Banana oat pancakes","🥞",15,"banana eggs oats","milk berries honey butter pbutter",["Mash 1 banana with 2 eggs and half a cup of oats.","Fry small spoonfuls on medium-low, 2 to 3 minutes a side, until firm in the middle."]),
  R("Smoothie","🥤",5,"berries|banana milk|yogurt","spinach pbutter oats honey",["Put the fruit and milk or yogurt in a blender.","Add a handful of ice and any extras.","Blend until smooth."]),
];

// ===== LOOKED-UP FOODS ===== turn Open Food Facts categories into one of our foods
const CATS = { sauces: "sauce", condiments: "sauce", "hot sauces": "sauce", dips: "dip", spreads: "jam", "sweet spreads": "jam", cheeses: "cheese", yogurts: "yogurt", milks: "milk", creams: "cream", butters: "butter", breads: "bread", "flatbreads": "bread", tortillas: "tortillas", pastas: "pasta", "stuffed pastas": "ravioli", noodles: "pasta", "instant noodles": "ramen", rices: "rice", cereals: "quinoa", "cereal grains": "quinoa", "breakfast cereals": "cereal", legumes: "lentils", "canned legumes": "beans", "common beans": "beans", soups: "csoup", broths: "broth", nuts: "nuts", seeds: "nuts", fruits: "fruit", "fresh fruits": "fruit", "dried fruits": "nuts", "fresh vegetables": "asparagus", vegetables: "asparagus", "leaf vegetables": "spinach", mushrooms: "mushrooms", "pickled vegetables": "pickled", olives: "pickled", pickles: "pickled", meats: "meat", "fresh meats": "meat", "prepared meats": "ham", hams: "ham", "cured sausages": "ham", sausages: "sausage", poultries: "chicken", chickens: "chicken", beef: "steak", pork: "pork", fishes: "fish", seafood: "meat", "canned fishes": "tuna", "salad dressings": "dressing", dressings: "dressing", pizzas: "pizza", "frozen ready made meals": "pizza", desserts: "snack", snacks: "snack", "sweet snacks": "snack", "salty snacks": "snack", confectioneries: "snack", "ice creams": "icecream", juices: "drink", beverages: "shelf", sodas: "shelf", waters: "shelf", teas: "shelf", coffees: "shelf", tofu: "tofu", "meat alternatives": "tofu", "plant based milks": "milk", eggs: "eggs", "chicken eggs": "eggs", pestos: "pesto", "tomato sauces": "psauce", "pasta sauces": "psauce" };
function guessFromCategories(name, products) {
  const stem = w => w.toLowerCase().replace(/[^a-z]/g, "").replace(/(ies|es|s)$/, ""), want = name.split(/\s+/).map(stem).filter(w => w.length > 2), votes = {};
  let n = 0;
  for (const p of products || []) {
    const title = String(p.product_name || p.product_name_en || "").split(/[\s,/-]+/).map(stem);
    if (!want.length || !want.every(w => title.includes(w))) continue;   // only products really called that
    n++;
    // categories run from broad to exact, so start at the exact end
    for (const c of [].concat(p.categories_tags || []).filter(t => /^en:/.test(t)).map(t => t.slice(3).replace(/-/g, " ")).reverse()) {
      const f = Object.hasOwn(CATS, c) ? CATS[c] : KNOWN.has(sameWord(c)) && KNOWN.get(sameWord(c)) !== "other" && FOODS[KNOWN.get(sameWord(c))][2] !== "b" ? KNOWN.get(sameWord(c)) : null;
      if (f) { votes[f] = (votes[f] || 0) + 1; break; }
    }
  }
  const best = Object.entries(votes).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] >= Math.max(1, n * 0.3) ? best[0] : null;
}

// ===== OPENED ===== cupboard food that has to go in the fridge once it's open: [days it keeps]
const OPENED = { alfredo: 5, psauce: 6, pesto: 7, broth: 4, csoup: 3, beans: 3, corn: 3, tuna: 3, ctomato: 5, cmilk: 4 };
function setSome(it, some, today) {
  it.some = some;
  if (some && it.place === "p" && OPENED[it.food]) Object.assign(it, { place: "f", on: today, mode: "guess", until: null, days: OPENED[it.food], opened: true });
}
// Foods saved before we knew them: look them up again
function relearn(items, learn = {}) {
  let n = 0;
  for (const it of items) if (!it.food) {
    if (it.other) continue;
    const hits = parseFoods(it.name).filter(p => p.food), food = learn[it.name.toLowerCase()] || (hits.length === 1 && FOODS[hits[0].food][2] !== "b" ? hits[0].food : null);
    if (food) { become(it, food); n++; }
  }
  return n;
}
function become(it, food) {
  it.other = false; const f = FOODS[food], shelved = it.place !== "z" || (FOODS[it.food] || [])[2] === "z"; Object.assign(it, { food, icon: f[1], strict: f[4], unsure: false });
  if (shelved) { it.opened = false; it.place = f[2]; if (it.mode === "guess") it.days = f[3]; }
}

// ===== FREEZER ===== months until quality drops. Frozen food stays safe, it just gets worse.
const FREEZE = { chicken: 9, rotisserie: 4, gbeef: 4, patties: 4, gturkey: 4, steak: 6, pork: 6, sausage: 2, smoked: 2, bacon: 1, ham: 2, fish: 3, shrimp: 6, meat: 4, leftovers: 3, crice: 3, bread: 3, tortillas: 3, cheese: 6, butter: 9, berries: 8, banana: 3, peppers: 8, broccoli: 8, spinach: 8, greenbeans: 8, peas: 8, corn: 8, icecream: 2, tofu: 3 };
// These come out mushy, split or watery
const NOFREEZE = ["lettuce", "cucumber", "sourcream", "eggs", "potatoes", "celery", "mayo", "cabbage", "hummus"];

// ===== MEAL PREP ===== recipes worth making double. true = the portions also freeze well
const PREP = { "lentil-soup": true, "chicken-alfredo": false, "batch-of-shredded-chicken": true, "batch-of-taco-meat": true, "batch-of-rice": true, "chili": true, "chicken-and-rice-soup": true, "black-bean-soup": true, "spaghetti-with-meat-sauce": true, "bbq-chicken-sandwiches": true, "bean-and-cheese-burritos": true, "breakfast-burritos": true, "sausage-and-egg-hash-bake": false, "ham-and-cheese-breakfast-bake": true, "crispy-tuna-patties": true, "stuffed-pepper-skillet": true, "beef-and-rice-bowl": true, "banana-oat-pancakes": true, "sausage-and-peppers": true, "tacos": true, "sheet-pan-chicken-and-veggies": false, "frittata": false, "chicken-stir-fry": false, "smoked-sausage-skillet": false };
const PREPTIP = { "tacos": "Freeze just the cooked meat. Add the fresh stuff later.", "bbq-chicken-sandwiches": "Freeze just the chicken, not the bread.", "chicken-and-rice-soup": "The rice soaks up broth, so add a splash when you reheat.", "breakfast-burritos": "Leave out the salsa, wrap each one and freeze. Then grab one at a time.", "bean-and-cheese-burritos": "Leave out the salsa, wrap each one and freeze. Then grab one at a time.", "spaghetti-with-meat-sauce": "Freeze the sauce alone and boil fresh pasta." };

// ===== EFFORT ===== minutes you're actually doing something. The rest is oven, pot or microwave time.
const WORK = { "loaded-fries": 10, "meatball-subs": 6, "white-pizza": 6, "lentil-soup": 8, "veggie-alfredo-pasta": 8, "batch-of-shredded-chicken": 10, "batch-of-taco-meat": 15, "batch-of-rice": 5, "chicken-stir-fry": 25, "sheet-pan-chicken-and-veggies": 10, "chicken-and-rice-soup": 15, "chili": 15, "spaghetti-with-meat-sauce": 15, "stuffed-pepper-skillet": 15, "steak-and-potatoes": 20, "smoked-sausage-skillet": 15, "baked-fish": 5, "frittata": 12, "black-bean-soup": 10, "loaded-baked-potatoes": 5, "ham-and-cheese-breakfast-bake": 10, "sausage-and-egg-hash-bake": 20, "nachos": 7, "tuna-pasta": 10, "sausage-and-peppers": 15, "beef-and-rice-bowl": 15 };
const work = r => WORK[r.id] || r.mins;
// What a finished batch becomes, so quick recipes can use it
const MAKES = { "batch-of-shredded-chicken": ["rotisserie", "Shredded chicken"], "batch-of-rice": ["crice", "Cooked rice"], "batch-of-taco-meat": ["leftovers", "Taco meat"] };

// ===== COST PER MEAL ===== food: [typical price of one pack, how many one-person meals it covers]
// Chicken, ground beef, steak, eggs, milk, bacon, cheese, bread, rice, pasta, potatoes and tomatoes start from the
// November 2026 US average prices (Bureau of Labor Statistics). The rest are rough guesses. Your own prices replace these.
const PRICE = { alfredo: [2.75, 4], pesto: [3.5, 5], ravioli: [4.5, 3], mac: [1.25, 2], csoup: [1.75, 1], lentils: [1.8, 8], quinoa: [4, 8], fries: [3.5, 6], meatballs: [6, 6], nuggets: [6, 5], pizza: [5, 3], cauliflower: [3, 4], asparagus: [3, 3], jalapeno: [0.7, 6], cottage: [3, 5], chicken: [6, 5], rotisserie: [7, 5], gbeef: [6.75, 4], patties: [11, 8], gturkey: [5.5, 4], steak: [13, 2], pork: [5, 2], sausage: [5, 5], smoked: [5, 5], bacon: [4.8, 6], ham: [5, 5], fish: [8, 3], shrimp: [8, 4], meat: [10, 4], tofu: [2.5, 3], eggs: [2.3, 6], milk: [4.2, 16], butter: [4.2, 32], cheese: [2.9, 8], slices: [3.5, 12], parm: [4.5, 15], crcheese: [2.5, 8], sourcream: [2, 8], yogurt: [4, 6], cream: [3, 6], peppers: [4, 6], broccoli: [2, 3], spinach: [2.5, 4], lettuce: [3, 4], carrots: [1.3, 8], celery: [2, 8], mushrooms: [2.5, 3], zucchini: [1.5, 3], cabbage: [2.5, 8], greenbeans: [2.5, 4], cucumber: [0.9, 3], gonion: [1, 6], cilantro: [1, 6], tomatoes: [2.5, 4], avocado: [1.2, 2], banana: [1.6, 6], apples: [4, 8], berries: [3, 3], lemon: [0.6, 4], onion: [3, 9], potatoes: [4.8, 10], garlic: [0.7, 10], bread: [2.35, 10], tortillas: [3, 5], salsa: [3, 8], hummus: [4, 6], crice: [1.1, 5], rice: [2.25, 10], pasta: [1.4, 5], ramen: [0.4, 1], psauce: [2.5, 5], ctomato: [1.2, 3], beans: [1.1, 2], corn: [1, 3], peas: [1.5, 5], tuna: [1.1, 1], broth: [2, 3], oats: [3, 15], pbutter: [2.5, 14], chips: [3.5, 7], gnocchi: [2.5, 3] };
// What one serving of a recipe costs. mine = { food: { p: price paid, n: meals it covers } }, items = what's in the fridge
// known = share of that cost that comes from your own prices
function mealCost(m, mine = {}, items = []) {
  let total = 0, known = 0;
  for (const f of [...m.use, ...m.miss.map(x => x.swap[0] || x.id)]) {
    if (FOODS[f][2] === "b") continue;
    const made = items.find(i => i.food === f && i.unit !== undefined), my = mine[f], d = PRICE[f] || [0, 1];
    const c = made ? made.unit : my ? my.p / my.n : d[0] / d[1];
    total += c; if (my || (made && made.sure)) known += c;
  }
  return { cost: total, sure: total > 0 && known / total > 0.7 };
}

// ===== FOODS THAT LAST ===== good to always have around
const LASTS = ["eggs", "carrots", "cabbage", "potatoes", "onion", "apples", "cheese", "peas", "rice", "pasta", "beans", "tuna", "ctomato", "oats"];

// Sliced cheese works anywhere cheese does
for (const q of RECIPES) { for (const g of q.need) if (g.includes("cheese") && !g.includes("slices")) g.push("slices"); if (q.extra.includes("cheese")) q.extra.push("slices"); }

// ===== DATES ===== (stored as "YYYY-MM-DD" in local time)
function dayStr(d = new Date()) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function dayNum(s) { const [y, m, d] = s.split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); }

// ===== UNDERSTAND "bought chicken, two peppers and some rice" =====
const ALIAS = {}; let LONGEST = 1;
for (const id in FOODS) for (const a of FOODS[id][5].split("|")) { ALIAS[a] = id; LONGEST = Math.max(LONGEST, a.split(" ").length); }
// Compare words without plurals, so "tomato", "tomatoes" and "Tomatoes" are the same
function sameWord(k) {
  return k.toLowerCase().replace(/[-]/g, " ").replace(/'/g, "").split(/\s+/).filter(Boolean).map(w => w.length <= 3 ? w : /ies$/.test(w) && w.length > 4 ? w.slice(0, -3) + "y" : /(sh|ch|x|ss|o)es$/.test(w) ? w.slice(0, -2) : /s$/.test(w) && !/(ss|us|is)$/.test(w) ? w.slice(0, -1) : w).join(" ");
}
const KNOWN = new Map();
for (const a in ALIAS) if (!KNOWN.has(sameWord(a))) KNOWN.set(sameWord(a), ALIAS[a]);
const OURS = [...KNOWN.keys()].filter(k => !k.includes(" ") && k.length >= 5);
// The big library fills in everything we didn't list ourselves ("other" = not a food we cook with)
const LIB = typeof LIBRARY !== "undefined" ? LIBRARY : typeof require !== "undefined" ? require("./fridge-brain-library.js").LIBRARY : {};
for (const f in LIB) for (const k of LIB[f].split("|")) if (!KNOWN.has(k)) KNOWN.set(k, f);
for (const k of KNOWN.keys()) LONGEST = Math.max(LONGEST, k.split(" ").length);
// Small typos: "brocolli", "letuce", "mozarella"
function edits(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return 9;
  let two = [], one = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      row[j] = Math.min(one[j] + 1, row[j - 1] + 1, one[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], two[j - 2] + 1);
    }
    two = one; one = row;
  }
  return one[b.length];
}
function fixTypo(word) {
  const w = sameWord(word); if (w.length < 5 || KNOWN.has(w)) return null;
  const max = w.length >= 8 ? 2 : 1; let best = null, d = max + 1;
  for (const k of OURS) if (k[0] === w[0]) { const e = edits(w, k, max); if (e < d) { d = e; best = k; } }
  return best;
}
const FILLER = new Set("i we just bought got get grabbed picked up have had a an the some of few couple bag bags pack packs package box boxes can cans jar jars bottle bunch head heads pound pounds lb lbs oz dozen half gallon carton container loaf also then plus more fresh organic large small big medium one two three four five six seven eight nine ten twelve and then with today yesterday from store my our um uh like".split(" "));
const FORM = new Set("hearts heart chunks chunk crumbles crumble slices slice pieces piece cubes strips wedges florets fillets fillet filets filet halves bits spears shreds rings root roots stalks leaves patties patty tenders shredded sliced diced chopped minced crushed cooked raw boneless skinless".split(" "));
// These words change what the food before them is ("apple juice" isn't apples)
const TWIST = new Set("juice soda chips cookies cookie cake pie soup crackers cereal candy jerky nuggets dip dressing bars bar muffins fries tots pizza salad sandwich sandwiches syrup creamer sauce seasoning powder spread marinade mix".split(" "));

// Keep your own word when it's different from ours ("kale" counts as spinach, but still says Kale)
function ownName(food, phrase) {
  if (food === "mac" || FOODS[food][2] === "b" || phrase === "meat") return undefined;
  const stem = w => w.replace(/(oes|es|s)$/, ""), ours = FOODS[food][0].toLowerCase().split(/[^a-z]+/).map(stem);
  return phrase.split(" ").some(w => w.length > 2 && ours.includes(stem(w))) && !["snack", "fruit", "sauce", "dressing", "csoup", "ravioli", "asparagus", "cheese", "slices"].includes(food) ? undefined : phrase === FOODS[food][0].toLowerCase() ? undefined : cap(phrase);
}
function parseFoods(text, plain = false) {
  const out = [];
  const add = o => { if (!out.some(x => x.food === o.food && x.name === o.name && !!x.frozen === !!o.frozen)) out.push(o); };
  const clean = text.toLowerCase().replace(/salt (and|&) pepper/g, "black pepper").replace(/half (and|&) half/g, "cream").replace(/\b(mac|macaroni) ?(and|&|n|'n'?) ?cheese\b/g, "macncheese").replace(/sweet (and|&) sour( sauce)?/g, "sweet-sour sauce").replace(/jalape\u00f1o/g, "jalapeno");
  for (const seg of clean.split(/[,;\n.]+|\band\b|&|\bplus\b/)) {
    const w = seg.replace(/[^a-z\s'-]/g, " ").split(/\s+/).filter(Boolean);
    let i = 0, frozen = false, left = false, risky = false, spare = [];
    const flush = () => { if (spare.length) add({ food: null, name: cap(spare.join(" ")), frozen, risky }); spare = []; frozen = risky = false; };
    while (i < w.length) {
      let hit = null, n = Math.min(LONGEST, w.length - i);
      for (; n > 0; n--) { const k = sameWord(w.slice(i, i + n).join(" ")); if (KNOWN.has(k)) { hit = KNOWN.get(k); break; } }
      if (!hit && !FILLER.has(w[i]) && !spare.length) { const fixed = fixTypo(w[i]); if (fixed) { w[i] = fixed; hit = KNOWN.get(fixed); n = 1; } }
      if (hit) {
        const phrase = w.slice(i, i + n).join(" ");
        if (frozen && /^hamburgers?$/.test(phrase) && !/^(meat|bun)/.test(w[i + n] || "")) hit = "patties";   // frozen hamburgers are patties, not loose meat
        i += n;
        if (hit === "other") { spare.push(phrase); const nm = cap(spare.join(" ")); spare = []; add({ food: null, name: nm, other: true }); frozen = left = false; continue; }
        if (TWIST.has(w[i])) {
          const t = w[i++], nm = cap([...spare, phrase, t].join(" ")), f = /^(salad|sandwich)/.test(t) ? "leftovers" : t === "mix" || t === "powder" ? "spice" : KNOWN.get(sameWord(t));
          spare = []; if (f && f !== "other") add({ food: f, name: FOODS[f][2] === "b" ? undefined : nm, frozen: frozen && !"pz".includes(FOODS[f][2]) }); else add({ food: null, name: nm, frozen });
          frozen = left = false; continue;
        }
        // "mango chunks", "romaine hearts": part of the name, not another food
        const tail = []; while (FORM.has(w[i])) tail.push(w[i++]);
        // "kraft singles" or "teriyaki chicken": keep the words you used as the name
        const own = !plain && spare.length && spare.length <= 3 && FOODS[hit][2] !== "b" ? cap([...spare, phrase, ...tail].join(" ")) : !plain && tail.length && FOODS[hit][2] !== "b" ? cap([phrase, ...tail].join(" ")) : null;
        spare = [];
        if (left && hit !== "crice" && hit !== "leftovers") add({ food: hit === "rice" ? "crice" : "leftovers", name: hit === "rice" ? undefined : "Leftover " + phrase, frozen });
        else add({ food: hit, name: own || (hit === "leftovers" && phrase !== "leftovers" && !plain ? cap(phrase) : ownName(hit, phrase)), frozen: frozen && FOODS[hit][2] !== "z" && FOODS[hit][2] !== "p" });
        frozen = left = false; continue;
      }
      if (w[i] === "frozen") frozen = true;
      else if (w[i] === "leftover" || w[i] === "leftovers") left = true;
      else if (!FILLER.has(w[i])) spare.push(w[i]);
      i++;
    }
    if (left) add({ food: "leftovers", name: spare.length ? "Leftover " + spare.join(" ") : undefined, frozen });
    else flush();
  }
  return out;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

// ===== "used some cheese, out of eggs, bought milk" ===== splits what's gone from what's new
const GONE = /\b(used up|used|ran out of|run out of|running out of|we're out of|out of|no more|finished off|finished|ate|drank|cooked with|threw out|threw away|tossed)\b/;
function parseUpdate(text) {
  const t = text.toLowerCase().replace(/[\u2019]/g, "'"), used = [], added = [];
  let mode = "add", some = false, maybe = false;
  for (const part of t.split(/\b(used up|used|ran out of|run out of|running out of|out of|no more|finished off|finished|ate|drank|cooked with|threw out|threw away|tossed|bought|got|picked up|grabbed)\b/)) {
    if (GONE.test(part) && part.trim().split(" ").length <= 3 && !parseFoods(part.replace(GONE, "")).some(p => p.food)) { mode = "gone"; maybe = /^(used|cooked with)$/.test(part.trim()); continue; }
    if (/^(bought|got|picked up|grabbed)$/.test(part)) { mode = "add"; continue; }
    if (mode === "add") { added.push(...parseFoods(part.replace(/\b(we're|we|somebody|someone|she|he|they|roommate)\b/g, " "))); continue; }
    for (const seg of part.split(/,|;|\band\b/)) {
      some = /\b(some|half|a little|a few|part|most)\b/.test(seg) || (maybe && !/\b(all|last|rest)\b/.test(seg)); // plain "used" doesn't mean it's gone
      for (const p of parseFoods(seg.replace(/\b(half|most|part|all|rest|last|we're|we|she|he|they|somebody|someone)\b/g, " "))) if (p.food) used.push({ food: p.food, name: p.name, how: some ? "some" : "all" });
    }
  }
  return { used, added };
}

// "I don't like salsa" -> the foods in it, or null if that's not what was said
function parseDislike(text) {
  const m = text.toLowerCase().replace(/\u2019/g, "'").match(/\b(?:don'?t (?:really |even )?like|do not like|dislike|hate|can'?t stand|not a (?:big |huge )?fan of|not into)\b(.*)/);
  return m ? [...new Set(parseFoods(m[1]).filter(p => p.food).map(p => p.food))] : null;
}

// ===== READ A RECEIPT =====
const SHORT = { chkn: "chicken", chk: "chicken", chick: "chicken", ckn: "chicken", brst: "breast", brsts: "breasts", thgh: "thighs", grnd: "ground", grd: "ground", gr: "ground", bf: "beef", trky: "turkey", tky: "turkey", saus: "sausage", sausg: "sausage", bcn: "bacon", slmn: "salmon", shrmp: "shrimp", chs: "cheese", chse: "cheese", ched: "cheddar", chdr: "cheddar", mozz: "mozzarella", shrd: "shredded", shred: "shredded", mlk: "milk", btr: "butter", bttr: "butter", crm: "cream", sr: "sour", yog: "yogurt", ygrt: "yogurt", yogrt: "yogurt", brd: "bread", tort: "tortillas", tortilla: "tortillas", pnut: "peanut", tom: "tomatoes", toms: "tomatoes", tomato: "tomatoes", pot: "potatoes", pots: "potatoes", ptato: "potatoes", broc: "broccoli", brocc: "broccoli", spin: "spinach", spnch: "spinach", lett: "lettuce", carr: "carrots", cuke: "cucumber", cucmbr: "cucumber", avo: "avocado", avoc: "avocado", ppr: "pepper", pprs: "peppers", peprs: "peppers", onio: "onion", grn: "green", bns: "beans", bn: "beans", blk: "black", strawb: "strawberries", strwb: "strawberries", blueb: "blueberries", bana: "banana", mush: "mushrooms", mushrm: "mushrooms", sce: "sauce", sauc: "sauce", spag: "spaghetti", brth: "broth", frzn: "frozen", frz: "frozen", eggs: "eggs", egg: "eggs", slcd: "sliced" };
const NOTFOOD = /\b(total|subtotal|tax|balance|cash|change|visa|mastercard|debit|credit|card|savings?|saved|coupon|member|cashier|store|thank|phone|tel|receipt|points|rewards|items? sold|auth|approved|ref|soap|shampoo|detergent|dog|cat|pet|litter|paper|towels?|tissue)\b/;
function parseReceipt(text) {
  const out = [];
  for (const line of text.toLowerCase().split(/\n+/)) {
    const paid = line.match(/(\d{1,3})[.,]\s?(\d{2})\s*[a-z*]{0,2}\s*$/);
    if (NOTFOOD.test(line)) continue;
    const words = line.replace(/[^a-z\s]/g, " ").split(/\s+/).filter(w => w.length > 1).map(w => Object.hasOwn(SHORT, w) ? SHORT[w] : w).join(" ");
    for (const p of parseFoods(words, true)) if ((p.food || p.risky) && !out.some(x => x.food === p.food && x.name === p.name)) out.push(paid ? { ...p, paid: +(paid[1] + "." + paid[2]) } : p);
  }
  return out;
}

// ===== ITEMS ===== {id, food, name, icon, on: bought date, mode, days, until, place, strict}
// mode: "guess" = our estimate, "days" = you said how long it lasts, "date" = date printed on the package
function guessDays(food, risky) { return food && FOODS[food] ? FOODS[food][3] : risky ? 3 : 7; }
function makeItem(p, today, uid) {
  const f = p.food && FOODS[p.food];
  return { id: uid, food: p.food || null, name: p.name || (f ? f[0] : "Food"), icon: f ? f[1] : "🛒", on: today, mode: p.mode || "guess", days: p.mode === "days" ? p.days : guessDays(p.food, p.risky), until: p.mode === "date" ? p.until : null, place: p.frozen ? "z" : f ? f[2] : "f", strict: f ? f[4] : p.risky ? 1 : 0, other: !!p.other, unsure: !f && !p.other };
}
// Days left: null means no countdown. 0 = last day. Negative = past it.
function daysLeft(it, today) {
  if (it.place === "z") return null;
  if (it.mode === "date" && it.until) return dayNum(it.until) - dayNum(today);
  return it.days ? dayNum(it.on) + it.days - dayNum(today) : null;
}
// Frozen food: days until it's past its best (not unsafe). null if we don't know
function freezerLeft(it, today) { const m = FREEZE[it.food] || 3; return it.place === "z" ? dayNum(it.frozenOn || it.on) + m * 30 - dayNum(today) : null; }
// Thawed food goes on a short clock: 1 day for raw chicken, ground meat and fish
function thaw(it, today) { const d = guessDays(it.food, it.strict); Object.assign(it, { place: "f", frozenOn: null, on: today, mode: "guess", until: null, days: it.strict ? Math.max(1, Math.min(3, d - 1)) : Math.min(d || 5, 5) }); }
function state(it, today) {
  const d = daysLeft(it, today);
  if (d === null) return it.place === "z" ? "frozen" : "pantry";
  if (d < 0) return it.strict ? "toss" : "check";
  return d <= 1 ? "now" : d <= 3 ? "soon" : "fine";
}

// ===== MATCH RECIPES =====
function haveMap(items, basics, today) {
  const h = {};
  for (const b of basics) h[b] = { days: null };
  for (const it of items) {
    if (!it.food || state(it, today) === "toss") continue;
    const d = daysLeft(it, today);
    if (!h[it.food] || (d !== null && (h[it.food].days === null || d < h[it.food].days))) h[it.food] = { days: d, item: it };
  }
  return h;
}
const urgency = d => d === null ? 0 : d <= 1 ? 6 : d <= 3 ? 3 : d <= 6 ? 1 : 0.3;
// skip = { foods: [...], dishes: [...] } you don't like
function matchRecipes(items, basics, today, only = null, skip = {}) {
  const h = haveMap(items, basics, today), out = [], no = new Set(skip.foods || []);
  for (const f of no) delete h[f];
  for (const full of RECIPES) {
    if ((skip.dishes || []).includes(full.id)) continue;
    // Drop disliked choices. If a dish can't work without one, drop the dish.
    const r = no.size ? { ...full, need: full.need.map(g => g.filter(f => !no.has(f))), extra: full.extra.filter(f => !no.has(f)) } : full;
    if (r.need.some(g => !g.length)) continue;
    if (only && !r.need.some(g => g.includes(only)) && !r.extra.includes(only)) continue;
    const use = [], miss = [];
    for (const g of r.need) {
      // Use the soonest-to-spoil choice, or the one you asked about
      const got = g.filter(x => h[x]).sort((a, b) => (b === only) - (a === only) || urgency(h[b].days) - urgency(h[a].days));
      if (got.length) use.push(got[0]);
      else miss.push({ id: g[0], or: g.slice(1), swap: g.flatMap(x => SWAPS[x] || []).filter((x, i, a) => h[x] && a.indexOf(x) === i) });
    }
    const extras = r.extra.filter(x => h[x]), real = [...use, ...extras].filter(x => FOODS[x][2] !== "b");
    if (!real.length) continue;
    const fresh = real.reduce((s, x) => s + urgency(h[x].days), 0), hard = miss.filter(m => !m.swap.length).length;
    out.push({ r, use, extras, miss, score: fresh * 1.2 + real.length - hard * 7 - (miss.length - hard) * 3 - work(r) / 6 + (only && use.includes(only) ? 4 : 0) });
  }
  return out.sort((a, b) => b.score - a.score);
}
// Which single item would finish the most recipes?
function bestBuys(items, basics, today, n = 3, skip = {}) {
  const count = {};
  for (const m of matchRecipes(items, basics, today, null, skip)) if (m.miss.length === 1) for (const id of [m.miss[0].id, ...m.miss[0].or]) (count[id] = count[id] || []).push(m.r.name);
  return Object.entries(count).sort((a, b) => b[1].length - a[1].length).slice(0, n).map(([id, names]) => ({ id, names }));
}

if (typeof module !== "undefined") module.exports = { FOODS, RECIPES, SWAPS, DEFAULT_BASICS, ALIAS, parseFoods, parseUpdate, parseDislike, parseReceipt, makeItem, guessFromCategories, OPENED, setSome, relearn, become, guessDays, thaw, freezerLeft, FREEZE, NOFREEZE, PREP, PREPTIP, LASTS, PRICE, mealCost, work, MAKES, daysLeft, state, matchRecipes, bestBuys, dayStr, dayNum };
