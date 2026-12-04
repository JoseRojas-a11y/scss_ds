const users = [
  { name: 'Ana Torres', role: 'Administradora', status: 'Activo', lastSeen: 'Hoy, 09:30' },
  { name: 'Luis García', role: 'Diseñador', status: 'Activo', lastSeen: 'Ayer, 18:15' },
  { name: 'María López', role: 'Desarrolladora', status: 'En pausa', lastSeen: 'Lun, 14:05' },
  { name: 'Carlos Ruiz', role: 'Analista', status: 'Inactivo', lastSeen: '12 Sep, 11:40' },
];

export default {
  title: 'Components/Table',
  tags: ['autodocs'],
  argTypes: {
    striped: { control: 'boolean', description: 'Alterna el fondo de las filas' },
    compact: { control: 'boolean', description: 'Reduce el espaciado interno' },
    hoverable: { control: 'boolean', description: 'Muestra estado hover en las filas' },
  },
  args: {
    striped: true,
    compact: false,
    hoverable: true,
  },
  render: ({ striped, compact, hoverable }) => {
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
    users.forEach((user) => {
      const row = document.createElement('tr');
      [user.name, user.role, user.status, user.lastSeen].forEach((value) => {
        const td = document.createElement('td');
        td.textContent = value;
        row.appendChild(td);
      });
      tbody.appendChild(row);
    });

    table.append(thead, tbody);
    container.appendChild(table);
    return container;
  },
};

export const Default = {};

export const Compact = {
  args: { compact: true },
};

export const NonStriped = {
  args: { striped: false },
};
