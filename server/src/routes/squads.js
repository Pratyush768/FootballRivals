import { Router } from 'express'
import { roll, list, getOne } from '../controllers/squadController.js'

const router = Router()

router.get('/roll',   roll)    // GET /api/squads/roll?count=3
router.get('/',       list)    // GET /api/squads
router.get('/:cupId', getOne)  // GET /api/squads/br1970

export default router
