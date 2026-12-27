// Compact top-left killfeed with CS2-style custom SVG weapon silhouettes & modifier icons.
// Single feathered wing fused directly onto the left side of the weapon icon for airborne kills.
const AIR_WING_SVG = `<svg viewBox="0 0 22 18" aria-label="В прыжке"><path d="M1.2 1.8C5.2 4.5 9.8 5.8 18.8 5.6c1.5 0 2.3.9 2.1 2.2-.3 1.9-1.8 3.6-2.8 5.5-.4.8-.2 1.7.7 2.5h-5.6c-1.8 0-3-.8-3.4-2.1 1.6-.2 2.9-.7 3.8-1.3-2.6.4-5.4.1-7.4-1.4 1.8-.1 3.3-.5 4.4-1.1-3-.1-5.8-1.1-7.8-3.4 1.9.3 3.6.3 5 .1C4.5 5.4 2.4 3.9 1.2 1.8Z" fill="#eef6fc"/></svg>`;

const MOD_ICONS = {
  noscope: {
    title: 'Без прицела',
    svg: `<svg viewBox="0 0 22 20" aria-label="Без прицела"><circle cx="11" cy="10" r="7.4" fill="none" stroke="#e6eff6" stroke-width="1.9"/><path d="M11 2.6v4.6M11 12.8v4.6M3.6 10h4.6M13.8 10h4.6" stroke="#e6eff6" stroke-width="1.6" stroke-linecap="round"/><path d="M3.2 2.6 18.8 17.4" stroke="#ffffff" stroke-width="2.9" stroke-linecap="round"/></svg>`,
  },
  smoke: {
    title: 'Через дым',
    svg: `<svg viewBox="0 0 26 20" aria-label="Через дым"><path d="M5.2 15.8h9.2a3.3 3.3 0 0 0 .5-6.55 4.3 4.3 0 0 0-7.7-2.25A3.4 3.4 0 0 0 5.2 15.8Z" fill="#b4bec7"/><path d="M6.6 13.2c1.4-.3 2.5-1.1 3.2-2.2" fill="none" stroke="#535d66" stroke-width="1.1" stroke-linecap="round"/><rect x="11.5" y="7.5" width="7.8" height="2.4" rx="1.1" fill="#ffffff"/><path d="m19.8 8.7 3.8-2.3m-3.6 2.3 4.2.1m-4 .3 3.6 2.5m-4.6-4.2 1.6-3.1m-1.6 5.6 1.5 3" stroke="#ffffff" stroke-width="1.25" stroke-linecap="round"/></svg>`,
  },
  wall: {
    title: 'Через стену',
    svg: `<svg viewBox="0 0 26 20" aria-label="Через стену"><path d="M3 3.4 12.6 1.4v17.2L3 16.6Z" fill="#eef5fb"/><ellipse cx="7.9" cy="8.4" rx="1.6" ry="2.7" fill="#131920"/><rect x="13.8" y="7.4" width="6.4" height="2.6" rx="1.1" fill="#ffffff"/><path d="m20.5 8.7 3.6-2.3m-3.4 2.3 4 .1m-3.8.3 3.4 2.4m-4.2-4 1.5-3m-1.5 5.3 1.4 2.9" stroke="#ffffff" stroke-width="1.25" stroke-linecap="round"/></svg>`,
  },
  flash: {
    title: 'Под флешкой',
    svg: `<svg viewBox="0 0 20 20" aria-label="Под флешкой"><path d="M10 1.5 12 6.8 17.5 5 13.7 9.6 18.5 12.5 12.8 13.2 13.5 18.5 10 14.5 6.5 18.5 7.2 13.2 1.5 12.5 6.3 9.6 2.5 5 8 6.8Z" fill="#fff275"/><circle cx="10" cy="10" r="2.6" fill="#ffffff"/></svg>`,
  },
  head: {
    title: 'В голову',
    svg: `<svg viewBox="0 0 26 20" aria-label="В голову"><path d="M4.2 17.4c.2-2.2.3-4.2-.4-6.4-.8-2.6-.1-6 2.4-7.6 2.4-1.5 6.1-1.3 8 1.2.8 1.1 1.1 2.2 1.1 3.3l1.3 2.1c.2.4 0 .9-.5 1l-.9.2.2 1.3c.1.6-.2 1.1-.7 1.3l.1.9c-.1 1-.9 1.6-2 1.6h-1.8v1.5H4.2Z" fill="#eef5fb"/><circle cx="7.4" cy="7.4" r="2.2" fill="#131920"/><ellipse cx="12.2" cy="10.4" rx="1.35" ry=".9" fill="#131920"/><path d="M12.3 13.8h2.1" stroke="#131920" stroke-width="1.35" stroke-linecap="round"/><rect x="13.6" y="6.3" width="6.4" height="2.4" rx="1" fill="#ffffff"/><path d="m20.3 7.5 3.6-2.3m-3.4 2.3 4 .1m-3.8.3 3.4 2.4m-4.2-4 1.5-3m-1.5 5.3 1.4 2.9" stroke="#ffffff" stroke-width="1.25" stroke-linecap="round"/></svg>`,
  },
};

