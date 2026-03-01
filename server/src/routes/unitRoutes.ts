import { Router } from 'express'
import * as unitController from '../controllers/unitController'

const router = Router()

router.get('/', unitController.getAllUnits)
router.get('/:id', unitController.getUnitById)

export default router
