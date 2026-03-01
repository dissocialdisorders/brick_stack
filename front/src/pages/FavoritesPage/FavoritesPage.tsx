import React, { useEffect, useState } from 'react'
import { Listing } from '../../types'
import ListingItem from '../../components/ListingItem/ListingItem'
import './FavoritesPage.css'
import { useNavigate } from 'react-router-dom'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'

const FavoritesPage: React.FC = () => {
	const [favorites, setFavorites] = useState<Listing[]>([])
	const [favoriteIds, setFavoriteIds] = useState<number[]>([])
	const { get, post } = useAxios()

	const navigate = useNavigate()

	useEffect(() => {
		const fetchFavorites = async () => {
			try {
				const accessToken = localStorage.getItem('accessToken')
				if (!accessToken) {
					throw new Error('Нет токена доступа')
				}

				const favoriteListings = await get('/favorites/user', {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})

				setFavorites(favoriteListings)
				setFavoriteIds(favoriteListings.map((listing: Listing) => listing.id))
			} catch (error) {
				console.error('Ошибка при получении избранных объявлений:', error)
			}
		}

		fetchFavorites()
	}, [])

	const toggleFavorite = async (listingId: number) => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				throw new Error('Нет токена доступа')
			}

			if (favoriteIds.includes(listingId)) {
				await post(
					'/favorites/remove',
					{ listingId: listingId },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)
				setFavoriteIds(favoriteIds.filter(id => id !== listingId))
				setFavorites(favorites.filter(listing => listing.id !== listingId))
			} else {
				await post(
					'/favorites/add',
					{ listingId: listingId },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)
				const newFavorite = await get(`/listings/${listingId}`, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})
				setFavoriteIds([...favoriteIds, listingId])
				setFavorites([...favorites, newFavorite])
			}
		} catch (error) {
			console.error('Ошибка при изменении избранного:', error)
		}
	}

	return (
		<div className='favorites-page'>
			<h1>Избранные объявления</h1>
			{favorites.length === 0 ? (
				<p className='favorites-page__empty'>У вас пока нет избранных объявлений</p>
			) : (
				<div className='favorites-list'>
					{favorites.map(listing => (
						<ListingItem
							key={listing.id}
							listing={listing}
							onClick={() => navigate(`/listing/${listing.id}`)}
							isFavorite={favoriteIds.includes(listing.id)}
							onFavoriteToggle={toggleFavorite}
						/>
					))}
				</div>
			)}
		</div>
	)
}

export default withErrorBoundary(FavoritesPage)
