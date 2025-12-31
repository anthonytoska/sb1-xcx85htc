export interface CityData {
  name: string;
  slug: string;
  county: string;
  population: string;
  zipcodes: string[];
  description: string;
  metaTitle: string;
  metaDescription: string;
}

export const cities: CityData[] = [
  {
    name: 'Naperville',
    slug: 'naperville',
    county: 'DuPage and Will Counties',
    population: '149,000',
    zipcodes: ['60540', '60563', '60564', '60565'],
    description: 'Naperville is a vibrant city known for its excellent schools, thriving business community, and high quality of life.',
    metaTitle: 'Clothing Donation Pickup in Naperville, IL | Free Home Pickup',
    metaDescription: 'Schedule free clothing donation pickup in Naperville, IL. We collect gently used clothes from your doorstep. Easy, convenient, and eco-friendly donation service.'
  },
  {
    name: 'Aurora',
    slug: 'aurora',
    county: 'Kane, DuPage, Will, and Kendall Counties',
    population: '180,000',
    zipcodes: ['60502', '60503', '60504', '60505', '60506'],
    description: 'Aurora is Illinois\' second-largest city, offering diverse neighborhoods, rich history, and strong community values.',
    metaTitle: 'Clothing Donation Pickup in Aurora, IL | Free Home Collection',
    metaDescription: 'Free clothing donation pickup service in Aurora, IL. Donate clothes, shoes, and textiles from your home. Support local charities with convenient pickup.'
  },
  {
    name: 'Elgin',
    slug: 'elgin',
    county: 'Kane and Cook Counties',
    population: '114,000',
    zipcodes: ['60120', '60123', '60124'],
    description: 'Elgin is a growing city along the Fox River with historic charm and modern amenities.',
    metaTitle: 'Clothing Donation Pickup in Elgin, IL | Schedule Free Pickup',
    metaDescription: 'Donate clothes in Elgin, IL with free home pickup. We make clothing donation easy and convenient. Schedule your pickup today.'
  },
  {
    name: 'Schaumburg',
    slug: 'schaumburg',
    county: 'Cook County',
    population: '78,000',
    zipcodes: ['60159', '60173', '60193', '60194', '60195', '60196'],
    description: 'Schaumburg is a major retail and business hub in the northwest suburbs with excellent shopping and dining.',
    metaTitle: 'Clothing Donation Pickup in Schaumburg, IL | Free Service',
    metaDescription: 'Schedule free clothing donation pickup in Schaumburg, IL. We collect unwanted clothes, shoes, and textiles from your doorstep.'
  },
  {
    name: 'Evanston',
    slug: 'evanston',
    county: 'Cook County',
    population: '78,000',
    zipcodes: ['60201', '60202', '60203', '60208', '60209'],
    description: 'Evanston is home to Northwestern University and features beautiful lakefront, diverse culture, and vibrant arts scene.',
    metaTitle: 'Clothing Donation Pickup in Evanston, IL | Convenient & Free',
    metaDescription: 'Free clothing donation pickup in Evanston, IL. Donate gently used clothes and help the community. Easy online scheduling available.'
  },
  {
    name: 'Joliet',
    slug: 'joliet',
    county: 'Will and Kendall Counties',
    population: '150,000',
    zipcodes: ['60431', '60432', '60433', '60435'],
    description: 'Joliet is a historic city with rich Route 66 heritage and growing economic opportunities.',
    metaTitle: 'Clothing Donation Pickup in Joliet, IL | Free Home Pickup',
    metaDescription: 'Schedule free clothing donation pickup in Joliet, IL. We make donating clothes simple with convenient home collection service.'
  },
  {
    name: 'Bolingbrook',
    slug: 'bolingbrook',
    county: 'Will and DuPage Counties',
    population: '75,000',
    zipcodes: ['60440', '60490'],
    description: 'Bolingbrook is a diverse and family-friendly community with excellent parks and recreation facilities.',
    metaTitle: 'Clothing Donation Pickup in Bolingbrook, IL | Free Collection',
    metaDescription: 'Free clothing donation pickup in Bolingbrook, IL. Donate unwanted clothes and textiles with convenient home pickup service.'
  },
  {
    name: 'Palatine',
    slug: 'palatine',
    county: 'Cook County',
    population: '68,000',
    zipcodes: ['60067', '60074', '60055'],
    description: 'Palatine offers small-town charm with big-city amenities, featuring historic downtown and modern developments.',
    metaTitle: 'Clothing Donation Pickup in Palatine, IL | Easy Scheduling',
    metaDescription: 'Schedule clothing donation pickup in Palatine, IL. Free home collection of gently used clothes, shoes, and textiles.'
  },
  {
    name: 'Arlington Heights',
    slug: 'arlington-heights',
    county: 'Cook County',
    population: '77,000',
    zipcodes: ['60004', '60005'],
    description: 'Arlington Heights is known for excellent schools, beautiful neighborhoods, and the famous Arlington Park.',
    metaTitle: 'Clothing Donation Pickup in Arlington Heights, IL | Free Service',
    metaDescription: 'Free clothing donation pickup in Arlington Heights, IL. Donate clothes from your home with easy online scheduling.'
  },
  {
    name: 'Wheaton',
    slug: 'wheaton',
    county: 'DuPage County',
    population: '53,000',
    zipcodes: ['60187', '60189'],
    description: 'Wheaton is the county seat of DuPage County, featuring beautiful parks, historic downtown, and Wheaton College.',
    metaTitle: 'Clothing Donation Pickup in Wheaton, IL | Convenient Pickup',
    metaDescription: 'Schedule free clothing donation pickup in Wheaton, IL. We collect unwanted clothes and textiles from your doorstep.'
  },
  {
    name: 'Lombard',
    slug: 'lombard',
    county: 'DuPage County',
    population: '44,000',
    zipcodes: ['60148'],
    description: 'Lombard, known as the Lilac Village, offers charming downtown, excellent dining, and beautiful parks.',
    metaTitle: 'Clothing Donation Pickup in Lombard, IL | Free Home Collection',
    metaDescription: 'Free clothing donation pickup in Lombard, IL. Donate gently used clothes with convenient home pickup service.'
  },
  {
    name: 'Streamwood',
    slug: 'streamwood',
    county: 'Cook County',
    population: '40,000',
    zipcodes: ['60107'],
    description: 'Streamwood is a welcoming community with diverse neighborhoods and strong family values.',
    metaTitle: 'Clothing Donation Pickup in Streamwood, IL | Schedule Pickup',
    metaDescription: 'Schedule clothing donation pickup in Streamwood, IL. Free home collection of clothes, shoes, and textiles.'
  },
  {
    name: 'Bartlett',
    slug: 'bartlett',
    county: 'Cook and DuPage Counties',
    population: '41,000',
    zipcodes: ['60103'],
    description: 'Bartlett is a growing community offering excellent schools, parks, and family-friendly atmosphere.',
    metaTitle: 'Clothing Donation Pickup in Bartlett, IL | Free Pickup Service',
    metaDescription: 'Free clothing donation pickup in Bartlett, IL. Donate unwanted clothes with convenient home collection.'
  },
  {
    name: 'Carol Stream',
    slug: 'carol-stream',
    county: 'DuPage County',
    population: '40,000',
    zipcodes: ['60116', '60188'],
    description: 'Carol Stream is a vibrant community with excellent amenities and easy access to Chicago.',
    metaTitle: 'Clothing Donation Pickup in Carol Stream, IL | Easy & Free',
    metaDescription: 'Schedule free clothing donation pickup in Carol Stream, IL. We collect gently used clothes from your home.'
  },
  {
    name: 'Hanover Park',
    slug: 'hanover-park',
    county: 'Cook and DuPage Counties',
    population: '38,000',
    zipcodes: ['60133'],
    description: 'Hanover Park is a diverse and growing community with strong neighborhood connections.',
    metaTitle: 'Clothing Donation Pickup in Hanover Park, IL | Free Service',
    metaDescription: 'Free clothing donation pickup in Hanover Park, IL. Donate clothes and textiles with convenient home pickup.'
  },
  {
    name: 'Addison',
    slug: 'addison',
    county: 'DuPage County',
    population: '37,000',
    zipcodes: ['60101'],
    description: 'Addison offers a strong business community and residential neighborhoods with easy highway access.',
    metaTitle: 'Clothing Donation Pickup in Addison, IL | Schedule Free Pickup',
    metaDescription: 'Schedule clothing donation pickup in Addison, IL. Free home collection of unwanted clothes and textiles.'
  },
  {
    name: 'Downers Grove',
    slug: 'downers-grove',
    county: 'DuPage County',
    population: '50,000',
    zipcodes: ['60515', '60516'],
    description: 'Downers Grove features historic downtown, excellent schools, and beautiful tree-lined neighborhoods.',
    metaTitle: 'Clothing Donation Pickup in Downers Grove, IL | Free Collection',
    metaDescription: 'Free clothing donation pickup in Downers Grove, IL. Donate gently used clothes with convenient home service.'
  },
  {
    name: 'Plainfield',
    slug: 'plainfield',
    county: 'Will and Kendall Counties',
    population: '44,000',
    zipcodes: ['60544', '60585', '60586'],
    description: 'Plainfield is a rapidly growing community offering new developments and family-friendly amenities.',
    metaTitle: 'Clothing Donation Pickup in Plainfield, IL | Easy Scheduling',
    metaDescription: 'Schedule free clothing donation pickup in Plainfield, IL. We collect clothes and textiles from your doorstep.'
  },
  {
    name: 'Romeoville',
    slug: 'romeoville',
    county: 'Will County',
    population: '40,000',
    zipcodes: ['60446'],
    description: 'Romeoville offers diverse housing options, excellent recreation, and convenient location.',
    metaTitle: 'Clothing Donation Pickup in Romeoville, IL | Free Home Pickup',
    metaDescription: 'Free clothing donation pickup in Romeoville, IL. Donate unwanted clothes with easy home collection service.'
  },
  {
    name: 'Oswego',
    slug: 'oswego',
    county: 'Kendall County',
    population: '35,000',
    zipcodes: ['60543'],
    description: 'Oswego is a growing community along the Fox River with excellent schools and family atmosphere.',
    metaTitle: 'Clothing Donation Pickup in Oswego, IL | Convenient & Free',
    metaDescription: 'Schedule clothing donation pickup in Oswego, IL. Free home collection of gently used clothes and textiles.'
  }
];

export const getCityBySlug = (slug: string): CityData | undefined => {
  return cities.find(city => city.slug === slug);
};
