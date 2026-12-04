// Self-contained sample portrait (inline SVG data URI): no external image service,
// so the published Storybook works offline and does not depend on third parties.
const SAMPLE_PORTRAIT = `data:image/svg+xml;utf8,${encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#99f6e4"/>
      <stop offset="1" stop-color="#6366f1"/>
    </linearGradient>
  </defs>
  <rect width="64" height="64" fill="url(#bg)"/>
  <circle cx="32" cy="25" r="11" fill="#fde7d6"/>
  <path d="M20 22c0-8 5-13 12-13s12 5 12 12c-3-3-7-4-12-4s-9 2-12 5z" fill="#3f2a1d"/>
  <path d="M10 64c2-13 11-20 22-20s20 7 22 20z" fill="#1e293b"/>
</svg>`)}`;

const STATUS_LABELS = {
  online: 'En línea',
  busy: 'Ocupado',
  offline: 'Desconectado',
};

const createAvatar = ({ type, initials, name, size, status, shape }) => {
  const avatar = document.createElement('span');
  avatar.className = `ds-avatar ds-avatar--${size}`;
  if (shape === 'rounded') avatar.classList.add('ds-avatar--rounded');
  avatar.setAttribute('role', 'img');

  const statusText = status !== 'none' ? ` (${STATUS_LABELS[status]})` : '';
  avatar.setAttribute('aria-label', `${name}${statusText}`);

  const renderInitials = () => {
    const span = document.createElement('span');
    span.className = 'ds-avatar__initials';
    span.setAttribute('aria-hidden', 'true');
    span.textContent = (initials || '?').trim().slice(0, 2).toUpperCase() || '?';
    return span;
  };

  if (type === 'image') {
    const img = document.createElement('img');
    img.className = 'ds-avatar__image';
    img.src = SAMPLE_PORTRAIT;
    img.alt = '';
    // Graceful fallback: if the image fails, show the initials instead.
    img.addEventListener('error', () => img.replaceWith(renderInitials()));
    avatar.appendChild(img);
  } else {
    avatar.appendChild(renderInitials());
  }

  if (status !== 'none') {
    const dot = document.createElement('span');
    dot.className = `ds-avatar__status ds-avatar__status--${status}`;
    dot.setAttribute('aria-hidden', 'true');
    avatar.appendChild(dot);
  }

  return avatar;
};

const row = (children) => {
  const container = document.createElement('div');
  container.style.display = 'flex';
  container.style.flexWrap = 'wrap';
  container.style.alignItems = 'center';
  container.style.gap = '1rem';
  container.append(...children);
  return container;
};

export default {
  title: 'Components/Avatar',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Representa a un usuario con imagen o iniciales, con indicador de estado opcional. ' +
          'Tamaños y estados se generan con `@each` sobre maps y un `@mixin avatar-size`. ' +
          'Las iniciales usan el par `action-primary` / `action-primary-text`, validado por WCAG AA en todos los temas. ' +
          'Clases: `.ds-avatar`, `--sm|md|lg|xl`, `--rounded`, `__image`, `__initials`, ' +
          '`__status--online|busy|offline`, y `.ds-avatar-group` para apilar.',
      },
    },
  },
  argTypes: {
    type: {
      control: { type: 'inline-radio' },
      options: ['initials', 'image'],
      description: 'Contenido del avatar: iniciales de texto o imagen',
    },
    initials: {
      control: 'text',
      description: 'Iniciales mostradas (máx. 2 caracteres)',
    },
    name: {
      control: 'text',
      description: 'Nombre accesible (`aria-label`)',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg', 'xl'],
      description: 'Tamaño del avatar',
    },
    status: {
      control: { type: 'select' },
      options: ['none', 'online', 'busy', 'offline'],
      description: 'Indicador de presencia',
    },
    shape: {
      control: { type: 'inline-radio' },
      options: ['circle', 'rounded'],
      description: 'Forma del avatar',
    },
  },
  args: {
    type: 'initials',
    initials: 'AT',
    name: 'Ana Torres',
    size: 'md',
    status: 'online',
    shape: 'circle',
  },
  render: (args) => createAvatar(args),
};

export const Default = {};

export const ConImagen = {
  name: 'Con imagen',
  args: {
    type: 'image',
    size: 'lg',
    status: 'busy',
  },
};

export const Redondeado = {
  args: {
    shape: 'rounded',
    size: 'lg',
    status: 'offline',
  },
};

export const Tamanos = {
  name: 'Tamaños',
  parameters: { controls: { disable: true } },
  render: (args) =>
    row(['sm', 'md', 'lg', 'xl'].map((size) => createAvatar({ ...args, size }))),
};

export const Estados = {
  parameters: { controls: { disable: true } },
  render: (args) =>
    row(
      ['online', 'busy', 'offline'].map((status) =>
        createAvatar({ ...args, size: 'lg', status })
      )
    ),
};

export const Grupo = {
  parameters: { controls: { disable: true } },
  render: () => {
    const group = document.createElement('div');
    group.className = 'ds-avatar-group';
    [
      { initials: 'AT', name: 'Ana Torres' },
      { initials: 'LR', name: 'Luis Ramos' },
      { type: 'image', initials: 'MC', name: 'María Castro' },
      { initials: '+3', name: '3 personas más' },
    ].forEach((person) => {
      group.appendChild(
        createAvatar({ type: 'initials', size: 'md', status: 'none', shape: 'circle', ...person })
      );
    });
    return group;
  },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = document.createElement('div');
    stack.style.display = 'flex';
    stack.style.flexDirection = 'column';
    stack.style.gap = '1.25rem';

    const sizesRow = row(
      ['sm', 'md', 'lg', 'xl'].map((size) =>
        createAvatar({
          type: 'initials',
          initials: 'AT',
          name: `Tamaño ${size}`,
          size,
          status: 'none',
          shape: 'circle',
        })
      )
    );

    const statusesRow = row(
      ['online', 'busy', 'offline', 'none'].map((status) =>
        createAvatar({
          type: 'initials',
          initials: 'LR',
          name: `Estado ${status}`,
          size: 'lg',
          status,
          shape: 'circle',
        })
      )
    );

    const shapesRow = row([
      createAvatar({ type: 'initials', initials: 'MC', name: 'Iniciales círculo', size: 'lg', status: 'online', shape: 'circle' }),
      createAvatar({ type: 'initials', initials: 'MC', name: 'Iniciales redondeado', size: 'lg', status: 'online', shape: 'rounded' }),
      createAvatar({ type: 'image', initials: 'MC', name: 'Imagen círculo', size: 'lg', status: 'busy', shape: 'circle' }),
      createAvatar({ type: 'image', initials: 'MC', name: 'Imagen redondeado', size: 'lg', status: 'offline', shape: 'rounded' }),
    ]);

    const group = document.createElement('div');
    group.className = 'ds-avatar-group';
    [
      { initials: 'AT', name: 'Ana Torres' },
      { initials: 'LR', name: 'Luis Ramos' },
      { type: 'image', initials: 'MC', name: 'María Castro' },
      { initials: '+3', name: '3 personas más' },
    ].forEach((person) => {
      group.appendChild(
        createAvatar({ type: 'initials', size: 'md', status: 'none', shape: 'circle', ...person })
      );
    });

    stack.append(sizesRow, statusesRow, shapesRow, group);
    return stack;
  },
};
