import type { Translation } from "@levkobe/c7one-dev";
import type { en } from "./en";

export const uk: Translation<typeof en, "uk"> = {
  "canvas.first": "Полотно",
  "canvas.noteCount.one": "{count} нотатка",
  "canvas.noteCount.few": "{count} нотатки",
  "canvas.noteCount.many": "{count} нотаток",
  "canvas.noteCount.other": "{count} нотатки",

  "history.undo": "Скасувати",
  "history.redo": "Повторити",

  "data.openFailed": "Не вдалося відкрити нотатки. Перезавантажте сторінку, щоб спробувати ще раз.",
  "data.saveFailed": "Останню зміну не збережено",
  "data.saveFailedAdvice": "Її скасовано. Натисніть «Експортувати нотатки» в налаштуваннях і перезавантажте сторінку.",

  "backup.title": "Резервна копія",
  "backup.description": "Нотатки зберігаються лише в цьому браузері. Час від часу експортуйте їх і тримайте файл у надійному місці.",
  "backup.export": "Експортувати нотатки",
  "backup.importLabel": "Імпортувати файл резервної копії",
  "backup.wrongFile": "Цей файл не є резервною копією Notinger. Нічого не змінено.",
  "backup.imported": "Резервну копію імпортовано.",
  "backup.replaceTitle": "Замінити всі нотатки?",
  "backup.replaceQuestion.one": "Копія замінить вашу {count} нотатку. Це можна скасувати, доки ви не закриєте сторінку.",
  "backup.replaceQuestion.few": "Копія замінить ваші {count} нотатки. Це можна скасувати, доки ви не закриєте сторінку.",
  "backup.replaceQuestion.many": "Копія замінить ваші {count} нотаток. Це можна скасувати, доки ви не закриєте сторінку.",
  "backup.replaceQuestion.other": "Копія замінить ваші {count} нотатки. Це можна скасувати, доки ви не закриєте сторінку.",
  "backup.replace": "Замінити",
};
