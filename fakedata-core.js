/*! test-data-generator — https://github.com/caminillov10/test-data-generator
 * Live tool: https://dataswitchpro.com/test-data-generator/  ·  MIT License © 2026 DataSwitch Pro
 *
 * Seeded, reproducible fake rows whose fields agree with each other (the email is built from the name,
 * the city matches the postcode, phone and country, an order date can follow a sign-up date), written as
 * CSV, TSV, JSON, JSON Lines or SQL INSERTs for MySQL, PostgreSQL, SQLite and SQL Server.
 * One file, no dependencies. Works in Node, in the browser and as a Web Worker. */
(function (root) {
  'use strict';

  /* ================= seeded random numbers ================= */
  function seedHash(s) {
    var h = 1779033703 ^ s.length;
    for (var i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    h = Math.imul(h ^ h >>> 16, 2246822507); h = Math.imul(h ^ h >>> 13, 3266489909);
    return (h ^ h >>> 16) >>> 0;
  }
  function rng(seed) {
    var a = seedHash(String(seed));
    function f() { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    return {
      f: f,
      int: function (lo, hi) { return lo + Math.floor(f() * (hi - lo + 1)); },
      pick: function (arr) { return arr[Math.floor(f() * arr.length)]; },
      chance: function (p) { return f() < p; },
      normal: function () { var u = 0, v = 0; while (!u) u = f(); while (!v) v = f(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); },
      digits: function (n) { var s = ''; for (var i = 0; i < n; i++) s += Math.floor(f() * 10); return s; }
    };
  }

  /* ================= locale data ================= */
  function W(s) { return s.split(' ').map(function (x) { return x.replace(/_/g, ' '); }); }
  // city rows: name | region | postcode prefix | lat | lon | phone area code (when it matters)
  function C(s) { return s.split(';').map(function (r) { var p = r.split('|'); return { city: p[0], region: p[1], pc: p[2], lat: +p[3], lon: +p[4], area: p[5] || '', country: p[6] || '', cc: p[7] || '' }; }); }

  var LOC = {
    en_US: {
      label: 'English (United States)', country: 'United States', cc: 'US', currency: 'USD',
      male: W('James John Robert Michael William David Richard Joseph Thomas Charles Christopher Daniel Matthew Anthony Mark Donald Steven Paul Andrew Joshua Kevin Brian George Timothy Ronald Jason Edward Jeffrey Ryan Jacob Gary Nicholas Eric Jonathan Stephen Larry Justin Scott Brandon Benjamin Samuel Gregory Alexander Patrick Frank Raymond Jack Dennis Tyler Aaron Jose Adam Nathan Henry Zachary Douglas Peter Kyle Noah Ethan Jeremy Christian Keith Sean Carl Dylan Arthur Jordan Jesse Bryan Gabriel Logan Alan Juan Elijah Vincent Mason Russell Philip Luis Carlos'),
      female: W('Mary Patricia Jennifer Linda Elizabeth Barbara Susan Jessica Sarah Karen Lisa Nancy Betty Sandra Margaret Ashley Kimberly Emily Donna Michelle Carol Amanda Melissa Deborah Stephanie Rebecca Sharon Laura Cynthia Amy Kathleen Angela Brenda Emma Anna Pamela Nicole Samantha Katherine Christine Helen Rachel Carolyn Janet Maria Catherine Heather Diane Olivia Julie Joyce Victoria Lauren Kelly Christina Joan Evelyn Andrea Hannah Megan Jacqueline Martha Madison Teresa Gloria Sara Abigail Sophia Alice Isabella Julia Grace Amber Danielle Charlotte Natalie Diana Brittany Kayla Alexis Chloe Ava Mia'),
      last: W("Smith Johnson Williams Brown Jones Garcia Miller Davis Rodriguez Martinez Hernandez Lopez Gonzalez Wilson Anderson Thomas Taylor Moore Jackson Martin Lee Perez Thompson White Harris Sanchez Clark Ramirez Lewis Robinson Walker Young Allen King Wright Scott Torres Nguyen Hill Flores Green Adams Nelson Baker Hall Rivera Campbell Mitchell Carter Roberts Gomez Phillips Evans Turner Diaz Parker Cruz Edwards Collins Reyes Stewart Morris Morales Murphy Cook Rogers Ortiz Morgan Cooper Peterson Bailey Reed Kelly Howard Ramos Kim Cox Ward Richardson Watson Brooks Chavez Wood James Bennett Gray Mendoza Hughes Price Patel Myers Long Ross Foster O'Brien O'Connor"),
      cities: C('New York|NY|100|40.7128|-74.006|212;Los Angeles|CA|900|34.0522|-118.2437|213;Chicago|IL|606|41.8781|-87.6298|312;Houston|TX|770|29.7604|-95.3698|713;Phoenix|AZ|850|33.4484|-112.074|602;Philadelphia|PA|191|39.9526|-75.1652|215;San Antonio|TX|782|29.4241|-98.4936|210;San Diego|CA|921|32.7157|-117.1611|619;Dallas|TX|752|32.7767|-96.797|214;Austin|TX|787|30.2672|-97.7431|512;Jacksonville|FL|322|30.3322|-81.6557|904;Columbus|OH|432|39.9612|-82.9988|614;Charlotte|NC|282|35.2271|-80.8431|704;Indianapolis|IN|462|39.7684|-86.1581|317;Seattle|WA|981|47.6062|-122.3321|206;Denver|CO|802|39.7392|-104.9903|303;Boston|MA|021|42.3601|-71.0589|617;Nashville|TN|372|36.1627|-86.7816|615;Portland|OR|972|45.5152|-122.6784|503;Las Vegas|NV|891|36.1699|-115.1398|702;Detroit|MI|482|42.3314|-83.0458|313;Atlanta|GA|303|33.749|-84.388|404;Miami|FL|331|25.7617|-80.1918|305;Minneapolis|MN|554|44.9778|-93.265|612;Kansas City|MO|641|39.0997|-94.5786|816;Raleigh|NC|276|35.7796|-78.6382|919;Salt Lake City|UT|841|40.7608|-111.891|801;Pittsburgh|PA|152|40.4406|-79.9959|412;Cincinnati|OH|452|39.1031|-84.512|513;Orlando|FL|328|28.5383|-81.3792|407'),
      streets: W('Main Oak Pine Maple Cedar Elm Washington Lake Hill Park Sunset Lincoln Jackson Church Highland Ridge Forest Spring River Meadow Willow Franklin Madison Walnut Chestnut'),
      sfx: W('St Ave Rd Blvd Ln Dr Ct Way Pl'),
      street: function (r, c) { return r.int(10, 9899) + ' ' + r.pick(this.streets) + ' ' + r.pick(this.sfx); },
      postcode: function (r, c) { return c.pc + r.digits(2); },
      phone: function (r, c) { var d = r.digits(2); return ['(' + c.area + ') 555-01' + d, '+1 ' + c.area + '-555-01' + d]; },
      mail: W('gmail.com yahoo.com outlook.com hotmail.com icloud.com aol.com proton.me')
    },
    en_GB: {
      label: 'English (United Kingdom)', country: 'United Kingdom', cc: 'GB', currency: 'GBP',
      male: W('Oliver George Harry Jack Jacob Noah Charlie Thomas Oscar William James Leo Alfie Henry Joshua Freddie Archie Ethan Isaac Alexander Joseph Edward Samuel Max Daniel Arthur Lucas Mohammed Logan Theo Harrison Benjamin Mason Sebastian Finley Adam Dylan Zachary Riley Teddy Callum Rhys Owen Lewis'),
      female: W('Olivia Amelia Isla Ava Emily Isabella Mia Poppy Ella Lily Evie Sophia Grace Sophie Freya Charlotte Florence Daisy Alice Jessica Phoebe Sienna Ruby Matilda Evelyn Chloe Ivy Rosie Harper Millie Lucy Elsie Erin Eva Holly Imogen Willow Maisie Lola Hannah Megan Bethan Niamh'),
      last: W('Smith Jones Williams Taylor Brown Davies Evans Wilson Thomas Johnson Roberts Robinson Thompson Wright Walker White Edwards Hughes Green Hall Lewis Harris Clarke Patel Jackson Wood Turner Martin Cooper Hill Ward Morris Moore Clark Lee King Baker Harrison Morgan Allen James Scott Phillips Watson Davis Parker Price Bennett Young Griffiths Mitchell Kelly Cook Carter Richardson Bailey Collins Bell Shaw Murphy Campbell Stewart MacDonald'),
      cities: C('London|England|E SW N W NW SE EC WC|51.5074|-0.1278;Birmingham|England|B|52.4862|-1.8904;Manchester|England|M|53.4808|-2.2426;Leeds|England|LS|53.8008|-1.5491;Glasgow|Scotland|G|55.8642|-4.2518;Liverpool|England|L|53.4084|-2.9916;Bristol|England|BS|51.4545|-2.5879;Sheffield|England|S|53.3811|-1.4701;Edinburgh|Scotland|EH|55.9533|-3.1883;Cardiff|Wales|CF|51.4816|-3.1791;Leicester|England|LE|52.6369|-1.1398;Nottingham|England|NG|52.9548|-1.1581;Newcastle upon Tyne|England|NE|54.9783|-1.6178;Brighton|England|BN|50.8225|-0.1372;Southampton|England|SO|50.9097|-1.4044;Oxford|England|OX|51.752|-1.2577;Cambridge|England|CB|52.2053|0.1218;York|England|YO|53.959|-1.0815;Belfast|Northern Ireland|BT|54.5973|-5.9301;Aberdeen|Scotland|AB|57.1497|-2.0943;Swansea|Wales|SA|51.6214|-3.9436'),
      streets: W('High_Street Station_Road Church_Lane Victoria_Road Green_Lane Manor_Road Park_Road Queens_Road Kings_Road Mill_Lane School_Lane The_Avenue Grange_Road Albert_Road London_Road Church_Street Springfield_Road York_Road Windsor_Road Highfield_Road'),
      street: function (r) { return r.int(1, 240) + ' ' + r.pick(this.streets); },
      postcode: function (r, c) { var L = 'ABDEFGHJLNPQRSTUWXYZ'; return r.pick(c.pc.split(' ')) + r.int(1, 20) + ' ' + r.int(1, 9) + L[r.int(0, 19)] + L[r.int(0, 19)]; },
      phone: function (r) { var n = r.digits(3); return ['07700 900' + n, '+44 7700 900' + n]; },
      mail: W('gmail.com outlook.com hotmail.co.uk yahoo.co.uk btinternet.com icloud.com sky.com')
    },
    fr_FR: {
      label: 'Français (France)', country: 'France', cc: 'FR', currency: 'EUR',
      male: W('Lucas Hugo Louis Gabriel Arthur Jules Adam Raphaël Léo Nathan Thomas Paul Mathis Théo Maxime Antoine Alexandre Julien Nicolas Pierre Baptiste Clément Romain Quentin Victor Sacha Noah Mohamed Enzo Tom Ethan Benjamin Simon Martin Valentin François Olivier Laurent Philippe Mathieu'),
      female: W('Emma Jade Louise Alice Chloé Léa Manon Inès Lina Camille Sarah Léna Zoé Juliette Anna Clara Mila Ambre Lucie Marie Pauline Laura Julie Mathilde Charlotte Margaux Élise Océane Anaïs Sophie Claire Céline Amélie Nina Isabelle Nathalie Sandrine Aurélie Émilie'),
      last: W('Martin Bernard Thomas Petit Robert Richard Durand Dubois Moreau Laurent Simon Michel Lefebvre Leroy Roux David Bertrand Morel Fournier Girard Bonnet Dupont Lambert Fontaine Rousseau Vincent Muller Lefèvre Faure André Mercier Blanc Guérin Boyer Garnier Chevalier François Legrand Gauthier Garcia Perrin Robin Clément Morin Nicolas Henry Roussel Mathieu Gautier Masson'),
      cities: C("Paris|Île-de-France|750|48.8566|2.3522;Marseille|Provence-Alpes-Côte d'Azur|130|43.2965|5.3698;Lyon|Auvergne-Rhône-Alpes|690|45.764|4.8357;Toulouse|Occitanie|310|43.6047|1.4442;Nice|Provence-Alpes-Côte d'Azur|060|43.7102|7.262;Nantes|Pays de la Loire|440|47.2184|-1.5536;Strasbourg|Grand Est|670|48.5734|7.7521;Montpellier|Occitanie|340|43.6108|3.8767;Bordeaux|Nouvelle-Aquitaine|330|44.8378|-0.5792;Lille|Hauts-de-France|590|50.6292|3.0573;Rennes|Bretagne|350|48.1173|-1.6778;Reims|Grand Est|511|49.2583|4.0317;Le Havre|Normandie|766|49.4944|0.1079;Toulon|Provence-Alpes-Côte d'Azur|830|43.1242|5.928;Grenoble|Auvergne-Rhône-Alpes|380|45.1885|5.7245;Dijon|Bourgogne-Franche-Comté|210|47.322|5.0415;Angers|Pays de la Loire|490|47.4784|-0.5632;Nîmes|Occitanie|300|43.8367|4.3601;Clermont-Ferrand|Auvergne-Rhône-Alpes|630|45.7772|3.087;Tours|Centre-Val de Loire|370|47.3941|0.6848"),
      streets: W("rue_de_la_République rue_Victor_Hugo avenue_Jean_Jaurès rue_de_la_Paix boulevard_Gambetta rue_Pasteur place_de_la_Mairie rue_du_Moulin rue_Nationale rue_de_l'Église allée_des_Tilleuls rue_des_Écoles avenue_de_la_Gare rue_du_Château chemin_des_Vignes"),
      street: function (r) { return r.int(1, 180) + ' ' + r.pick(this.streets); },
      postcode: function (r, c) { return c.pc + r.digits(2); },
      phone: function (r) { var n = r.digits(2) + ' ' + r.digits(2); return ['06 39 98 ' + n, '+33 6 39 98 ' + n]; },
      mail: W('gmail.com orange.fr free.fr laposte.net hotmail.fr outlook.fr yahoo.fr sfr.fr')
    },
    de_DE: {
      label: 'Deutsch (Deutschland)', country: 'Germany', cc: 'DE', currency: 'EUR',
      male: W('Lukas Leon Finn Jonas Paul Luis Felix Noah Elias Ben Maximilian Henry Emil Julian Moritz Alexander David Tim Jan Niklas Tobias Florian Sebastian Michael Thomas Andreas Stefan Markus Christian Daniel Matthias Jürgen Uwe Frank Klaus'),
      female: W('Mia Emma Hannah Sofia Anna Emilia Lina Marie Lea Lena Clara Leonie Ella Amelie Laura Lara Johanna Sophie Julia Katharina Sarah Lisa Nina Sandra Anja Petra Sabine Claudia Melanie Jana Ursula Monika Birgit Jessica Franziska'),
      last: W('Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Schäfer Koch Bauer Richter Klein Wolf Schröder Neumann Schwarz Zimmermann Braun Krüger Hofmann Hartmann Lange Schmitt Werner Schmitz Krause Meier Lehmann Schmid Schulze Maier Köhler Herrmann König Walter Mayer Huber Kaiser Fuchs Peters Lang Scholz Möller Weiß Jung Hahn'),
      cities: C('Berlin|Berlin|10|52.52|13.405|030;Hamburg|Hamburg|20|53.5511|9.9937|040;München|Bayern|80|48.1351|11.582|089;Köln|Nordrhein-Westfalen|50|50.9375|6.9603|0221;Frankfurt am Main|Hessen|60|50.1109|8.6821|069;Stuttgart|Baden-Württemberg|70|48.7758|9.1829|0711;Düsseldorf|Nordrhein-Westfalen|40|51.2277|6.7735|0211;Leipzig|Sachsen|04|51.3397|12.3731|0341;Dortmund|Nordrhein-Westfalen|44|51.5136|7.4653|0231;Essen|Nordrhein-Westfalen|45|51.4556|7.0116|0201;Bremen|Bremen|28|53.0793|8.8017|0421;Dresden|Sachsen|01|51.0504|13.7373|0351;Hannover|Niedersachsen|30|52.3759|9.732|0511;Nürnberg|Bayern|90|49.4521|11.0767|0911;Bonn|Nordrhein-Westfalen|53|50.7374|7.0982|0228'),
      streets: W('Hauptstraße Schulstraße Gartenstraße Bahnhofstraße Dorfstraße Bergstraße Birkenweg Lindenstraße Kirchstraße Waldstraße Ringstraße Schillerstraße Goethestraße Am_Markt Mozartstraße Wiesenweg'),
      street: function (r) { return r.pick(this.streets) + ' ' + r.int(1, 120); },
      postcode: function (r, c) { return c.pc + r.digits(3); },
      phone: function (r, c) { var n = r.digits(3) + ' ' + r.digits(4); return [c.area + ' ' + n, '+49 ' + c.area.slice(1) + ' ' + n]; },
      mail: W('gmail.com gmx.de web.de t-online.de outlook.de yahoo.de freenet.de')
    },
    es_ES: {
      label: 'Español (España)', country: 'Spain', cc: 'ES', currency: 'EUR', twoSurnames: true,
      male: W('Hugo Martín Lucas Mateo Leo Daniel Alejandro Pablo Manuel Álvaro Adrián David Mario Diego Javier José Antonio Carlos Francisco Juan Miguel Sergio Jorge Luis Rafael Fernando Raúl Iván Rubén Óscar'),
      female: W('Lucía Sofía Martina María Julia Paula Valeria Emma Daniela Carla Alba Noa Sara Carmen Ana Laura Isabel Elena Cristina Marta Pilar Rosa Teresa Beatriz Raquel Silvia Patricia Nuria Irene Andrea'),
      last: W('García Rodríguez González Fernández López Martínez Sánchez Pérez Gómez Martín Jiménez Ruiz Hernández Díaz Moreno Muñoz Álvarez Romero Alonso Gutiérrez Navarro Torres Domínguez Vázquez Ramos Gil Ramírez Serrano Blanco Molina Morales Suárez Ortega Delgado Castro Ortiz Rubio Marín Sanz Iglesias'),
      cities: C('Madrid|Comunidad de Madrid|28|40.4168|-3.7038|91;Barcelona|Cataluña|08|41.3874|2.1686|93;Valencia|Comunidad Valenciana|46|39.4699|-0.3763|96;Sevilla|Andalucía|41|37.3891|-5.9845|95;Zaragoza|Aragón|50|41.6488|-0.8891|976;Málaga|Andalucía|29|36.7213|-4.4214|95;Murcia|Región de Murcia|30|37.9922|-1.1307|968;Palma|Islas Baleares|07|39.5696|2.6502|971;Las Palmas de Gran Canaria|Canarias|35|28.1235|-15.4363|928;Bilbao|País Vasco|48|43.263|-2.935|94;Alicante|Comunidad Valenciana|03|38.3452|-0.481|96;Córdoba|Andalucía|14|37.8882|-4.7794|957;Valladolid|Castilla y León|47|41.6523|-4.7245|983;Vigo|Galicia|36|42.2406|-8.7207|986;Granada|Andalucía|18|37.1773|-3.5986|958'),
      streets: W('Calle_Mayor Calle_Real Avenida_de_la_Constitución Calle_Nueva Plaza_de_España Calle_del_Sol Calle_de_la_Iglesia Avenida_de_Andalucía Calle_San_José Gran_Vía Calle_del_Carmen Paseo_de_la_Castellana Calle_Alcalá'),
      street: function (r) { return r.pick(this.streets) + ', ' + r.int(1, 150); },
      postcode: function (r, c) { return c.pc + r.digits(3); },
      phone: function (r) { var n = '6' + r.digits(2) + ' ' + r.digits(3) + ' ' + r.digits(3); return [n, '+34 ' + n]; },
      mail: W('gmail.com hotmail.com hotmail.es yahoo.es outlook.es telefonica.net')
    },
    fr_MA: {
      label: 'Morocco (Latin script)', country: 'Morocco', cc: 'MA', currency: 'MAD',
      male: W('Mohamed Youssef Ahmed Omar Hamza Adam Amine Mehdi Karim Rachid Said Hassan Khalid Yassine Anas Ayoub Ilyas Othmane Zakaria Abdellah Hicham Nabil Reda Soufiane Imad Ismail Badr Walid Tarik Mustapha Driss Brahim Nourdine Aziz Jamal'),
      female: W('Fatima Khadija Aicha Salma Imane Meryem Sara Nora Hiba Yasmine Zineb Amina Hajar Sanaa Houda Laila Malak Rania Asmae Ghizlane Kawtar Nadia Siham Wafae Loubna Souad Hanane Ikram Chaimae Oumaima Najat Btissam Hind Latifa Samira'),
      last: W('Alaoui Benali El_Amrani Bennani Tazi Idrissi Berrada Cherkaoui El_Fassi Lahlou Chraibi Benjelloun Ouazzani Kettani Sqalli El_Mansouri Bouzid Haddad Mansouri Ziani Naciri Filali Belkadi El_Idrissi Amrani Saadi Rami Hajji Bakkali Toumi Benkirane Sebti Lamrani Guessous Skalli'),
      cities: C("Casablanca|Casablanca-Settat|20|33.5731|-7.5898;Rabat|Rabat-Salé-Kénitra|10|34.0209|-6.8416;Marrakech|Marrakech-Safi|40|31.6295|-7.9811;Fès|Fès-Meknès|30|34.0331|-5.0003;Tanger|Tanger-Tétouan-Al Hoceïma|90|35.7595|-5.834;Agadir|Souss-Massa|80|30.4278|-9.5981;Meknès|Fès-Meknès|50|33.8935|-5.5473;Oujda|Oriental|60|34.6814|-1.9086;Kénitra|Rabat-Salé-Kénitra|14|34.261|-6.5802;Tétouan|Tanger-Tétouan-Al Hoceïma|93|35.5785|-5.3684;Salé|Rabat-Salé-Kénitra|11|34.0531|-6.7985;El Jadida|Casablanca-Settat|24|33.2316|-8.5007"),
      streets: W('Rue_Ibn_Battouta Avenue_Mohammed_V Boulevard_Zerktouni Rue_Allal_Ben_Abdellah Avenue_Hassan_II Rue_Oued_Sebou Boulevard_Anfa Rue_Ibn_Sina Avenue_des_FAR Rue_Moulay_Youssef Boulevard_Abdelmoumen'),
      street: function (r) { return r.int(1, 300) + ', ' + r.pick(this.streets); },
      postcode: function (r, c) { return c.pc + r.digits(3); },
      phone: function (r) { var d = r.pick(['6', '7']), n = r.digits(2) + ' ' + r.digits(2) + ' ' + r.digits(2) + ' ' + r.digits(2); return ['0' + d + ' ' + n, '+212 ' + d + ' ' + n]; },
      mail: W('gmail.com hotmail.com hotmail.fr yahoo.fr outlook.com menara.ma')
    },
    ar: {
      label: 'العربية (Arabic script)', rtl: true, currency: '',
      // "Arabic name:latin" — the Latin part builds emails and usernames
      male: W('محمد:mohamed أحمد:ahmed علي:ali عمر:omar يوسف:youssef خالد:khaled حسن:hassan إبراهيم:ibrahim عبدالله:abdullah مصطفى:mostafa سعيد:saeed كريم:karim طارق:tarek ياسر:yasser وليد:walid سامي:sami فهد:fahad ماجد:majed هشام:hisham نبيل:nabil زياد:ziad رامي:rami بلال:bilal أنس:anas حمزة:hamza سلطان:sultan فيصل:faisal'),
      female: W('فاطمة:fatima مريم:maryam عائشة:aisha سارة:sara نور:nour ليلى:laila هدى:huda أمينة:amina زينب:zainab خديجة:khadija سلمى:salma ياسمين:yasmine ريم:reem رنا:rana دينا:dina هبة:heba منى:mona سعاد:souad نادية:nadia لمى:lama جنى:jana رهف:rahaf آية:aya ملك:malak نوف:nouf'),
      last: W('العلي:alali الأحمد:alahmad المنصوري:almansouri الشمري:alshammari القحطاني:alqahtani العتيبي:alotaibi الحربي:alharbi الزهراني:alzahrani الغامدي:alghamdi الدوسري:aldosari المصري:almasri الحسيني:alhusseini الخطيب:alkhatib النجار:alnajjar الحداد:alhaddad الصالح:alsaleh العمري:alomari الهاشمي:alhashimi التميمي:altamimi السعدي:alsaadi الرفاعي:alrifai الكعبي:alkaabi البلوشي:albalushi'),
      cities: C('الرياض|منطقة الرياض||24.7136|46.6753|966|السعودية|SA;جدة|منطقة مكة المكرمة||21.4858|39.1925|966|السعودية|SA;الدمام|المنطقة الشرقية||26.4207|50.0888|966|السعودية|SA;دبي|إمارة دبي||25.2048|55.2708|971|الإمارات|AE;أبوظبي|إمارة أبوظبي||24.4539|54.3773|971|الإمارات|AE;القاهرة|محافظة القاهرة||30.0444|31.2357|20|مصر|EG;الإسكندرية|محافظة الإسكندرية||31.2001|29.9187|20|مصر|EG;عمّان|محافظة العاصمة||31.9454|35.9284|962|الأردن|JO;الدار البيضاء|جهة الدار البيضاء سطات||33.5731|-7.5898|212|المغرب|MA;الكويت|محافظة العاصمة||29.3759|47.9774|965|الكويت|KW;الدوحة|بلدية الدوحة||25.2854|51.531|974|قطر|QA;مسقط|محافظة مسقط||23.588|58.3829|968|عُمان|OM;بيروت|محافظة بيروت||33.8938|35.5018|961|لبنان|LB;تونس|ولاية تونس||36.8065|10.1815|216|تونس|TN;المنامة|محافظة العاصمة||26.2285|50.586|973|البحرين|BH'),
      streets: W('شارع_الملك_فهد شارع_التحلية شارع_الجامعة شارع_النيل شارع_الحرية شارع_السلام شارع_الاستقلال شارع_الملك_عبدالعزيز شارع_الكورنيش شارع_المدينة_المنورة'),
      street: function (r) { return r.pick(this.streets) + '، مبنى ' + r.int(1, 400); },
      postcode: function (r) { return r.digits(5); },
      phone: function (r, c) { var n = (c.area === '20' ? '1' : '5') + r.digits(8); return ['0' + n, '+' + c.area + ' ' + n]; },
      mail: W('gmail.com hotmail.com outlook.com yahoo.com icloud.com'),
      cur: { SA: 'SAR', AE: 'AED', EG: 'EGP', JO: 'JOD', MA: 'MAD', KW: 'KWD', QA: 'QAR', OM: 'OMR', LB: 'LBP', TN: 'TND', BH: 'BHD' }
    }
  };
  var MIX = ['en_US', 'en_US', 'en_GB', 'fr_FR', 'de_DE', 'es_ES', 'fr_MA'];
  var SAFE_MAIL = ['example.com', 'example.net', 'example.org'];

  var JOBS = W('Software_Engineer Data_Analyst Product_Manager Project_Manager Sales_Manager Account_Executive Marketing_Specialist Graphic_Designer UX_Designer HR_Manager Recruiter Accountant Financial_Analyst Customer_Support_Agent Operations_Manager Business_Analyst DevOps_Engineer QA_Engineer Content_Writer Office_Manager Nurse Teacher Pharmacist Electrician Mechanical_Engineer Civil_Engineer Architect Consultant Lawyer Paralegal Chef Logistics_Coordinator Warehouse_Supervisor Data_Scientist Systems_Administrator Security_Analyst Social_Media_Manager Executive_Assistant Copywriter Research_Scientist');
  var DEPTS = W('Engineering Sales Marketing Finance Human_Resources Operations Customer_Support Legal Product Design IT Research Logistics Procurement Administration');
  var CO_SFX = W('Group Ltd Inc Solutions Systems Labs Partners Holdings Technologies Consulting Industries Logistics');
  var CO_A = W('Blue North Bright Silver Green Summit Pioneer Harbor Atlas Nova Apex Cedar Quantum Golden River Vertex Horizon Crescent Evergreen Liberty');
  var CO_B = W('Stone Field Bridge Wave Point Peak Gate Line Path Works Forge Leaf Rock Light');
  var DOM_A = W('blue river north pixel cloud data green swift bright peak nova zen urban smart fresh prime open solid clear rapid');
  var DOM_B = W('labs works hub base forge nest wave stack point grid craft lane');
  var TLD = W('com com com net io org co');
  var ADJ = W('Ergonomic Rustic Sleek Compact Wireless Premium Classic Smart Portable Durable Lightweight Modern Vintage Organic Handmade Foldable Waterproof');
  var MAT = W('Steel Wooden Cotton Leather Ceramic Glass Bamboo Aluminum Wool Granite Rubber Linen Marble Silicone');
  var NOUN = W('Chair Table Lamp Backpack Mug Keyboard Headphones Watch Bottle Jacket Shoes Desk Speaker Notebook Wallet Sunglasses Blender Pillow Mouse Charger Kettle Shelf');
  var CATS = W('Electronics Home_&_Kitchen Clothing Books Sports Beauty Toys Garden Automotive Office_Supplies Health Grocery Pet_Supplies Jewelry Music');
  var LOREM = W('lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum');

  /* ================= field types ================= */
  // kind: how the value is stored and written — int, dec, bool, date, datetime, time, text, uuid
  var P = {
    min: function (d, l) { return { k: 'min', l: l || 'Min', t: 'num', d: d }; },
    max: function (d, l) { return { k: 'max', l: l || 'Max', t: 'num', d: d }; },
    dec: function (d) { return { k: 'dec', l: 'Decimals', t: 'num', d: d, min: 0, max: 8 }; },
    from: function (d) { return { k: 'from', l: 'From', t: 'date', d: d }; },
    to: function (d) { return { k: 'to', l: 'To', t: 'date', d: d }; }
  };
  var TYPES = {
    id: { g: 'Keys', l: 'Row number (ID)', kind: 'int', p: [{ k: 'start', l: 'Start', t: 'num', d: 1 }, { k: 'step', l: 'Step', t: 'num', d: 1 }] },
    uuid: { g: 'Keys', l: 'UUID', kind: 'uuid', p: [] },
    fk: { g: 'Keys', l: 'Foreign key (ID 1…N)', kind: 'int', p: [P.min(1, 'From ID'), P.max(100, 'To ID')] },
    pattern: { g: 'Keys', l: 'Pattern (ORD-{row:6})', kind: 'text', p: [{ k: 'pattern', l: 'Pattern', t: 'text', d: 'ORD-{row:6}', w: 1 }] },
    first_name: { g: 'Person', l: 'First name', kind: 'text', p: [] },
    last_name: { g: 'Person', l: 'Last name', kind: 'text', p: [] },
    full_name: { g: 'Person', l: 'Full name', kind: 'text', p: [{ k: 'fmt', l: 'Format', t: 'sel', d: 'fl', o: [['fl', 'First Last'], ['lf', 'Last, First'], ['tfl', 'Mr./Ms. First Last']] }] },
    gender: { g: 'Person', l: 'Gender', kind: 'text', p: [{ k: 'fmt', l: 'Values', t: 'sel', d: 'Male/Female', o: [['Male/Female', 'Male / Female'], ['M/F', 'M / F'], ['male/female', 'male / female']] }] },
    email: { g: 'Person', l: 'Email (from the name)', kind: 'text', p: [{ k: 'dom', l: 'Domains', t: 'sel', d: 'safe', o: [['safe', 'example.com (safe)'], ['real', 'gmail.com, outlook.com…'], ['custom', 'My domains']] }, { k: 'domains', l: 'My domains', t: 'text', d: 'acme.test, shop.test', w: 1, when: ['dom', 'custom'] }] },
    username: { g: 'Person', l: 'Username', kind: 'text', p: [] },
    phone: { g: 'Person', l: 'Phone', kind: 'text', p: [{ k: 'fmt', l: 'Format', t: 'sel', d: 'nat', o: [['nat', 'National'], ['intl', 'International (+)']] }] },
    birth_date: { g: 'Person', l: 'Date of birth', kind: 'date', p: [P.min(18, 'Min age'), P.max(80, 'Max age')] },
    age: { g: 'Person', l: 'Age (matches birth date)', kind: 'int', p: [] },
    job_title: { g: 'Person', l: 'Job title', kind: 'text', p: [] },
    department: { g: 'Person', l: 'Department', kind: 'text', p: [] },
    company: { g: 'Person', l: 'Company', kind: 'text', p: [] },
    street: { g: 'Address', l: 'Street address', kind: 'text', p: [] },
    city: { g: 'Address', l: 'City', kind: 'text', p: [] },
    region: { g: 'Address', l: 'State / region', kind: 'text', p: [] },
    postcode: { g: 'Address', l: 'Postcode / ZIP', kind: 'text', p: [] },
    country: { g: 'Address', l: 'Country', kind: 'text', p: [] },
    country_code: { g: 'Address', l: 'Country code (ISO)', kind: 'text', p: [] },
    latitude: { g: 'Address', l: 'Latitude', kind: 'dec', p: [] },
    longitude: { g: 'Address', l: 'Longitude', kind: 'dec', p: [] },
    int: { g: 'Numbers', l: 'Whole number', kind: 'int', p: [P.min(1), P.max(100)] },
    decimal: { g: 'Numbers', l: 'Decimal number', kind: 'dec', p: [P.min(0), P.max(100), P.dec(2)] },
    amount: { g: 'Numbers', l: 'Price / amount', kind: 'dec', p: [P.min(5), P.max(500), P.dec(2), { k: 'dist', l: 'Spread', t: 'sel', d: 'skew', o: [['skew', 'Realistic (many small)'], ['flat', 'Even']] }] },
    boolean: { g: 'Numbers', l: 'True / false', kind: 'bool', p: [{ k: 'pct', l: '% true', t: 'num', d: 50, min: 0, max: 100 }, { k: 'fmt', l: 'CSV as', t: 'sel', d: 'true/false', o: [['true/false', 'true / false'], ['1/0', '1 / 0'], ['yes/no', 'yes / no'], ['Y/N', 'Y / N']] }] },
    date: { g: 'Dates', l: 'Date', kind: 'date', p: [P.from('-2y'), P.to('today')] },
    datetime: { g: 'Dates', l: 'Date and time', kind: 'datetime', p: [P.from('-2y'), P.to('today')] },
    time: { g: 'Dates', l: 'Time', kind: 'time', p: [{ k: 'from', l: 'From', t: 'text', d: '00:00' }, { k: 'to', l: 'To', t: 'text', d: '23:59' }] },
    timestamp: { g: 'Dates', l: 'Unix timestamp', kind: 'int', p: [P.from('-2y'), P.to('today')] },
    after: { g: 'Dates', l: 'Date after another column', kind: 'datetime', p: [{ k: 'col', l: 'After', t: 'col', d: '' }, P.min(0, 'Min days'), P.max(30, 'Max days'), { k: 'time', l: 'Type', t: 'sel', d: 'dt', o: [['dt', 'Date and time'], ['d', 'Date only']] }] },
    list: { g: 'Text', l: 'Pick from a list', kind: 'text', p: [{ k: 'values', l: 'Values (weight after :)', t: 'text', d: 'active:70, inactive:20, banned:10', w: 1 }] },
    word: { g: 'Text', l: 'Word', kind: 'text', p: [] },
    sentence: { g: 'Text', l: 'Sentence', kind: 'text', p: [] },
    paragraph: { g: 'Text', l: 'Paragraph', kind: 'text', p: [] },
    product: { g: 'Text', l: 'Product name', kind: 'text', p: [] },
    category: { g: 'Text', l: 'Product category', kind: 'text', p: [] },
    currency: { g: 'Text', l: 'Currency code', kind: 'text', p: [] },
    url: { g: 'Internet', l: 'URL', kind: 'text', p: [] },
    domain: { g: 'Internet', l: 'Domain name', kind: 'text', p: [] },
    ipv4: { g: 'Internet', l: 'IPv4 address', kind: 'text', p: [{ k: 'scope', l: 'Range', t: 'sel', d: 'any', o: [['any', 'Any'], ['private', 'Private (192.168…, 10…)']] }] },
    ipv6: { g: 'Internet', l: 'IPv6 address', kind: 'text', p: [] },
    mac: { g: 'Internet', l: 'MAC address', kind: 'text', p: [] },
    color: { g: 'Internet', l: 'Hex colour', kind: 'text', p: [] }
  };
  function kindOf(col) {
    if (col.type === 'after') return col.p && col.p.time === 'd' ? 'date' : 'datetime';
    return TYPES[col.type] ? TYPES[col.type].kind : 'text';
  }
  function param(col, k) {
    var v = col.p && col.p[k] !== undefined && col.p[k] !== '' ? col.p[k] : undefined;
    if (v !== undefined) return v;
    var t = TYPES[col.type]; if (!t) return undefined;
    for (var i = 0; i < t.p.length; i++) if (t.p[i].k === k) return t.p[i].d;
  }
  function num(col, k) { var v = Number(param(col, k)); return isFinite(v) ? v : Number(TYPES[col.type].p.filter(function (x) { return x.k === k; })[0].d); }

  /* ================= dates (UTC) ================= */
  var DAY = 864e5;
  function pad(n, w) { n = String(n); while (n.length < (w || 2)) n = '0' + n; return n; }
  function fmtDate(ms) { var d = new Date(ms); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function fmtDT(ms) { var d = new Date(ms); return fmtDate(ms) + ' ' + pad(d.getUTCHours()) + ':' + pad(d.getUTCMinutes()) + ':' + pad(d.getUTCSeconds()); }
  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2})(?::(\d{2}))?)?/.exec(String(s || '')); if (!m) return NaN;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  }
  // "today", "-2y", "+30d", "-6m" or YYYY-MM-DD
  function resolveDate(s, today) {
    s = String(s || '').trim().toLowerCase();
    if (!s || s === 'today' || s === 'now') return today;
    var m = /^([+-]?\d+)\s*([dwmy])$/.exec(s);
    if (m) {
      var n = +m[1], d = new Date(today);
      if (m[2] === 'd') return today + n * DAY;
      if (m[2] === 'w') return today + n * 7 * DAY;
      if (m[2] === 'm') { d.setUTCMonth(d.getUTCMonth() + n); return d.getTime(); }
      d.setUTCFullYear(d.getUTCFullYear() + n); return d.getTime();
    }
    var t = parseISO(s); return isNaN(t) ? NaN : t;
  }
  function parseTime(s, dflt) { var m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(s || '').trim()); return m ? (+m[1]) * 3600 + (+m[2]) * 60 + (+(m[3] || 0)) : dflt; }

  /* ================= helpers ================= */
  function ascii(s) { return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ø/g, 'o').toLowerCase().replace(/[^a-z]/g, ''); }
  function splitName(x) { var i = x.indexOf(':'); return i < 0 ? { s: x, a: ascii(x) } : { s: x.slice(0, i), a: x.slice(i + 1) }; }
  function hex(r, n) { var s = ''; for (var i = 0; i < n; i++) s += '0123456789abcdef'[Math.floor(r.f() * 16)]; return s; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function parseList(text) {
    var out = [], total = 0;
    String(text || '').split(/\r?\n|,/).forEach(function (raw) {
      var s = raw.trim(); if (!s) return;
      var m = /^(.*?)\s*:\s*(\d+(?:\.\d+)?)$/.exec(s), w = 1;
      if (m && m[1]) { s = m[1]; w = +m[2]; }
      if (w > 0) { total += w; out.push({ v: s, w: total }); }
    });
    return { items: out, total: total };
  }

  /* ================= column order and checks ================= */
  function prepare(schema, n) {
    var errs = [], names = {};
    schema.forEach(function (c, i) {
      c.name = String(c.name || '').trim() || 'column_' + (i + 1);
      var low = c.name.toLowerCase();
      if (names[low]) errs.push('Two columns are called “' + c.name + '”. Give each column its own name.');
      names[low] = c;
      if (!TYPES[c.type]) errs.push('Unknown type for “' + c.name + '”.');
    });
    schema.forEach(function (c) {
      if (c.type === 'after') {
        var ref = names[String(param(c, 'col') || '').toLowerCase()];
        if (!ref) errs.push('“' + c.name + '” must come after a date column — pick one in its options.');
        else if (['date', 'datetime', 'after', 'birth_date', 'timestamp'].indexOf(ref.type) < 0) errs.push('“' + c.name + '” must follow a date column, but “' + ref.name + '” is not one.');
        else if (ref === c) errs.push('“' + c.name + '” cannot follow itself.');
        c._ref = ref;
      }
      if (['int', 'fk', 'decimal', 'amount'].indexOf(c.type) >= 0 && num(c, 'min') > num(c, 'max')) errs.push('“' + c.name + '”: Min is larger than Max.');
      if (c.type === 'list' && !parseList(param(c, 'values')).items.length) errs.push('“' + c.name + '”: add at least one value to the list.');
      if (c.unique && !(c.blank > 0)) {
        var cap = capacity(c);
        if (cap < n) errs.push('“' + c.name + '” can only have ' + cap.toLocaleString('en-US') + ' different values, so ' + n.toLocaleString('en-US') + ' unique rows are impossible. Widen the range or untick Unique.');
      }
    });
    // generate referenced columns first
    var order = [], seen = {}, busy = {};
    function visit(c) {
      if (seen[c.name]) return; if (busy[c.name]) { errs.push('Date columns refer to each other in a loop (' + c.name + ').'); return; }
      busy[c.name] = 1; if (c._ref) visit(c._ref); busy[c.name] = 0; seen[c.name] = 1; order.push(c);
    }
    schema.forEach(visit);
    return { errs: errs, order: order };
  }
  function capacity(c) {
    switch (c.type) {
      case 'int': case 'fk': return Math.max(0, Math.floor(num(c, 'max')) - Math.ceil(num(c, 'min')) + 1);
      case 'decimal': case 'amount': return Math.max(0, Math.floor((num(c, 'max') - num(c, 'min')) * Math.pow(10, num(c, 'dec'))) + 1);
      case 'boolean': return 2;
      case 'gender': return 2;
      case 'list': return parseList(param(c, 'values')).items.length;
      case 'age': return 100;
      default: return Infinity;
    }
  }

  /* ================= the generator ================= */
  function Generator(schema, opts) {
    opts = opts || {};
    var seed = String(opts.seed || '1');
    var today = opts.today != null ? opts.today : (function () { var d = new Date(); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); })();
    var locale = opts.locale || 'en_US';
    var prep = prepare(schema, opts.rows || 0);
    this.errs = prep.errs; this.schema = schema; this.today = today;
    if (prep.errs.length) return;
    var order = prep.order;
    var R = { row: rng(seed + '|person'), place: rng(seed + '|place'), loc: rng(seed + '|locale') };
    var birthCol = schema.filter(function (c) { return c.type === 'birth_date'; })[0];
    var minAge = birthCol ? num(birthCol, 'min') : 18, maxAge = birthCol ? num(birthCol, 'max') : 80;
    if (minAge > maxAge) { var t = minAge; minAge = maxAge; maxAge = t; }
    var cols = order.map(function (c) {
      var x = { c: c, r: rng(seed + '|' + c.name.toLowerCase() + '|' + c.type), nr: rng(seed + '|' + c.name.toLowerCase() + '|blank'), blank: Math.max(0, Math.min(100, +c.blank || 0)) / 100, uniq: c.unique ? new Set() : null, kind: kindOf(c) };
      if (c.type === 'list') x.list = parseList(param(c, 'values'));
      if (/^(date|datetime|timestamp)$/.test(c.type)) {
        x.from = resolveDate(param(c, 'from'), today); x.to = resolveDate(param(c, 'to'), today);
        if (isNaN(x.from)) x.from = resolveDate('-2y', today); if (isNaN(x.to)) x.to = today;
        if (x.from > x.to) { var s = x.from; x.from = x.to; x.to = s; }
        if (c.type !== 'date') x.to += DAY - 1000;
      }
      if (c.type === 'time') { x.t0 = parseTime(param(c, 'from'), 0); x.t1 = parseTime(param(c, 'to'), 86340); if (x.t0 > x.t1) { var u = x.t0; x.t0 = x.t1; x.t1 = u; } }
      if (c.type === 'email') x.doms = param(c, 'dom') === 'custom' ? String(param(c, 'domains') || '').split(/[\s,;]+/).map(function (d) { return d.replace(/^@/, '').trim(); }).filter(Boolean) : null;
      return x;
    });
    this.cols = cols;
    var personNeeded = schema.some(function (c) { return TYPES[c.type].g === 'Person'; });
    var placeNeeded = schema.some(function (c) { return TYPES[c.type].g === 'Address' || c.type === 'phone' || c.type === 'currency'; });

    this.row = function (i) {
      var lk = locale === 'mix' ? R.loc.pick(MIX) : locale, L = LOC[lk] || LOC.en_US;
      var ctx = { i: i, L: L, lk: lk, v: {} };
      if (personNeeded) {
        var r = R.row, male = r.f() < 0.5, fn = splitName(r.pick(male ? L.male : L.female)), ln = splitName(r.pick(L.last));
        if (L.twoSurnames) ln = { s: ln.s + ' ' + splitName(r.pick(L.last)).s, a: ln.a };
        var span = (maxAge - minAge + 1) * 365.25 * DAY, birth = today - minAge * 365.25 * DAY - Math.floor(r.f() * span);
        ctx.p = { male: male, first: fn.s, last: ln.s, fa: fn.a, la: ln.a, birth: Math.floor(birth / DAY) * DAY, style: r.int(0, 9), num: r.int(1, 99), year: r.int(0, 1), mail: r.f(), job: r.pick(JOBS), dept: r.pick(DEPTS), co: r.f() };
      }
      if (placeNeeded) {
        var q = R.place, city = q.pick(L.cities);
        var ph = L.phone(q, city);
        ctx.a = { city: city, street: L.street(q, city), pc: L.postcode(q, city), lat: city.lat + (q.f() - 0.5) * 0.12, lon: city.lon + (q.f() - 0.5) * 0.12, ph: ph[0], phi: ph[1] };
      }
      var out = new Array(schema.length);
      for (var k = 0; k < cols.length; k++) {
        var x = cols[k], c = x.c, v;
        if (x.blank && x.nr.f() < x.blank) v = null;
        else {
          v = value(x, ctx, 0);
          if (x.uniq) {
            var tries = 0;
            while (x.uniq.has(v) && tries < 40) { tries++; v = value(x, ctx, tries); }
            if (x.uniq.has(v)) v = makeUnique(x, v);
            x.uniq.add(v);
          }
        }
        ctx.v[c.name] = v;
        out[schema.indexOf(c)] = v;
      }
      return out;
    };

    function value(x, ctx, attempt) {
      var c = x.c, r = x.r, p = ctx.p, a = ctx.a, L = ctx.L;
      switch (c.type) {
        case 'id': return num(c, 'start') + ctx.i * num(c, 'step');
        case 'uuid': var h = hex(r, 32); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-4' + h.slice(13, 16) + '-' + '89ab'[r.int(0, 3)] + h.slice(17, 20) + '-' + h.slice(20);
        case 'fk': case 'int': return r.int(Math.ceil(num(c, 'min')), Math.floor(num(c, 'max')));
        case 'pattern': return pattern(String(param(c, 'pattern')), r, ctx.i);
        case 'first_name': return attempt ? fresh(ctx, r).first : p.first;
        case 'last_name': return attempt ? fresh(ctx, r).last : p.last;
        case 'full_name':
          var pp = attempt ? fresh(ctx, r) : p, f = param(c, 'fmt');
          if (f === 'lf') return pp.last + ', ' + pp.first;
          if (f === 'tfl') return (L.rtl ? '' : pp.male ? 'Mr. ' : r.pick(['Ms. ', 'Mrs. ', 'Ms. '])) + pp.first + ' ' + pp.last;
          return pp.first + ' ' + pp.last;
        case 'gender': var g = String(param(c, 'fmt')).split('/'); return p.male ? g[0] : g[1];
        case 'email': return email(x, ctx, attempt);
        case 'username': return username(p, attempt ? r.int(1, 9999) : 0, r);
        case 'phone': return param(c, 'fmt') === 'intl' ? a.phi : a.ph;
        case 'birth_date': return fmtDate(p.birth);
        case 'age': var b = new Date(p.birth), t = new Date(today), age = t.getUTCFullYear() - b.getUTCFullYear();
          if (t.getUTCMonth() < b.getUTCMonth() || (t.getUTCMonth() === b.getUTCMonth() && t.getUTCDate() < b.getUTCDate())) age--; return age;
        case 'job_title': return attempt ? r.pick(JOBS) : p.job;
        case 'department': return attempt ? r.pick(DEPTS) : p.dept;
        case 'company': return company(attempt ? r.f() : p.co, p, r);
        case 'street': return attempt ? L.street(r, a.city) : a.street;
        case 'city': return a.city.city;
        case 'region': return a.city.region;
        case 'postcode': return attempt ? L.postcode(r, a.city) : a.pc;
        case 'country': return a.city.country || L.country;
        case 'country_code': return a.city.cc || L.cc;
        case 'latitude': return round(attempt ? a.city.lat + (r.f() - 0.5) * 0.12 : a.lat, 6);
        case 'longitude': return round(attempt ? a.city.lon + (r.f() - 0.5) * 0.12 : a.lon, 6);
        case 'decimal': return round(num(c, 'min') + r.f() * (num(c, 'max') - num(c, 'min')), num(c, 'dec'));
        case 'amount': return amount(c, r);
        case 'boolean': return r.f() * 100 < num(c, 'pct');
        case 'date': return fmtDate(x.from + Math.floor(r.f() * (Math.floor((x.to - x.from) / DAY) + 1)) * DAY);
        case 'datetime': return fmtDT(x.from + Math.floor(r.f() * ((x.to - x.from) / 1000 + 1)) * 1000);
        case 'timestamp': return Math.floor((x.from + r.f() * (x.to - x.from)) / 1000);
        case 'time': var s = x.t0 + Math.floor(r.f() * (x.t1 - x.t0 + 1)); return pad(Math.floor(s / 3600)) + ':' + pad(Math.floor(s / 60) % 60) + ':' + pad(s % 60);
        case 'after':
          var ref = ctx.v[c._ref.name], base = c._ref.type === 'timestamp' ? (ref == null ? NaN : ref * 1000) : parseISO(ref);
          if (isNaN(base)) return null;  // nothing to follow when the earlier date is blank
          var lo = Math.max(0, num(c, 'min')), hi = Math.max(lo, num(c, 'max'));
          var ms = base + lo * DAY + Math.floor(r.f() * ((hi - lo) * DAY / 1000 + 1)) * 1000;
          if (param(c, 'time') === 'd') return fmtDate(Math.floor(ms / DAY) * DAY);
          if (/^(date|birth_date)$/.test(c._ref.type) || (c._ref.type === 'after' && param(c._ref, 'time') === 'd')) ms += r.int(8 * 3600, 20 * 3600) * 1000;
          return fmtDT(ms);
        case 'list': var w = r.f() * x.list.total, it = x.list.items; for (var j = 0; j < it.length; j++) if (w < it[j].w) return it[j].v; return it[it.length - 1].v;
        case 'word': return r.pick(LOREM);
        case 'sentence': return sentence(r);
        case 'paragraph': var n = r.int(3, 6), ps = []; for (var k = 0; k < n; k++) ps.push(sentence(r)); return ps.join(' ');
        case 'product': return r.pick(ADJ) + ' ' + r.pick(MAT) + ' ' + r.pick(NOUN);
        case 'category': return r.pick(CATS);
        case 'currency': return L.cur ? L.cur[a.city.cc] : L.currency;
        case 'url': return 'https://www.' + r.pick(DOM_A) + r.pick(DOM_B) + '.' + r.pick(TLD) + (r.chance(0.5) ? '/' + r.pick(LOREM) + (r.chance(0.5) ? '/' + r.pick(LOREM) : '') : '');
        case 'domain': return r.pick(DOM_A) + r.pick(DOM_B) + '.' + r.pick(TLD);
        case 'ipv4':
          if (param(c, 'scope') === 'private') return r.chance(0.6) ? '192.168.' + r.int(0, 255) + '.' + r.int(1, 254) : '10.' + r.int(0, 255) + '.' + r.int(0, 255) + '.' + r.int(1, 254);
          var o1; do { o1 = r.int(1, 223); } while (o1 === 10 || o1 === 127); return o1 + '.' + r.int(0, 255) + '.' + r.int(0, 255) + '.' + r.int(1, 254);
        case 'ipv6': var gs = []; for (var z = 0; z < 8; z++) gs.push(hex(r, 4).replace(/^0+(?=.)/, '')); return gs.join(':');
        case 'mac': var ms2 = []; for (var y = 0; y < 6; y++) ms2.push(hex(r, 2).toUpperCase()); return ms2.join(':');
        case 'color': return '#' + hex(r, 6);
      }
      return null;
    }
    function fresh(ctx, r) {
      var L = ctx.L, male = ctx.p.male, fn = splitName(r.pick(male ? L.male : L.female)), ln = splitName(r.pick(L.last));
      return { male: male, first: fn.s, last: ln.s };
    }
    function company(f, p, r) {
      var L = LOC.en_US;
      if (f < 0.45) return splitName(r.pick(L.last)).s.replace(/'/g, '') + ' ' + r.pick(CO_SFX);
      if (f < 0.8) return r.pick(CO_A) + r.pick(CO_B) + ' ' + r.pick(CO_SFX);
      return splitName(r.pick(L.last)).s + ' & ' + splitName(r.pick(L.last)).s;
    }
    function email(x, ctx, attempt) {
      var p = ctx.p, r = x.r, L = ctx.L, mode = param(x.c, 'dom');
      var dom = mode === 'custom' && x.doms && x.doms.length ? x.doms[Math.floor(p.mail * x.doms.length)] : mode === 'real' ? L.mail[Math.floor(Math.pow(p.mail, 1.6) * L.mail.length)] : SAFE_MAIL[Math.floor(p.mail * 3)];
      if (attempt) dom = mode === 'custom' && x.doms && x.doms.length ? r.pick(x.doms) : mode === 'real' ? r.pick(L.mail) : r.pick(SAFE_MAIL);
      var local = localPart(p, attempt ? r.int(0, 9) : p.style, attempt ? r.int(1, 999) : p.num);
      return local + '@' + dom;
    }
    function localPart(p, style, n) {
      var f = p.fa || 'user', l = p.la || 'mail', yr = String(new Date(p.birth).getUTCFullYear());
      switch (style) {
        case 0: case 1: case 2: return f + '.' + l;
        case 3: return f + l;
        case 4: return f.charAt(0) + '.' + l;
        case 5: return f + '_' + l;
        case 6: return f + '.' + l + n;
        case 7: return f + l + yr.slice(2);
        case 8: return l + '.' + f;
        default: return f.charAt(0) + l + n;
      }
    }
    function username(p, extra, r) {
      var f = p.fa || 'user', l = p.la || 'name', u;
      switch (p.style % 5) { case 0: u = f + '.' + l; break; case 1: u = f + l + p.num; break; case 2: u = f.charAt(0) + l; break; case 3: u = f + '_' + l.slice(0, 1) + p.num; break; default: u = l + f.slice(0, 3) + p.num; }
      return extra ? u + extra : u;
    }
  }
  function makeUnique(x, v) {
    var n = 2, s = String(v), at = s.indexOf('@');
    if (x.kind === 'int' || x.kind === 'dec' || x.kind === 'bool') {
      // walk to the nearest free value inside the range
      var c = x.c, lo = Math.ceil(num(c, 'min')), hi = Math.floor(num(c, 'max'));
      if (x.kind === 'int') { for (var k = lo; k <= hi; k++) if (!x.uniq.has(k)) return k; }
      return v;
    }
    var out;
    do { out = at > 0 ? s.slice(0, at) + n + s.slice(at) : s + ' ' + n; n++; } while (x.uniq.has(out));
    return out;
  }
  function round(v, d) { var f = Math.pow(10, d); return Math.round(v * f) / f; }
  function amount(c, r) {
    var lo = num(c, 'min'), hi = num(c, 'max'), d = num(c, 'dec');
    if (param(c, 'dist') === 'flat' || lo < 0 || hi <= lo) return round(lo + r.f() * (hi - lo), d);
    var a = Math.log(Math.max(lo, 0.01) + 1), b = Math.log(hi + 1), mu = a + (b - a) * 0.38, sd = (b - a) / 4.5, v;
    do { v = Math.exp(mu + sd * r.normal()) - 1; } while (v < lo || v > hi);
    var out = round(v, d);
    // prices like 19.99 and 249.00 rather than 19.37
    if (d === 2 && r.chance(0.55)) out = Math.max(lo, Math.min(hi, Math.floor(out) + (r.chance(0.6) ? 0.99 : 0.49)));
    return round(out, d);
  }
  function sentence(r) { var n = r.int(6, 14), w = []; for (var i = 0; i < n; i++) w.push(r.pick(LOREM)); return cap(w.join(' ')) + '.'; }
  // # digit · ? capital letter · * letter or digit · {row} / {row:6} row number · \# literal
  function pattern(pt, r, i) {
    var out = '', L = 'ABCDEFGHJKLMNPQRSTUVWXYZ', A = '0123456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    for (var k = 0; k < pt.length; k++) {
      var ch = pt[k];
      if (ch === '\\' && k + 1 < pt.length) { out += pt[++k]; continue; }
      if (ch === '{') { var m = /^\{row(?::(\d{1,2}))?\}/.exec(pt.slice(k)); if (m) { out += pad(i + 1, +(m[1] || 0)); k += m[0].length - 1; continue; } }
      out += ch === '#' ? r.int(0, 9) : ch === '?' ? L[r.int(0, L.length - 1)] : ch === '*' ? A[r.int(0, A.length - 1)] : ch;
    }
    return out;
  }

  /* ================= writers ================= */
  function dateOut(v, kind, f) {
    if (v == null || f === 'iso' || !f) return v;
    var m = /^(\d{4})-(\d{2})-(\d{2})(.*)$/.exec(v); if (!m) return v;
    return (f === 'us' ? m[2] + '/' + m[3] + '/' + m[1] : m[3] + '/' + m[2] + '/' + m[1]) + m[4];
  }
  function fixed(c, v) { var d = c.type === 'latitude' || c.type === 'longitude' ? 6 : num(c, 'dec'); return v.toFixed(Math.max(0, Math.min(8, d))); }

  function textCell(c, kind, v, o) {
    if (v === null || v === undefined) return '';
    if (kind === 'bool') { var f = String(param(c, 'fmt') || 'true/false').split('/'); return v ? f[0] : f[1]; }
    if (kind === 'dec') return fixed(c, v);
    if (kind === 'date' || kind === 'datetime') return dateOut(v, kind, o.dates);
    return String(v);
  }
  function csvQuote(s, d) { return /["\r\n]/.test(s) || s.indexOf(d) >= 0 || /^\s|\s$/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }

  var Q = {
    mysql: function (s) { return '`' + s.replace(/`/g, '``') + '`'; },
    postgres: function (s) { return '"' + s.replace(/"/g, '""') + '"'; },
    sqlite: function (s) { return '"' + s.replace(/"/g, '""') + '"'; },
    mssql: function (s) { return '[' + s.replace(/]/g, ']]') + ']'; }
  };
  function sqlStr(s, d) {
    s = String(s).replace(/'/g, "''");
    if (d === 'mysql') s = s.replace(/\\/g, '\\\\');
    return (d === 'mssql' ? "N'" : "'") + s + "'";
  }
  function sqlVal(c, kind, v, d) {
    if (v === null || v === undefined) return 'NULL';
    if (kind === 'bool') return d === 'postgres' || d === 'mysql' ? (v ? 'TRUE' : 'FALSE') : (v ? '1' : '0');
    if (kind === 'int') return String(v);
    if (kind === 'dec') return fixed(c, v);
    if (kind === 'uuid' && d === 'mssql') return "'" + v + "'";
    return sqlStr(v, d);
  }
  function sqlType(c, kind, d, st) {
    var len = st.len, P2 = st.prec;
    switch (kind) {
      case 'int': return c.type === 'timestamp' ? (d === 'sqlite' ? 'INTEGER' : 'BIGINT') : d === 'sqlite' ? 'INTEGER' : st.big ? 'BIGINT' : d === 'postgres' ? 'INTEGER' : 'INT';
      case 'dec': return d === 'sqlite' ? 'REAL' : (d === 'postgres' ? 'NUMERIC(' : 'DECIMAL(') + P2[0] + ',' + P2[1] + ')';
      case 'bool': return d === 'mssql' ? 'BIT' : d === 'sqlite' ? 'INTEGER' : 'BOOLEAN';
      case 'date': return d === 'sqlite' ? 'TEXT' : 'DATE';
      case 'datetime': return d === 'sqlite' ? 'TEXT' : d === 'postgres' ? 'TIMESTAMP' : d === 'mssql' ? 'DATETIME2(0)' : 'DATETIME';
      case 'time': return d === 'sqlite' ? 'TEXT' : d === 'mssql' ? 'TIME(0)' : 'TIME';
      case 'uuid': return d === 'postgres' ? 'UUID' : d === 'mssql' ? 'UNIQUEIDENTIFIER' : d === 'sqlite' ? 'TEXT' : 'CHAR(36)';
      default:
        if (d === 'sqlite') return 'TEXT';
        var n = [50, 100, 255].filter(function (x) { return x >= Math.ceil(len * 1.25); })[0];
        if (!n) return d === 'mssql' ? 'NVARCHAR(MAX)' : 'TEXT';
        return (d === 'mssql' ? 'NVARCHAR(' : 'VARCHAR(') + n + ')';
    }
  }

  /* Produce the file as string chunks. onRow(i) is called every 2,000 rows for progress. */
  function produce(schema, opts, onProgress) {
    var n = Math.max(0, Math.floor(opts.rows || 0)), fmt = opts.format || 'csv';
    var g = new Generator(schema, opts);
    if (g.errs.length) return { errors: g.errs };
    var kinds = schema.map(kindOf), chunks = [], buf = [], i;
    var flush = function () { if (buf.length) { chunks.push(buf.join('')); buf = []; } };
    var names = schema.map(function (c) { return c.name; });

    if (fmt === 'csv' || fmt === 'tsv') {
      var d = fmt === 'tsv' ? '\t' : opts.delim || ',', q = function (s) { return fmt === 'tsv' ? s.replace(/[\t\r\n]+/g, ' ') : csvQuote(s, d); };
      if (opts.header !== false) buf.push(names.map(q).join(d) + '\r\n');
      for (i = 0; i < n; i++) {
        var row = g.row(i), cells = new Array(row.length);
        for (var k = 0; k < row.length; k++) cells[k] = q(textCell(schema[k], kinds[k], row[k], opts));
        buf.push(cells.join(d) + '\r\n');
        if (buf.length >= 2000) { flush(); if (onProgress) onProgress(i + 1, n); }
      }
      flush();
      return { chunks: chunks, mime: fmt === 'tsv' ? 'text/tab-separated-values' : 'text/csv', ext: fmt, bom: opts.bom !== false && fmt === 'csv' };
    }
    if (fmt === 'json' || fmt === 'jsonl') {
      var keys = names.map(function (s) { return JSON.stringify(s); });
      if (fmt === 'json') buf.push('[\n');
      for (i = 0; i < n; i++) {
        var r2 = g.row(i), parts = new Array(r2.length);
        for (var j = 0; j < r2.length; j++) {
          var v = r2[j], kd = kinds[j];
          parts[j] = keys[j] + (fmt === 'json' ? ': ' : ':') + (v === null ? 'null' : kd === 'dec' ? String(Number(fixed(schema[j], v))) : kd === 'int' || kd === 'bool' ? String(v) : JSON.stringify(String(v)));
        }
        buf.push(fmt === 'json' ? '  {' + parts.join(', ') + '}' + (i < n - 1 ? ',\n' : '\n') : '{' + parts.join(',') + '}\n');
        if (buf.length >= 2000) { flush(); if (onProgress) onProgress(i + 1, n); }
      }
      if (fmt === 'json') buf.push(']\n');
      flush();
      return { chunks: chunks, mime: fmt === 'json' ? 'application/json' : 'application/x-ndjson', ext: fmt };
    }
    if (fmt === 'sql') {
      var dl = opts.dialect || 'mysql', qi = Q[dl] || Q.mysql, table = String(opts.table || 'test_data').trim() || 'test_data';
      var batch = Math.max(1, Math.min(dl === 'mssql' ? 1000 : 5000, Math.floor(opts.batch || 500)));
      var head = 'INSERT INTO ' + qi(table) + ' (' + names.map(qi).join(', ') + ') VALUES\n';
      var st = schema.map(function () { return { len: 1, big: false, int: 1, frac: 0 }; });
      for (i = 0; i < n; i++) {
        var r3 = g.row(i), vals = new Array(r3.length);
        for (var m = 0; m < r3.length; m++) {
          var val = r3[m], s3 = st[m], kk = kinds[m];
          if (val !== null) {
            if (kk === 'text' && String(val).length > s3.len) s3.len = String(val).length;
            else if (kk === 'int' && Math.abs(val) > 2147483647) s3.big = true;
            else if (kk === 'dec') { var ip = String(Math.floor(Math.abs(val))).length; if (ip > s3.int) s3.int = ip; }
          }
          vals[m] = sqlVal(schema[m], kk, val, dl);
        }
        buf.push((i % batch === 0 ? head : '') + '  (' + vals.join(', ') + ')' + ((i + 1) % batch === 0 || i === n - 1 ? ';\n' : ',\n'));
        if (buf.length >= 2000) { flush(); if (onProgress) onProgress(i + 1, n); }
      }
      flush();
      var pre = [];
      if (dl === 'mysql') pre.push('SET NAMES utf8mb4;\n');
      if (opts.create !== false) {
        if (opts.drop) pre.push('DROP TABLE IF EXISTS ' + qi(table) + ';\n');
        var pk = schema.filter(function (c) { return c.type === 'id'; })[0];
        var defs = schema.map(function (c, k) {
          var s4 = st[k], dd = c.type === 'latitude' || c.type === 'longitude' ? 6 : kinds[k] === 'dec' ? num(c, 'dec') : 0;
          s4.prec = [Math.min(38, Math.max(10, s4.int + dd + 1)), dd];
          var line = '  ' + qi(c.name) + ' ' + sqlType(c, kinds[k], dl, s4);
          if (c === pk) line += ' PRIMARY KEY';
          else { if (!(c.blank > 0)) line += ' NOT NULL'; if (c.unique) line += ' UNIQUE'; }
          return line;
        });
        pre.push('CREATE TABLE ' + (opts.drop ? '' : dl === 'mssql' ? '' : 'IF NOT EXISTS ') + qi(table) + ' (\n' + defs.join(',\n') + '\n)' + (dl === 'mysql' ? ' DEFAULT CHARSET=utf8mb4' : '') + ';\n\n');
      }
      if (opts.tx !== false && n) pre.push(dl === 'mssql' ? 'BEGIN TRANSACTION;\n' : dl === 'mysql' ? 'START TRANSACTION;\n' : 'BEGIN;\n');
      chunks.unshift(pre.join(''));
      if (opts.tx !== false && n) chunks.push('COMMIT;\n');
      return { chunks: chunks, mime: 'application/sql', ext: 'sql' };
    }
    if (fmt === 'rows') {
      var rows = []; for (i = 0; i < n; i++) { rows.push(g.row(i)); if (onProgress && i % 2000 === 1999) onProgress(i + 1, n); }
      return { rows: rows, kinds: kinds };
    }
    return { errors: ['Unknown format'] };
  }

  /* ================= guessing a type from a column name ================= */
  var GUESS = [
    [/^(id|row_id|rowid|pk|#|no|number)$/, 'id'], [/(^|_)(uuid|guid)$/, 'uuid'], [/_id$|_fk$/, 'fk'], [/^(is|has|can|should)_|_(verified|enabled|active|deleted|confirmed|subscribed|opt_?in)$/, 'boolean'],
    [/first_?name|given_?name|forename|prenom/, 'first_name'], [/last_?name|surname|family_?name|^nom$/, 'last_name'],
    [/e_?mail/, 'email'], [/user_?name|^login$|handle|nickname/, 'username'], [/phone|mobile|^tel|_tel|cell/, 'phone'],
    [/gender|^sex$/, 'gender'], [/birth|dob/, 'birth_date'], [/^age$/, 'age'],
    [/job|title|position/, 'job_title'], [/^dep(ar)?t/, 'department'], [/company|employer|organi[sz]ation|business|supplier|vendor/, 'company'],
    [/street|address/, 'street'], [/city|town/, 'city'], [/^state$|region|province|county/, 'region'], [/zip|post_?code|postal/, 'postcode'],
    [/country_?code|^iso/, 'country_code'], [/country|nation/, 'country'], [/^lat/, 'latitude'], [/^(lon|lng)/, 'longitude'],
    [/url|website|link|homepage/, 'url'], [/domain|host/, 'domain'], [/ipv6/, 'ipv6'], [/^ip|ip_?addr/, 'ipv4'], [/^mac/, 'mac'], [/colou?r/, 'color'],
    [/price|amount|total|cost|salary|revenue|balance|fee|spend|income|payment/, 'amount'],
    [/qty|quantity|count|stock|units|number_of|^num/, 'int', { min: 0, max: 100 }], [/rating|stars/, 'int', { min: 1, max: 5 }], [/score/, 'int', { min: 0, max: 100 }],
    [/percent|pct|discount|rate$|ratio/, 'decimal', { min: 0, max: 100, dec: 1 }],
    [/^(is|has|can|should)_|active|enabled|verified|deleted|subscribed|^paid$|flag/, 'boolean'],
    [/datetime|timestamp|_at$|_ts$/, 'datetime'], [/(^|_)date($|_)|_on$|^day$/, 'date'],
    [/created|updated|modified|signup|last_login|logged/, 'datetime'], [/(^|_)time$/, 'time'],
    [/status|stage/, 'list', { values: 'active:70, pending:15, inactive:10, banned:5' }], [/priority/, 'list', { values: 'low:40, medium:40, high:20' }],
    [/^(full_?)?name$|customer|contact|client|author|employee|owner|person|manager/, 'full_name'],
    [/description|notes?$|comment|bio|summary|message|body|review/, 'sentence'], [/product|item/, 'product'], [/category|genre|segment/, 'category'],
    [/currency/, 'currency'], [/sku|code|ref|reference|serial|invoice/, 'pattern', { pattern: '???-#####' }], [/tag|keyword|word|label/, 'word']
  ];
  function guessType(name) {
    var n = String(name).trim().replace(/([a-z])([A-Z])/g, '$1_$2').toLowerCase().replace(/[\s\-.]+/g, '_');
    for (var i = 0; i < GUESS.length; i++) {
      if (GUESS[i][0].test(n)) return { type: GUESS[i][1], p: GUESS[i][2] ? JSON.parse(JSON.stringify(GUESS[i][2])) : {} };
    }
    return { type: 'word', p: {} };
  }

  var API = { TYPES: TYPES, LOC: LOC, produce: produce, Generator: Generator, guessType: guessType, kindOf: kindOf, param: param, textCell: textCell, resolveDate: resolveDate, parseList: parseList, rng: rng };
  if (typeof module !== 'undefined' && module.exports) module.exports = API;
  root.FakeData = API;

  /* ================= worker entry ================= */
  if (typeof document === 'undefined' && typeof self !== 'undefined' && typeof postMessage === 'function' && typeof module === 'undefined') {
    self.onmessage = function (e) {
      var m = e.data, t0 = Date.now(), last = 0;
      try {
        var res = produce(m.schema, m.opts, function (i, n) { var now = Date.now(); if (now - last > 120) { last = now; postMessage({ id: m.id, progress: i / n }); } });
        res.id = m.id; res.ms = Date.now() - t0;
        postMessage(res);
      } catch (err) { postMessage({ id: m.id, errors: [String(err && err.message || err)] }); }
    };
  }
})(typeof self !== 'undefined' ? self : this);
