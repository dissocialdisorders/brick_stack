import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Listing } from '../../types'
import ListingItem from '../../components/ListingItem/ListingItem'
import './Recommendations.css'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'

const Recommendations: React.FC = () => {
	const [recommendations, setRecommendations] = useState<Listing[]>([])
	const [favorites, setFavorites] = useState<number[]>([])
	const navigate = useNavigate()
	const { get, post } = useAxios()

	const fetchFavorites = async () => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				throw new Error('Нет токена доступа')
			}

			const data = await get('/favorites/user', {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})
			setFavorites(data.map((favorite: any) => favorite.id))
		} catch (error) {
			console.error('Ошибка при получении избранных объявлений:', error)
		}
	}

	const toggleFavorite = async (listingId: number) => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				throw new Error('Нет токена доступа')
			}

			if (favorites.includes(listingId)) {
				await post(
					'/favorites/remove',
					{ listingId: listingId },
					{
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				)
				setFavorites(favorites.filter(id => id !== listingId))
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
				setFavorites([...favorites, listingId])
			}
		} catch (error) {
			console.error('Ошибка при изменении избранного:', error)
		}
	}

	useEffect(() => {
		const fetchRecommendations = async () => {
			try {
				const accessToken = localStorage.getItem('accessToken')
				if (accessToken) {
					const data = await get('/recommendations', {
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					})
					setRecommendations(data)
				}
			} catch (error) {
				console.error('Ошибка при получении рекомендаций:', error)
			}
		}

		fetchRecommendations()
		fetchFavorites()
	}, [])

	return (
		<div className='recommendations'>
			<h1>Рекомендации</h1>
			{recommendations.length === 0 ? (
				<p className='recommendations__empty'>Пока нет рекомендаций</p>
			) : (
				<div className='recommendations-list'>
					{recommendations.map(listing => (
						<ListingItem
							key={listing.id}
							listing={listing}
							onClick={() => navigate(`/listing/${listing.id}`)}
							isFavorite={favorites.includes(listing.id)}
							onFavoriteToggle={toggleFavorite}
						/>
					))}
				</div>
			)}
		</div>
	)
}

export default withErrorBoundary(Recommendations)
