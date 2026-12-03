const LINKS = ['Inicio', 'Productos', 'Equipo', 'Contacto'];

const createNavbar = ({ brandName, sticky, activeLink, showActions, menuOpen }) => {
  const nav = document.createElement('nav');
  nav.className = 'ds-navbar';
  nav.setAttribute('aria-label', 'Navegación principal');
  if (sticky) nav.classList.add('ds-navbar--sticky');
  if (menuOpen) nav.classList.add('ds-navbar--open');

  const menuId = `ds-navbar-menu-${Math.random().toString(36).slice(2, 8)}`;
  const initial = (brandName || '?').trim().charAt(0).toUpperCase();

  nav.innerHTML = `
    <a class="ds-navbar__brand" href="#">
      <span class="ds-navbar__logo" aria-hidden="true">${initial}</span>
      <span>${brandName}</span>
    </a>
    <ul class="ds-navbar__menu" id="${menuId}">
      ${LINKS.map(
        (link) => `
        <li>
          <a class="ds-navbar__link${link === activeLink ? ' ds-navbar__link--active' : ''}"
             href="#"${link === activeLink ? ' aria-current="page"' : ''}>${link}</a>
        </li>`
      ).join('')}
    </ul>
    ${
      showActions
        ? `<div class="ds-navbar__actions">
            <button type="button" class="ds-navbar__action ds-navbar__action--ghost">Ingresar</button>
            <button type="button" class="ds-navbar__action">Registrarse</button>
          </div>`
        : ''
    }
    <button type="button" class="ds-navbar__toggle" aria-controls="${menuId}"
            aria-expanded="${menuOpen ? 'true' : 'false'}" aria-label="Abrir menú">
      <span class="ds-navbar__toggle-bar"></span>
      <span class="ds-navbar__toggle-bar"></span>
      <span class="ds-navbar__toggle-bar"></span>
    </button>
  `;

  // Mobile menu toggle (Vanilla JS)
  const toggle = nav.querySelector('.ds-navbar__toggle');
  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('ds-navbar--open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  // Active link switching
  nav.querySelectorAll('.ds-navbar__link').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      nav.querySelectorAll('.ds-navbar__link').forEach((other) => {
        other.classList.remove('ds-navbar__link--active');
        other.removeAttribute('aria-current');
      });
      link.classList.add('ds-navbar__link--active');
      link.setAttribute('aria-current', 'page');
    });
  });

  nav.querySelector('.ds-navbar__brand').addEventListener('click', (e) => e.preventDefault());

  return nav;
};

export default {
  title: 'Components/Navbar',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Barra de navegación global: marca a la izquierda, enlaces al centro y acciones a la derecha. ' +
          'Es mobile-first: bajo el breakpoint `md` (768px) los enlaces se colapsan tras un botón hamburguesa ' +
          '(`@include respond-to(md)`). Clases: `.ds-navbar`, `--sticky`, `--open`, `__brand`, `__menu`, ' +
          '`__link`, `__link--active`, `__actions`, `__action`, `__toggle`.',
      },
    },
  },
  argTypes: {
    brandName: {
      control: 'text',
      description: 'Nombre de la marca mostrado junto al logo',
    },
    sticky: {
      control: 'boolean',
      description: 'Fija la barra en la parte superior al hacer scroll',
    },
    activeLink: {
      control: { type: 'select' },
      options: LINKS,
      description: 'Enlace marcado como página actual (`aria-current="page"`)',
    },
    showActions: {
      control: 'boolean',
      description: 'Muestra los botones de acción a la derecha',
    },
    menuOpen: {
      control: 'boolean',
      description: 'Estado inicial del menú en móvil (bajo `md`)',
    },
  },
  args: {
    brandName: 'SCSS-DS',
    sticky: false,
    activeLink: 'Inicio',
    showActions: true,
    menuOpen: false,
  },
  render: (args) => createNavbar(args),
};

export const Default = {};

export const SinAcciones = {
  name: 'Sin acciones',
  args: {
    showActions: false,
    activeLink: 'Productos',
  },
};

export const Sticky = {
  args: {
    sticky: true,
  },
  parameters: {
    docs: {
      description: {
        story: 'Haz scroll dentro del contenedor: la barra permanece fija arriba.',
      },
    },
  },
  render: (args) => {
    const scroller = document.createElement('div');
    scroller.style.height = '260px';
    scroller.style.overflow = 'auto';
    scroller.appendChild(createNavbar(args));

    const content = document.createElement('div');
    content.style.padding = '1rem';
    for (let i = 1; i <= 12; i += 1) {
      const p = document.createElement('p');
      p.textContent = `Contenido de ejemplo — párrafo ${i}.`;
      p.style.margin = '0 0 1rem';
      content.appendChild(p);
    }
    scroller.appendChild(content);
    return scroller;
  },
};

export const MovilMenuAbierto = {
  name: 'Móvil (menú abierto)',
  args: {
    menuOpen: true,
  },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        story:
          'Abre esta historia en la pestaña *Canvas*: usa el viewport móvil (320px) con el menú desplegado. ' +
          'El botón hamburguesa lo alterna. En pantallas ≥ 768px el menú se muestra en línea.',
      },
    },
  },
};
