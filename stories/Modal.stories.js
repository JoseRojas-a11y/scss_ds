const SIZES = ['sm', 'md', 'lg'];

const SCROLL_PARAGRAPHS = [
  'El cuerpo del diálogo (.ds-modal__body) posee desplazamiento vertical independiente cuando su contenido supera la altura máxima disponible, manteniendo siempre visibles el encabezado y el pie de acciones.',
  'Cada variante de tamaño escala simultáneamente el ancho máximo del contenedor (20rem, 32rem, 44rem), la jerarquía tipográfica del título y cuerpo, el tamaño del botón de cierre, los espaciados internos y los botones de acción.',
  'Todos los colores provienen de tokens semánticos del DSL mediante theme-var(...), garantizando contraste WCAG AA en los temas light, dark, brand-alt y brand-emerald.',
  'La gestión de teclado permite cerrar el modal con la tecla Escape y mantiene atrapado el foco dentro del diálogo mediante Tab y Shift + Tab.',
];

let modalCounter = 0;

function createModalDom({
  size = 'md',
  title = 'Confirmar cambios del sistema',
  body = 'Revisa el impacto tipográfico, el espaciado y la jerarquía visual antes de aplicar los cambios en el tema activo.',
  scrollable = false,
  showFooter = true,
  open = true,
  contained = true,
  inline = false,
}) {
  modalCounter += 1;
  const modalId = `ds-modal-${modalCounter}`;
  const titleId = `${modalId}-title`;

  const modal = document.createElement('div');
  modal.id = modalId;

  const modalClasses = ['ds-modal', `ds-modal--${size}`];
  if (inline) {
    modalClasses.push('ds-modal--inline');
  } else if (contained) {
    modalClasses.push('ds-modal--contained');
  }
  modal.className = modalClasses.join(' ');
  modal.hidden = !open && !inline;

  const backdrop = document.createElement('div');
  backdrop.className = 'ds-modal__backdrop';
  backdrop.setAttribute('aria-hidden', 'true');

  const dialog = document.createElement('section');
  dialog.className = 'ds-modal__dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', inline ? 'false' : 'true');
  dialog.setAttribute('aria-labelledby', titleId);
  dialog.tabIndex = -1;

  const header = document.createElement('header');
  header.className = 'ds-modal__header';

  const heading = document.createElement('h2');
  heading.className = 'ds-modal__title';
  heading.id = titleId;
  heading.textContent = title;

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.className = 'ds-modal__close';
  closeButton.setAttribute('aria-label', 'Cerrar modal');
  closeButton.textContent = '×';

  header.append(heading, closeButton);

  const bodyEl = document.createElement('div');
  bodyEl.className = 'ds-modal__body';

  const leadParagraph = document.createElement('p');
  leadParagraph.textContent = body;
  bodyEl.appendChild(leadParagraph);

  if (scrollable) {
    for (const paragraphText of SCROLL_PARAGRAPHS) {
      const p = document.createElement('p');
      p.textContent = paragraphText;
      bodyEl.appendChild(p);
    }
  }

  dialog.append(header, bodyEl);

  const focusableControls = [closeButton];
  let cancelButton = null;
  let confirmButton = null;

  if (showFooter) {
    const footer = document.createElement('footer');
    footer.className = 'ds-modal__footer';

    cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = `ds-button ds-button--secondary ds-button--${size}`;
    cancelButton.textContent = 'Cancelar';

    confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.className = `ds-button ds-button--primary ds-button--${size}`;
    confirmButton.textContent = 'Confirmar';

    footer.append(cancelButton, confirmButton);
    dialog.appendChild(footer);
    focusableControls.push(cancelButton, confirmButton);
  }

  modal.append(backdrop, dialog);

  return {
    modal,
    backdrop,
    closeButton,
    cancelButton,
    confirmButton,
    focusableControls,
  };
}

