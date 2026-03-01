import { Router } from 'express'
import * as categoryController from '../controllers/categoryController'

const router = Router()

router.get('/materials', categoryController.getMaterialCategories)
router.get('/services', categoryController.getServiceCategories)
router.get('/materials/types', categoryController.getAllMaterialTypes)
router.get('/services/types', categoryController.getAllServiceTypes)
router.get('/materials/:id/types', categoryController.getMaterialTypesByCategory)
router.get('/services/:id/types', categoryController.getServiceTypesByCategory)

export default router
