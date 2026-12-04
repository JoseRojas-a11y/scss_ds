const VARIANTS = {
  neutral: { icon: 'i', title: 'Información', message: 'Tus cambios se guardan automáticamente.' },
  success: { icon: '✓', title: 'Operación exitosa', message: 'El tema se compiló y pasó WCAG AA.' },
  warning: { icon: '!', title: 'Atención', message: 'Hay tokens sin usar en el map de marca.' },
  danger: { icon: '✕', title: 'Error', message: 'El contraste es menor a 4.5:1 y el build se detuvo.' },
};

function createToast({ variant, title, message, dismissible, onDismiss }) {
  const toast = document.createElement('div');
  toast.className = `ds-toast ds-toast--${variant}`;
  const urgent = variant === 'danger' || variant === 'warning';
  toast.setAttribute('role', urgent ? 'alert' : 'status');
  toast.setAttribute('aria-live', urgent ? 'assertive' : 'polite');

  const icon = document.createElement('span');
  icon.className = 'ds-toast__icon';
  icon.setAttribute('aria-hidden', 'true');
  icon.textContent = VARIANTS[variant]?.icon || 'i';

  const content = document.createElement('div');
  content.className = 'ds-toast__content';

  if (title) {
    const titleEl = document.createElement('p');
    titleEl.className = 'ds-toast__title';
    titleEl.textContent = title;
    content.appendChild(titleEl);
  }

  const msgEl = document.createElement('p');
  msgEl.className = 'ds-toast__message';
  msgEl.textContent = message;
  content.appendChild(msgEl);

  toast.append(icon, content);

  if (dismissible) {
    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'ds-toast__close';
    closeBtn.setAttribute('aria-label', 'Cerrar notificación');
    closeBtn.textContent = '×';
    closeBtn.addEventListener('click', () => {
      if (onDismiss) {
        onDismiss(toast);
      } else {
        toast.remove();
      }
    });
    toast.appendChild(closeBtn);
  }

  return toast;
}

function createStage(position, minHeight = '200px') {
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
}

export default {
  title: 'Components/Toast',
  tags: ['autodocs'],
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
      control: { type: 'select' },
      options: ['top-right', 'bottom-right', 'top-left', 'bottom-left'],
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

    const mountToast = () => {
      region.innerHTML = '';
      const toast = createToast({
        ...args,
        onDismiss: () => {
          region.innerHTML = '';
          const restoreBtn = document.createElement('button');
          restoreBtn.type = 'button';
          restoreBtn.className = 'ds-button ds-button--secondary ds-button--sm';
          restoreBtn.textContent = 'Mostrar toast nuevamente';
          restoreBtn.addEventListener('click', mountToast);
          region.appendChild(restoreBtn);
        },
      });
      region.appendChild(toast);
    };

    mountToast();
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
  parameters: { controls: { disable: true } },
  render: () => {
    const { stageEl, region } = createStage('top-right', '400px');
    Object.entries(VARIANTS).forEach(([variant, data]) => {
      region.appendChild(
        createToast({ variant, title: data.title, message: data.message, dismissible: true })
      );
    });
    return stageEl;
  },
};

export const Interactivo = {
  render: (args) => {
    const container = document.createElement('div');
    const toolbar = document.createElement('div');
    toolbar.style.display = 'flex';
    toolbar.style.flexWrap = 'wrap';
    toolbar.style.gap = '0.5rem';
    toolbar.style.marginBottom = '0.75rem';

    const { stageEl, region } = createStage(args.position, '320px');
    const buttonVariantMap = {
      neutral: 'secondary',
      success: 'primary',
      warning: 'outline',
      danger: 'danger',
    };

    Object.entries(VARIANTS).forEach(([variant, data]) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `ds-button ds-button--${buttonVariantMap[variant]} ds-button--sm`;
      button.textContent = `Lanzar ${variant}`;
      button.addEventListener('click', () => {
        const toast = createToast({
          variant,
          title: data.title,
          message: data.message,
          dismissible: true,
        });
        region.appendChild(toast);
        setTimeout(() => toast.remove(), 4000);
      });
      toolbar.appendChild(button);
    });

    container.append(toolbar, stageEl);
    return container;
  },
};
