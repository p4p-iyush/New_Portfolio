/* ==========================================================================
   About page — renders profile, experience, skills and detail modals from assets/data/about.json.
   ========================================================================== */
let portfolioData = {};

// Load JSON data
async function loadData() {
  try {
    const response = await fetch("assets/data/about.json");
    portfolioData = await response.json();
    renderContent();
  } catch (error) {
    console.error("Error loading data:", error);
  }
}

// Render all content
function renderContent() {
  const container = document.getElementById("dynamic-content");

  container.innerHTML = `
    <!-- Section 1: Profile Image & Summary -->
    <section class="section1">
      <div class="sub-section1_1 aboutImage">
        <div class="image">
          <img src="assets/images/profile/photo.jpeg" alt="${portfolioData.personal.name}" />
        </div>
      </div>
      <div class="sub-section1_2 summary">
        <div class="Self_summary">
          <img src="assets/images/icons/section-mark.png" alt />
          <h1>SELF-SUMMARY</h1>
          <img src="assets/images/icons/section-mark.png" alt />
        </div>
        <div class="sub-section3_2 box about_summary">
          <img decoding="async" src="assets/images/icons/star.svg" alt="Star" class="star-icon" />
          <div class="join_us_arrow">
            <div class="join_us">
              <h1>${portfolioData.summary.title}</h1>
              <h1>${portfolioData.summary.description}</h1>
            </div>
            <div class="logo_section card-arrow">
              <a href="contact.html">
                <img class="arrow-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="Open" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Section: Internships & Freelancing & Education -->
    <section class="section1">
      <div class="sub-section1_1 experience scrollable ">
        <h2>Internships</h2>
        <ul>
          ${portfolioData.internships
            .map(
              (intern) => `
            <li>
              <h3>${intern.period}</h3>
              <h2>${intern.title}</h2>
              <h3>${intern.company}</h3>
              <img class="expand-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="View Details" onclick="openDetailModal('${intern.id}')" />
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>

      <div class="sub-section1_1 experience scrollable">
        <h2>Freelancing</h2>
        <ul>
          ${portfolioData.freelancing
            .map(
              (freelance) => `
            <li>
              <h3>${freelance.period}</h3>
              <h2>${freelance.title}</h2>
              <h3>${freelance.client}</h3>
              <img class="expand-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="View Details" onclick="openDetailModal('${freelance.id}')" />
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>

      <div class="sub-section1_1 experience scrollable">
        <h2>Education</h2>
        <ul>
          ${portfolioData.education
            .map(
              (edu) => `
            <li>
              <h3>${edu.period}</h3>
              <h2>${edu.degree}</h2>
              <h3>${edu.institution} | ${edu.grade}</h3>
              <img class="expand-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="View Details" onclick="openDetailModal('${edu.id}')" />
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>
    </section>

    <!-- Technical Skills Section -->
    <section class="section1">
      <div class="sub-section1_1 experience scrollable">
        <h2>Data Analytics Skills</h2>
        <ul>
          ${portfolioData.skills.dataAnalytics
            .map(
              (skill, idx) => `
            <li>
              <h3>${skill.name}</h3>
              <div class="skill-tags">
                ${skill.tags.map((tag) => `<span class="skill-tag">${tag}</span>`).join("")}
              </div>
              <img class="expand-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="View Details" onclick="openDetailModal('skillData${idx}')" />
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>

      <div class="sub-section1_1 experience scrollable">
        <h2>Development Skills</h2>
        <ul>
          ${portfolioData.skills.development
            .map(
              (skill, idx) => `
            <li>
              <h3>${skill.name}</h3>
              <div class="skill-tags">
                ${skill.tags.map((tag) => `<span class="skill-tag">${tag}</span>`).join("")}
              </div>
              <img class="expand-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="View Details" onclick="openDetailModal('skillDev${idx}')" />
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>

      <div class="sub-section1_1 experience scrollable">
        <h2>Achievements & Certifications</h2>
        <ul>
          ${portfolioData.achievements
            .map(
              (ach) => `
            <li>
              <h3>${ach.category}</h3>
              <p>${ach.details.join(" | ")}</p>
            </li>
          `,
            )
            .join("")}
        </ul>
      </div>
    </section>

    <!-- Social & Contact Section -->
    <section class="section2">
      <div class="sub-section2_3 box">
        <div class="social-icon">
          <a href="${portfolioData.personal.github}" target="_blank" rel="noopener noreferrer" title="GitHub"><i class="fa-brands fa-github"></i></a>
          <a href="${portfolioData.personal.linkedin}" target="_blank" rel="noopener noreferrer" title="LinkedIn"><i class="fa-brands fa-linkedin"></i></a>
          <a href="${portfolioData.personal.hackerrank}" target="_blank" rel="noopener noreferrer" title="HackerRank"><i class="fa-brands fa-hackerrank"></i></a>
          <a href="${portfolioData.personal.instagram}" target="_blank" rel="noopener noreferrer" title="Instagram"><i class="fa-brands fa-instagram"></i></a>
        </div>
        <div class="logo_section">
          <div class="deatails-credenatild">
            <h6>CONNECT WITH ME</h6>
            <h4>SOCIAL PROFILES</h4>
          </div>
          <a href="contact.html">
            <img class="arrow-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="Open" />
          </a>
        </div>
      </div>
      <div class="sub-section3_2 box">
        <img decoding="async" src="assets/images/icons/star.svg" alt="Star" class="star-icon" />
        <div class="join_us_arrow">
          <div class="join_us">
            <h1>Let's</h1>
            <h1>work <span>together</span></h1>
            <p class="text-sm text-gray-400 mt-2">${portfolioData.personal.email}</p>
          </div>
          <div class="logo_section card-arrow">
            <a href="contact.html">
              <img class="arrow-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="Open" />
            </a>
          </div>
        </div>
      </div>
      <div class="credentails credentails_about">
        <div class="image-credentails">
          <img src="assets/images/home/signature.webp" alt="Resume" />
        </div>
        <div class="logo_section">
          <div class="deatails-credenatild">
            <h6>DOWNLOAD MY</h6>
            <h4>RESUME</h4>
          </div>
          <a href="assets/docs/resume.pdf" download>
            <img class="arrow-icon" decoding="async" src="assets/images/icons/arrow.svg" alt="Open" />
          </a>
        </div>
      </div>
    </section>
  `;

  // Create modals dynamically
  createModals();
}

// Create all modals dynamically from JSON
function createModals() {
  // Create Internship Modals
  portfolioData.internships.forEach((intern) => {
    createModal(
      intern.id,
      `
      <h3>${intern.period} · ${intern.duration}</h3>
      <h2>${intern.title}</h2>
      <h3>${intern.company}</h3>
      <p>${intern.description}</p>
      <p><strong>Key Responsibilities:</strong></p>
      <ul style="color: #aaa; line-height: 1.8">
        ${intern.responsibilities.map((r) => `<li>${r}</li>`).join("")}
      </ul>
      ${
        intern.achievements
          ? `
        <p><strong>Achievements:</strong></p>
        <ul style="color: #aaa; line-height: 1.8">
          ${intern.achievements.map((a) => `<li>${a}</li>`).join("")}
        </ul>
      `
          : ""
      }
    `,
    );
  });

  // Create Freelance Modals
  portfolioData.freelancing.forEach((freelance) => {
    createModal(
      freelance.id,
      `
      <h3>${freelance.period}</h3>
      <h2>${freelance.title}</h2>
      <h3>${freelance.client}</h3>
      <p>${freelance.description}</p>
      <p><strong>Technologies:</strong> ${freelance.technologies.join(", ")}</p>
      <p><strong>Key Features:</strong></p>
      <ul style="color: #aaa; line-height: 1.8">
        ${freelance.features.map((f) => `<li>${f}</li>`).join("")}
      </ul>
      ${
        freelance.achievements
          ? `
        <p><strong>Achievements:</strong></p>
        <ul style="color: #aaa; line-height: 1.8">
          ${freelance.achievements.map((a) => `<li>${a}</li>`).join("")}
        </ul>
      `
          : ""
      }
    `,
    );
  });

  // Create Education Modals
  portfolioData.education.forEach((edu) => {
    createModal(
      edu.id,
      `
      <h3>${edu.period}</h3>
      <h2>${edu.degree}</h2>
      <h3>${edu.institution} | ${edu.grade}</h3>
      ${edu.stream ? `<p><strong>Stream:</strong> ${edu.stream}</p>` : ""}
      ${
        edu.coursework
          ? `
        <p><strong>Relevant Coursework:</strong> ${edu.coursework.join(", ")}</p>
      `
          : ""
      }
      ${edu.projects ? `<p><strong>Projects Completed:</strong> ${edu.projects}</p>` : ""}
    `,
    );
  });

  // Create Skill Modals
  portfolioData.skills.dataAnalytics.forEach((skill, idx) => {
    createModal(
      `skillData${idx}`,
      `
      <h2>${skill.name}</h2>
      <p><strong>Core Competencies:</strong></p>
      <ul style="color: #aaa; line-height: 1.8">
        <li>${skill.details}</li>
      </ul>
      ${
        skill.certifications
          ? `
        <p><strong>Certifications:</strong> ${skill.certifications.join(", ")}</p>
      `
          : ""
      }
    `,
    );
  });

  portfolioData.skills.development.forEach((skill, idx) => {
    createModal(
      `skillDev${idx}`,
      `
      <h2>${skill.name}</h2>
      <p><strong>Technologies:</strong> ${skill.tags.join(", ")}</p>
      <p><strong>Key Skills:</strong> ${skill.details}</p>
      ${
        skill.certifications
          ? `
        <p><strong>Certifications:</strong> ${skill.certifications.join(", ")}</p>
      `
          : ""
      }
    `,
    );
  });
}

// Helper function to create modal
function createModal(id, content) {
  if (document.getElementById(id)) return;

  const modal = document.createElement("div");
  modal.id = id;
  modal.className = "detail-modal";
  modal.innerHTML = `
    <div class="detail-modal-content">
      <span class="detail-close" onclick="closeDetailModal('${id}')">&times;</span>
      ${content}
    </div>
  `;
  document.body.appendChild(modal);
}

// Modal functions
function openDetailModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = "block";
    document.body.style.overflow = "hidden";
  }
}

function closeDetailModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

window.onclick = function (event) {
  if (event.target.classList.contains("detail-modal")) {
    event.target.style.display = "none";
    document.body.style.overflow = "auto";
  }
};

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") {
    const modals = document.querySelectorAll(".detail-modal");
    modals.forEach((modal) => {
      modal.style.display = "none";
    });
    document.body.style.overflow = "auto";
  }
});

// Make functions globally available
window.openDetailModal = openDetailModal;
window.closeDetailModal = closeDetailModal;

// Load data on page load
loadData();
