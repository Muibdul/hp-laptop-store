const laptop = (key, name, series, price, stock, specs, description, featured = false) => ({
  key, // image file name: /products/<key>.jpg
  name,
  series,
  price,
  stock,
  featured,
  description,
  specs,
});

const catalog = [
  laptop("pavilion-15", "HP Pavilion 15 (Core i5, 16GB, 512GB SSD)", "Pavilion", 780000, 14,
    { processor: "Intel Core i5-1335U", ram: 16, storage: 512, screenSize: 15.6, gpu: "Intel Iris Xe" },
    "A dependable all-rounder for classes, office work and streaming, with a roomy Full HD screen and quick SSD storage.", true),

  laptop("pavilion-plus-14", "HP Pavilion Plus 14 (Core i7, 16GB, 512GB SSD)", "Pavilion", 1150000, 8,
    { processor: "Intel Core i7-13700H", ram: 16, storage: 512, screenSize: 14, gpu: "Intel Iris Xe" },
    "A slim 14-inch laptop with a sharp OLED display, built for people who want performance without carrying a brick."),

  laptop("envy-x360-15", "HP Envy x360 15 (Ryzen 7, 16GB, 512GB SSD)", "Envy", 1050000, 6,
    { processor: "AMD Ryzen 7 7730U", ram: 16, storage: 512, screenSize: 15.6, gpu: "AMD Radeon Graphics" },
    "A touchscreen 2-in-1 that flips into tablet mode, great for sketching, note-taking and watching shows on a big OLED panel."),

  laptop("envy-16", "HP Envy 16 (Core i7, 16GB, 1TB SSD, RTX 4060)", "Envy", 1900000, 4,
    { processor: "Intel Core i7-13700H", ram: 16, storage: 1024, gpu: "NVIDIA RTX 4060", screenSize: 16 },
    "A creator-focused 16-inch machine with dedicated graphics for video editing, design work and the occasional game."),

  laptop("spectre-x360-14", "HP Spectre x360 14 (Core Ultra 7, 16GB, 1TB SSD)", "Spectre", 2300000, 3,
    { processor: "Intel Core Ultra 7 155H", ram: 16, storage: 1024, screenSize: 14, gpu: "Intel Arc Graphics" },
    "HP's premium convertible: a polished metal body, a stunning OLED touchscreen and a pen-friendly 2-in-1 design.", true),

  laptop("elitebook-840-g10", "HP EliteBook 840 G10 (Core i7, 16GB, 512GB SSD)", "EliteBook", 1500000, 7,
    { processor: "Intel Core i7-1355U", ram: 16, storage: 512, screenSize: 14, gpu: "Intel Iris Xe" },
    "A business laptop built to last, with strong security features, a great keyboard and a tough, travel-ready body.", true),

  laptop("elitebook-1040-g10", "HP EliteBook x360 1040 G10 (Core i7, 16GB, 1TB SSD)", "EliteBook", 2100000, 3,
    { processor: "Intel Core i7-1365U", ram: 16, storage: 1024, screenSize: 14, gpu: "Intel Iris Xe" },
    "A flagship executive convertible: light, secure and fast, made for professionals who live on video calls and the road."),

  laptop("probook-450-g10", "HP ProBook 450 G10 (Core i5, 16GB, 512GB SSD)", "ProBook", 850000, 12,
    { processor: "Intel Core i5-1335U", ram: 16, storage: 512, screenSize: 15.6, gpu: "Intel Iris Xe" },
    "A solid, affordable business laptop for offices and small companies, with a full-size keyboard and numeric keypad."),

  laptop("probook-440-g10", "HP ProBook 440 G10 (Core i5, 8GB, 256GB SSD)", "ProBook", 700000, 15,
    { processor: "Intel Core i5-1335U", ram: 8, storage: 256, screenSize: 14, gpu: "Intel Iris Xe" },
    "A compact, easy-to-carry work laptop that handles documents, spreadsheets and video meetings without fuss."),

  laptop("zbook-firefly-14-g10", "HP ZBook Firefly 14 G10 (Core i7, 32GB, 1TB SSD, RTX A500)", "ZBook", 2600000, 2,
    { processor: "Intel Core i7-1360P", ram: 32, storage: 1024, screenSize: 14, gpu: "NVIDIA RTX A500" },
    "A portable mobile workstation for engineers, architects and designers who need certified graphics in a thin body."),

  laptop("victus-15", "HP Victus 15 (Core i5, 16GB, 512GB SSD, RTX 3050)", "Victus", 950000, 9,
    { processor: "Intel Core i5-13420H", ram: 16, storage: 512, screenSize: 15.6, gpu: "NVIDIA RTX 3050" },
    "An entry-level gaming laptop with a dedicated graphics card and a smooth high-refresh display, aimed at students and casual gamers.", true),

  laptop("omen-16", "HP Omen 16 (Core i7, 32GB, 1TB SSD, RTX 4060)", "Omen", 2200000, 4,
    { processor: "Intel Core i7-13700HX", ram: 32, storage: 1024, screenSize: 16.1, gpu: "NVIDIA RTX 4060" },
    "A serious gaming and streaming machine with a powerful processor, strong cooling and a fast display."),

  laptop("hp-15", "HP 15 (Core i3, 8GB, 256GB SSD)", "HP 15", 520000, 20,
    { processor: "Intel Core i3-1315U", ram: 8, storage: 256, screenSize: 15.6, gpu: "Intel UHD Graphics" },
    "A budget-friendly everyday laptop for browsing, typing assignments and keeping in touch."),
];

export default catalog;