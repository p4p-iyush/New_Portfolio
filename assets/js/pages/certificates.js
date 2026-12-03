/* ==========================================================================
   Certificates page — renders certificate categories and the modal from assets/data/certificates.json.
   ========================================================================== */
// Category configuration with icons
const categories = {
  programming: {
    name: "Programming Languages",
    icon: "fa-solid fa-code",
    color: "#5b78f6",
    order: 1
  },
  webDevelopment: {
    name: "Web Development",
    icon: "fa-solid fa-globe",
    color: "#5b78f6",
    order: 2
  },
  database: {
    name: "Database & SQL",
    icon: "fa-solid fa-database",
    color: "#5b78f6",
    order: 3
  },
  networking: {
    name: "Networking",
    icon: "fa-solid fa-network-wired",
    color: "#5b78f6",
    order: 4
  },
  security: {
    name: "Cyber Security",
    icon: "fa-solid fa-shield-halved",
    color: "#5b78f6",
    order: 5
  },
  ai: {
    name: "Artificial Intelligence",
    icon: "fa-solid fa-brain",
    color: "#5b78f6",
    order: 6
  },
  dataAnalytics: {
    name: "Data Analytics",
    icon: "fa-solid fa-chart-line",
    color: "#5b78f6",
    order: 7
  },
  professional: {
    name: "Professional Development",
    icon: "fa-solid fa-briefcase",
    color: "#5b78f6",
    order: 8
  }
};

// Map certificate categories
const categoryMapping = {
  "programming": "programming",
  "web-development": "webDevelopment",
  "database": "database",
  "networking": "networking",
  "security": "security",
  "ai": "ai",
  "data-analytics": "dataAnalytics",
  "professional": "professional"
};

let allCertificates = [];

// Fetch certificates from JSON
async function loadCertificates() {
  try {
    const response = await fetch("assets/data/certificates.json");
    const data = await response.json();
    allCertificates = data.certificates;
    renderCertificatesByCategory(allCertificates);
  } catch (error) {
    console.error("Error loading certificates:", error);
    document.getElementById("certificates-container").innerHTML = `
      <div class="empty-state">
        <i class="fa-solid fa-circle-exclamation"></i>
        <p>Unable to load certificates. Please check the JSON file.</p>
      </div>
    `;
  }
}

// Group certificates by category
function groupCertificatesByCategory(certificates) {
  const grouped = {};
  
  certificates.forEach(cert => {
    let categoryKey = categoryMapping[cert.category] || "programming";
    if (!grouped[categoryKey]) {
      grouped[categoryKey] = [];
    }
    grouped[categoryKey].push(cert);
  });
  
  return grouped;
}

// Render certificates
function renderCertificatesByCategory(certificates) {
  const grouped = groupCertificatesByCategory(certificates);
  const container = document.getElementById("certificates-container");
  container.innerHTML = "";
  
  // Sort categories by order
  const sortedCategories = Object.keys(categories).sort((a, b) => 
    categories[a].order - categories[b].order
  );
  
  sortedCategories.forEach(categoryKey => {
    const categoryCerts = grouped[categoryKey];
    if (categoryCerts && categoryCerts.length > 0) {
      const categoryInfo = categories[categoryKey];
      
      const section = document.createElement("div");
      section.className = "category-section";
      section.innerHTML = `
        <div class="category-header">
          <div class="Self_summary" style="justify-content: flex-start; gap: 15px; margin-bottom: 20px;">
            <i class="${categoryInfo.icon}" style="font-size: 2rem; color: ${categoryInfo.color};"></i>
            <h1 style="font-size: 1.5rem; margin: 0;">${categoryInfo.name}</h1>
            <span class="category-count" style="background: rgba(91,120,246,0.2); padding: 4px 12px; border-radius: 20px; font-size: 0.8rem;">
              ${categoryCerts.length}
            </span>
          </div>
        </div>
        <div class="project-grid" id="grid-${categoryKey}"></div>
      `;
      container.appendChild(section);
      
      const grid = section.querySelector(`#grid-${categoryKey}`);
      categoryCerts.forEach((cert, index) => {
        const certCard = createCertificateCard(cert, `${categoryKey}-${index}`);
        grid.appendChild(certCard);
      });
    }
  });
  
  attachModalListeners();
}

// Create certificate card
function createCertificateCard(cert, uniqueId) {
  const card = document.createElement("div");
  card.className = "certificate-card";
  card.setAttribute("data-cert-id", uniqueId);
  card.setAttribute("data-cert-index", allCertificates.indexOf(cert));
  
  // Format date
  const dateObj = new Date(cert.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  
  card.innerHTML = `
    <div class="certificate-image">
      <img src="${cert.image}" alt="${cert.title}" onerror="this.onerror=null;this.src='assets/images/certificates/placeholder.svg'">
    </div>
    <div class="certificate-info">
      <div class="certificate-title">${cert.title}</div>
      <div class="certificate-issuer">
        <i class="fa-solid fa-building"></i> ${cert.issuer}
      </div>
      <div class="certificate-date">
        <i class="fa-regular fa-calendar"></i> ${formattedDate}
      </div>
    </div>
    <div class="view-badge">
      <i class="fa-regular fa-eye"></i>
    </div>
  `;
  
  card.addEventListener("click", () => openModal(cert));
  
  return card;
}

// Get category display name
function getCategoryDisplayName(categoryKey) {
  const mapping = {
    "programming": "Programming",
    "web-development": "Web Development",
    "database": "Database",
    "networking": "Networking",
    "security": "Cyber Security",
    "ai": "Artificial Intelligence",
    "data-analytics": "Data Analytics",
    "professional": "Professional Development"
  };
  return mapping[categoryKey] || categoryKey;
}

// Open modal
function openModal(cert) {
  const modal = document.getElementById("certificateModal");
  const dateObj = new Date(cert.date);
  const formattedDate = dateObj.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  
  document.getElementById("modalCertImage").src = cert.image;
  document.getElementById("modalCertTitle").textContent = cert.title;
  document.getElementById("modalCertIssuer").textContent = cert.issuer;
  document.getElementById("modalCertDate").textContent = formattedDate;
  document.getElementById("modalCertCategory").textContent = getCategoryDisplayName(cert.category);
  
  // Set download link
  const downloadLink = document.getElementById("modalCertDownload");
  downloadLink.href = cert.image;
  
  // Set verify link
  const verifyLink = document.getElementById("modalCertVerify");
  if (cert.link && cert.link !== "") {
    verifyLink.href = cert.link;
    verifyLink.style.display = "inline-block";
  } else {
    verifyLink.style.display = "none";
  }
  
  modal.style.display = "block";
  document.body.style.overflow = "hidden";
}

// Close modal
function closeModal() {
  const modal = document.getElementById("certificateModal");
  modal.style.display = "none";
  document.body.style.overflow = "auto";
}

// Attach modal listeners
function attachModalListeners() {
  const modal = document.getElementById("certificateModal");
  const closeBtn = document.querySelector(".close-modal");
  
  closeBtn.onclick = closeModal;
  
  window.onclick = function(event) {
    if (event.target === modal) {
      closeModal();
    }
  };
  
  document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && modal.style.display === "block") {
      closeModal();
    }
  });
}

// Load certificates on page load
document.addEventListener("DOMContentLoaded", loadCertificates);
