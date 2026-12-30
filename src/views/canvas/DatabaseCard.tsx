import { Box, IconButton } from "@levkobe/c7one-dev";
import { Maximize2 } from "lucide-react";
import type { Note } from "../../data/data";
import { largestCardSteps } from "../../derived/derived";
import { useI18n } from "../../i18n/i18n";
import { DatabasePreview } from "../database/database";
import { useCanvasScreen } from "./canvasScreen";
import { Summary } from "./Summary";

export function DatabaseCard({ database }: { database: Note }) {
  const { t } = useI18n();
  const { enter } = useCanvasScreen();
  return (
    <Box width="fill" className="gap-2 p-2">
      <Box flow="row" width="fill" className="c7-align gap-1">
        <Box width="fill" className="px-1">
          <Summary note={database} fieldLabel={t("database.name")} untitled={t("database.untitled")} />
        </Box>
        <IconButton icon={Maximize2} label={t("database.open")} onClick={() => enter(database.id)} />
      </Box>
      <Box width="fill" height={`${largestCardSteps}-`}>
        <DatabasePreview databaseId={database.id} />
      </Box>
    </Box>
  );
}
