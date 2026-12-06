// Lava Letters — input. One small translator between the player's hands
// and the game: physical keyboard events and clicks on the on-screen
// keys both become the same four actions (letter, submit, delete, hint).

export const ACTION_LETTER = 'letter';
export const ACTION_SUBMIT = 'submit';
export const ACTION_DELETE = 'delete';
export const ACTION_HINT = 'hint';
export const ACTION_START = 'start';

export function keyToAction(event) {
  if (event.key === 'Enter') return { type: ACTION_SUBMIT };
  if (event.key === 'Backspace') return { type: ACTION_DELETE };
  if (event.key === '?' || (event.altKey && event.key.toLowerCase() === 'h')) return { type: ACTION_HINT };
  if (/^[a-zA-Z]$/.test(event.key)) return { type: ACTION_LETTER, letter: event.key.toLowerCase() };
  return null;
}

export function attachKeyboard(onAction) {
  const listener = (event) => {
    const action = keyToAction(event);
    if (!action) return;
    if (action.type === ACTION_LETTER || action.type === ACTION_SUBMIT || action.type === ACTION_DELETE) {
      event.preventDefault();
    }
    onAction(action);
  };
  document.addEventListener('keydown', listener);
  return () => document.removeEventListener('keydown', listener);
}
