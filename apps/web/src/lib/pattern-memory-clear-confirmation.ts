export function readPatternMemoryClearButtonLabel(armed: boolean) {
  return armed ? "Confirm clear" : "Clear remembered signals"
}

export function readPatternMemoryClearHelperText(armed: boolean) {
  return armed
    ? "This stops using existing signals. Your pattern memory preference stays the same. Turn it off separately to prevent new signals."
    : "Your journal entries will stay saved. Clearing removes remembered signals from future reflections."
}
