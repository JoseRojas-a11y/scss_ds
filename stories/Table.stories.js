const USERS = [
  { name: 'Ana Torres', role: 'Administradora', status: 'Activo', badge: 'success', lastSeen: 'Hoy, 09:30' },
  { name: 'Luis García', role: 'Diseñador', status: 'Activo', badge: 'success', lastSeen: 'Ayer, 18:15' },
  { name: 'María López', role: 'Desarrolladora', status: 'En pausa', badge: 'warning', lastSeen: 'Lun, 14:05' },
  { name: 'Carlos Ruiz', role: 'Analista', status: 'Inactivo', badge: 'neutral', lastSeen: '12 Sep, 11:40' },
];

function createStatusBadge(label, variant, compact) {
  const badge = document.createElement('span');
  const sizeClass = compact ? 'ds-badge--sm' : 'ds-badge--md';
  badge.className = `ds-badge ds-badge--${variant} ${sizeClass} ds-badge--pill`;
  badge.textContent = label;
  return badge;
}

function createTable({ striped = true, compact = false, hoverable = true }) {
  const container = document.createElement('div');
  container.className = 'ds-table-container';

  const table = document.createElement('table');
  table.className = 'ds-table';
  if (striped) table.classList.add('ds-table--striped');
  if (compact) table.classList.add('ds-table--compact');
  if (hoverable) table.classList.add('ds-table--hoverable');

  const caption = document.createElement('caption');
  caption.textContent = 'Usuarios registrados';
  caption.style.position = 'absolute';
  caption.style.width = '1px';
  caption.style.height = '1px';
  caption.style.overflow = 'hidden';
  table.appendChild(caption);

  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  ['Usuario', 'Rol', 'Estado', 'Última actividad'].forEach((label) => {
    const th = document.createElement('th');
    th.scope = 'col';
    th.textContent = label;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);

  const tbody = document.createElement('tbody');
  USERS.forEach((user) => {
    const row = document.createElement('tr');

    const nameTd = document.createElement('td');
    nameTd.textContent = user.name;

    const roleTd = document.createElement('td');
    roleTd.textContent = user.role;

    const statusTd = document.createElement('td');
    statusTd.appendChild(createStatusBadge(user.status, user.badge, compact));

    const seenTd = document.createElement('td');
    seenTd.textContent = user.lastSeen;

    row.append(nameTd, roleTd, statusTd, seenTd);
    tbody.appendChild(row);
  });

  table.append(thead, tbody);
  container.appendChild(table);
  return container;
}

export default {
  title: 'Components/Table',
  tags: ['autodocs'],
  argTypes: {
    striped: { control: 'boolean', description: 'Alterna el fondo de las filas pares' },
    compact: { control: 'boolean', description: 'Reduce el espaciado interno y tipografía' },
    hoverable: { control: 'boolean', description: 'Muestra estado hover con indicador lateral en las filas' },
  },
  args: {
    striped: true,
    compact: false,
    hoverable: true,
  },
  render: (args) => createTable(args),
};

export const Default = {};

export const Compact = {
  args: { compact: true },
};

export const NonStriped = {
  args: { striped: false },
};

export const WithoutHover = {
  args: { hoverable: false },
};

export const AllVariants = {
  parameters: { controls: { disable: true } },
  render: () => {
    const stack = document.createElement('div');
    stack.style.display = 'flex';
    stack.style.flexDirection = 'column';
    stack.style.gap = '1.5rem';

    const variants = [
      { label: 'Default (Striped + Hoverable)', opts: { striped: true, compact: false, hoverable: true } },
      { label: 'Compact', opts: { striped: true, compact: true, hoverable: true } },
      { label: 'Non-Striped', opts: { striped: false, compact: false, hoverable: true } },
    ];

    for (const item of variants) {
      const section = document.createElement('div');
      const heading = document.createElement('p');
      heading.textContent = item.label;
      heading.style.margin = '0 0 0.5rem';
      heading.style.fontSize = '0.8rem';
      heading.style.color = 'var(--ds-text-secondary)';
      section.append(heading, createTable(item.opts));
      stack.appendChild(section);
    }

    return stack;
  },
};
