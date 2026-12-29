import type { Translation } from "@levkobe/c7one-dev";
import type { en } from "./en";

export const uk: Translation<typeof en, "uk"> = {
  "canvas.first": "Полотно",
  "canvas.empty": "Двічі клацніть, щоб написати нотатку",
  "canvas.notFound": "За цією адресою нічого немає. Можливо, це видалено.",
  "canvas.goToFirst": "До першого полотна",
  "canvas.newNote": "Нова нотатка",
  "canvas.zoomIn": "Збільшити",
  "canvas.zoomOut": "Зменшити",
  "canvas.goUp": "На рівень вище",
  "canvas.copy": "Копіювати",
  "canvas.cut": "Вирізати",
  "canvas.paste": "Вставити",
  "canvas.delete": "Видалити",
  "canvas.clearSelection": "Зняти виділення",

  "note.edit": "Редагувати",
  "note.text": "Текст нотатки",
  "note.openAsDocument": "Відкрити як документ",
  "note.empty": "Порожня нотатка",

  "wrap.turnIntoIdea": "Перетворити на ідею",

  "idea.untitled": "Ідея без назви",
  "idea.summary": "Підсумок",
  "idea.editSummary": "Редагувати підсумок",
  "idea.contentCount.one": "{count} елемент усередині",
  "idea.contentCount.few": "{count} елементи всередині",
  "idea.contentCount.many": "{count} елементів усередині",
  "idea.contentCount.other": "{count} елемента всередині",
  "idea.enter": "Увійти",
  "idea.open": "Відкрити",
  "idea.close": "Закрити",
  "idea.openEverything": "Відкрити все",
  "idea.closeEverything": "Закрити все",
  "idea.wrap": "Згорнути в ідею",
  "idea.unwrap": "Розгорнути ідею",

  "link.label": "Підписати зв’язок",
  "link.labelField": "Підпис",
  "link.saveLabel": "Зберегти",
  "link.deleted": "(видалено)",

  "find.open": "Знайти",

  "history.undo": "Скасувати",
  "history.redo": "Повторити",

  "data.openFailed": "Не вдалося відкрити нотатки. Перезавантажте сторінку, щоб спробувати ще раз.",
  "data.saveFailed": "Останню зміну не збережено",
  "data.saveFailedAdvice": "Її скасовано. Натисніть «Експортувати нотатки» в налаштуваннях і перезавантажте сторінку.",

  "backup.title": "Резервна копія",
  "backup.description": "Нотатки зберігаються лише в цьому браузері. Час від часу експортуйте їх і тримайте файл у надійному місці.",
  "backup.export": "Експортувати нотатки",
  "backup.lastExport.one": "Останній експорт: {count} день тому",
  "backup.lastExport.few": "Останній експорт: {count} дні тому",
  "backup.lastExport.many": "Останній експорт: {count} днів тому",
  "backup.lastExport.other": "Останній експорт: {count} дня тому",
  "backup.importLabel": "Імпортувати файл",
  "backup.wrongFile": "Цей файл не є резервною копією Notinger. Нічого не змінено.",
  "backup.importDescription": "Нотатки з нього з’являться всередині нової ідеї на відкритому полотні. Ваші нотатки не зміняться.",
  "backup.imported": "Додано як нову ідею:",
};