function createInteractiveModal(args) {
  const root = document.createElement('div');
  root.style.display = 'flex';
  root.style.flexDirection = 'column';
  root.style.alignItems = 'flex-start';
  root.style.gap = '0.75rem';
  root.style.width = '100%';

  const triggerBar = document.createElement('div');
  const openButton = document.createElement('button');
  openButton.type = 'button';
  openButton.className = `ds-button ds-button--primary ds-button--${args.size}`;
  openButton.textContent = `Abrir modal (${args.size.toUpperCase()})`;
  triggerBar.appendChild(openButton);

  const {
    modal,
    backdrop,
    closeButton,
    cancelButton,
    confirmButton,
    focusableControls,
  } = createModalDom(args);

  const syncState = (isOpen, restoreFocus = false) => {
    modal.hidden = !isOpen;
    triggerBar.hidden = Boolean(args.contained) && isOpen;
    openButton.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    if (restoreFocus && !isOpen) {
      openButton.focus();
    }
  };

  openButton.setAttribute('aria-controls', modal.id);
  syncState(Boolean(args.open), false);

  openButton.addEventListener('click', () => {
    syncState(true, false);
    closeButton.focus();
  });

  const handleClose = () => syncState(false, true);

  closeButton.addEventListener('click', handleClose);
  backdrop.addEventListener('click', handleClose);
  if (cancelButton) cancelButton.addEventListener('click', handleClose);
  if (confirmButton) confirmButton.addEventListener('click', handleClose);

  modal.addEventListener('keydown', (event) => {
    if (modal.hidden) return;

    if (event.key === 'Escape') {
      event.preventDefault();
      handleClose();
      return;
    }

    if (event.key === 'Tab') {
      const enabled = focusableControls.filter((el) => !el.disabled);
      if (enabled.length === 0) return;
      const first = enabled[0];
      const last = enabled[enabled.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  root.append(triggerBar, modal);
  return root;
}

export default {
  title: 'Components/Modal',
  tags: ['autodocs'],
  argTypes: {
    size: {
      control: { type: 'inline-radio' },
      options: SIZES,
      description: 'Escala integral del modal: tipografía, espaciado, controles y ancho máximo (sm, md, lg)',
    },
    title: {
      control: 'text',
      description: 'Título del encabezado del diálogo',
    },
    body: {
      control: 'text',
      description: 'Texto principal del cuerpo del diálogo',
    },
    open: {
      control: 'boolean',
      description: 'Estado abierto/cerrado del modal',
    },
    scrollable: {
      control: 'boolean',
      description: 'Agrega párrafos extensos para demostrar el scroll vertical del cuerpo',
    },
    showFooter: {
      control: 'boolean',
      description: 'Muestra u oculta el pie de acciones',
    },
    contained: {
      control: 'boolean',
      description: 'Ancla el modal al área de vista previa (desactívalo para probar overlay fixed de pantalla completa)',
    },
  },
  args: {
    size: 'md',
    title: 'Confirmar cambios del sistema',
    body: 'Revisa el impacto tipográfico, el espaciado y la jerarquía visual antes de aplicar los cambios en el tema activo.',
    open: true,
    scrollable: false,
    showFooter: true,
    contained: true,
  },
  render: (args) => createInteractiveModal(args),
};

export const Default = {};

export const Small = {
  args: {
    size: 'sm',
    title: 'Confirmar acción rápida',
    body: 'Variante compacta con escala tipográfica reducida y botones pequeños.',
    open: true,
  },
};

export const Large = {
  args: {
    size: 'lg',
    title: 'Configuración avanzada multi-marca',
    body: 'Variante amplia con título destacado (2xl), lectura holgada (lg) y controles de tamaño grande.',
    open: true,
  },
};

export const WithScroll = {
  args: {
    size: 'md',
    title: 'Términos y alcance del sistema',
    scrollable: true,
    open: true,
  },
};

export const FullViewportOverlay = {
  name: 'Overlay pantalla completa',
  args: {
    size: 'md',
    open: false,
    contained: false,
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = document.createElement('div');
    stack.style.display = 'flex';
    stack.style.flexDirection = 'column';
    stack.style.gap = '2rem';
    stack.style.width = '100%';

    const variants = [
      {
        label: 'Small (sm) — Ancho 20rem · Título base (1rem) · Cuerpo sm (0.8rem) · Botones sm',
        opts: {
          size: 'sm',
          title: 'Diálogo pequeño (SM)',
          body: 'Ideal para confirmaciones breves y avisos puntuales con densidad compacta.',
          inline: true,
        },
      },
      {
        label: 'Medium (md) — Ancho 32rem · Título xl (1.563rem) · Cuerpo base (1rem) · Botones md',
        opts: {
          size: 'md',
          title: 'Diálogo mediano (MD)',
          body: 'Escala equilibrada por defecto para formularios cortos y confirmaciones estándar.',
          inline: true,
        },
      },
      {
        label: 'Large (lg) — Ancho 44rem · Título 2xl (1.953rem) · Cuerpo lg (1.25rem) · Botones lg',
        opts: {
          size: 'lg',
          title: 'Diálogo grande (LG)',
          body: 'Escala amplia con jerarquía tipográfica prominente y mayor aire interior para vistas complejas.',
          inline: true,
        },
      },
    ];

    for (const item of variants) {
      const section = document.createElement('div');
      section.style.width = '100%';

      const caption = document.createElement('p');
      caption.textContent = item.label;
      caption.style.margin = '0 0 0.5rem';
      caption.style.fontSize = '0.8rem';
      caption.style.color = 'var(--ds-text-secondary)';

      const { modal } = createModalDom(item.opts);
      section.append(caption, modal);
      stack.appendChild(section);
    }

    return stack;
  },
};
