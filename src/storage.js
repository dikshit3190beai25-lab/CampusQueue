import { useEffect, useState } from 'react';

export function read(key, fallback, storage = localStorage) {
  try {
    return JSON.parse(storage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

export function useStoredState(key, fallback, text = false) {
  const [value, setValue] = useState(() =>
    text ? localStorage.getItem(key) ?? fallback : read(key, fallback)
  );

  useEffect(() => {
    localStorage.setItem(key, text ? value : JSON.stringify(value));
  }, [key, value, text]);

  return [value, setValue];
}

export function newId() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
}

export function updateItem(setItems, id, changes) {
  setItems(items => items.map(item => item.id === id ? { ...item, ...changes } : item));
}

export function removeItem(setItems, id) {
  setItems(items => items.filter(item => item.id !== id));
}

export function download(filename, content, type = 'text/plain') {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function webUrl(value) {
  try {
    const url = new URL(value);
    return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
  } catch {
    return '';
  }
}
