const VARIANTS = {
  neutral: { icon: 'i', title: 'Información', message: 'Tus cambios se guardan automáticamente.' },
  success: { icon: '✓', title: 'Operación exitosa', message: 'El tema se compiló y pasó WCAG AA.' },
  warning: { icon: '!', title: 'Atención', message: 'Hay tokens sin usar en el map de marca.' },
  danger: { icon: '✕', title: 'Error', message: 'El contraste es menor a 4.5:1 y el build se detuvo.' },
};

const createToast = ({ variant, title, message, dismissible }) => {
  const toast = document.createElement('div');
  toast.className = `ds-toast ds-toast--${variant}`;
  // Errors and warnings interrupt (alert); neutral and success are polite (status).
  const urgent = variant === 'danger' || variant === 'warning';
  toast.setAttribute('role', urgent ? 'alert' : 'status');
  toast.setAttribute('aria-live', urgent ? 'assertive' : 'polite');

  toast.innerHTML = `
    <span class="ds-toast__icon" aria-hidden="true">${VARIANTS[variant].icon}</span>
    <div class="ds-toast__content">
      ${title ? `<p class="ds-toast__title">${title}</p>` : ''}
      <p class="ds-toast__message">${message}</p>
    </div>
    ${dismissible ? '<button type="button" class="ds-toast__close" aria-label="Cerrar notificación">×</button>' : ''}
  `;

  toast.querySelector('.ds-toast__close')?.addEventListener('click', () => toast.remove());
  return toast;
};

/**
 * Preview stage: a positioned box that hosts a contained toast region so that
 * several stories on the docs page never overlap each other at viewport level.
 */
const createStage = (position, minHeight = '200px') => {
  const stageEl = document.createElement('div');
  stageEl.style.position = 'relative';
  stageEl.style.minHeight = minHeight;
  stageEl.style.border = '1px dashed var(--ds-border-default)';
  stageEl.style.borderRadius = 'var(--ds-radius-md)';
  stageEl.style.overflow = 'hidden';

  const region = document.createElement('div');
  region.className = `ds-toast-region ds-toast-region--contained ds-toast-region--${position}`;
  stageEl.appendChild(region);
  return { stageEl, region };
};

export default {
  title: 'Components/Toast',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Notificación compacta con borde lateral de acento, ícono, mensaje y botón de cierre. ' +
          'Las variantes se generan con un `@each` sobre un map de tokens semánticos. ' +
          'Se ubica dentro de `.ds-toast-region--top-right` o `--bottom-right` (posición `fixed`; ' +
          'el modificador `--contained` la ancla al contenedor, como en estos ejemplos). ' +
          'Accesibilidad: `role="alert"` para `warning`/`danger` y `role="status"` para el resto.',
      },
    },
  },
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: Object.keys(VARIANTS),
      description: 'Variante semántica de la notificación',
    },
    title: {
      control: 'text',
      description: 'Título opcional',
    },
    message: {
      control: 'text',
      description: 'Mensaje de la notificación',
    },
    position: {
      control: { type: 'inline-radio' },
      options: ['top-right', 'bottom-right'],
      description: 'Esquina donde aparece la región de toasts',
    },
    dismissible: {
      control: 'boolean',
      description: 'Muestra el botón de cierre',
    },
  },
  args: {
    variant: 'success',
    title: VARIANTS.success.title,
    message: VARIANTS.success.message,
    position: 'top-right',
    dismissible: true,
  },
  render: (args) => {
    const { stageEl, region } = createStage(args.position);
    region.appendChild(createToast(args));
    return stageEl;
  },
};

export const Default = {};

export const Neutral = {
  args: { variant: 'neutral', ...VARIANTS.neutral },
};

export const Warning = {
  args: { variant: 'warning', ...VARIANTS.warning },
};

export const Danger = {
  args: { variant: 'danger', ...VARIANTS.danger, position: 'bottom-right' },
};

export const TodasLasVariantes = {
  name: 'Todas las variantes',
  render: () => {
    const { stageEl, region } = createStage('top-right', '400px');
    Object.entries(VARIANTS).forEach(([variant, data]) => {
      region.appendChild(createToast({ variant, title: data.title, message: data.message, dismissible: true }));
    });
    return stageEl;
  },
};

export const Interactivo = {
  parameters: {
    docs: {
      description: {
        story: 'Pulsa un botón para lanzar un toast; se cierra solo a los 4 segundos o con la ×.',
      },
    },
  },
  render: (args) => {
    const container = document.createElement('div');
    const toolbar = document.createElement('div');
    toolbar.style.display = 'flex';
    toolbar.style.flexWrap = 'wrap';
    toolbar.style.gap = '0.5rem';
    toolbar.style.marginBottom = '0.75rem';

    const { stageEl, region } = createStage(args.position, '320px');

    Object.entries(VARIANTS).forEach(([variant, data]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `ds-demo-chip ds-demo-chip--${variant}`;
      button.textContent = `Lanzar ${variant}`;
      button.addEventListener('click', () => {
        const toast = createToast({ variant, title: data.title, message: data.message, dismissible: true });
        region.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
      });
      toolbar.appendChild(button);
    });

    container.append(toolbar, stageEl);
    return container;
  },
};
