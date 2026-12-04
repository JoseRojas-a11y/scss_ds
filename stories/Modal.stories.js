export default {
  title: 'Components/Modal',
  tags: ['autodocs'],
  argTypes: {
    title: { control: 'text', description: 'Título del modal' },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'Ancho del diálogo',
    },
  },
  args: {
    title: 'Confirmar cambios',
    size: 'md',
  },
  render: ({ title, size }) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'ds-modal-story';

    const openButton = document.createElement('button');
    openButton.type = 'button';
    openButton.className = 'ds-demo-chip ds-demo-chip--primary';
    openButton.textContent = 'Abrir modal';

    const modal = document.createElement('div');
    modal.className = `ds-modal ds-modal--${size}`;
    modal.hidden = true;

    const backdrop = document.createElement('div');
    backdrop.className = 'ds-modal__backdrop';
    backdrop.setAttribute('aria-hidden', 'true');

    const dialog = document.createElement('section');
    dialog.className = 'ds-modal__dialog';
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');
    dialog.setAttribute('aria-labelledby', 'ds-modal-title');
    dialog.tabIndex = -1;

    const header = document.createElement('header');
    header.className = 'ds-modal__header';

    const heading = document.createElement('h2');
    heading.className = 'ds-modal__title';
    heading.id = 'ds-modal-title';
    heading.textContent = title;

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.className = 'ds-modal__close';
    closeButton.setAttribute('aria-label', 'Cerrar modal');
    closeButton.textContent = '×';

    const body = document.createElement('div');
    body.className = 'ds-modal__body';
    body.innerHTML =
      '<p>Los cambios se aplicarán al sistema de diseño actual.</p>' +
      '<p>Este área tiene scroll vertical cuando su contenido supera la altura disponible.</p>';

    const footer = document.createElement('footer');
    footer.className = 'ds-modal__footer';
    const cancelButton = document.createElement('button');
    cancelButton.type = 'button';
    cancelButton.className = 'ds-demo-chip';
    cancelButton.textContent = 'Cancelar';
    const confirmButton = document.createElement('button');
    confirmButton.type = 'button';
    confirmButton.className = 'ds-demo-chip ds-demo-chip--primary';
    confirmButton.textContent = 'Confirmar';

    let previousFocus = null;

    const closeModal = () => {
      modal.hidden = true;
      openButton.inert = false;
      openButton.removeAttribute('aria-expanded');
      openButton.removeAttribute('aria-controls');
      if (previousFocus) previousFocus.focus();
    };

    const openModal = () => {
      previousFocus = document.activeElement;
      modal.hidden = false;
      openButton.inert = true;
      openButton.setAttribute('aria-expanded', 'true');
      openButton.setAttribute('aria-controls', 'ds-modal-example');
      modal.id = 'ds-modal-example';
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

    header.append(heading, closeButton);
    footer.append(cancelButton, confirmButton);
    dialog.append(header, body, footer);
    modal.append(backdrop, dialog);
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
