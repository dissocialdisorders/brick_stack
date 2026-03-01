import { Router } from 'express'
import * as deliveryTypeController from '../controllers/deliveryTypeController'

const router = Router()

router.get('/', deliveryTypeController.getAllDeliveryTypes)
router.get('/:id', deliveryTypeController.getDeliveryTypeById)

export default router
