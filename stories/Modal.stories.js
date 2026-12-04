let modalInstanceCounter = 0;

const EXTRA_PARAGRAPHS = [
  'Este bloque de contenido extiende la altura del diálogo para demostrar el desplazamiento vertical dentro de .ds-modal__body manteniendo visibles el encabezado y el pie de acciones.',
  'Los espaciados, bordes y tipografía provienen exclusivamente de tokens semánticos del DSL, adaptándose automáticamente a los temas light, dark, brand-alt y brand-emerald.',
  'En vistas pequeñas el diálogo ocupa el ancho disponible sin desbordarse, mientras que en vistas amplias respeta el límite de cada variante (20rem, 36rem y 48rem).',
  'La navegación por teclado mantiene atrapado el foco entre el botón de cierre, Cancelar y Confirmar, y permite cerrar el diálogo con la tecla Escape.',
];

function buildModalElement({
  title,
  size,
  body,
  longContent = false,
  open = false,
  inline = false,
}) {
  modalInstanceCounter += 1;
  const instanceId = `ds-modal-${modalInstanceCounter}`;
  const titleId = `${instanceId}-title`;

  const modal = document.createElement('div');
  modal.id = instanceId;
  modal.className = `ds-modal ds-modal--${size}`;
  if (inline) {
    modal.classList.add('ds-modal--inline');
  }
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

  const bodyEl = document.createElement('div');
  bodyEl.className = 'ds-modal__body';

  const mainParagraph = document.createElement('p');
  mainParagraph.textContent = body;
  bodyEl.appendChild(mainParagraph);

  if (longContent) {
    for (const text of EXTRA_PARAGRAPHS) {
      const extraParagraph = document.createElement('p');
      extraParagraph.style.marginTop = '0.75rem';
      extraParagraph.textContent = text;
      bodyEl.appendChild(extraParagraph);
    }
  }

  const footer = document.createElement('footer');
  footer.className = 'ds-modal__footer';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.className = 'ds-button ds-button--secondary ds-button--sm';
  cancelButton.textContent = 'Cancelar';

  const confirmButton = document.createElement('button');
  confirmButton.type = 'button';
  confirmButton.className = 'ds-button ds-button--primary ds-button--sm';
  confirmButton.textContent = 'Confirmar';

  header.append(heading, closeButton);
  footer.append(cancelButton, confirmButton);
  dialog.append(header, bodyEl, footer);
  modal.append(backdrop, dialog);

  return {
    modal,
    backdrop,
    closeButton,
    cancelButton,
    confirmButton,
  };
}

export default {
  title: 'Components/Modal',
  tags: ['autodocs'],
  argTypes: {
    title: {
      control: 'text',
      description: 'Título visible del diálogo',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Ancho máximo del diálogo (20rem, 36rem o 48rem)',
    },
    open: {
      control: 'boolean',
      description: 'Mantiene el modal abierto para probar cambios en Controls en vivo',
    },
    body: {
      control: 'text',
      description: 'Contenido principal del cuerpo del modal',
    },
    longContent: {
      control: 'boolean',
      description: 'Agrega contenido extenso para demostrar el scroll vertical',
    },
  },
  args: {
    title: 'Confirmar cambios',
    size: 'md',
    open: false,
    body: 'Los cambios se aplicarán al sistema de diseño actual.',
    longContent: false,
  },
  render: ({ title, size, open, body, longContent }) => {
    const wrapper = document.createElement('div');

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'ds-button ds-button--primary ds-button--md';
    openButton.textContent = `Abrir modal (${size.toUpperCase()})`;

    const { modal, backdrop, closeButton, cancelButton, confirmButton } = buildModalElement({
      title,
      size,
      body,
      longContent,
      open,
    });

    openButton.setAttribute('aria-controls', modal.id);
    openButton.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (open) {
      openButton.inert = true;
    }

    let previousFocus = null;

    const closeModal = () => {
      modal.hidden = true;
      openButton.inert = false;
      openButton.setAttribute('aria-expanded', 'false');
      if (previousFocus) previousFocus.focus();
    };

    const openModal = () => {
      previousFocus = document.activeElement;
      modal.hidden = false;
      openButton.inert = true;
      openButton.setAttribute('aria-expanded', 'true');
      closeButton.focus();
    };

    openButton.addEventListener('click', openModal);
    closeButton.addEventListener('click', closeModal);
    cancelButton.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
    confirmButton.addEventListener('click', closeModal);

    wrapper.addEventListener('keydown', (event) => {
      if (modal.hidden) return;

      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
        return;
      }

      if (event.key === 'Tab') {
        const focusable = [closeButton, cancelButton, confirmButton].filter(
          (element) => !element.disabled
        );
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    });

    wrapper.append(openButton, modal);
    return wrapper;
  },
};

export const Default = {};

export const Small = {
  args: { title: 'Confirmar acción', size: 'sm' },
};

export const Large = {
  args: { title: 'Configuración avanzada', size: 'lg' },
};

export const WithScroll = {
  args: {
    title: 'Términos y condiciones',
    size: 'md',
    longContent: true,
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'grid';
    container.style.gap = '1.5rem';

    const sizes = [
      { size: 'sm', title: 'Small (20rem / 320px)', body: 'Diálogo compacto para confirmaciones rápidas.' },
      { size: 'md', title: 'Medium (36rem / 576px)', body: 'Tamaño estándar para formularios o mensajes breves.' },
      { size: 'lg', title: 'Large (48rem / 768px)', body: 'Diálogo amplio para configuraciones detalladas o tablas.' },
    ];

    for (const item of sizes) {
      const { modal } = buildModalElement({
        title: item.title,
        size: item.size,
        body: item.body,
        inline: true,
      });
      container.appendChild(modal);
    }

    return container;
  },
};
