
"use strict";

/* =========================================
   FASAL MITRA ULTRA
   CROP DISEASE ENGINE
========================================= */

(() => {
  const diseases = [
    {
      id: "rice-blast",
      name: "Rice Blast",
      hindi: "धान का ब्लास्ट",
      category: "Fungal",
      crops: ["Rice"],
      symptoms: "Diamond-shaped leaf lesions with grey centres and brown margins. Neck infection may affect grain formation.",
      prevention: [
        "Use recommended resistant varieties.",
        "Avoid excessive nitrogen application.",
        "Maintain balanced crop nutrition.",
        "Monitor fields regularly."
      ],
      management: "Use locally recommended integrated disease management and registered fungicides only when advised."
    },
    {
      id: "bacterial-leaf-blight",
      name: "Bacterial Leaf Blight",
      hindi: "जीवाणु पत्ती झुलसा",
      category: "Bacterial",
      crops: ["Rice"],
      symptoms: "Yellowing from leaf tips and margins, followed by drying. Water-soaked streaks may appear.",
      prevention: [
        "Use healthy seeds.",
        "Maintain field sanitation.",
        "Avoid excessive nitrogen.",
        "Grow recommended varieties."
      ],
      management: "Use resistant varieties and follow agricultural university recommendations. Fungicides do not cure bacterial diseases."
    },
    {
      id: "tomato-late-blight",
      name: "Tomato Late Blight",
      hindi: "टमाटर का पछेती झुलसा",
      category: "Fungal-like",
      crops: ["Tomato", "Potato"],
      symptoms: "Water-soaked dark patches on leaves. White growth may appear under humid conditions.",
      prevention: [
        "Use healthy planting material.",
        "Avoid overhead irrigation where practical.",
        "Provide good plant spacing.",
        "Remove infected plant debris."
      ],
      management: "Improve field conditions and follow locally registered disease-management recommendations."
    },
    {
      id: "tomato-early-blight",
      name: "Tomato Early Blight",
      hindi: "टमाटर का अगेती झुलसा",
      category: "Fungal",
      crops: ["Tomato", "Potato"],
      symptoms: "Brown leaf spots with concentric ring patterns, often beginning on older leaves.",
      prevention: [
        "Rotate crops.",
        "Avoid prolonged leaf wetness.",
        "Remove infected crop residues.",
        "Use healthy seedlings."
      ],
      management: "Use crop rotation, sanitation and locally recommended registered fungicides when necessary."
    },
    {
      id: "powdery-mildew",
      name: "Powdery Mildew",
      hindi: "चूर्णिल आसिता",
      category: "Fungal",
      crops: ["Grapes", "Mango", "Cucumber", "Wheat"],
      symptoms: "White powder-like growth on leaves, stems or fruits.",
      prevention: [
        "Maintain suitable plant spacing.",
        "Monitor new leaves.",
        "Remove heavily infected plant material.",
        "Avoid excessive nitrogen."
      ],
      management: "Improve crop management and follow crop-specific disease control guidance."
    },
    {
      id: "downy-mildew",
      name: "Downy Mildew",
      hindi: "मृदुरोमिल आसिता",
      category: "Fungal-like",
      crops: ["Grapes", "Cucumber", "Onion"],
      symptoms: "Yellow patches on upper leaf surfaces and downy growth underneath during humid conditions.",
      prevention: [
        "Improve air circulation.",
        "Avoid excessive leaf wetness.",
        "Use healthy planting material.",
        "Remove infected debris."
      ],
      management: "Use resistant varieties where available and locally recommended disease management."
    },
    {
      id: "citrus-canker",
      name: "Citrus Canker",
      hindi: "नींबू का कैंकर",
      category: "Bacterial",
      crops: ["Lemon", "Orange", "Sweet Lime"],
      symptoms: "Raised corky lesions surrounded by yellow halos on leaves, twigs and fruits.",
      prevention: [
        "Use disease-free planting material.",
        "Avoid unnecessary plant injuries.",
        "Remove infected debris.",
        "Use suitable windbreaks where practical."
      ],
      management: "Follow local horticulture department recommendations and use only approved products where appropriate."
    },
    {
      id: "banana-panama",
      name: "Panama Disease",
      hindi: "केले का पनामा रोग",
      category: "Fungal",
      crops: ["Banana"],
      symptoms: "Older leaves yellow and wilt. Internal vascular tissues may show brown discolouration.",
      prevention: [
        "Use certified disease-free planting material.",
        "Avoid moving contaminated soil.",
        "Maintain field sanitation.",
        "Use resistant cultivars where available."
      ],
      management: "There is no reliable curative treatment for infected plants. Seek expert advice on containment and resistant planting material."
    },
    {
      id: "chilli-anthracnose",
      name: "Chilli Anthracnose",
      hindi: "मिर्च का एन्थ्रेक्नोज",
      category: "Fungal",
      crops: ["Chilli"],
      symptoms: "Sunken dark lesions on fruits, sometimes with concentric patterns.",
      prevention: [
        "Use healthy seeds.",
        "Remove infected fruits.",
        "Maintain field sanitation.",
        "Avoid overhead irrigation."
      ],
      management: "Use healthy planting material and locally recommended disease-management measures."
    },
    {
      id: "groundnut-tikka",
      name: "Groundnut Tikka Disease",
      hindi: "मूंगफली टिक्का रोग",
      category: "Fungal",
      crops: ["Groundnut"],
      symptoms: "Brown or black leaf spots, often surrounded by yellow areas. Early leaf fall may occur.",
      prevention: [
        "Use healthy seeds.",
        "Rotate crops.",
        "Remove infected crop residues.",
        "Monitor leaves regularly."
      ],
      management: "Follow locally recommended integrated disease management and approved fungicide guidance."
    },
    {
      id: "wheat-rust",
      name: "Wheat Rust",
      hindi: "गेहूं का रतुआ",
      category: "Fungal",
      crops: ["Wheat"],
      symptoms: "Orange, yellow or dark brown pustules appear on leaves and stems depending on rust type.",
      prevention: [
        "Grow recommended resistant varieties.",
        "Monitor crops regularly.",
        "Use healthy certified seed.",
        "Follow recommended sowing practices."
      ],
      management: "Confirm the rust type and follow local agricultural advisories."
    },
    {
      id: "mango-anthracnose",
      name: "Mango Anthracnose",
      hindi: "आम का एन्थ्रेक्नोज",
      category: "Fungal",
      crops: ["Mango"],
      symptoms: "Dark spots on leaves, flowers and fruits. Fruit lesions may expand under humid conditions.",
      prevention: [
        "Remove infected plant debris.",
        "Maintain orchard sanitation.",
        "Improve canopy ventilation.",
        "Harvest and handle fruits carefully."
      ],
      management: "Use orchard sanitation and locally recommended integrated disease management."
    }
  ];

  /* =========================================
     DOM ELEMENTS
  ========================================= */

  const $ = id => document.getElementById(id);

  const container = $("diseaseGrid");
  const searchInput = $("diseaseSearch");
  const categoryFilter = $("diseaseCategory");
  const detailContainer = $("diseaseDetails");

  if (!container) {
    console.error("Disease grid missing from HTML.");
    return;
  }

  /* =========================================
     CATEGORIES
  ========================================= */

  const categories = [
    "All",
    ...new Set(diseases.map(item => item.category))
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
     CREATE DISEASE CARD
  ========================================= */

  function createCard(disease) {
    const card = document.createElement("button");

    card.type = "button";
    card.className = "disease-card";

    const image = document.createElement("img");

    image.src = `/images/diseases/${disease.id}.jpg`;
    image.alt = disease.name;
    image.loading = "lazy";

    image.onerror = () => {
      image.hidden = true;
    };

    const heading = document.createElement("h3");
    heading.textContent = disease.name;

    const hindi = document.createElement("p");
    hindi.textContent = disease.hindi;

    const category = document.createElement("span");
    category.textContent = disease.category;

    card.append(image, heading, hindi, category);

    card.addEventListener("click", () => {
      showDetails(disease.id);
    });

    return card;
  }

  /* =========================================
     RENDER DISEASES
  ========================================= */

  function renderDiseases() {
    const query = searchInput?.value
      .trim()
      .toLowerCase() || "";

    const selectedCategory =
      categoryFilter?.value || "All";

    const filtered = diseases.filter(disease => {
      const searchable = [
        disease.name,
        disease.hindi,
        ...disease.crops
      ].join(" ").toLowerCase();

      return (
        searchable.includes(query) &&
        (
          selectedCategory === "All" ||
          disease.category === selectedCategory
        )
      );
    });

    const fragment = document.createDocumentFragment();

    filtered.forEach(disease => {
      fragment.appendChild(createCard(disease));
    });

    if (!filtered.length) {
      const empty = document.createElement("p");
      empty.textContent = "No matching diseases found.";
      fragment.appendChild(empty);
    }

    container.replaceChildren(fragment);
  }

  /* =========================================
     DISEASE DETAILS
  ========================================= */

  function showDetails(id) {
    const disease = diseases.find(
      item => item.id === id
    );

    if (!disease || !detailContainer) return;

    detailContainer.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = disease.name;

    const hindi = document.createElement("p");
    hindi.textContent = disease.hindi;

    const crops = document.createElement("p");
    crops.textContent =
      "Affected crops: " + disease.crops.join(", ");

    const symptoms = document.createElement("p");
    symptoms.textContent =
      "Symptoms: " + disease.symptoms;

    const preventionHeading = document.createElement("h3");
    preventionHeading.textContent = "Prevention";

    const preventionList = document.createElement("ul");

    disease.prevention.forEach(item => {
      const li = document.createElement("li");
      li.textContent = item;
      preventionList.appendChild(li);
    });

    const managementHeading = document.createElement("h3");
    managementHeading.textContent = "Management";

    const management = document.createElement("p");
    management.textContent = disease.management;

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
      new CustomEvent("fasal:disease-selected", {
        detail: { disease }
      })
    );
  }

  /* =========================================
     SEARCH & FILTER EVENTS
  ========================================= */

  searchInput?.addEventListener(
    "input",
    renderDiseases
  );

  categoryFilter?.addEventListener(
    "change",
    renderDiseases
  );

  /* =========================================
     PUBLIC API
  ========================================= */

  window.FasalDiseases = Object.freeze({
    getAll: () => diseases.map(item => ({
      ...item,
      crops: [...item.crops],
      prevention: [...item.prevention]
    })),

    getById: id =>
      diseases.find(item => item.id === id) || null,

    search: query => diseases.filter(item =>
      item.name.toLowerCase().includes(
        String(query).toLowerCase()
      )
    ),

    showDetails,
    render: renderDiseases
  });

  renderDiseases();

  console.log(
    "Fasal Mitra Ultra Disease Engine initialized."
  );

})();
