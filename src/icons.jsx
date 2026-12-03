const iconImages = [
  { name: 'logout', paths: ['M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4', 'm16 17 5-5-5-5', 'M21 12H9'] },
  { name: 'eye', paths: ['M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z', 'M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'] },
  { name: 'eye-off', paths: ['M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a19.9 19.9 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a19.9 19.9 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24', 'M1 1l22 22'] },
  { name: 'refresh', paths: ['M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67'] },
];

export function Icon({ name }) {
  const image = iconImages.find(image => image.name === name);

  return <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor"
    strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    {image.paths.map(path => <path key={path} d={path} />)}
  </svg>;
}

export const inboxIcons = { deadline: '⏰', class: '🎥', msg: '✉', default: '🔔' };
