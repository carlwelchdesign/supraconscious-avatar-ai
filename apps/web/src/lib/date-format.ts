const DEFAULT_APP_TIME_ZONE = "America/Los_Angeles"

const DEFAULT_WEB_LOCALE = "en-US"

const SHORT_MONTH_DAY_FORMATTER = new Intl.DateTimeFormat(DEFAULT_WEB_LOCALE, {
  timeZone: "UTC",
  month: "short",
  day: "numeric",
})

const DATE_TIME_FORMATTER = new Intl.DateTimeFormat(DEFAULT_WEB_LOCALE, {
  timeZone: "UTC",
  dateStyle: "medium",
  timeStyle: "short",
})

export type AppCalendarDate = {
  year: number
  month: number
  day: number
  label: string
  timeZone: string
}

export function resolveAppTimeZone(value = process.env.APP_TIME_ZONE) {
  const timeZone = value?.trim() || DEFAULT_APP_TIME_ZONE
  try {
    new Intl.DateTimeFormat("en-US", { timeZone }).format(new Date())
    return timeZone
  } catch {
    return DEFAULT_APP_TIME_ZONE
  }
}

export function getAppCalendarDate(value: string | Date = new Date(), timeZone = resolveAppTimeZone(), locale?: string | null): AppCalendarDate {
  const date = new Date(value)
  const labelFormatter = new Intl.DateTimeFormat(webLocale(locale), {
    timeZone,
    weekday: "long",
    month: "long",
    day: "numeric",
  })
  const partsFormatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
  const parts = Object.fromEntries(partsFormatter.formatToParts(date).map((part) => [part.type, part.value]))

  return {
    year: Number(parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
    label: labelFormatter.format(date),
    timeZone,
  }
}

export function getAppHour(value: string | Date = new Date(), timeZone = resolveAppTimeZone()) {
  const date = new Date(value)
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    hour12: false,
  })
  const hour = Number(formatter.formatToParts(date).find((part) => part.type === "hour")?.value)
  return hour === 24 ? 0 : hour
}

function webLocale(value?: string | null) {
  return value || DEFAULT_WEB_LOCALE
}

type JournalDate = string | Date | null | undefined

function journalDate(value: JournalDate, locale: string | null | undefined, timeZone: string, options: Intl.DateTimeFormatOptions) {
  if (!value) return "-"
  return new Intl.DateTimeFormat(webLocale(locale), { timeZone, ...options }).format(new Date(value))
}

export function formatWebLongDate(value: JournalDate, locale?: string | null, timeZone = resolveAppTimeZone()) {
  return journalDate(value, locale, timeZone, { weekday: "long", month: "long", day: "numeric", year: "numeric" })
}

export function formatWebMonthDay(value: JournalDate, locale?: string | null, timeZone = resolveAppTimeZone()) {
  return journalDate(value, locale, timeZone, { month: "long", day: "numeric", year: "numeric" })
}

export function formatWebShortMonthDay(value: JournalDate) {
  if (!value) return "-"
  return SHORT_MONTH_DAY_FORMATTER.format(new Date(value))
}

export function formatWebShortMonth(value: JournalDate, locale?: string | null, timeZone = resolveAppTimeZone()) {
  return journalDate(value, locale, timeZone, { month: "short" })
}

export function formatWebDayOfMonth(value: JournalDate, locale?: string | null, timeZone = resolveAppTimeZone()) {
  return journalDate(value, locale, timeZone, { day: "numeric" })
}

export function formatWebDateTime(value: string | Date | null | undefined) {
  if (!value) return "-"
  return DATE_TIME_FORMATTER.format(new Date(value))
}
