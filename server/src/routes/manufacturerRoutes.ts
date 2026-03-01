import { Router } from 'express'
import * as manufacturerController from '../controllers/manufacturerController'

const router = Router()

router.get('/', manufacturerController.getAllManufacturers)
router.get('/:id', manufacturerController.getManufacturerById)

export default router
