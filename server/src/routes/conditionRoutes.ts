import { Router } from 'express'
import * as conditionController from '../controllers/conditionController'

const router = Router()

router.get('/', conditionController.getAllConditions)
router.get('/:id', conditionController.getConditionById)

export default router
