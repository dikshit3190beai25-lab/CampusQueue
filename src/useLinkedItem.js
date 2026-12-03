import { useState } from 'react';
import { useLocation } from 'react-router-dom';

export function useLinkedItem(type) {
  const location = useLocation();
  const [dialog, setDialog] = useState(null);
  const id = new URLSearchParams(location.search).get('item');
  const active = dialog?.key === location.key ? dialog.value : id ? { id, type } : null;
  return [active, value => setDialog({ key: location.key, value })];
}
