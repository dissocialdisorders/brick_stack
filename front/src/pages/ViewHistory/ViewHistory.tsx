import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Listing } from '../../types'
import ListingItem from '../../components/ListingItem/ListingItem'
import './ViewHistory.css'
import useAxios from '../../AxiosHook/useAxios'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'

const ViewHistory: React.FC = () => {
	const [viewHistory, setViewHistory] = useState<Listing[]>([])
	const [favorites, setFavorites] = useState<number[]>([])
	const { get, post } = useAxios()
	const navigate = useNavigate()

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
		const fetchViewHistory = async () => {
			try {
				const accessToken = localStorage.getItem('accessToken')
				if (accessToken) {
					const data = await get('/view-history', {
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					})
					setViewHistory(data)
				}
			} catch (error) {
				console.error('Ошибка при получении истории просмотров:', error)
			}
		}

		fetchViewHistory()
		fetchFavorites()
	}, [])

	return (
		<div className='view-history'>
			<h1>История просмотров</h1>
			{viewHistory.length === 0 ? (
				<p className='view-history__empty'>У вас пока нет истории просмотров</p>
			) : (
				<div className='view-history-list'>
					{viewHistory.map(listing => (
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

export default withErrorBoundary(ViewHistory)
