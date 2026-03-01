import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Button } from 'antd'
import { Listing, User } from '../../types'
import MessageSender from '../../components/MessageSender/MessageSender'
import ListingItem from '../../components/ListingItem/ListingItem'
import './ProfileInfo.css'
import withErrorBoundary from '../../components/Hoc/withErrorBoundary'
import useAxios from '../../AxiosHook/useAxios'

interface ProfileData {
	user: User
	listings: Listing[]
	owner: number
}

const ProfileInfo: React.FC = () => {
	const { id } = useParams<{ id: string }>()
	const navigate = useNavigate()
	const [profile, setProfile] = useState<ProfileData | null>(null)
	const [favorites, setFavorites] = useState<number[]>([])
	const { get, del, post } = useAxios()

	useEffect(() => {
		const fetchProfile = async () => {
			try {
				const accessToken = localStorage.getItem('accessToken')
				if (!accessToken) {
					throw new Error('Нет токена доступа')
				}

				const data = await get(`/user/profile/${id}`, {
					headers: {
						Authorization: `Bearer ${accessToken}`,
					},
				})
				setProfile(data)
			} catch (error) {
				console.error('Ошибка при получении данных профиля:', error)
			}
		}

		fetchProfile()
		fetchFavorites()
	}, [id])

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

	const handleDelete = async (listingId: number) => {
		try {
			const accessToken = localStorage.getItem('accessToken')
			if (!accessToken) {
				throw new Error('Нет токена доступа')
			}

			await del(`/listings/${listingId}`, {
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
			})

			setProfile(prevProfile => {
				if (!prevProfile) return prevProfile
				return {
					...prevProfile,
					listings: prevProfile.listings.filter(listing => listing.id !== listingId),
				}
			})
		} catch (error) {
			console.error('Ошибка при удалении объявления:', error)
		}
	}

	if (!profile) {
		return <div className='profile-info__loading'>Загрузка...</div>
	}

	return (
		<div className='profile-info'>
			<div className='profile-info__details'>
				<h1>{`${profile.user.name} ${profile.user.surname}`}</h1>
				<p>
					<strong>Email:</strong> {profile.user.email}
				</p>
				<p>
					<strong>Телефон:</strong> {profile.user.phone || 'Не указан'}
				</p>
				{profile.owner === 0 && <MessageSender receiverId={id || ''} />}
			</div>
			<div className='profile-info__listings'>
				<h2>Объявления пользователя</h2>
				{profile.listings.length === 0 ? (
					<p className='profile-info__empty'>У пользователя пока нет объявлений</p>
				) : (
					<div className='profile-info__listings-list'>
						{profile.listings.map(listing => (
							<div key={listing.id} className='profile-info__listing-wrapper'>
								<ListingItem
									listing={listing}
									onClick={() => navigate(`/listing/${listing.id}`)}
									isFavorite={favorites.includes(listing.id)}
									onFavoriteToggle={toggleFavorite}
								/>
								{profile.owner === 1 && (
									<div className='profile-info__listing-actions'>
										<Button
											type='primary'
											onClick={() => navigate(`/edit-listing/${listing.id}`)}
										>
											Редактировать
										</Button>
										<Button danger onClick={() => handleDelete(listing.id)}>
											Удалить
										</Button>
									</div>
								)}
							</div>
						))}
					</div>
				)}
			</div>
		</div>
	)
}

export default withErrorBoundary(ProfileInfo)
