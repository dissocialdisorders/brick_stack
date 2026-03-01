import { Router } from 'express'
import * as listingTypeController from '../controllers/listingTypeController'

const router = Router()

router.get('/', listingTypeController.getAllListingTypes)
router.get('/:id', listingTypeController.getListingTypeById)

export default router
