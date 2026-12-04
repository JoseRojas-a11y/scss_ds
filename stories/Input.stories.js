const STATES = ['default', 'error', 'disabled'];

let fieldCounter = 0;

/**
 * Build a complete design-system field (label + input + helper + error).
 * @param {{ label?: string, placeholder?: string, state?: string, helperText?: string,
 *   errorMessage?: string, disabled?: boolean, value?: string }} options
 * @returns {HTMLDivElement}
 */
function createField({
  label = 'Correo electrónico',
  placeholder = 'nombre@empresa.com',
  state = 'default',
  helperText = 'Nunca compartiremos tu correo.',
  errorMessage = 'Introduce un correo válido.',
  disabled = false,
  value = '',
}) {
  fieldCounter += 1;
  const id = `ds-field-${fieldCounter}`;
  const isError = state === 'error';
  const isDisabled = disabled || state === 'disabled';

  const field = document.createElement('div');
  field.className = isError ? 'ds-field ds-field--error' : 'ds-field';

  const labelEl = document.createElement('label');
  labelEl.className = 'ds-field__label';
  labelEl.setAttribute('for', id);
  labelEl.textContent = label;

  const input = document.createElement('input');
  input.className = 'ds-field__input';
  input.id = id;
  input.type = 'text';
  input.placeholder = placeholder;
  input.value = value;
  input.autocomplete = 'off';

  if (isDisabled) {
    input.disabled = true;
  }

  if (isError) {
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-describedby', `${id}-error`);
  } else if (helperText) {
    input.setAttribute('aria-describedby', `${id}-helper`);
  }

  field.append(labelEl, input);

  if (helperText) {
    const helper = document.createElement('span');
    helper.className = 'ds-field__helper';
    helper.id = `${id}-helper`;
    helper.textContent = helperText;
    field.appendChild(helper);
  }

  if (errorMessage) {
    const error = document.createElement('span');
    error.className = 'ds-field__error';
    error.id = `${id}-error`;
    error.setAttribute('role', 'alert');
    error.textContent = errorMessage;
    field.appendChild(error);
  }

  return field;
}

function createStack() {
  const stack = document.createElement('div');
  stack.style.display = 'flex';
  stack.style.flexDirection = 'column';
  stack.style.gap = '1.5rem';
  stack.style.maxWidth = '24rem';
  return stack;
}

export default {
  title: 'Components/Input',
  tags: ['autodocs'],
  argTypes: {
    label: {
      control: 'text',
      description: 'Texto de la etiqueta asociada al input',
    },
    placeholder: {
      control: 'text',
      description: 'Texto de ayuda dentro del control',
    },
    state: {
      control: { type: 'select' },
      options: STATES,
      description: 'Estado visual del campo',
    },
    helperText: {
      control: 'text',
      description: 'Texto de ayuda bajo el control',
    },
    errorMessage: {
      control: 'text',
      description: 'Mensaje mostrado cuando el estado es error',
    },
    disabled: {
      control: 'boolean',
      description: 'Deshabilita el control',
    },
    value: {
      control: 'text',
      description: 'Valor del control',
    },
  },
  args: {
    label: 'Correo electrónico',
    placeholder: 'nombre@empresa.com',
    state: 'default',
    helperText: 'Nunca compartiremos tu correo.',
    errorMessage: 'Introduce un correo válido.',
    disabled: false,
    value: '',
  },
  render: (args) => createField(args),
};

export const Playground = {};

export const AllStates = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = createStack();

    stack.appendChild(
      createField({
        label: 'Default',
        placeholder: 'nombre@empresa.com',
        state: 'default',
        helperText: 'Texto de ayuda del estado por defecto.',
      })
    );

    stack.appendChild(
      createField({
        label: 'Focus',
        placeholder: 'nombre@empresa.com',
        state: 'default',
        helperText: 'Haz clic o tabula para ver el anillo de foco.',
        value: 'usuario@empresa.com',
      })
    );

    stack.appendChild(
      createField({
        label: 'Error',
        placeholder: 'nombre@empresa.com',
        state: 'error',
        helperText: 'Texto de ayuda del estado de error.',
        errorMessage: 'Introduce un correo válido.',
        value: 'usuario@',
      })
    );

    stack.appendChild(
      createField({
        label: 'Disabled',
        placeholder: 'nombre@empresa.com',
        state: 'disabled',
        helperText: 'Este campo está deshabilitado.',
      })
    );

    return stack;
  },
};
