export const categories = {
  rice: 'Rice & biryani',
  curries: 'Curries & karahi',
  grill: 'Grill & BBQ',
  'small-plates': 'Small plates',
  'brunch-drinks': 'Brunch & drinks',
  vegetarian: 'Vegetable & lentil dishes',
};

export const products = {
  'biryani-masala': 'Biryani Masala',
  'bombay-biryani-masala': 'Bombay Biryani Masala',
  'sindhi-biryani-masala': 'Sindhi Biryani Masala',
  'yakhni-pulao-masala': 'Yakhni Pulao Masala',
  'tikka-boti-masala': 'Tikka Boti Masala',
  'chapli-kabab-masala': 'Chapli Kabab Masala',
  'qorma-masala': 'Qorma Masala',
  'peshawari-karahi-masala': 'Peshawari Karahi Masala',
  'karahi-fry-ghosht-masala': 'Karahi Fry Ghosht Masala',
  'tandoori-bbq-masala': 'Tandoori / BBQ Masala',
  'chaat-masala': 'Chaat Masala',
  'nihari-masala': 'Nihari Masala',
  'qeema-masala': 'Qeema Masala',
  'pakora-mix': 'Pakora Mix',
  'sabzi-bhaji-masala': 'Sabzi & Bhaji Masala',
  'ginger-garlic-paste': 'Ginger Garlic Paste',
};

// Spice levels describe the recipes as written. Allergens describe the listed
// ingredients, including optional garnishes, and exclude unverified pack contents.
export const details = {
  biryani: ['chicken-biryani','rice','medium','biryani-masala','Murgh biryani','Milk'],
  tikka: ['chicken-tikka-boti','grill','medium','tikka-boti-masala','Murgh tikka boti','Milk; wheat if served with naan'],
  chapli: ['chapli-kabab','small-plates','medium','chapli-kabab-masala','Chapli kabab','Egg; wheat if served with naan'],
  hyderabadi: ['hyderabadi-dum-biryani','rice','hot','biryani-masala','Hyderabadi dum biryani','Milk'],
  sindhi: ['sindhi-biryani','rice','hot','sindhi-biryani-masala','Sindhi biryani','Milk'],
  yakhni: ['yakhni-pulao','rice','mild','yakhni-pulao-masala','Yakhni pulao','Milk if using ghee'],
  'chicken-qorma': ['chicken-qorma','curries','medium','qorma-masala','Murgh qorma','Milk'],
  'shahi-qorma': ['mutton-shahi-qorma','curries','mild','qorma-masala','Shahi gosht qorma','Milk and cashew nuts'],
  'peshawari-karahi': ['peshawari-karahi','curries','hot','peshawari-karahi-masala','Peshawari karahi','No listed priority allergen in the fresh ingredients'],
  'white-karahi': ['white-karahi','curries','mild','peshawari-karahi-masala','Safed karahi','Milk'],
  'chicken-curry': ['chicken-curry','curries','medium','karahi-fry-ghosht-masala','Murgh ka salan','No listed priority allergen in the fresh ingredients'],
  'tandoori-chicken': ['tandoori-chicken','grill','medium','tandoori-bbq-masala','Tandoori murgh','Milk'],
  'mango-lassi': ['mango-lassi','brunch-drinks','mild','chaat-masala','Aam ki lassi','Milk'],
  'seekh-kabab': ['seekh-kabab','grill','medium','qeema-masala','Seekh kabab','Milk if adding optional ghee'],
  'beef-nihari': ['beef-nihari','curries','hot','nihari-masala','Gosht ki nihari','Wheat; milk if using ghee'],
  'classic-qeema': ['classic-qeema','curries','medium','qeema-masala','Gosht ka qeema','No listed priority allergen in the fresh ingredients'],
  'aloo-chaat': ['aloo-chaat','small-plates','medium','chaat-masala','Aloo ki chaat','Milk'],
  'masala-shakshuka': ['masala-shakshuka','brunch-drinks','medium','peshawari-karahi-masala','Masalay walay anday','Egg, milk and wheat when served with bread'],
  'tandoori-chicken-pizza': ['tandoori-chicken-pizza','small-plates','medium','tandoori-bbq-masala','Tandoori murgh pizza','Milk and wheat'],
  'samosa-spring-rolls': ['samosa-spring-rolls','small-plates','medium','qeema-masala','Samosa rolls','Wheat in the wrapper and sealing paste'],
  'vegetable-pakora': ['vegetable-pakora','small-plates','medium','pakora-mix','Sabzi ke pakoray','Check the pakora mix and serving chutney labels'],
  'aloo-gobi': ['aloo-gobi','vegetarian','medium','sabzi-bhaji-masala','Aloo gobi','No listed priority allergen in the fresh ingredients'],
  'chana-masala': ['chana-masala','vegetarian','medium','ginger-garlic-paste','Masalay walay chanay','No listed priority allergen in the fresh ingredients'],
  'dal-tadka': ['dal-tadka','vegetarian','medium','ginger-garlic-paste','Tarkay wali daal','Milk if using ghee'],
};

export const vegetarian = new Set(['mango-lassi','aloo-chaat','masala-shakshuka','vegetable-pakora','aloo-gobi','chana-masala','dal-tadka']);
export const seasonal = {
  Ramadan: ['vegetable-pakora','aloo-chaat','samosa-spring-rolls','mango-lassi'],
  Eid: ['biryani','shahi-qorma','beef-nihari','seekh-kabab'],
};

export const keywords = {
  biryani: 'pakistani chicken basmati',
  chapli: 'chapli kebab patty',
  'classic-qeema': 'keema kheema mince',
  'seekh-kabab': 'seekh kebab skewers',
  'masala-shakshuka': 'shakshouka eggs',
  'aloo-gobi': 'cauliflower potato sabzi',
  'dal-tadka': 'daal dhal lentils tarka',
  'chana-masala': 'chickpea chole curry',
  'vegetable-pakora': 'pakodas fritters bhaji',
};
