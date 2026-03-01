import { Router } from 'express'
import {
	createListing,
	getAllListings,
	getListingById,
	getListingByIdWithIds,
	updateListing,
	deleteListing,
} from '../controllers/listingController'
import authMiddleware from '../middleware/authMiddleware'

const router = Router()

router.post('/listings', authMiddleware, createListing)
router.get('/listings', getAllListings)
router.get('/listings/materials', (req, res, next) => {
	req.query.listing_type = 'material'
	next()
}, getAllListings)
router.get('/listings/services', (req, res, next) => {
	req.query.listing_type = 'service'
	next()
}, getAllListings)
router.get('/listings/:id', getListingById)
router.get('/listings/:id/edit', authMiddleware, getListingByIdWithIds)
router.put('/listings/:id', authMiddleware, updateListing)
router.delete('/listings/:id', authMiddleware, deleteListing)

export default router
