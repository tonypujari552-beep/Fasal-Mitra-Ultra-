
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   INSECT INFORMATION ENGINE
========================================= */

(() => {
  const insects = [
    {
      id: "aphids",
      name: "Aphids",
      hindi: "माहू",
      category: "Sucking Pests",
      crops: ["Cotton", "Wheat", "Mustard", "Vegetables"],
      symptoms: "Clusters of small insects on young shoots and leaves. Leaves may curl and become sticky.",
      prevention: [
        "Monitor the underside of leaves.",
        "Remove heavily infested plant parts when practical.",
        "Encourage beneficial insects such as ladybirds."
      ],
      management: "Use integrated pest management. Neem-based products may help when used according to their registered label."
    },
    {
      id: "whitefly",
      name: "Whitefly",
      hindi: "सफेद मक्खी",
      category: "Sucking Pests",
      crops: ["Cotton", "Tomato", "Chilli", "Brinjal"],
      symptoms: "Tiny white insects fly up when leaves are disturbed. Leaves may turn yellow and become sticky.",
      prevention: [
        "Monitor leaf undersides regularly.",
        "Remove crop residues after harvest.",
        "Control nearby weed hosts."
      ],
      management: "Use yellow sticky traps for monitoring and follow crop-specific integrated pest management recommendations."
    },
    {
      id: "thrips",
      name: "Thrips",
      hindi: "थ्रिप्स",
      category: "Sucking Pests",
      crops: ["Onion", "Chilli", "Cotton", "Groundnut"],
      symptoms: "Silvery patches, tiny dark spots and distorted young leaves.",
      prevention: [
        "Monitor young leaves.",
        "Maintain field sanitation.",
        "Avoid excessive nitrogen application."
      ],
      management: "Use monitoring traps and locally recommended integrated pest management practices."
    },
    {
      id: "bollworm",
      name: "American Bollworm",
      hindi: "अमेरिकन सुंडी",
      category: "Boring Pests",
      crops: ["Cotton", "Tomato", "Chickpea", "Pigeon Pea"],
      symptoms: "Larvae feed on flowers, fruits, pods and developing bolls.",
      prevention: [
        "Inspect flowers and fruits regularly.",
        "Use pheromone traps for monitoring.",
        "Remove affected plant parts where practical."
      ],
      management: "Use crop-specific biological control and registered pest management options based on local agricultural advice."
    },
    {
      id: "stem-borer",
      name: "Stem Borer",
      hindi: "तना छेदक",
      category: "Boring Pests",
      crops: ["Rice", "Maize", "Sugarcane"],
      symptoms: "Dead hearts in young crops and white earheads in rice. Holes may appear on stems.",
      prevention: [
        "Monitor plants from early growth stages.",
        "Remove and destroy affected crop residues.",
        "Maintain recommended planting practices."
      ],
      management: "Follow local agricultural university recommendations and use integrated pest management."
    },
    {
      id: "fall-armyworm",
      name: "Fall Armyworm",
      hindi: "फॉल आर्मीवर्म",
      category: "Defoliators",
      crops: ["Maize", "Sorghum"],
      symptoms: "Ragged leaf damage and groups of holes on maize leaves. Caterpillars may hide in the whorl.",
      prevention: [
        "Inspect maize whorls regularly.",
        "Use pheromone traps for monitoring.",
        "Encourage natural enemies."
      ],
      management: "Use locally approved biological and integrated pest management measures."
    },
    {
      id: "mealybug",
      name: "Mealybug",
      hindi: "मिलीबग",
      category: "Sucking Pests",
      crops: ["Cotton", "Grapes", "Papaya", "Citrus"],
      symptoms: "White cotton-like clusters on stems, leaves and fruits. Sticky honeydew may appear.",
      prevention: [
        "Inspect new planting material.",
        "Remove severely affected plant parts.",
        "Control ant activity around infested plants."
      ],
      management: "Use biological control where available and seek locally recommended management options."
    },
    {
      id: "fruit-fly",
      name: "Fruit Fly",
      hindi: "फल मक्खी",
      category: "Fruit Pests",
      crops: ["Mango", "Guava", "Cucumber", "Bitter Gourd"],
      symptoms: "Fruit punctures, internal larval damage and premature fruit dropping.",
      prevention: [
        "Collect and safely dispose of infested fallen fruits.",
        "Harvest mature fruits regularly.",
        "Monitor with suitable fruit-fly traps."
      ],
      management: "Use crop-specific baiting and sanitation methods recommended by agricultural experts."
    },
    {
      id: "red-spider-mite",
      name: "Red Spider Mite",
      hindi: "लाल मकड़ी माइट",
      category: "Mites",
      crops: ["Tomato", "Cotton", "Brinjal", "Beans"],
      symptoms: "Fine webbing and tiny pale spots on leaves. Severe infestation can cause bronzing.",
      prevention: [
        "Check leaf undersides.",
        "Avoid unnecessary broad-spectrum pesticide use.",
        "Maintain balanced irrigation."
      ],
      management: "Confirm mite identification and follow locally approved integrated mite management guidance."
    },
    {
      id: "jassid",
      name: "Jassid",
      hindi: "हरा तेला",
      category: "Sucking Pests",
      crops: ["Cotton", "Okra", "Brinjal"],
      symptoms: "Leaf edges turn yellow or reddish and may curl downward.",
      prevention: [
        "Monitor leaf undersides.",
        "Use recommended resistant varieties when available.",
        "Maintain field sanitation."
      ],
      management: "Use integrated pest management and crop-specific local recommendations."
    }
  ];

  /* =========================================
     DOM ELEMENTS
  ========================================= */

  const $ = id => document.getElementById(id);

  const container = $("insectGrid");
  const searchInput = $("insectSearch");
  const categoryFilter = $("insectCategory");
  const detailContainer = $("insectDetails");

  if (!container) {
    console.error("Insect grid not found in HTML.");
    return;
  }

  /* =========================================
     CATEGORY FILTER
  ========================================= */

  function getCategories() {
    return [
      "All",
      ...new Set(insects.map(item => item.category))
    ];
  }

  /* =========================================
     CREATE INSECT CARD
  ========================================= */

  function createCard(insect) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "insect-card";
    card.dataset.insectId = insect.id;

    const image = document.createElement("img");

    image.src = `/images/insects/${insect.id}.jpg`;
    image.alt = insect.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.hidden = true;
    };

    const name = document.createElement("h3");
    name.textContent = insect.name;

    const hindi = document.createElement("p");
    hindi.textContent = insect.hindi;

    const category = document.createElement("span");
    category.textContent = insect.category;

    card.append(image, name, hindi, category);

    card.addEventListener("click", () => {
      showDetails(insect.id);
    });

    return card;
  }

  /* =========================================
     RENDER INSECTS
  ========================================= */

  function renderInsects() {
    const query = searchInput?.value
      .trim()
      .toLowerCase() || "";

    const category = categoryFilter?.value || "All";

    const filtered = insects.filter(insect => {
      const matchesSearch = [
        insect.name,
        insect.hindi,
        ...insect.crops
      ].join(" ").toLowerCase().includes(query);

      const matchesCategory =
        category === "All" ||
        insect.category === category;

      return matchesSearch && matchesCategory;
    });

    const fragment = document.createDocumentFragment();

    filtered.forEach(insect => {
      fragment.appendChild(createCard(insect));
    });

    container.replaceChildren(fragment);

    if (!filtered.length) {
      const message = document.createElement("p");
      message.textContent = "No matching insects found.";
      container.appendChild(message);
    }
  }

  /* =========================================
     SHOW INSECT DETAILS
  ========================================= */

  function showDetails(id) {
    const insect = insects.find(item => item.id === id);

    if (!insect || !detailContainer) return;

    detailContainer.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = insect.name;

    const hindi = document.createElement("p");
    hindi.textContent = insect.hindi;

    const crops = document.createElement("p");
    crops.textContent = "Affected crops: " + insect.crops.join(", ");

    const symptoms = document.createElement("p");
    symptoms.textContent = "Symptoms: " + insect.symptoms;

    const preventionHeading = document.createElement("h3");
    preventionHeading.textContent = "Prevention";

    const preventionList = document.createElement("ul");

    insect.prevention.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      preventionList.appendChild(li);
    });

    const managementHeading = document.createElement("h3");
    managementHeading.textContent = "Management";

    const management = document.createElement("p");
    management.textContent = insect.management;

    detailContainer.append(
      heading,
      hindi,
      crops,
      symptoms,
      preventionHeading,
      preventionList,
      managementHeading,
      management
    );

    detailContainer.hidden = false;

    document.dispatchEvent(
      new CustomEvent("fasal:insect-selected", {
        detail: { insect }
      })
    );
  }

  /* =========================================
     EVENT LISTENERS
  ========================================= */

  searchInput?.addEventListener("input", renderInsects);

  categoryFilter?.addEventListener("change", renderInsects);

  /* =========================================
     CATEGORY OPTIONS
  ========================================= */

  if (categoryFilter) {
    getCategories().forEach(category => {
      const option = document.createElement("option");

      option.value = category;
      option.textContent = category;

      categoryFilter.appendChild(option);
    });
  }

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalInsects = Object.freeze({
    getAll: () => insects.map(item => ({
      ...item,
      crops: [...item.crops],
      prevention: [...item.prevention]
    })),

    getById: id => insects.find(item => item.id === id) || null,

    search: query => insects.filter(item =>
      item.name.toLowerCase().includes(
        String(query).toLowerCase()
      )
    ),

    showDetails,
    render: renderInsects
  });

  renderInsects();

  console.log("Fasal Mitra Ultra Insect Engine initialized.");

})();
