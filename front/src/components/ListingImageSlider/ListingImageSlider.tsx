import React, { useState } from 'react'

interface ListingImageSliderProps {
	photos: string[]
}

const ListingImageSlider: React.FC<ListingImageSliderProps> = ({ photos }) => {
	const [currentImageIndex, setCurrentImageIndex] = useState(0)

	const nextImage = () => {
		setCurrentImageIndex(prevIndex =>
			prevIndex === photos.length - 1 ? 0 : prevIndex + 1
		)
	}

	const prevImage = () => {
		setCurrentImageIndex(prevIndex =>
			prevIndex === 0 ? photos.length - 1 : prevIndex - 1
		)
	}

	const getDisplayedPhotos = () => {
		if (photos.length < 2) return photos

		const secondIndex = (currentImageIndex + 1) % photos.length
		return [photos[currentImageIndex], photos[secondIndex]]
	}

	if (!photos || photos.length === 0) {
		return (
			<div className='listing-detail__slider'>
				<div className='listing-detail__images'>
					<div className='no-image-placeholder'>
						<p>Нет изображений</p>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className='listing-detail__slider'>
			{photos.length > 1 && (
				<button onClick={prevImage} className='slider-button prev-button'>
					‹
				</button>
			)}
			<div className='listing-detail__images'>
				{getDisplayedPhotos().map((photo, index) => (
					<img
						key={index}
						src={photo}
						alt={`Listing ${currentImageIndex + index + 1}`}
					/>
				))}
			</div>
			{photos.length > 1 && (
				<button onClick={nextImage} className='slider-button next-button'>
					›
				</button>
			)}
		</div>
	)
}

export default ListingImageSlider
