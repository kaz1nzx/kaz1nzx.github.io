/* ============================================
   KAUÃ DIAS — PORTFOLIO JAVASCRIPT
   ============================================ */

// ─────────────── CONFIGURAÇÕES INICIAIS ─────────────── //

const config = {
  githubUser: 'kaz1nzx',
  particleCount: 50,
  animationDelay: 100
};

// ─────────────── CURSOR PERSONALIZADO ─────────────── //

const cursor = document.getElementById('cursor');
const cursorTrail = document.getElementById('cursorTrail');

let mouseX = 0;
let mouseY = 0;
let trailX = 0;
let trailY = 0;

document.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;

  // Atualizar cursor principal
  cursor.style.left = mouseX + 'px';
  cursor.style.top = mouseY + 'px';

  // Smooth trail
  setTimeout(() => {
    trailX = mouseX;
    trailY = mouseY;
    cursorTrail.style.left = trailX + 'px';
    cursorTrail.style.top = trailY + 'px';
  }, 50);
});

// Esconder cursor padrão
document.body.style.cursor = 'none';

// ─────────────── PARTÍCULAS ─────────────── //

class Particle {
  constructor(canvas) {
    this.canvas = canvas;
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 0.5;
    this.speedX = Math.random() * 0.5 - 0.25;
    this.speedY = Math.random() * 0.5 - 0.25;
    this.opacity = Math.random() * 0.5 + 0.3;
  }

  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    this.opacity += (Math.random() - 0.5) * 0.02;

    // Bounce off edges
    if (this.x < 0 || this.x > this.canvas.width) this.speedX *= -1;
    if (this.y < 0 || this.y > this.canvas.height) this.speedY *= -1;

    // Keep opacity in bounds
    this.opacity = Math.max(0.1, Math.min(0.8, this.opacity));
  }

  draw(ctx) {
    ctx.fillStyle = `rgba(0, 191, 255, ${this.opacity})`;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  const canvas = document.getElementById('particleCanvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const particles = [];

  // Criar partículas
  for (let i = 0; i < config.particleCount; i++) {
    particles.push(new Particle(canvas));
  }

  // Animar partículas
  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let particle of particles) {
      particle.update();
      particle.draw(ctx);
    }

    requestAnimationFrame(animate);
  }

  animate();

  // Redimensionar canvas ao mudar tamanho da janela
  window.addEventListener('resize', () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  });
}

// ─────────────── NAVBAR ─────────────── //

const navbar = document.getElementById('navbar');
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');
const navLink = document.querySelectorAll('.nav-link');

// Navbar ao scroll
window.addEventListener('scroll', () => {
  if (window.scrollY > 50) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
});

// Menu mobile
hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('active');
  navLinks.classList.toggle('active');
});

// Fechar menu ao clicar em um link
navLink.forEach(link => {
  link.addEventListener('click', () => {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
  });
});

// ─────────────── SCROLL SUAVE ─────────────── //

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const targetId = this.getAttribute('href');
    
    if (targetId === '#') return;
    
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      targetElement.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// ─────────────── ANIMAÇÕES REVEAL ─────────────── //

function revealOnScroll() {
  const reveals = document.querySelectorAll('.reveal');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Calcular delay baseado na posição
        const delay = Array.from(reveals).indexOf(entry.target) * config.animationDelay;
        entry.target.style.animationDelay = delay + 'ms';
        entry.target.style.opacity = '1';
      }
    });
  }, {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  });

  reveals.forEach(reveal => {
    observer.observe(reveal);
  });
}

// ─────────────── CONSUMIR API GITHUB ─────────────── //

let allProjects = [];
let filteredProjects = [];

async function fetchGithubProjects() {
  const projetosGrid = document.getElementById('projetosGrid');
  
  try {
    const response = await fetch(`https://api.github.com/users/${config.githubUser}/repos?sort=updated&per_page=100`);
    
    if (!response.ok) throw new Error('Erro ao buscar repositórios');

    const repos = await response.json();

    // Filtrar repositórios (apenas os públicos e relevantes)
    allProjects = repos
      .filter(repo => !repo.fork && repo.description)
      .map(repo => ({
        id: repo.id,
        name: repo.name,
        description: repo.description || 'Sem descrição',
        url: repo.html_url,
        language: repo.language || 'Sem linguagem',
        stars: repo.stargazers_count || 0,
        updated: new Date(repo.updated_at).toLocaleDateString('pt-BR'),
        topics: repo.topics || []
      }))
      .sort((a, b) => b.stars - a.stars)
      .slice(0, 12); // Limitar a 12 projetos

    filteredProjects = allProjects;

    // Renderizar projetos
    renderProjects(filteredProjects);

  } catch (error) {
    console.error('Erro:', error);
    projetosGrid.innerHTML = '<p style="grid-column: 1/-1; color: #aaa;">Erro ao carregar projetos do GitHub</p>';
  }
}