const WEAPON_ICONS = {
  GLOCK: `<svg viewBox="0 0 34 18"><path d="M7 5h19v4h-8l-1 2h-3l-2 5H8l2-7H7z" fill="#e6f1fa"/></svg>`,
  'АК-47': `<svg viewBox="0 0 40 18"><path d="M2 7h6l2-2h14v2h13v2H25l-1 2h-4l2 5h-3l-3-5h-4l-1 4H8l1-4H2z" fill="#e6f1fa"/></svg>`,
  'SR-1': `<svg viewBox="0 0 44 18"><path d="M1 8h8l2-2h12v1h19v2H24l-2 2h-6l-1 4h-3l1-4H9l-4 3H1z" fill="#e6f1fa"/><rect x="13" y="2.5" width="9" height="2.4" rx="1" fill="#9ed8ff"/></svg>`,
  'ДУАЛ': `<svg viewBox="0 0 36 18"><path d="M3 4h13v3H9l-1 4H5l1-4H3z" fill="#e6f1fa"/><path d="M19 7h14v3h-7l-1 4h-3l1-4h-4z" fill="#bfe6ff"/></svg>`,
  'SG-8': `<svg viewBox="0 0 40 18"><path d="M2 8l6-2h29v2.4H26v2.2h-9v-1.2h-6l-6 4H2z" fill="#e6f1fa"/><rect x="18" y="9" width="9" height="2.5" rx=".7" fill="#7ee8e8"/></svg>`,
  'ВИХРЬ-35': `<svg viewBox="0 0 36 18"><path d="M4 6h22v2h7v2h-7l-2 2h-4v5h-3v-5h-5l-1 4H8l1-4H4z" fill="#e6f1fa"/></svg>`,
  'ОПЛОТ-20': `<svg viewBox="0 0 42 18"><path d="M2 7h8l2-2h14v1.5h13v2.2H26l-2 2h-5l-1 4h-3l1-4h-5l-4 3H2z" fill="#e6f1fa"/><rect x="15" y="2.8" width="6" height="2" rx=".7" fill="#6ff0bf"/></svg>`,
  'ТАЙФУН': `<svg viewBox="0 0 42 18"><path d="M2 6h9l2-2h15v2h12v2.4H28l-2 1.6h-3v5h-6v-5h-6l-1 4H7l1-4H2z" fill="#e6f1fa"/><rect x="17" y="10" width="6" height="5" rx=".6" fill="#c7e88c"/></svg>`,
  'НОЖ': `<svg viewBox="0 0 34 18"><path d="M4 11h8v-2H4z" fill="#9eb5c7"/><rect x="12" y="6.5" width="2.2" height="7" rx=".6" fill="#e6f1fa"/><path d="M14.2 8h11l5 2.2-5 1.8h-11z" fill="#e6f1fa"/></svg>`,
  'PP-BIZON': `<svg viewBox="0 0 38 18"><path d="M3 6h23v1.5h9v2h-9l-2 1.5H12l-1 4H8l1-4H3z" fill="#e6f1fa"/><rect x="15" y="10.2" width="12" height="3.2" rx="1.5" fill="#7be8d8"/></svg>`,
  'M4-S': `<svg viewBox="0 0 42 18"><path d="M2 7h8l2-2h12v1.6h5v2.4h-5l-2 1.6h-4l1 4.4h-3l-1-4.4h-4l-1 3.8H8l1-3.8H2z" fill="#e6f1fa"/><rect x="29" y="6" width="11" height="3.2" rx="1" fill="#ff9ed2"/></svg>`,
  'БИТА': `<svg viewBox="0 0 38 18"><path d="M4 13.5 13 9.8l18-6.8a2.2 2.2 0 0 1 2 3.8L15 12.2 5.5 15.5a1.2 1.2 0 0 1-1.5-2Z" fill="#d8a8ff"/></svg>`,
  'РЕВОЛЬВЕР': `<svg viewBox="0 0 36 18"><path d="M7 14l2-5h3V5h6v1h13v2.5H19v2h-5l-2 4.5H7z" fill="#e6f1fa"/><circle cx="15.5" cy="7.8" r="2.2" fill="#ff8e5c"/></svg>`,
  'DESERT EAGLE': `<svg viewBox="0 0 38 18" aria-label="Desert Eagle"><path d="M6 15.2l2.2-6.2H5.5V4.4h25.5l1.6 1.5v2.4H18.4l-1.3 2h-3.4l-2.1 4.9H6z" fill="#e2edf8"/><rect x="14.5" y="5.2" width="16" height="1.5" rx=".5" fill="#94a3b8"/><path d="M8.5 14.8l1.6-4.5h3.2l-1.7 4.5z" fill="#334155"/></svg>`,
  'ПОСОХ': `<svg viewBox="0 0 40 18" aria-label="Посох Некроманта"><rect x="3" y="8" width="24" height="2.4" rx="1" fill="#d8e6f2"/><path d="M27 5.2c3-.8 6.2.5 7.4 3.8-1.2 3.3-4.4 4.6-7.4 3.8l2-2.2h2.2l-2-3.2Z" fill="#b7f4dc"/><circle cx="33.5" cy="9.2" r="3.4" fill="#ff7426"/><circle cx="33.5" cy="9.2" r="1.6" fill="#fff0a6"/></svg>`,
  'ПОСОХ ЛЬДА': `<svg viewBox="0 0 42 18" aria-label="Ледяной посох АйсМага"><rect x="3" y="7.9" width="24" height="2.4" rx="1" fill="#9fd8f5"/><path d="M25 6.4 30 4l2 2.4-2.5 1.3M25 11.6 30 14l2-2.4-2.5-1.3" fill="#6ce8ff"/><polygon points="34,4.2 38.6,9 34,13.8 29.4,9" fill="#38d9ff"/><polygon points="34,6.4 36.4,9 34,11.6 31.6,9" fill="#eefcff"/></svg>`,
  'СНЕЖНАЯ СФЕРА': `<svg viewBox="0 0 42 18" aria-label="Ледяной посох АйсМага"><rect x="3" y="7.9" width="24" height="2.4" rx="1" fill="#9fd8f5"/><path d="M25 6.4 30 4l2 2.4-2.5 1.3M25 11.6 30 14l2-2.4-2.5-1.3" fill="#6ce8ff"/><polygon points="34,4.2 38.6,9 34,13.8 29.4,9" fill="#38d9ff"/><polygon points="34,6.4 36.4,9 34,11.6 31.6,9" fill="#eefcff"/></svg>`,
  'ГРАД СНЕЖКОВ': `<svg viewBox="0 0 34 18" aria-label="Град снежков"><circle cx="10" cy="6.5" r="3.2" fill="#7ae8ff"/><circle cx="19" cy="11.8" r="3.4" fill="#38d9ff"/><circle cx="26.5" cy="6.2" r="3.8" fill="#d9f8ff"/><path d="M3 6.5h4M11 11.8h4M18 6.2h4" stroke="#9ef4ff" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  'ГИГАНТСКИЙ СНЕЖОК': `<svg viewBox="0 0 26 18" aria-label="Гигантский снежок"><circle cx="13" cy="9" r="6.8" fill="#38d9ff"/><circle cx="13" cy="9" r="4.4" fill="#d9f8ff"/><path d="M13 2.8v12.4M7.6 5.9l10.8 6.2M18.4 5.9 7.6 12.1" stroke="#ffffff" stroke-width="1.2" stroke-linecap="round"/></svg>`,
  'ДИНАМИТ': `<svg viewBox="0 0 26 18" aria-label="Динамит"><rect x="4" y="6" width="13" height="3.2" rx="1" fill="#ef4444"/><rect x="4" y="9.8" width="13" height="3.2" rx="1" fill="#dc2626"/><rect x="8.5" y="5.6" width="2.2" height="7.8" fill="#1e293b"/><rect x="13" y="5.6" width="2.2" height="7.8" fill="#1e293b"/><path d="M17 7.6c2.2 0 3-1.6 4.2-2.4" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/><path d="m21.8 4.4 2-1.8m-1.8 2.2 2.6.2m-2.4.5 1.8 2" stroke="#ff9f1c" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  'БОЧКА ДИНОДЕДА': `<svg viewBox="0 0 24 18" aria-label="Бочка ДиноДеда"><rect x="5" y="3.5" width="12" height="12" rx="2.5" fill="#dc2626"/><rect x="4.5" y="6" width="13" height="1.8" fill="#334155"/><rect x="4.5" y="11.2" width="13" height="1.8" fill="#334155"/><rect x="5" y="8" width="12" height="3" fill="#facc15"/><path d="M17 4.2c1.8-.4 2.6-1.2 3.4-2.2" fill="none" stroke="#fde68a" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  'ДИНАМИТ В РУКИ': `<svg viewBox="0 0 26 18" aria-label="Динамит в руки"><rect x="4" y="5.5" width="13" height="7.4" rx="1.4" fill="#ef4444"/><rect x="9.5" y="5.2" width="2.4" height="8" fill="#1e293b"/><path d="M17 8.5c2 0 3-1.5 4.2-2.8" fill="none" stroke="#fde68a" stroke-width="1.5" stroke-linecap="round"/><circle cx="22.4" cy="5" r="2.1" fill="#fde047"/></svg>`,
  'ЖВАЧКА': `<svg viewBox="0 0 22 18"><circle cx="11" cy="9" r="6.8" fill="#ff66cc"/><circle cx="8.8" cy="6.8" r="2" fill="#ffd9f2" opacity=".9"/></svg>`,
  'ДЫМ. СТЕНА': `<svg viewBox="0 0 26 18" aria-label="Дымовая стена"><rect x="3" y="4" width="20" height="10" rx="3" fill="#67dbc8" opacity=".88"/><path d="M5 9h16" stroke="#e8fffb" stroke-width="2" stroke-dasharray="3 2" stroke-linecap="round"/></svg>`,
  'МОЛОТОВ': `<svg viewBox="0 0 22 20" aria-label="Огонь"><path d="M11.6 1.2c.6 3-1.4 4.8-1.4 6.8 0 1.2.9 2.1 2 2.1 1.3 0 2.2-1.1 2.2-2.6 0-.7-.1-1.3-.4-1.9 2.7 1.4 4.4 4.1 4.4 6.9 0 3.7-3 6.5-7.1 6.5-4.2 0-7.3-2.9-7.3-6.8 0-3.1 1.8-5.7 4.4-7.6-.2 1.2.1 2.2.8 2.9-.5-2.5.4-4.7 2.4-6.3Z" fill="#ff6e24"/><path d="M11.1 8.4c1.9 1.6 3.1 3.4 3.1 5.3 0 2-1.4 3.4-3.3 3.4-2 0-3.4-1.5-3.4-3.5 0-1.6.9-3.1 2.3-4.1-.1.9.3 1.5.9 1.9-.2-1.1 0-2.1.4-3Z" fill="#ffe066"/></svg>`,
  'ТУРЕЛЬ': `<svg viewBox="0 0 34 18" aria-label="Турель"><rect x="6" y="3.5" width="13" height="6.8" rx="1.4" fill="#f4c266"/><rect x="7.5" y="2" width="10" height="1.8" rx=".6" fill="#cfe0ec"/><rect x="19" y="4.8" width="10" height="1.5" rx=".5" fill="#e6f1fa"/><rect x="19" y="7.4" width="10" height="1.5" rx=".5" fill="#e6f1fa"/><circle cx="16.2" cy="6.9" r="1.3" fill="#fff5b8"/><rect x="10.5" y="10.3" width="4" height="2.2" fill="#b7c9d9"/><path d="M12.5 12.2 6.8 16.8m5.7-4.6 5.7 4.6m-5.7-4.6v4.6" stroke="#dce8f2" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  'СТАНЦИЯ': `<svg viewBox="0 0 26 18" aria-label="Станция Инженера"><path d="M7 16h12l-2-5H9Z" fill="#f4c266"/><rect x="11.5" y="5" width="3" height="6" fill="#dce8f2"/><circle cx="13" cy="4.2" r="2.2" fill="#38e8ff"/><path d="M7.5 6.8a6.8 6.8 0 0 1 0-4.8M18.5 2a6.8 6.8 0 0 1 0 4.8" fill="none" stroke="#38e8ff" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  'ЛУК ЭХО': `<svg viewBox="0 0 38 18" aria-label="Лазерный лук Эхо"><path d="M12 2.5C7 5.5 7 12.5 12 15.5" fill="none" stroke="#c8ff57" stroke-width="2.2" stroke-linecap="round"/><line x1="12" y1="3" x2="12" y2="15" stroke="#e8ffd1" stroke-width="1"/><rect x="6" y="7.8" width="24" height="2.4" rx="1" fill="#f0ffd1"/><path d="M29 5.5 36 9l-7 3.5Z" fill="#c8ff57"/></svg>`,
  'ГРАНАТА': `<svg viewBox="0 0 24 18" aria-label="Осколочная граната"><ellipse cx="12" cy="11" rx="5.2" ry="5.8" fill="#6b8e6b"/><rect x="7" y="10" width="10" height="2" fill="#ef4444"/><rect x="10.2" y="3.2" width="3.6" height="2.6" rx=".6" fill="#cbd5e1"/><path d="M14 4.2h3.5v4.5" fill="none" stroke="#cbd5e1" stroke-width="1.4" stroke-linecap="round"/><circle cx="8.4" cy="4.5" r="1.4" fill="none" stroke="#e2e8f0" stroke-width="1.2"/></svg>`,
  'АВТОМАТ': `<svg viewBox="0 0 38 18"><path d="M2 7h7l2-2h14v2h10v2H25l-2 2h-4l1 4h-3l-2-4h-4l-1 4H7l1-4H2z" fill="#e6f1fa"/></svg>`,
  'РАЗРЯД': `<svg viewBox="0 0 22 18"><path d="M13 1 5 10h5l-1 7 8-9h-5z" fill="#ffe066"/></svg>`,
  'КУЛАКИ': `<svg viewBox="0 0 30 18" aria-label="Железные кулаки"><rect x="4" y="4.5" width="14" height="9" rx="2.4" fill="#3a527a" stroke="#d4a253" stroke-width="1.6"/><rect x="17" y="4.5" width="3.2" height="2.4" rx=".6" fill="#cfd8e3"/><rect x="17" y="7.8" width="3.6" height="2.4" rx=".6" fill="#cfd8e3"/><rect x="17" y="11.1" width="3.2" height="2.4" rx=".6" fill="#cfd8e3"/><circle cx="10.5" cy="9" r="2.2" fill="#52e8ff"/><line x1="13" y1="9" x2="16.5" y2="9" stroke="#eefcff" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  'КРЮК ТЕСАКА': `<svg viewBox="0 0 34 18" aria-label="Железный крюк Тесака"><line x1="2" y1="9" x2="21" y2="9" stroke="#cbd5e1" stroke-width="2" stroke-dasharray="3.2 1.8"/><path d="M20 4.5 29 9l-9 4.5 2.5-4.5Z" fill="#d4a253"/><circle cx="24" cy="9" r="1.7" fill="#52e8ff"/></svg>`,
  'ПРЫЖОК ТЕСАКА': `<svg viewBox="0 0 30 18" aria-label="Мощный прыжок Тесака"><ellipse cx="15" cy="14" rx="11" ry="2.6" fill="none" stroke="#5be823" stroke-width="1.8"/><path d="M15 2.2 18.8 8h-2.5v4.5h-2.6V8h-2.5Z" fill="#ffe055"/></svg>`,
  'ПАДЕНИЕ': `<svg viewBox="0 0 24 18" aria-label="Падение"><path d="M12 2v10m-4.2-3.5L12 13l4.2-4.5" fill="none" stroke="#ff7a59" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><line x1="4" y1="15.5" x2="20" y2="15.5" stroke="#e2e8f0" stroke-width="1.8" stroke-linecap="round"/></svg>`,
  'ПОСОХ АЛХИМИКА': `<svg viewBox="0 0 42 18" aria-label="Посох Алхимика"><rect x="3" y="7.8" width="23" height="2.6" rx="1.1" fill="#b82448"/><rect x="14" y="8.2" width="6" height="1.8" rx=".7" fill="#32f56b"/><rect x="25.5" y="6.2" width="3" height="5.6" rx="1" fill="#8f75c9"/><path d="M28.5 9c1.8-3.8 5.2-5 9.5-3.2 1.8.8 2.2 2.2 2.2 3.2s-.4 2.4-2.2 3.2c-4.3 1.8-7.7.6-9.5-3.2Z" fill="#2ee86c"/><ellipse cx="34.5" cy="9" rx="2.6" ry="1.6" fill="#d2ff9e"/></svg>`,
  'ЗЕЛЁНЫЙ СМОГ': `<svg viewBox="0 0 30 18" aria-label="Зелёная стена смога"><path d="M3 14c3-5 6-9 10-7 3 1.5 5-4 9-3 3 .8 5 4 5 10Z" fill="#22d66b" opacity=".92"/><path d="M6 12c2.5-3 5-5 8-3.5 2.5 1.2 4-2.5 7-2" fill="none" stroke="#b8ff9c" stroke-width="1.5" stroke-linecap="round"/></svg>`,
  'ЗЕЛЬЕ АЛХИМИКА': `<svg viewBox="0 0 24 18" aria-label="Зелье Алхимика"><rect x="9.5" y="2" width="5" height="2.2" rx=".7" fill="#b9834c"/><rect x="10.2" y="4.2" width="3.6" height="2.6" fill="#d8f2ff"/><circle cx="12" cy="11.2" r="5.2" fill="#2ee8ff"/><circle cx="10.4" cy="9.6" r="1.5" fill="#e6fcff" opacity=".9"/></svg>`,
  'ЛОПАТА': `<svg viewBox="0 0 40 18" aria-label="Лопата Мортиса"><rect x="6" y="7.8" width="20" height="2.4" rx="1" fill="#8c4b1f"/><circle cx="5.5" cy="12" r="2.6" fill="#ffcc28"/><path d="M26 5.2h6.5L38 9l-5.5 3.8H26z" fill="#8fa4bf"/></svg>`,
  'РЫВОК МОРТИСА': `<svg viewBox="0 0 40 18" aria-label="Рывок Мортиса"><rect x="4" y="7.8" width="22" height="2.4" rx="1" fill="#c026d3"/><path d="M26 4.5h6.5L39 9l-6.5 4.5H26z" fill="#e879f9"/></svg>`,
  'ЛЕТУЧИЕ МЫШИ': `<svg viewBox="0 0 32 18" aria-label="Рой летучих мышей"><path d="M4 9c3-4 6-4 9-1 1-1.5 5-1.5 6 0 3-3 6-3 9 1-4 1-6 3-7 5-2-2-4-2-5-1-1-1-3-1-5 1-1-2-3-4-7-5Z" fill="#d946ef"/></svg>`,
  'ВРАЩЕНИЕ ЛОПАТОЙ': `<svg viewBox="0 0 28 18" aria-label="Вращение лопатой"><circle cx="14" cy="9" r="6.8" fill="none" stroke="#d946ef" stroke-width="2.2" stroke-dasharray="16 5"/><circle cx="14" cy="9" r="2.2" fill="#ffcc28"/></svg>`,
  'ШОРТИ': `<svg viewBox="0 0 34 18" aria-label="Шорти"><path d="M4 13l4-4h20v2.4H14l-2 1.6H9l-3 3z" fill="#e6f1fa"/><rect x="13" y="6.2" width="15" height="2.4" rx=".6" fill="#9fb2c7"/><rect x="11" y="10.8" width="7" height="2.2" rx=".5" fill="#b46b38"/></svg>`,
  'ДВОЙНЫЕ ДРОБОВИКИ': `<svg viewBox="0 0 38 18" aria-label="Двойные дробовики Бочонка"><rect x="3" y="4" width="14" height="3.2" rx=".8" fill="#9fb2c7"/><rect x="4" y="7.2" width="6" height="4" rx=".8" fill="#c85a1c"/><rect x="20" y="7" width="15" height="3.2" rx=".8" fill="#b0c4de"/><rect x="21" y="10.2" width="6" height="4" rx=".8" fill="#c85a1c"/></svg>`,
  'БОЧОНОК-ТАРАН': `<svg viewBox="0 0 28 18" aria-label="Бочонок-таран"><rect x="5" y="3" width="18" height="12" rx="4" fill="#c85a1c"/><rect x="4.5" y="7" width="19" height="4" fill="#b0bccd"/><path d="M12 6.5l4 5m0-5l-4 5" stroke="#1e293b" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  'СИНИЙ СМОГ': `<svg viewBox="0 0 28 18" aria-label="Синий смог Рейна"><path d="M5 14.5h15a3.8 3.8 0 0 0 .4-7.5 4.8 4.8 0 0 0-8.8-2.3A3.9 3.9 0 0 0 5 14.5Z" fill="#2a7fff"/><path d="M12.5 5.8 9.8 10h2.5l-.8 3.6 3.5-4.8h-2.5Z" fill="#d9f0ff"/></svg>`,
  'ПИЛЮЛЯ ПУЛЬСА': `<svg viewBox="0 0 28 18" aria-label="Пилюля Пульса"><rect x="4" y="5.5" width="20" height="7" rx="3.5" fill="#eefcf7"/><path d="M14 5.5h6.5a3.5 3.5 0 0 1 0 7H14Z" fill="#4de0a8"/></svg>`,
  'ЛАЗЕР НЕОН': `<svg viewBox="0 0 36 18" aria-label="Лазер Неон"><rect x="3" y="6.8" width="11" height="4.4" rx="1.6" fill="#20d5d3"/><rect x="14" y="7.8" width="19" height="2.4" rx="1.2" fill="#aafcff"/><path d="M29 5 35 9l-6 4Z" fill="#38f8ff"/></svg>`,
  'ШОКОВАЯ СТРЕЛА': `<svg viewBox="0 0 36 18" aria-label="Шоковая стрела Эхо"><line x1="3" y1="9" x2="26" y2="9" stroke="#78e8ff" stroke-width="2.2" stroke-linecap="round"/><path d="M24 5.2 33 9l-9 3.8Z" fill="#38d9ff"/><path d="M13 3.5 10.5 8.5h3L11.5 14.5 17 8h-3Z" fill="#fff37a"/></svg>`,
  'МИНА ИНЖЕНЕРА': `<svg viewBox="0 0 26 18" aria-label="Мина Инженера"><ellipse cx="13" cy="13.5" rx="9" ry="3" fill="#475569"/><rect x="8" y="9.5" width="10" height="3.8" rx="1.2" fill="#f4b650"/><circle cx="13" cy="8.5" r="2.1" fill="#ff3b4f"/><path d="M13 2.5v3M8.5 4.5l2 2M17.5 4.5l-2 2" stroke="#ff9a3c" stroke-width="1.4" stroke-linecap="round"/></svg>`,
  'USP-S': `<svg viewBox="0 0 38 18" aria-label="USP-S"><path d="M4 6h16v3.6h-6l-1 1.6h-2.5L9 15.5H6l1.5-6H4z" fill="#e6f1fa"/><rect x="20" y="6.3" width="14" height="3" rx="1" fill="#b7c9db"/></svg>`,
  'БЛАСТЕР': `<svg viewBox="0 0 40 18" aria-label="Игрушечный бластер"><circle cx="17" cy="4.8" r="3.4" fill="#d9f6ff" opacity=".82"/><circle cx="15.8" cy="5.2" r="1.1" fill="#ffe033"/><circle cx="18.2" cy="5.0" r="1.1" fill="#ff4d94"/><circle cx="17.0" cy="3.5" r="1.0" fill="#5eff6b"/><rect x="6" y="7" width="21" height="4.6" rx="1.6" fill="#1cb5ff"/><rect x="9" y="8.6" width="14" height="1.4" rx=".6" fill="#52f25b"/><rect x="27" y="7.5" width="6" height="3.6" rx="1" fill="#153966"/><path d="M32.5 6.8h4.5v5h-4.5z" fill="#ff6b1a"/><path d="M9 11.4h4.2l-1.5 4.8H8z" fill="#ffd22b"/><rect x="20" y="11.2" width="6.5" height="2.4" rx=".8" fill="#ff6b1a"/></svg>`,
  'БУЛЬДОГ': `<svg viewBox="0 0 42 18" aria-label="Бульдог"><path d="M2 6h12l2-1.5h15v2h9v2.2h-9l-1 1.8h-9l-1 4.5h-3l1-4.5h-4l-1.5 4.5H7.5L9 10.5H2z" fill="#cbd5e1"/><rect x="11" y="7.2" width="14" height="1.8" rx=".6" fill="#22d3ee"/><rect x="20" y="5.5" width="9" height="1.6" rx=".5" fill="#b8a35c"/><rect x="7" y="10.5" width="4" height="4.5" rx=".7" fill="#38bdf8"/></svg>`,
  'КОЛОДА КАРТ': `<svg viewBox="0 0 42 18" aria-label="Колода карт"><rect x="8" y="3" width="9" height="12" rx="1.4" transform="rotate(-14 12.5 9)" fill="#fef2f8" stroke="#f4259c" stroke-width="1.3"/><rect x="16.5" y="2.5" width="9" height="12" rx="1.4" fill="#f4259c" stroke="#fef2f8" stroke-width="1.3"/><circle cx="21" cy="8.5" r="2.2" fill="none" stroke="#fff" stroke-width="1.2"/><rect x="25" y="3" width="9" height="12" rx="1.4" transform="rotate(14 29.5 9)" fill="#fef2f8" stroke="#f4259c" stroke-width="1.3"/></svg>`,
  'РАКЕТНИЦА': `<svg viewBox="0 0 42 18" aria-label="Ракетница Брока"><rect x="4" y="4.2" width="26" height="8.2" rx="1.8" fill="#cbd5e1"/><rect x="29.5" y="4.8" width="6.5" height="3.2" rx="1.2" fill="#e62946"/><rect x="29.5" y="8.6" width="6.5" height="3.2" rx="1.2" fill="#e62946"/><rect x="9" y="6.2" width="14" height="4.2" rx="1" fill="#2c5ce0"/><path d="M12 12.4h5.2l-1.4 4.2h-4z" fill="#e62946"/></svg>`,
  'МЕГАРАКЕТА': `<svg viewBox="0 0 42 18" aria-label="Мегаракета Брока"><path d="M5 7h19l9 2-9 2H5z" fill="#ff7a1a"/><path d="M24 4.5 38 9l-14 4.5Z" fill="#ffe047"/><path d="M3 5l5 2v4l-5 2z" fill="#e62946"/></svg>`,
  'РАКЕТНЫЙ ДОЖДЬ': `<svg viewBox="0 0 34 18" aria-label="Ракетный дождь"><path d="M7 2 11 11 4 9Z" fill="#ff6b1a"/><path d="M18 1.5 22 10.5 15 8.5Z" fill="#ffe047"/><path d="M27 3 31 12 24 10Z" fill="#e62946"/><ellipse cx="17" cy="14.5" rx="12" ry="2.2" fill="none" stroke="#ff5232" stroke-width="1.5"/></svg>`,
  'РАКЕТНЫЙ ПРЫЖОК': `<svg viewBox="0 0 28 18" aria-label="Ракетный прыжок"><circle cx="14" cy="13.2" r="4" fill="#ff7a1a"/><path d="M14 2.2 19 8.2h-3.2V12h-3.6V8.2H9Z" fill="#ffe047"/></svg>`,
  'ОГОНЬ БРОКА': `<svg viewBox="0 0 24 18" aria-label="Огонь Брока"><ellipse cx="12" cy="14" rx="9" ry="2.5" fill="#ff6b1a"/><path d="M12 3c2 3 4 5 4 8a4 4 0 0 1-8 0c0-3 2-5 4-8Z" fill="#ffe047"/></svg>`,
};

const FALLBACK_WEAPON_SVG = `<svg viewBox="0 0 34 18"><path d="M5 7h22v3h-9l-2 5h-3l1-5H5z" fill="#e6f1fa"/></svg>`;
export function getWeaponIconSvg(name) {
  return WEAPON_ICONS[name] || FALLBACK_WEAPON_SVG;
}
const MOD_ORDER = ['noscope', 'smoke', 'wall', 'flash', 'head'];
const MAX_ROWS = 6;
const TTL_MS = 6500;

export function createKillfeed(container) {
  function push({ killer = 'ИГРОК', killerTeam = 'blue', victim = 'БОТ', victimTeam = 'red', weapon = '', mods = {} }) {
    if (!container) return;
    const row = document.createElement('div');
    row.className = 'kf-row';

    const kEl = document.createElement('span');
    kEl.className = `kf-name kf-${killerTeam}`;
    kEl.textContent = killer;
    row.appendChild(kEl);

    if (weapon || mods?.air) {
      const wrap = document.createElement('span');
      wrap.className = 'kf-weapon-wrap';
      if (mods?.air) {
        const wingEl = document.createElement('span');
        wingEl.className = 'kf-wing';
        wingEl.title = 'В прыжке';
        wingEl.innerHTML = AIR_WING_SVG;
        wrap.appendChild(wingEl);
      }
      if (weapon) {
        const wEl = document.createElement('span');
        wEl.className = 'kf-wico';
        wEl.title = weapon;
        wEl.innerHTML = WEAPON_ICONS[weapon] || FALLBACK_WEAPON_SVG;
        wrap.appendChild(wEl);
      }
      row.appendChild(wrap);
    }

    const iconsEl = document.createElement('span');
    iconsEl.className = 'kf-icons';
    let hasIcons = false;
    for (const key of MOD_ORDER) {
      if (!mods?.[key]) continue;
      hasIcons = true;
      const badge = document.createElement('span');
      badge.className = `kf-ico kf-ico-${key}`;
      badge.title = MOD_ICONS[key].title;
      badge.innerHTML = MOD_ICONS[key].svg;
      iconsEl.appendChild(badge);
    }
    if (hasIcons) row.appendChild(iconsEl);

    const vEl = document.createElement('span');
    vEl.className = `kf-name kf-${victimTeam}`;
    vEl.textContent = victim;
    row.appendChild(vEl);

    container.appendChild(row);
    while (container.children.length > MAX_ROWS) container.firstElementChild.remove();
    setTimeout(() => {
      row.classList.add('kf-out');
      setTimeout(() => row.remove(), 300);
    }, TTL_MS);
  }

  function clear() {
    if (container) container.innerHTML = '';
  }

  return { push, clear };
}
