import { getPokemonDescription, generatePokemonImage } from './api.js';
import { saveCard } from './db.js';
import { handleHover, resetHover } from './components/card.js';
import { getTypeIcon, getTypeColor, showToast } from './utils.js';

export async function generateCard() {
  // Remove existing card and submenu if any
  const existingCard = document.querySelector('.card');
  const existingSubmenu = document.querySelector('.submenu');
  if (existingCard) existingCard.remove();
  if (existingSubmenu) existingSubmenu.remove();

  // Create new card with front and back
  const cardContainer = document.getElementById('cardContainer');
  const card = document.createElement('div');
  card.className = 'card';
  
  // Create card inner structure with initial flipped state
  const cardInner = document.createElement('div');
  cardInner.className = 'card-inner flipped';
  
  cardInner.innerHTML = `
    <div class="card-front">
      <h2 class="fart-name"></h2>
      <div class="card-image-container">
        <div class="gas-particles"></div>
      </div>
      <div class="stats-container">
        <div class="type-wrapper"></div>
        <p class="fart-stats"></p>
      </div>
      <div class="card-description">
        <p class="fart-description"></p>
      </div>
    </div>
    <div class="card-back">
      <div class="card-back-design">
        <svg class="card-back-logo" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" stroke-width="2"/>
          <path d="M50 20c-16.6 0-30 13.4-30 30s13.4 30 30 30 30-13.4 30-30-13.4-30-30-30zm0 50c-11 0-20-9-20-20s9-20 20-20 20 9 20 20-9 20-20 20z" fill="currentColor"/>
          <circle cx="50" cy="50" r="10" fill="currentColor">
            <animate attributeName="r" values="10;12;10" dur="2s" repeatCount="indefinite"/>
          </circle>
        </svg>
        <div class="card-back-pattern gas-pattern"></div>
      </div>
    </div>
  `;
  
  card.appendChild(cardInner);
  
  // Create submenu with fart-specific stats
  const submenu = document.createElement('div');
  submenu.className = 'submenu hidden';
  
  submenu.innerHTML = `
    <div class="submenu-grid">
      <div class="stat-box">
        <div class="stat-label">Name</div>
        <div class="stat-value">???</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Type</div>
        <div class="stat-value">???</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Potency</div>
        <div class="stat-value">???</div>
      </div>
      <div class="stat-box">
        <div class="stat-label">Volume</div>
        <div class="stat-value">???</div>
      </div>
    </div>
    <div class="description-box">
      <div class="description-title">Description</div>
      <div class="full-description">Generate a Fart to see its description!</div>
    </div>
  `;
  
  cardContainer.appendChild(submenu);

  // Get Fart description from LLM
  const fartData = await getPokemonDescription();

  // Update submenu content but keep it hidden
  const statValues = submenu.querySelectorAll('.stat-value');
  statValues[0].textContent = fartData.name;
  statValues[1].textContent = fartData.type;
  statValues[2].textContent = fartData.height;
  statValues[3].textContent = fartData.weight;
  
  submenu.querySelector('.full-description').textContent = fartData.description;

  // Generate image based on description
  const imageUrl = await generatePokemonImage(`cartoon gas cloud ${fartData.description}`);
  
  // Move cardData declaration earlier
  const cardData = {
    name: fartData.name,
    description: fartData.description,
    type: fartData.type,
    height: fartData.height,
    weight: fartData.weight,
    imageUrl: imageUrl
  };

  if (imageUrl) {
    const fartImage = document.createElement('img');
    fartImage.id = `fart-${Date.now()}`; 
    fartImage.className = 'fart-image hidden'; 
    fartImage.src = imageUrl;
    fartImage.alt = `gaseous entity ${fartData.description} - ${fartData.name}`;
    
    fartImage.addEventListener('load', async function() {
      const actualSrc = this.currentSrc || this.src;
      if (!actualSrc.includes('cartoon gas cloud')) {
        this.classList.remove('hidden');
        
        try {
          const response = await fetch(actualSrc);
          const blob = await response.blob();
          const file = new File([blob], `${cardData.name}.png`, { type: 'image/png' });
          
          const backupImageUrl = await websim.upload(file);
          
          cardData.imageUrl = actualSrc;
          cardData.backupImageUrl = backupImageUrl;
          
          await saveCard(cardData);
          showToast(`${cardData.name} has materialized!`);
        } catch (error) {
          console.error('Error creating backup image:', error);
          cardData.imageUrl = actualSrc;
          await saveCard(cardData);
        }
      }
    });
    
    fartImage.addEventListener('error', function() {
      this.classList.add('hidden');
    });
    
    const imageContainer = card.querySelector('.card-image-container');
    imageContainer.appendChild(fartImage);
  }

  // Create and append Fart info elements
  const nameElement = card.querySelector('.fart-name');
  nameElement.textContent = fartData.name;
  
  const types = fartData.type.split('/');
  const typeIcons = types.map(type => {
    const typeDiv = document.createElement('div');
    typeDiv.className = `type-icon ${type.toLowerCase().trim()}`;
    typeDiv.innerHTML = getTypeIcon(type.trim());
    typeDiv.title = type.trim();
    return typeDiv;
  });
  
  const typeWrapper = card.querySelector('.type-wrapper');
  typeIcons.forEach(icon => typeWrapper.appendChild(icon));

  const primaryType = types[0].toLowerCase().trim();
  const secondaryType = types[1] ? types[1].toLowerCase().trim() : primaryType;
  const cardFront = card.querySelector('.card-front');
  
  cardFront.className = 'card-front';
  
  const primaryColor = getTypeColor(primaryType);
  const secondaryColor = getTypeColor(secondaryType);
  cardFront.style.background = `linear-gradient(135deg, ${primaryColor}26, ${secondaryColor}26 70%)`;

  const statsElement = card.querySelector('.fart-stats');
  statsElement.textContent = `${fartData.height} | ${fartData.weight}`;
  
  const descElement = card.querySelector('.fart-description');
  descElement.textContent = "Click generate to discover a new Fart!";
  
  cardContainer.appendChild(card);

  // Add animations and interaction handlers
  card.addEventListener('click', (e) => {
    const cardInner = e.currentTarget.querySelector('.card-inner');
    cardInner.classList.toggle('flipped');
    
    if (!cardInner.classList.contains('flipped')) {
      setTimeout(() => {
        submenu.classList.remove('hidden');
      }, 400);
    } else {
      submenu.classList.add('hidden');
    }
  });

  card.addEventListener('mousemove', handleHover);
  card.addEventListener('mouseleave', resetHover);

  requestAnimationFrame(() => {
    card.classList.add('show');
    // Add gas particle animation
    const particles = card.querySelector('.gas-particles');
    if (particles) {
      particles.classList.add('active');
    }
  });
}