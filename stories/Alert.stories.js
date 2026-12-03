export default {
  title: 'Components/Alert',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['info', 'success', 'warning', 'danger'],
      description: 'Variante semántica de la alerta',
    },
    title: { control: 'text', description: 'Título de la alerta' },
    message: { control: 'text', description: 'Descripción visible' },
    dismissible: { control: 'boolean', description: 'Permite cerrar la alerta' },
  },
  args: {
    variant: 'info',
    title: 'Información',
    message: 'Esta es una notificación informativa para el usuario.',
    dismissible: true,
  },
  render: ({ variant, title, message, dismissible }) => {
    const alert = document.createElement('div');
    alert.className = `ds-alert ds-alert--${variant}`;
    alert.setAttribute('role', variant === 'info' ? 'status' : 'alert');
    alert.setAttribute('aria-live', variant === 'info' ? 'polite' : 'assertive');

    const indicator = document.createElement('span');
    indicator.className = 'ds-alert__indicator';
    indicator.setAttribute('aria-hidden', 'true');

    const content = document.createElement('div');
    content.className = 'ds-alert__content';
    const heading = document.createElement('div');
    heading.className = 'ds-alert__title';
    heading.textContent = title;
    const description = document.createElement('div');
    description.className = 'ds-alert__message';
    description.textContent = message;
    content.append(heading, description);

    alert.append(indicator, content);

    if (dismissible) {
      const close = document.createElement('button');
      close.type = 'button';
      close.className = 'ds-alert__close';
      close.setAttribute('aria-label', 'Cerrar alerta');
      close.textContent = '×';
      close.addEventListener('click', () => alert.remove());
      alert.appendChild(close);
    }

    return alert;
  },
};

export const Info = {
  args: { variant: 'info', title: 'Información', message: 'El contenido se ha actualizado.' },
};

export const Success = {
  args: { variant: 'success', title: 'Operación exitosa', message: 'Los cambios se guardaron correctamente.' },
};

export const Warning = {
  args: { variant: 'warning', title: 'Atención', message: 'Revisa los datos antes de continuar.' },
};

export const Danger = {
  args: { variant: 'danger', title: 'Error', message: 'No fue posible completar la operación.' },
};

export const AllVariants = {
  render: () => {
    const container = document.createElement('div');
    container.style.display = 'grid';
    container.style.gap = '0.75rem';
    [
      ['info', 'Información', 'Contenido informativo'],
      ['success', 'Éxito', 'Operación completada'],
      ['warning', 'Advertencia', 'Requiere revisión'],
      ['danger', 'Error', 'Ocurrió un problema'],
    ].forEach(([variant, title, message]) => {
      const alert = document.createElement('div');
      alert.className = `ds-alert ds-alert--${variant}`;
      alert.setAttribute('role', variant === 'info' ? 'status' : 'alert');
      const indicator = document.createElement('span');
      indicator.className = 'ds-alert__indicator';
      indicator.setAttribute('aria-hidden', 'true');
      const content = document.createElement('div');
      content.className = 'ds-alert__content';
      content.innerHTML = `<div class="ds-alert__title">${title}</div><div class="ds-alert__message">${message}</div>`;
      alert.append(indicator, content);
      container.appendChild(alert);
    });
    return container;
  },
};
