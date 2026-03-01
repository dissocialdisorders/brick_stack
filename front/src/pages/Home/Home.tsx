import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ListingItem from '../../components/ListingItem/ListingItem'
import { Listing } from '../../types'
import Filters from '../../components/Filters/Filters'
import Pagination from '../../components/Pagination/Pagination'
import { Radio } from 'antd'
import './Home.css'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'

const Home: React.FC = () => {
	const [listings, setListings] = useState<Listing[]>([])
	const [favorites, setFavorites] = useState<number[]>([])
	const [filters, setFilters] = useState<any>({})
	const [page, setPage] = useState(1)
	const [totalPages, setTotalPages] = useState(1)
	const [listingType, setListingType] = useState<'all' | 'material' | 'service'>('all')
	const navigate = useNavigate()
	const { get, post } = useAxios()

	const fetchListings = async (page: number, filters: any) => {
		try {
			const params = new URLSearchParams()
			params.append('page', page.toString())
			params.append('limit', '10')

			// Добавляем фильтр типа объявления
			if (listingType !== 'all') {
				params.append('listing_type', listingType)
			}

			// Добавляем фильтры для материалов
			if (filters.material_category_id) params.append('material_category_id', filters.material_category_id)
			if (filters.material_type_id) params.append('material_type_id', filters.material_type_id)
			if (filters.manufacturer_id) params.append('manufacturer_id', filters.manufacturer_id)
			if (filters.condition_id) params.append('condition_id', filters.condition_id)
			if (filters.delivery_type_id) params.append('delivery_type_id', filters.delivery_type_id)
			if (filters.unit_id) params.append('unit_id', filters.unit_id)
			if (filters.quantity_from) params.append('quantity_from', filters.quantity_from)
			if (filters.quantity_to) params.append('quantity_to', filters.quantity_to)

			// Добавляем фильтры для услуг
			if (filters.service_category_id) params.append('service_category_id', filters.service_category_id)
			if (filters.service_type_id) params.append('service_type_id', filters.service_type_id)
			if (filters.experience_years) params.append('experience_years', filters.experience_years)

			// Общие фильтры
			if (filters.price_from) params.append('price_from', filters.price_from)
			if (filters.price_to) params.append('price_to', filters.price_to)
			if (filters.region_id) params.append('region_id', filters.region_id)
			if (filters.search) params.append('search', filters.search)

			const endpoint = listingType === 'material' 
				? '/listings/materials'
				: listingType === 'service'
				? '/listings/services'
				: '/listings'

			const data = await get(`${endpoint}?${params.toString()}`)
			setListings(data.listings || [])
			// Убеждаемся, что totalPages не меньше 1 и корректно вычисляется
			const calculatedPages = data.pages || Math.ceil((data.total || 0) / 10) || 1
			setTotalPages(calculatedPages)
		} catch (error) {
			console.error('Ошибка при получении данных:', error)
		}
	}

	const fetchFavorites = async () => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				return
			}

			const data = await get('/favorites/user', {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})
			setFavorites(data.map((favorite: Listing) => favorite.id))
		} catch (error) {
			console.error('Ошибка при получении избранных объявлений:', error)
		}
	}

	const toggleFavorite = async (listingId: number) => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				navigate('/login')
				return
			}

			const isFavorite = favorites.includes(listingId)
			const endpoint = isFavorite ? '/favorites/remove' : '/favorites/add'
			const body = { listingId }

			await post(endpoint, body, {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})

			if (isFavorite) {
				setFavorites(favorites.filter(id => id !== listingId))
			} else {
				setFavorites([...favorites, listingId])
			}
		} catch (error) {
			console.error('Ошибка при изменении избранного:', error)
		}
	}

	useEffect(() => {
		fetchListings(page, filters)
	}, [page, filters, listingType])

	useEffect(() => {
		const accessToken = localStorage.getItem('accessToken')
		if (accessToken) {
			fetchFavorites()
		}
	}, [])

	const handleListingClick = (listingId: number) => {
		navigate(`/listing/${listingId}`)
	}

	const handleFiltersChange = (newFilters: any) => {
		setFilters(newFilters)
		setPage(1)
	}

	const handleListingTypeChange = (e: any) => {
		setListingType(e.target.value)
		setPage(1)
	}

	return (
		<div className='home'>
			<div className='home__header'>
				<div className='home__type-selector'>
					<Radio.Group value={listingType} onChange={handleListingTypeChange}>
						<Radio.Button value="all">Все</Radio.Button>
						<Radio.Button value="material">Материалы</Radio.Button>
						<Radio.Button value="service">Услуги</Radio.Button>
					</Radio.Group>
				</div>
			</div>

			<div className='home__content'>
				<aside className='home__filters'>
					<Filters onFiltersChange={handleFiltersChange} listingType={listingType} />
				</aside>

				<main className='home__listings-section'>
					<div className='home__listings'>
						{listings.length === 0 ? (
							<p className='home__empty'>Объявления не найдены</p>
						) : (
							listings.map(listing => (
								<ListingItem
									key={listing.id}
									listing={listing}
									onClick={() => handleListingClick(listing.id)}
									isFavorite={favorites.includes(listing.id)}
									onFavoriteToggle={toggleFavorite}
								/>
							))
						)}
					</div>

					<Pagination
						page={page}
						totalPages={totalPages}
						onPageChange={setPage}
					/>
				</main>
			</div>
		</div>
	)
}

export default withErrorBoundary(Home)
