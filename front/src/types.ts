export interface Listing {
	id: number
	listing_type_id: number // 1=material, 2=service
	title: string
	description?: string
	price: number
	address?: string
	region_id?: number
	created_at?: string
	updated_at?: string
	user_id?: number
	listing_type?: string // "material" | "service"
	region?: string
	
	// Для материалов
	material_category_id?: number
	material_type_id?: number
	manufacturer_id?: number
	quantity?: number
	unit_id?: number
	color_id?: number
	condition_id?: number
	delivery_type_id?: number
	warranty_period?: number
	article?: string
	certificate?: string
	production_date?: string
	
	material_category?: string
	material_type?: string
	manufacturer?: string
	unit_name?: string
	unit_abbreviation?: string
	color?: string
	condition?: string
	delivery_type?: string
	
	// Для услуг
	service_category_id?: number
	service_type_id?: number
	service_area?: string
	work_schedule?: string
	price_per_unit?: number
	experience_years?: number
	
	service_category?: string
	service_type?: string
	
	// Общие поля
	photos?: string[]
	user_name?: string
	user_surname?: string
	user_phone?: string
	is_owner?: number
	is_favorite?: boolean
}

// Оставляем Car для обратной совместимости (можно будет удалить позже)
export interface Car {
	id: number
	brand: string
	model: string
	release_year: number
	mileage: number
	description: string
	price: number
	photos?: [string]
}

export interface User {
	id?: number
	email: string
	name: string
	surname: string
	phone: string
}

export interface Chat {
	id: number
	user1_id: number
	user2_id: number
	created_at: string
}

export interface Message {
	id?: number
	conversation_id: number
	sender_id: number
	receiver_id: number
	message_text: string
	timestamp?: Date
}
