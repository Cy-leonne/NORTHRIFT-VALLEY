
function showSection(sectionId) {
  const sections = document.querySelectorAll('.section');

  sections.forEach(section => {
    section.classList.remove('active');
  });

  document.getElementById(sectionId).classList.add('active');

  document.getElementById('mobile-menu').classList.add('hidden');

  // Close mobile submenus
  closeMobileMenus();

  // Load content for specific sections
  if (sectionId === 'leadership') {
    loadLeadership();
  } else if (sectionId === 'chairman-message') {
    loadOfficialMessage('chairman');
  } else if (sectionId === 'secretary-message') {
    loadOfficialMessage('executive-secretary');
  } else if (sectionId === 'treasurer-message') {
    loadOfficialMessage('treasurer');
  } else if (sectionId === 'downloads') {
    loadDownloads();
  }
}

function closeMobileMenus() {
  // Close all mobile submenus
  document.getElementById('mobile-about-menu').classList.add('hidden');
  document.getElementById('mobile-departments-menu').classList.add('hidden');
  // Reset icons
  document.getElementById('mobile-about-icon').textContent = '▾';
  document.getElementById('mobile-departments-icon').textContent = '▾';
}

const menuBtn = document.getElementById('menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

menuBtn.addEventListener('click', () => {
  mobileMenu.classList.toggle('hidden');
});

// Load leadership members
async function loadLeadership() {
  try {
    const response = await fetch('http://localhost:5000/leadership');
    const leaders = await response.json();

    const container = document.getElementById('leadership-container');
    container.innerHTML = '';

    leaders.forEach(leader => {
      const leaderDiv = document.createElement('div');
      leaderDiv.className = 'bg-white p-6 rounded-xl shadow-lg card';
      leaderDiv.innerHTML = `
        <div class="text-center">
          ${leader.profilePicture ? `<img src="http://localhost:5000${leader.profilePicture}" alt="${leader.name}" class="w-32 h-32 rounded-full mx-auto mb-4 object-cover">` : ''}
          <h3 class="text-xl font-bold mb-2">${leader.name}</h3>
          <p class="text-blue-600 font-semibold mb-3">${leader.role}</p>
          ${leader.bio ? `<p class="text-gray-700">${leader.bio}</p>` : ''}
        </div>
      `;
      container.appendChild(leaderDiv);
    });
  } catch (error) {
    console.error('Error loading leadership:', error);
  }
}

// Load official message
async function loadOfficialMessage(official) {
  try {
    const response = await fetch(`http://localhost:5000/messages/${official}`);
    const data = await response.json();

    const containerId = official === 'chairman' ? 'chairman-container' :
                      official === 'executive-secretary' ? 'secretary-container' : 'treasurer-container';
    const container = document.getElementById(containerId);
    container.innerHTML = '';

    if (data.message || data.profilePicture || data.name) {
      const messageDiv = document.createElement('div');
      messageDiv.className = 'bg-white p-8 rounded-xl shadow-lg';
      messageDiv.innerHTML = `
        <div class="flex flex-col md:flex-row items-center gap-8">
          ${data.profilePicture ? `<img src="http://localhost:5000${data.profilePicture}" alt="${official}" class="w-48 h-48 rounded-full object-cover">` : ''}
          <div class="flex-1">
            ${data.name ? `<h3 class="text-2xl font-bold mb-3 text-blue-600">${(data.name || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')}</h3>` : ''}
            <p class="text-lg leading-relaxed whitespace-pre-line">${(data.message || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;')}</p>
          </div>
        </div>
      `;
      container.appendChild(messageDiv);
    } else {
      container.innerHTML = '<p class="text-center text-gray-500">No message available yet.</p>';
    }
  } catch (error) {
    console.error('Error loading message:', error);
  }
}

// Load gallery images
async function loadGallery() {
  try {
    const response = await fetch('http://localhost:5000/gallery');
    const images = await response.json();

    const container = document.getElementById('gallery-container');
    container.innerHTML = '';

    images.forEach(image => {
      const imageDiv = document.createElement('div');
      imageDiv.className = 'bg-white p-4 rounded-lg shadow';
      imageDiv.innerHTML = `
        <img src="http://localhost:5000${image.image}" alt="${image.caption}" class="w-full h-32 object-cover rounded mb-2">
        ${image.caption ? `<p class="text-sm text-gray-700">${image.caption}</p>` : ''}
      `;
      container.appendChild(imageDiv);
    });
  } catch (error) {
    console.error('Error loading gallery:', error);
  }
}

// Load downloads
async function loadDownloads() {
  try {
    const response = await fetch('http://localhost:5000/downloads');
    const downloads = await response.json();

    const container = document.getElementById('downloads-container');
    container.innerHTML = '';

    downloads.forEach(download => {
      const downloadDiv = document.createElement('div');
      downloadDiv.className = 'bg-white p-6 rounded-xl shadow-lg mb-4';
      downloadDiv.innerHTML = `
        <div class="flex justify-between items-center">
          <div>
            <h3 class="text-xl font-bold mb-2">${download.title}</h3>
            ${download.description ? `<p class="text-gray-700 mb-3">${download.description}</p>` : ''}
          </div>
          <a href="http://localhost:5000${download.document}" download="${download.filename}" class="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
            Download
          </a>
        </div>
      `;
      container.appendChild(downloadDiv);
    });
  } catch (error) {
    console.error('Error loading downloads:', error);
  }
}

// Perform search
async function performSearch() {
  const query = document.getElementById('search-input').value.trim();
  if (!query) return;

  const loading = document.getElementById('searchLoading');
  const button = document.getElementById('searchButton');
  const container = document.getElementById('search-results-container');

  if (loading) loading.classList.remove('hidden');
  if (button) button.disabled = true;
  if (container) container.innerHTML = '';

  try {
    const response = await fetch(`http://localhost:5000/search/${encodeURIComponent(query)}`);
    if (!response.ok) {
      throw new Error(`Search failed: ${response.status} ${response.statusText}`);
    }

    const results = await response.json();

    if (!container) return;

    const resultSections = [];

    if (results.sections && results.sections.length > 0) {
      const sectionsDiv = document.createElement('div');
      sectionsDiv.innerHTML = '<h3 class="text-2xl font-bold mb-4">Sections</h3>';
      results.sections.forEach(section => {
        const item = document.createElement('div');
        item.className = 'mb-4 p-4 bg-white rounded';
        item.innerHTML = `<h4 class="font-bold">${section.name}</h4><p>${section.content.substring(0, 200)}...</p>`;
        sectionsDiv.appendChild(item);
      });
      resultSections.push(sectionsDiv);
    }

    if (results.leaders && results.leaders.length > 0) {
      const leadersDiv = document.createElement('div');
      leadersDiv.innerHTML = '<h3 class="text-2xl font-bold mb-4">Leadership</h3>';
      results.leaders.forEach(leader => {
        const item = document.createElement('div');
        item.className = 'mb-4 p-4 bg-white rounded';
        item.innerHTML = `<h4 class="font-bold">${leader.name}</h4><p>${leader.role}</p>`;
        leadersDiv.appendChild(item);
      });
      resultSections.push(leadersDiv);
    }

    if (results.messages && results.messages.length > 0) {
      const messagesDiv = document.createElement('div');
      messagesDiv.innerHTML = '<h3 class="text-2xl font-bold mb-4">Messages</h3>';
      results.messages.forEach(message => {
        const item = document.createElement('div');
        item.className = 'mb-4 p-4 bg-white rounded';
        item.innerHTML = `<h4 class="font-bold">${message.official}</h4><p>${message.message.substring(0, 200)}...</p>`;
        messagesDiv.appendChild(item);
      });
      resultSections.push(messagesDiv);
    }

    if (results.downloads && results.downloads.length > 0) {
      const downloadsDiv = document.createElement('div');
      downloadsDiv.innerHTML = '<h3 class="text-2xl font-bold mb-4">Downloads</h3>';
      results.downloads.forEach(download => {
        const item = document.createElement('div');
        item.className = 'mb-4 p-4 bg-white rounded';
        item.innerHTML = `<h4 class="font-bold">${download.title}</h4><p>${download.description}</p>`;
        downloadsDiv.appendChild(item);
      });
      resultSections.push(downloadsDiv);
    }

    if (resultSections.length) {
      resultSections.forEach(section => container.appendChild(section));
    } else {
      container.innerHTML = '<div class="text-gray-600">No results found. Try a different keyword.</div>';
    }

    showSection('search-results');
  } catch (error) {
    console.error('Error performing search:', error);
    if (container) container.innerHTML = `<div class="text-red-500">${error.message}</div>`;
  } finally {
    if (loading) loading.classList.add('hidden');
    if (button) button.disabled = false;
  }
}

// Load gallery on page load
document.addEventListener('DOMContentLoaded', () => {
  loadGallery();

  // Mobile menu toggles
  document.getElementById('mobile-about-toggle').addEventListener('click', () => {
    const menu = document.getElementById('mobile-about-menu');
    const icon = document.getElementById('mobile-about-icon');
    menu.classList.toggle('hidden');
    icon.textContent = menu.classList.contains('hidden') ? '▾' : '▴';
  });

  document.getElementById('mobile-departments-toggle').addEventListener('click', () => {
    const menu = document.getElementById('mobile-departments-menu');
    const icon = document.getElementById('mobile-departments-icon');
    menu.classList.toggle('hidden');
    icon.textContent = menu.classList.contains('hidden') ? '▾' : '▴';
  });
});
