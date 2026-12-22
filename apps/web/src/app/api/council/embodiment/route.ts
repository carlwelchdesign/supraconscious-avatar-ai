import { getJournalAccessError, requireJournalAccessUser } from "@/lib/journal-access"
import { readPrivateApiError } from "@/lib/private-api-error"
import { privateJson } from "@/lib/private-json"
import { ChoiceSchema, RemoveChoiceSchema, removeSessionChoice, saveSessionChoice } from "@/lib/saved-session-actions"

async function updateChoice(request: Request, operation: "save" | "delete") {
  try {
    const user = await requireJournalAccessUser()
    const body = await request.json()
    const result = operation === "delete"
      ? await removeSessionChoice(user.id, RemoveChoiceSchema.parse(body))
      : await saveSessionChoice(user.id, ChoiceSchema.parse(body))
    if (!result) return privateJson({ error: "Reflection session or choice not found." }, { status: 404 })
    return privateJson(result === true ? { deleted: true } : { response: { id: result.id, saved: true } })
  } catch (error) {
    const accessError = getJournalAccessError(error)
    if (accessError) return privateJson({ error: accessError.error, code: accessError.code }, { status: accessError.status })
    const apiError = readPrivateApiError(error, { fallback: "Unable to update choice." })
    return privateJson({ error: apiError.error }, { status: apiError.status })
  }
}

export async function POST(request: Request) {
  return updateChoice(request, "save")
}

export async function DELETE(request: Request) {
  return updateChoice(request, "delete")
}
