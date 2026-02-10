/* --- STATE MANAGEMENT --- */
let userSelection = {
  status: null,
  year: null,
  level: null,
  school: null,
  mode: null,
  country: null,
};

// Check for "Catalogue Mode" on load
window.onload = function () {
  populateDropdowns();
  checkCatalogueMode();
};

function checkCatalogueMode() {
  // If URL contains #catalogue, show everything immediately
  if (window.location.hash === "#catalogue") {
    showFinalResults(true); // true = show all
  } else {
    updateLiveCount(); // Default behavior
  }
}

/* --- LOGIC ENGINE --- */
function updateLiveCount() {
  const matches = getMatchingScholarships();
  const count = matches.length;
  const badge = document.getElementById("matchCount");
  const counter = document.getElementById("liveCounter");

  badge.innerText = count;

  if (count === 0) {
    counter.classList.add("zero");
    document.getElementById("matchText").innerText = "No exact matches found";
  } else {
    counter.classList.remove("zero");
    document.getElementById("matchText").innerText = "Scholarships available";
  }
}

function getMatchingScholarships() {
  return scholarships.filter((s) => {
    const matchLevel =
      !userSelection.level ||
      s.level === "Any" ||
      s.level === userSelection.level;

    const matchSchool =
      !userSelection.school ||
      s.school.includes("Any") ||
      s.school.includes(userSelection.school);

    const matchCountry =
      !userSelection.country ||
      s.country.includes("Any") ||
      s.country.includes("International") ||
      s.country.includes(userSelection.country);

    const matchMode =
      !userSelection.mode || s.mode.includes(userSelection.mode);

    return matchLevel && matchSchool && matchCountry && matchMode;
  });
}

/* --- UI INTERACTIONS --- */
function selectOption(category, value, card) {
  userSelection[category] = value;
  const parent = card.parentElement;
  parent
    .querySelectorAll(".option-card")
    .forEach((el) => el.classList.remove("active"));
  card.classList.add("active");
  updateLiveCount();
}

function populateDropdowns() {
  const subjList = document.getElementById("subjectList");
  subjects.forEach((s) => {
    subjList.innerHTML += `<div class="dropdown-item" onclick="selectSearchItem('school', '${s}', 'subject')">${s}</div>`;
  });
  const countryList = document.getElementById("countryList");
  countries.forEach((c) => {
    countryList.innerHTML += `<div class="dropdown-item" onclick="selectSearchItem('country', '${c}', 'country')">${c}</div>`;
  });
}

function selectSearchItem(category, value, prefix) {
  userSelection[category] = value;
  document.getElementById(prefix + "Input").value = value;
  document.getElementById(prefix + "List").classList.remove("show");
  document.getElementById(prefix + "Display").style.display = "block";
  document.getElementById(prefix + "Display").querySelector("span").innerText =
    value;
  updateLiveCount();
}

// ROBUST SEARCH FILTER (Updated)
function filterDropdown(id, text) {
  const list = document.getElementById(id);
  const items = list.getElementsByClassName("dropdown-item");
  list.classList.add("show");
  let hasVisible = false;

  for (let item of items) {
    // Updated: Includes .trim() to handle accidental spaces
    if (item.innerText.toLowerCase().includes(text.toLowerCase().trim())) {
      item.style.display = "block";
      hasVisible = true;
    } else item.style.display = "none";
  }

  // Check if input is empty after trim to hide the list
  if (!text.trim() && !hasVisible) list.classList.remove("show");
}

function showDropdown(id) {
  document.getElementById(id).classList.add("show");
}

// Close dropdown on click outside
document.addEventListener("click", (e) => {
  if (!e.target.matches(".search-input"))
    document
      .querySelectorAll(".results-dropdown")
      .forEach((el) => el.classList.remove("show"));
});

/* --- NAVIGATION & RENDER --- */
function nextStep(num) {
  document
    .querySelectorAll(".step")
    .forEach((el) => el.classList.remove("active"));
  document.getElementById("step-" + num).classList.add("active");
  document.getElementById("progressBar").style.width = (num / 5) * 100 + "%";
  window.scrollTo(0, 0);
}

function prevStep(num) {
  nextStep(num);
}

function showFinalResults(showAll = false) {
  nextStep("results");
  document.getElementById("liveCounter").style.display = "none";

  // If showAll is true, ignore filters. Otherwise use normal logic.
  const results = showAll ? scholarships : getMatchingScholarships();

  const container = document.getElementById("resultsContainer");
  const subtitle = document.getElementById("resultSubtitle");

  container.innerHTML = "";

  if (showAll) {
    subtitle.innerText = `Showing all ${results.length} scholarships in our catalogue.`;
  }

  if (results.length === 0) {
    container.innerHTML = `<div style="padding:40px; text-align:center; background:white; border-radius:12px;"><h3>No exact matches</h3><p>Try changing your filters.</p></div>`;
    return;
  }

  results.forEach((s) => {
    let tags = s.tags
      .map((t) => `<span class="tag tag-blue">${t}</span>`)
      .join("");
    let amountTag = `<span class="tag tag-green">${s.amount}</span>`;

    container.innerHTML += `
        <div class="scholarship-card">
            ${amountTag} ${tags}
            <h3>${s.title}</h3>
            <p>${s.desc}</p>
            <button class="btn" style="padding:10px 20px; font-size:0.9rem" onclick="openDetails(${s.id})">View Details &rarr;</button>
        </div>`;
  });
}

/* --- DETAIL VIEW --- */
function openDetails(id) {
  const s = scholarships.find((x) => x.id === id);
  const view = document.getElementById("detailView");
  const content = document.getElementById("detailContent");

  let criteriaList = s.details.criteria
    ? s.details.criteria.map((c) => `<li>${c}</li>`).join("")
    : "<li>No specific criteria listed.</li>";

  content.innerHTML = `
        <div class="tag tag-yellow" style="margin-bottom:20px;">Deadline: ${s.details.deadline || "See below"}</div>
        <h1 style="font-size:2.5rem; line-height:1.2; margin-bottom:20px;">${s.title}</h1>
        <p style="font-size:1.2rem; color:var(--text-sub);">${s.desc}</p>
        
        <h2 style="color:var(--primary); font-size:3rem; margin:30px 0;">${s.amount}</h2>
        
        <div class="data-grid">
            <div class="data-box"><span class="data-label">Study Level</span>${s.level}</div>
            <div class="data-box"><span class="data-label">Mode</span>${s.mode.join(", ")}</div>
            <div class="data-box"><span class="data-label">Domicile</span>${s.country.includes("Any") ? "No restrictions" : s.country.join(", ")}</div>
            <div class="data-box"><span class="data-label">Partner</span>${s.details.partners || "University of St Andrews"}</div>
        </div>

        <h3>Eligibility & Criteria</h3>
        <ul>${criteriaList}</ul>

        <div class="ai-warning">
            <strong>⚠️ Important AI Notice:</strong><br>
            Please be aware that we do not allow AI assistance during the recruitment process.
        </div>

        <div style="margin-top:40px; padding:30px; background:#eff6ff; border-radius:12px;">
            <h3>Contact</h3>
            <p>Questions? Email <a href="#" style="color:var(--primary);">scholarships@st-andrews.ac.uk</a></p>
        </div>
    `;

  view.classList.add("active");
  document.body.style.overflow = "hidden";
}

function closeDetails() {
  document.getElementById("detailView").classList.remove("active");
  document.body.style.overflow = "";
}
