
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   CROP CARE ENGINE
========================================= */

(() => {
  const $ = id => document.getElementById(id);

  const crops = [
    {
      id: "rice",
      name: "Rice",
      hindi: "धान",
      category: "Cereals",
      season: "Kharif",
      stages: [
        "Nursery",
        "Transplanting",
        "Tillering",
        "Panicle Initiation",
        "Flowering",
        "Grain Filling",
        "Harvesting"
      ],
      irrigation: "Maintain suitable soil moisture according to crop stage, soil type and local water availability. Avoid unnecessary continuous flooding.",
      nutrition: "Apply nitrogen, phosphorus and potassium based on soil testing and local agricultural recommendations.",
      soil: "Suitable soil and water management are essential. Maintain field drainage.",
      harvesting: "Harvest when most grains reach the locally recommended maturity stage."
    },
    {
      id: "wheat",
      name: "Wheat",
      hindi: "गेहूं",
      category: "Cereals",
      season: "Rabi",
      stages: [
        "Germination",
        "Crown Root Initiation",
        "Tillering",
        "Stem Elongation",
        "Flowering",
        "Grain Filling",
        "Harvesting"
      ],
      irrigation: "Pay special attention to irrigation at crown root initiation. Adjust other irrigations to soil moisture and weather.",
      nutrition: "Use soil-test-based fertilizer recommendations and balanced nutrient management.",
      soil: "Well-drained fertile soil is generally suitable.",
      harvesting: "Harvest when grains are mature and crop moisture is suitable."
    },
    {
      id: "maize",
      name: "Maize",
      hindi: "मक्का",
      category: "Cereals",
      season: "Kharif / Rabi",
      stages: [
        "Germination",
        "Vegetative Growth",
        "Tasseling",
        "Silking",
        "Grain Filling",
        "Maturity"
      ],
      irrigation: "Avoid moisture stress around tasseling and silking. Adjust irrigation according to rainfall and soil.",
      nutrition: "Use balanced fertilizer based on soil tests and crop requirements.",
      soil: "Well-drained soil supports healthy root development.",
      harvesting: "Harvest at appropriate grain maturity and moisture."
    },
    {
      id: "cotton",
      name: "Cotton",
      hindi: "कपास",
      category: "Cash Crops",
      season: "Kharif",
      stages: [
        "Germination",
        "Seedling Growth",
        "Squaring",
        "Flowering",
        "Boll Development",
        "Boll Opening",
        "Picking"
      ],
      irrigation: "Maintain suitable moisture during flowering and boll development. Avoid waterlogging.",
      nutrition: "Follow soil-test-based nutrient recommendations and avoid excessive nitrogen.",
      soil: "Deep, well-drained soil is generally preferred.",
      harvesting: "Pick mature, fully opened and dry cotton bolls."
    },
    {
      id: "sugarcane",
      name: "Sugarcane",
      hindi: "गन्ना",
      category: "Cash Crops",
      season: "Annual / Seasonal",
      stages: [
        "Germination",
        "Tillering",
        "Grand Growth",
        "Maturity",
        "Harvesting"
      ],
      irrigation: "Irrigation frequency depends on soil, climate, rainfall and crop stage.",
      nutrition: "Apply nutrients in recommended splits based on soil testing.",
      soil: "Maintain good drainage and suitable soil moisture.",
      harvesting: "Harvest at suitable maturity based on variety and local recommendations."
    },
    {
      id: "tomato",
      name: "Tomato",
      hindi: "टमाटर",
      category: "Vegetables",
      season: "Multiple Seasons",
      stages: [
        "Nursery",
        "Transplanting",
        "Vegetative Growth",
        "Flowering",
        "Fruit Formation",
        "Harvesting"
      ],
      irrigation: "Maintain consistent soil moisture. Avoid sudden wet-dry fluctuations.",
      nutrition: "Provide balanced nutrients based on soil testing and crop growth.",
      soil: "Well-drained soil rich in organic matter is beneficial.",
      harvesting: "Harvest according to intended market use and fruit maturity."
    },
    {
      id: "onion",
      name: "Onion",
      hindi: "प्याज",
      category: "Vegetables",
      season: "Rabi / Kharif",
      stages: [
        "Nursery",
        "Transplanting",
        "Vegetative Growth",
        "Bulb Formation",
        "Bulb Maturity",
        "Curing"
      ],
      irrigation: "Maintain suitable moisture during bulb development and reduce irrigation near maturity as recommended locally.",
      nutrition: "Use balanced nutrient management according to soil test results.",
      soil: "Loose, well-drained soil supports bulb development.",
      harvesting: "Harvest at suitable bulb maturity and cure properly before storage."
    },
    {
      id: "chilli",
      name: "Chilli",
      hindi: "मिर्च",
      category: "Vegetables",
      season: "Multiple Seasons",
      stages: [
        "Nursery",
        "Transplanting",
        "Vegetative Growth",
        "Flowering",
        "Fruit Development",
        "Harvesting"
      ],
      irrigation: "Avoid both prolonged drought and waterlogging.",
      nutrition: "Maintain balanced nutrition using soil-test-based recommendations.",
      soil: "Well-drained soil is important.",
      harvesting: "Harvest green or red fruits according to market requirements."
    },
    {
      id: "groundnut",
      name: "Groundnut",
      hindi: "मूंगफली",
      category: "Oilseeds",
      season: "Kharif / Summer",
      stages: [
        "Germination",
        "Vegetative Growth",
        "Flowering",
        "Pegging",
        "Pod Development",
        "Maturity"
      ],
      irrigation: "Maintain suitable soil moisture during flowering, pegging and pod development.",
      nutrition: "Use soil-test-based nutrients and follow local recommendations for calcium and other requirements.",
      soil: "Loose, well-drained soil supports peg penetration and pod formation.",
      harvesting: "Harvest when pods reach appropriate maturity."
    },
    {
      id: "soybean",
      name: "Soybean",
      hindi: "सोयाबीन",
      category: "Oilseeds",
      season: "Kharif",
      stages: [
        "Germination",
        "Vegetative Growth",
        "Flowering",
        "Pod Formation",
        "Seed Filling",
        "Maturity"
      ],
      irrigation: "Avoid moisture stress during flowering and pod filling. Prevent waterlogging.",
      nutrition: "Follow soil testing and recommended seed inoculation practices.",
      soil: "Well-drained soil is important.",
      harvesting: "Harvest when pods mature and leaves have largely dried."
    },
    {
      id: "chickpea",
      name: "Chickpea",
      hindi: "चना",
      category: "Pulses",
      season: "Rabi",
      stages: [
        "Germination",
        "Vegetative Growth",
        "Branching",
        "Flowering",
        "Pod Formation",
        "Maturity"
      ],
      irrigation: "Avoid excessive irrigation. Pay attention to soil moisture around flowering and pod formation.",
      nutrition: "Use recommended nutrient management and suitable Rhizobium inoculation.",
      soil: "Well-drained soil is important.",
      harvesting: "Harvest when plants and pods reach maturity."
    },
    {
      id: "mango",
      name: "Mango",
      hindi: "आम",
      category: "Fruits",
      season: "Perennial",
      stages: [
        "Vegetative Growth",
        "Flowering",
        "Fruit Setting",
        "Fruit Development",
        "Maturity",
        "Harvesting"
      ],
      irrigation: "Adjust irrigation according to tree age, rainfall, soil and fruit development.",
      nutrition: "Apply nutrients based on tree age and soil testing.",
      soil: "Maintain drainage and suitable organic matter.",
      harvesting: "Harvest at appropriate physiological maturity for the intended market."
    },
    {
      id: "pomegranate",
      name: "Pomegranate",
      hindi: "अनार",
      category: "Fruits",
      season: "Perennial",
      stages: [
        "Bahar Management",
        "Vegetative Growth",
        "Flowering",
        "Fruit Setting",
        "Fruit Development",
        "Harvesting"
      ],
      irrigation: "Maintain consistent moisture and avoid sudden fluctuations that may contribute to fruit cracking.",
      nutrition: "Use balanced soil-test-based nutrition and suitable organic matter.",
      soil: "Good drainage is important for root health.",
      harvesting: "Harvest when fruits reach variety-specific maturity and colour."
    },
    {
      id: "banana",
      name: "Banana",
      hindi: "केला",
      category: "Fruits",
      season: "Perennial",
      stages: [
        "Planting",
        "Vegetative Growth",
        "Leaf Development",
        "Flowering",
        "Bunch Development",
        "Harvesting"
      ],
      irrigation: "Maintain consistent moisture while preventing waterlogging.",
      nutrition: "Follow crop-age-based balanced nutrient recommendations.",
      soil: "Fertile, well-drained soil is suitable.",
      harvesting: "Harvest at suitable bunch maturity for the target market."
    },
    {
      id: "grapes",
      name: "Grapes",
      hindi: "अंगूर",
      category: "Fruits",
      season: "Perennial",
      stages: [
        "Pruning",
        "Bud Break",
        "Shoot Growth",
        "Flowering",
        "Berry Development",
        "Ripening",
        "Harvesting"
      ],
      irrigation: "Schedule irrigation according to growth stage, soil and vineyard management system.",
      nutrition: "Base fertilizer decisions on soil and leaf analysis.",
      soil: "Good drainage and proper canopy management are important.",
      harvesting: "Harvest according to maturity, sweetness, acidity and market requirements."
    }
  ];

  /* =========================================
     DOM ELEMENTS
  ========================================= */

  const container = $("cropGrid");
  const searchInput = $("cropSearch");
  const categoryFilter = $("cropCategory");
  const details = $("cropDetails");

  if (!container) {
    console.error("Crop grid not found.");
    return;
  }

  /* =========================================
     CATEGORY OPTIONS
  ========================================= */

  const categories = [
    "All",
    ...new Set(crops.map(crop => crop.category))
  ];

  if (categoryFilter) {
    categories.forEach(category => {
      const option = document.createElement("option");
      option.value = category;
      option.textContent = category;
      categoryFilter.appendChild(option);
    });
  }

  /* =========================================
     CROP CARD
  ========================================= */

  function createCard(crop) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "crop-card";
    card.dataset.cropId = crop.id;

    const image = document.createElement("img");

    image.src = `/images/crops/${crop.id}.jpg`;
    image.alt = crop.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.hidden = true;
    };

    const heading = document.createElement("h3");
    heading.textContent = crop.name;

    const hindi = document.createElement("p");
    hindi.textContent = crop.hindi;

    const category = document.createElement("span");
    category.textContent = crop.category;

    card.append(image, heading, hindi, category);

    card.addEventListener("click", () => {
      showDetails(crop.id);
    });

    return card;
  }

  /* =========================================
     RENDER CROPS
  ========================================= */

  function renderCrops() {
    const query = searchInput?.value
      .trim()
      .toLowerCase() || "";

    const category = categoryFilter?.value || "All";

    const filtered = crops.filter(crop => {
      const searchable = [
        crop.name,
        crop.hindi,
        crop.category
      ].join(" ").toLowerCase();

      return (
        searchable.includes(query) &&
        (category === "All" || crop.category === category)
      );
    });

    const fragment = document.createDocumentFragment();

    filtered.forEach(crop => {
      fragment.appendChild(createCard(crop));
    });

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.textContent = "No crops found.";
      fragment.appendChild(empty);
    }

    container.replaceChildren(fragment);
  }

  /* =========================================
     CROP DETAILS
  ========================================= */

  function showDetails(id) {
    const crop = crops.find(item => item.id === id);

    if (!crop || !details) return;

    details.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = crop.name;

    const hindi = document.createElement("p");
    hindi.textContent = crop.hindi;

    const season = document.createElement("p");
    season.textContent = "Season: " + crop.season;

    const category = document.createElement("p");
    category.textContent = "Category: " + crop.category;

    const stageHeading = document.createElement("h3");
    stageHeading.textContent = "Growth Stages";

    const stageList = document.createElement("ol");

    crop.stages.forEach(stage => {
      const li = document.createElement("li");
      li.textContent = stage;
      stageList.appendChild(li);
    });

    const sections = [
      ["Irrigation", crop.irrigation],
      ["Nutrient Management", crop.nutrition],
      ["Soil Care", crop.soil],
      ["Harvesting", crop.harvesting]
    ];

    details.append(
      heading,
      hindi,
      season,
      category,
      stageHeading,
      stageList
    );

    sections.forEach(([title, description]) => {
      const sectionHeading = document.createElement("h3");
      sectionHeading.textContent = title;

      const paragraph = document.createElement("p");
      paragraph.textContent = description;

      details.append(sectionHeading, paragraph);
    });

    const aiButton = document.createElement("button");
    aiButton.type = "button";
    aiButton.textContent = "Ask Fasal Mitra about this crop";

    aiButton.addEventListener("click", () => {
      document.dispatchEvent(
        new CustomEvent("fasal:quick-prompt", {
          detail: {
            prompt: `Give me detailed care guidance for ${crop.name}. Cover its growth stages, irrigation, nutrients, soil health and harvesting. Consider my region and ask for missing information when needed.`
          }
        })
      );
    });

    details.appendChild(aiButton);
    details.hidden = false;

    document.dispatchEvent(
      new CustomEvent("fasal:crop-selected", {
        detail: { crop }
      })
    );
  }

  /* =========================================
     SEARCH EVENTS
  ========================================= */

  searchInput?.addEventListener(
    "input",
    renderCrops
  );

  categoryFilter?.addEventListener(
    "change",
    renderCrops
  );

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalCropCare = Object.freeze({
    getAll: () => crops.map(crop => ({
      ...crop,
      stages: [...crop.stages]
    })),

    getById: id =>
      crops.find(crop => crop.id === id) || null,

    search: query => crops.filter(crop =>
      crop.name.toLowerCase().includes(
        String(query).toLowerCase()
      )
    ),

    showDetails,
    render: renderCrops
  });

  renderCrops();

  console.log("Fasal Mitra Ultra Crop Care initialized.");

})();
