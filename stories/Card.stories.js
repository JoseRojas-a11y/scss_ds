function createMedia() {
  const media = document.createElement('div');
  media.className = 'ds-card__media';
  media.innerHTML = [
    '<svg viewBox="0 0 16 9" role="img" aria-label="Imagen de ejemplo" preserveAspectRatio="none">',
    '<rect width="16" height="9" fill="currentColor" opacity="0.12"></rect>',
    '<circle cx="11.5" cy="2.75" r="1.25" fill="currentColor" opacity="0.4"></circle>',
    '<path d="M0 9 L4.5 4.25 L8 7.5 L10.75 5 L16 9 Z" fill="currentColor" opacity="0.45"></path>',
    '</svg>',
  ].join('');
  return media;
}

function createFooterButton(label, variant) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `ds-button ds-button--${variant} ds-button--sm`;
  button.textContent = label;
  return button;
}

function createCard({
  title = 'Design System multi-marca',
  subtitle = 'Bloque UI A',
  content = 'Componentes construidos sobre tokens semánticos y el DSL de SCSS.',
  elevated = false,
  showFooter = true,
  showImage = false,
}) {
  const card = document.createElement('article');
  card.className = elevated ? 'ds-card ds-card--elevated' : 'ds-card';

  if (showImage) {
    card.appendChild(createMedia());
  }

  if (title || subtitle) {
    const header = document.createElement('div');
    header.className = 'ds-card__header';

    if (title) {
      const titleEl = document.createElement('h3');
      titleEl.className = 'ds-card__title';
      titleEl.textContent = title;
      header.appendChild(titleEl);
    }

    if (subtitle) {
      const subtitleEl = document.createElement('p');
      subtitleEl.className = 'ds-card__subtitle';
      subtitleEl.textContent = subtitle;
      header.appendChild(subtitleEl);
    }

    card.appendChild(header);
  }

  if (content) {
    const body = document.createElement('div');
    body.className = 'ds-card__body';
    body.textContent = content;
    card.appendChild(body);
  }

  if (showFooter) {
    const footer = document.createElement('div');
    footer.className = 'ds-card__footer';
    footer.append(
      createFooterButton('Cancelar', 'ghost'),
      createFooterButton('Aplicar', 'primary')
    );
    card.appendChild(footer);
  }

  return card;
}

function createWrapper(card, maxWidth = '22rem') {
  const wrapper = document.createElement('div');
  wrapper.style.maxWidth = maxWidth;
  wrapper.appendChild(card);
  return wrapper;
}

export default {
  title: 'Components/Card',
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'Título principal de la card',
    },
    subtitle: {
      control: 'text',
      description: 'Texto secundario bajo el título',
    },
    content: {
      control: 'text',
      description: 'Contenido del cuerpo de la card',
    },
    elevated: {
      control: 'boolean',
      description: 'Aplica la variante elevada (sombra lg y borde acentuado)',
    },
    showFooter: {
      control: 'boolean',
      description: 'Muestra el pie de acciones',
    },
    showImage: {
      control: 'boolean',
      description: 'Muestra la media superior',
    },
  },
  args: {
    title: 'Design System multi-marca',
    subtitle: 'Bloque UI A',
    content:
      'Componentes construidos sobre tokens semánticos y el DSL de SCSS, compatibles con todos los temas.',
    elevated: false,
    showFooter: true,
    showImage: false,
  },
  render: (args) => createWrapper(createCard(args)),
};

export const Default = {};

export const Elevated = {
  args: {
    elevated: true,
    subtitle: 'Variante elevada',
  },
};

export const WithImage = {
  args: {
    showImage: true,
    showFooter: true,
    subtitle: 'Card con media superior',
  },
};

export const WithoutFooter = {
  args: {
    showFooter: false,
    subtitle: 'Card sin pie de acciones',
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const grid = document.createElement('div');
    grid.style.display = 'grid';
    grid.style.gridTemplateColumns = 'repeat(auto-fit, minmax(17rem, 1fr))';
    grid.style.gap = '1.25rem';

    grid.append(
      createCard({
        title: 'Card Estándar',
        subtitle: 'elevated: false',
        elevated: false,
        showFooter: true,
      }),
      createCard({
        title: 'Card Elevada',
        subtitle: 'elevated: true',
        elevated: true,
        showFooter: true,
      }),
      createCard({
        title: 'Card con Media',
        subtitle: 'showImage: true',
        elevated: true,
        showImage: true,
        showFooter: false,
      })
    );

    return grid;
  },
};