function renderProjects(projects) {
  const projetosGrid = document.getElementById('projetosGrid');
  const projetosEmpty = document.getElementById('projetosEmpty');

  if (projects.length === 0) {
    projetosGrid.innerHTML = '';
    projetosEmpty.style.display = 'block';
    return;
  }

  projetosEmpty.style.display = 'none';

  projetosGrid.innerHTML = projects.map((project, index) => `
    <div class="projeto-card reveal" style="animation-delay: ${index * 100}ms;">
      <div class="projeto-header">
        <h3 class="projeto-title">${escapeHtml(project.name)}</h3>
        ${project.language ? `<span class="projeto-language">${escapeHtml(project.language)}</span>` : ''}
      </div>
      
      <p class="projeto-desc">${escapeHtml(project.description)}</p>
      
      <div class="projeto-footer">
        <div class="projeto-stats">
          <span>⭐ ${project.stars}</span>
          <span>📅 ${project.updated}</span>
        </div>
        <a href="${project.url}" target="_blank" rel="noopener noreferrer" class="projeto-link">
          Repo
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
        </a>
      </div>
    </div>
  `).join('');

  // Re-observar elementos revelados
  revealOnScroll();
}

// Função auxiliar para escapar HTML
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ─────────────── FILTRO DE PROJETOS ─────────────── //

function initProjectFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Remover classe active de todos os botões
      filterBtns.forEach(b => b.classList.remove('active'));
      
      // Adicionar classe active ao botão clicado
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      if (filter === 'all') {
        filteredProjects = allProjects;
      } else {
        filteredProjects = allProjects.filter(project =>
          project.language && project.language.toLowerCase() === filter.toLowerCase()
        );
      }

      renderProjects(filteredProjects);
    });
  });
}

// ─────────────── ANIMAÇÃO DA BARRA DE SKILL ─────────────── //

function animateSkillBars() {
  const skillFills = document.querySelectorAll('.skill-fill');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.style.animation = 'none';
        setTimeout(() => {
          entry.target.style.animation = 'fillSkill 1s ease-out forwards';
        }, 10);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  skillFills.forEach(fill => observer.observe(fill));
}

// Adicionar animação de skill no CSS
const style = document.createElement('style');
style.textContent = `
  @keyframes fillSkill {
    from { width: 0 !important; opacity: 0; }
    to { width: var(--final-width) !important; opacity: 1; }
  }
`;
document.head.appendChild(style);

// ─────────────── INICIALIZAR TUDO ─────────────── //

document.addEventListener('DOMContentLoaded', () => {
  // Inicializar partículas
  initParticles();

  // Inicializar animações de reveal
  revealOnScroll();

  // Fetch GitHub projects
  fetchGithubProjects();

  // Inicializar filtros de projetos
  initProjectFilters();

  // Animar skill bars
  animateSkillBars();
});

// ─────────────── OBSERVADOR DE SCROLL PARA SKILL BARS ─────────────── //

window.addEventListener('scroll', () => {
  const skillBars = document.querySelectorAll('.skill-bar');
  
  skillBars.forEach(bar => {
    const rect = bar.getBoundingClientRect();
    const fill = bar.querySelector('.skill-fill');
    
    if (rect.top < window.innerHeight && !fill.classList.contains('animated')) {
      fill.classList.add('animated');
      fill.style.animation = 'none';
      setTimeout(() => {
        const width = fill.style.width;
        fill.style.width = '0';
        setTimeout(() => {
          fill.style.transition = 'width 1s ease-out';
          fill.style.width = width;
        }, 10);
      }, 10);
    }
  });
});

// ─────────────── EFEITO DE DIGITAÇÃO NO HERO ─────────────── //

function typeWriter() {
  const typeCursor = document.querySelector('.type-cursor');
  if (!typeCursor) return;

  const text = typeCursor.textContent;
  typeCursor.textContent = '';
  let index = 0;

  function type() {
    if (index < text.length) {
      typeCursor.textContent += text.charAt(index);
      index++;
      setTimeout(type, 50);
    }
  }

  // Iniciar digitação após um pequeno delay
  setTimeout(type, 500);
}

// Iniciar typewriter quando a página carregar
window.addEventListener('load', typeWriter);

// ─────────────── SUPORTE A TECLADO PARA NAVEGAÇÃO ─────────────── //

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hamburger.classList.remove('active');
    navLinks.classList.remove('active');
  }
});

// ─────────────── EFEITO HOVER NOS CARDS ─────────────── //

document.addEventListener('mouseover', (e) => {
  if (e.target.closest('.projeto-card') || e.target.closest('.contact-card')) {
    cursor.style.borderColor = '#0ff';
    cursor.style.boxShadow = '0 0 10px #0ff';
  }
});

document.addEventListener('mouseout', (e) => {
  if (e.target.closest('.projeto-card') || e.target.closest('.contact-card')) {
    cursor.style.borderColor = '#00bfff';
    cursor.style.boxShadow = 'none';
  }
});

// ─────────────── CONTADOR DE VISITAS (OPCIONAL) ─────────────── //

function loadVisitCount() {
  const visitCount = localStorage.getItem('visitCount') || 0;
  localStorage.setItem('visitCount', parseInt(visitCount) + 1);
  console.log(`Número de visitas: ${parseInt(visitCount) + 1}`);
}

loadVisitCount();

// ─────────────── DARK MODE TOGGLE (OPCIONAL) ─────────────── //

// Já está em dark mode por padrão, mas deixo aqui para futura expansão
const prefersDarkMode = window.matchMedia('(prefers-color-scheme: dark)');
if (!prefersDarkMode.matches) {
  console.log('Detectado modo claro do sistema');
  // Aqui poderíamos adicionar um toggle se necessário
}

// ─────────────── DEBUG MODE ─────────────── //

window.portfolioDebug = {
  config,
  allProjects,
  filteredProjects,
  logProjects: () => console.table(allProjects),
  logConfig: () => console.log(config)
};

console.log('Portfolio carregado com sucesso! Use window.portfolioDebug para informações.');
