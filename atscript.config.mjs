// Read by the Atscript tools: the generator of the Java classes and `asc db sync`.
import arbac from '@aooth/arbac-moost/plugin'
import db from '@atscript/db/plugin'
import wf from '@atscript/moost-wf/plugin'
import ui from '@atscript/ui/plugin'
import uiFns from '@atscript/ui-fns/plugin'

export default {
  rootDir: 'src/main/atscript',
  // the annotations the models use: @db.*, @ui.*, @wf.*, and @arbac.* with @aooth.*
  plugins: [db(), ui(), uiFns(), wf(), arbac()],
  db: { adapter: '@atscript/db-sqlite', connection: process.env.TEAHOUSE_DB ?? 'teahouse.db' },
}
