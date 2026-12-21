// Respect native controls, text entry and navigation outside a game.
export function shouldHandleGameKey(event, gameSelector) {
    if (event.defaultPrevented || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return false;
    const target = event.target;
    if (!target || typeof target.closest !== 'function') return true;
    if (target.closest('input, textarea, select, [contenteditable="true"]')) return false;
    const control = target.closest('button, a, [role="button"], [tabindex]');
    if (control && !control.closest(gameSelector)) return false;
    if (control?.matches('button, a, [role="button"]') && ['Enter', ' '].includes(event.key)) return false;
    return true;
}
