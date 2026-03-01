import { Router } from 'express'
import * as regionController from '../controllers/regionController'

const router = Router()

router.get('/', regionController.getAllRegions)
router.get('/top-level', regionController.getTopLevelRegions)
router.get('/by-parent', regionController.getRegionsByParent)
router.get('/:id', regionController.getRegionById)

export default router
