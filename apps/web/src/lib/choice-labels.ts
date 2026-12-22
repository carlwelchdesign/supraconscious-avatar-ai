import type { SupportedLanguage } from "@inner-avatar/types/language"

type ChoiceLabels = {
  help: string
  skip: string
  skipped: string
  add: string
  edit: string
  remove: string
  removed: string
  removeError: string
}

export const choiceLabels: Record<SupportedLanguage, ChoiceLabels> = {
  en: {
    help: "You can choose to pause, rest, or leave this open. Only what you save stays with this reflection.",
    skip: "Skip for now", skipped: "You can come back to this anytime.", add: "Add a choice",
    edit: "Edit choice", remove: "Remove choice", removed: "Choice removed.",
    removeError: "Your choice couldn’t be removed. Try again.",
  },
  es: {
    help: "Puedes hacer una pausa, descansar o dejarlo abierto. Solo se conserva lo que guardes con esta reflexión.",
    skip: "Omitir por ahora", skipped: "Puedes volver cuando quieras.", add: "Añadir una elección",
    edit: "Editar elección", remove: "Eliminar elección", removed: "Elección eliminada.",
    removeError: "No se pudo eliminar tu elección. Inténtalo de nuevo.",
  },
  el: {
    help: "Μπορείς να κάνεις παύση, να ξεκουραστείς ή να το αφήσεις ανοιχτό. Μόνο ό,τι αποθηκεύσεις θα μείνει με αυτόν τον στοχασμό.",
    skip: "Παράλειψη για τώρα", skipped: "Μπορείς να επιστρέψεις όποτε θέλεις.", add: "Προσθήκη επιλογής",
    edit: "Επεξεργασία επιλογής", remove: "Διαγραφή επιλογής", removed: "Η επιλογή διαγράφηκε.",
    removeError: "Δεν ήταν δυνατή η διαγραφή της επιλογής. Δοκίμασε ξανά.",
  },
  fr: {
    help: "Vous pouvez faire une pause, vous reposer ou laisser la question ouverte. Seul ce que vous enregistrez reste lié à cette réflexion.",
    skip: "Passer pour le moment", skipped: "Vous pouvez y revenir à tout moment.", add: "Ajouter un choix",
    edit: "Modifier le choix", remove: "Supprimer le choix", removed: "Choix supprimé.",
    removeError: "Impossible de supprimer votre choix. Réessayez.",
  },
  de: {
    help: "Du kannst innehalten, dich ausruhen oder die Frage offenlassen. Nur was du speicherst, bleibt bei dieser Reflexion.",
    skip: "Vorerst überspringen", skipped: "Du kannst jederzeit darauf zurückkommen.", add: "Entscheidung hinzufügen",
    edit: "Entscheidung bearbeiten", remove: "Entscheidung löschen", removed: "Entscheidung gelöscht.",
    removeError: "Deine Entscheidung konnte nicht gelöscht werden. Versuche es erneut.",
  },
  "zh-Hans": {
    help: "你可以暂停、休息，或暂时不作决定。只有你保存的内容才会保留在这次反思中。",
    skip: "暂时跳过", skipped: "你随时可以回来。", add: "添加选择",
    edit: "编辑选择", remove: "删除选择", removed: "选择已删除。",
    removeError: "无法删除你的选择，请重试。",
  },
}
