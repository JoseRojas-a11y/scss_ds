const LINKS = ['Inicio', 'Productos', 'Equipo', 'Contacto'];

let navbarCounter = 0;

function createNavbar({ brandName, sticky, activeLink, showActions, menuOpen }) {
  navbarCounter += 1;
  const menuId = `ds-navbar-menu-${navbarCounter}`;

  const nav = document.createElement('nav');
  nav.className = 'ds-navbar';
  nav.setAttribute('aria-label', 'Navegación principal');
  if (sticky) nav.classList.add('ds-navbar--sticky');
  if (menuOpen) nav.classList.add('ds-navbar--open');

  const brand = document.createElement('a');
  brand.className = 'ds-navbar__brand';
  brand.href = '#';
  brand.addEventListener('click', (event) => event.preventDefault());

  const logo = document.createElement('span');
  logo.className = 'ds-navbar__logo';
  logo.setAttribute('aria-hidden', 'true');
  logo.textContent = (brandName || '?').trim().charAt(0).toUpperCase();

  const brandText = document.createElement('span');
  brandText.textContent = brandName;
  brand.append(logo, brandText);

  const menu = document.createElement('ul');
  menu.className = 'ds-navbar__menu';
  menu.id = menuId;

  const linkElements = LINKS.map((linkLabel) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = 'ds-navbar__link';
    a.href = '#';
    a.textContent = linkLabel;
    if (linkLabel === activeLink) {
      a.classList.add('ds-navbar__link--active');
      a.setAttribute('aria-current', 'page');
    }
    a.addEventListener('click', (event) => {
      event.preventDefault();
      linkElements.forEach((other) => {
        other.classList.remove('ds-navbar__link--active');
        other.removeAttribute('aria-current');
      });
      a.classList.add('ds-navbar__link--active');
      a.setAttribute('aria-current', 'page');
    });
    li.appendChild(a);
    menu.appendChild(li);
    return a;
  });

  nav.append(brand, menu);

  if (showActions) {
    const actions = document.createElement('div');
    actions.className = 'ds-navbar__actions';

    const loginBtn = document.createElement('button');
    loginBtn.type = 'button';
    loginBtn.className = 'ds-navbar__action ds-navbar__action--ghost';
    loginBtn.textContent = 'Ingresar';

    const registerBtn = document.createElement('button');
    registerBtn.type = 'button';
    registerBtn.className = 'ds-navbar__action';
    registerBtn.textContent = 'Registrarse';

    actions.append(loginBtn, registerBtn);
    nav.appendChild(actions);
  }

  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'ds-navbar__toggle';
  toggle.setAttribute('aria-controls', menuId);
  toggle.setAttribute('aria-expanded', menuOpen ? 'true' : 'false');
  toggle.setAttribute('aria-label', menuOpen ? 'Cerrar menú' : 'Abrir menú');

  for (let i = 0; i < 3; i += 1) {
    const bar = document.createElement('span');
    bar.className = 'ds-navbar__toggle-bar';
    toggle.appendChild(bar);
  }

  toggle.addEventListener('click', () => {
    const open = nav.classList.toggle('ds-navbar--open');
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  });

  nav.appendChild(toggle);
  return nav;
}

function renderNavbarStage(args) {
  const nav = createNavbar(args);
  if (!args.sticky) {
    return nav;
  }

  const scroller = document.createElement('div');
  scroller.style.height = '260px';
  scroller.style.overflow = 'auto';
  scroller.style.border = '1px solid var(--ds-border-default)';
  scroller.style.borderRadius = 'var(--ds-radius-md)';
  scroller.appendChild(nav);

  const content = document.createElement('div');
  content.style.padding = '1rem';
  for (let i = 1; i <= 10; i += 1) {
    const p = document.createElement('p');
    p.textContent = `Contenido desplazable de demostración — bloque ${i}.`;
    p.style.margin = '0 0 1rem';
    content.appendChild(p);
  }
  scroller.appendChild(content);
  return scroller;
}

export default {
  title: 'Components/Navbar',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Barra de navegación global: marca a la izquierda, enlaces centrados y acciones a la derecha. ' +
          'Mobile-first con colapso bajo el breakpoint `md` (`@include respond-to(md)`).',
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
      description: 'Fija la barra en la parte superior dentro de un contenedor desplazable',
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
      description: 'Estado inicial del menú desplegable en móvil (bajo `md`)',
    },
  },
  args: {
    brandName: 'SCSS-DS',
    sticky: false,
    activeLink: 'Inicio',
    showActions: true,
    menuOpen: false,
  },
  render: (args) => renderNavbarStage(args),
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
};

export const MovilMenuAbierto = {
  name: 'Móvil (menú abierto)',
  args: {
    menuOpen: true,
  },
  parameters: {
    viewport: { defaultViewport: 'mobile1' },
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = document.createElement('div');
    stack.style.display = 'flex';
    stack.style.flexDirection = 'column';
    stack.style.gap = '1.5rem';
    stack.style.padding = '1rem';

    const sections = [
      {
        title: 'Default (con acciones)',
        node: renderNavbarStage({
          brandName: 'SCSS-DS',
          sticky: false,
          activeLink: 'Inicio',
          showActions: true,
          menuOpen: false,
        }),
      },
      {
        title: 'Sin acciones',
        node: renderNavbarStage({
          brandName: 'SCSS-DS',
          sticky: false,
          activeLink: 'Productos',
          showActions: false,
          menuOpen: false,
        }),
      },
      {
        title: 'Sticky (contenedor desplazable)',
        node: renderNavbarStage({
          brandName: 'SCSS-DS',
          sticky: true,
          activeLink: 'Equipo',
          showActions: true,
          menuOpen: false,
        }),
      },
    ];

    for (const section of sections) {
      const block = document.createElement('div');
      const heading = document.createElement('p');
      heading.textContent = section.title;
      heading.style.margin = '0 0 0.5rem';
      heading.style.fontSize = '0.8rem';
      heading.style.color = 'var(--ds-text-secondary)';
      block.append(heading, section.node);
      stack.appendChild(block);
    }

    return stack;
  },
};
