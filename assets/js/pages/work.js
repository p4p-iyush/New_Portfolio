/* ==========================================================================
   Works page — renders project categories and the project modal from assets/data/projects.json.
   ========================================================================== */
// Category configuration with icons
const categories = {
  dataAnalytics: {
    name: "Data Analytics Projects",
    icon: "fa-solid fa-chart-line",
    color: "#5b78f6",
  },
  fullStack: {
    name: "Full Stack Development",
    icon: "fa-solid fa-code",
    color: "#5b78f6",
  },
  college: {
    name: "College Projects",
    icon: "fa-solid fa-graduation-cap",
    color: "#5b78f6",
  },
  freelancing: {
    name: "Freelancing Projects",
    icon: "fa-solid fa-briefcase",
    color: "#5b78f6",
  },
  internship: {
    name: "Internship Projects",
    icon: "fa-solid fa-building",
    color: "#5b78f6",
  },
  personal: {
    name: "Personal Projects",
    icon: "fa-solid fa-user",
    color: "#5b78f6",
  },
  cloud: {
    name: "Cloud & AWS Projects",
    icon: "fa-solid fa-cloud",
    color: "#5b78f6",
  },
};

// Map project categories to display categories
const categoryMapping = {
  "Data Analytics": "dataAnalytics",
  "College Project": "college",
  Freelancing: "freelancing",
  Internship: "internship",
  "Personal Project": "personal",
  "AWS Training": "cloud",
  "Full Stack Development": "fullStack",
};

let allProjects = [];

// Fetch projects from JSON file
async function loadProjects() {
  try {
    const response = await fetch("assets/data/projects.json");
    const data = await response.json();
    allProjects = data.projects;
    renderProjectsByCategory(allProjects);
  } catch (error) {
    console.error("Error loading projects:", error);
    document.getElementById("projects-container").innerHTML = `
      <div style="text-align: center; color: #fff; padding: 50px;">
        <i class="fa-solid fa-circle-exclamation" style="font-size: 48px; color: #5b78f6;"></i>
        <p style="margin-top: 20px;">Unable to load projects. Please check the JSON file.</p>
      </div>
    `;
  }
}

// Group projects by category
function groupProjectsByCategory(projects) {
  const grouped = {};

  projects.forEach((project) => {
    let categoryKey = categoryMapping[project.category] || "fullStack";
    if (!grouped[categoryKey]) {
      grouped[categoryKey] = [];
    }
    grouped[categoryKey].push(project);
  });

  return grouped;
}

// Render projects with categories
function renderProjectsByCategory(projects) {
  const grouped = groupProjectsByCategory(projects);
  const container = document.getElementById("projects-container");
  container.innerHTML = "";

  // Define order of categories
  const categoryOrder = [
    "dataAnalytics",
    "fullStack",
    "college",
    "freelancing",
    "internship",
    "personal",
    "cloud",
  ];

  categoryOrder.forEach((categoryKey) => {
    const categoryProjects = grouped[categoryKey];
    if (categoryProjects && categoryProjects.length > 0) {
      const categoryInfo = categories[categoryKey];

      // Create category section
      const section = document.createElement("div");
      section.className = "category-section";
      section.innerHTML = `
        <div class="category-header">
          <div class="category-title">
              <div class="Self_summary">
  <img src="assets/images/icons/section-mark.png" alt="" />
  <h1> ${categoryInfo.name}</h1>
  <img src="assets/images/icons/section-mark.png" alt="" />
</div>
            <h2></h2>
          </div>
          <span class="category-count">${categoryProjects.length} Projects</span>
        </div>
        <div class="project-grid" id="grid-${categoryKey}"></div>
      `;
      container.appendChild(section);

      // Add projects to grid
      const grid = section.querySelector(`#grid-${categoryKey}`);
      categoryProjects.forEach((project, index) => {
        const projectCard = createProjectCard(
          project,
          `${categoryKey}-${index}`,
        );
        grid.appendChild(projectCard);
      });
    }
  });

  // Add event listeners for modal
  attachModalListeners();
}

// Create individual project card
function createProjectCard(project, uniqueId) {
  const card = document.createElement("div");
  card.className = "word_card";
  card.setAttribute("data-project-id", uniqueId);
  card.setAttribute("data-project-index", allProjects.indexOf(project));

  card.innerHTML = `
    <div class="work_image">
      <img src="${project.image}" alt="${project.title}">
    </div>
    <div class="work_details">
      <div class="work_title">${project.title}</div>
      <div class="work_arrow">
        <img class="arrow-icon" src="assets/images/icons/arrow.svg" alt="View Details">
      </div>
    </div>
  `;

  // Add click event to card
  card.addEventListener("click", (e) => {
    if (!e.target.closest(".work_arrow")) {
      openModal(project);
    }
  });

  // Add click event to arrow
  const arrow = card.querySelector(".work_arrow");
  arrow.addEventListener("click", (e) => {
    e.stopPropagation();
    openModal(project);
  });

  return card;
}

// Open modal with project details
function openModal(project) {
  const modal = document.getElementById("projectModal");

  document.getElementById("modalProjectImage").src = project.image;
  document.getElementById("modalProjectTitle").textContent =
    project.title;
  document.getElementById("modalProjectDescription").textContent =
    project.description;
  document.getElementById("modalProjectDate").textContent = project.date;

  // Set GitHub link
  const githubLink = document.getElementById("modalProjectGithub");
  if (project.github && project.github !== "") {
    githubLink.href = project.github;
    githubLink.style.display = "inline-block";
  } else {
    githubLink.style.display = "none";
  }

  // Set Live Demo link
  const liveLink = document.getElementById("modalProjectLive");
  if (project.live && project.live !== "") {
    liveLink.href = project.live;
    liveLink.style.display = "inline-block";
  } else {
    liveLink.style.display = "none";
  }

  // Add technologies
  const techList = document.getElementById("modalProjectTechnologies");
  techList.innerHTML = "";
  project.technologies.forEach((tech) => {
    const li = document.createElement("li");
    li.textContent = tech;
    techList.appendChild(li);
  });

  // Add features if available
  const featuresList = document.getElementById("modalProjectFeatures");
  if (project.features && project.features.length > 0) {
    featuresList.innerHTML = "";
    project.features.forEach((feature) => {
      const li = document.createElement("li");
      li.textContent = feature;
      featuresList.appendChild(li);
    });
    featuresList.parentElement.style.display = "block";
  } else {
    featuresList.parentElement.style.display = "none";
  }

  modal.style.display = "block";
  document.body.style.overflow = "hidden";
}

// Close modal
function closeModal() {
  const modal = document.getElementById("projectModal");
  modal.style.display = "none";
  document.body.style.overflow = "auto";
}

// Attach modal close listeners
function attachModalListeners() {
  const modal = document.getElementById("projectModal");
  const closeBtn = document.querySelector(".close-modal");

  closeBtn.onclick = closeModal;

  window.onclick = function (event) {
    if (event.target === modal) {
      closeModal();
    }
  };

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && modal.style.display === "block") {
      closeModal();
    }
  });
}

// Load projects on page load
document.addEventListener("DOMContentLoaded", loadProjects);
