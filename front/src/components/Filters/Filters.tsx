import React, { useState, useEffect } from 'react'
import { Input, Button, Collapse, Select, InputNumber } from 'antd'
import { ReloadOutlined } from '@ant-design/icons'
import useAxios from '../../AxiosHook/useAxios'
import './Filters.css'

const { Panel } = Collapse

interface FiltersProps {
	onFiltersChange: (filters: any) => void
	listingType?: 'all' | 'material' | 'service'
}

const Filters: React.FC<FiltersProps> = ({ onFiltersChange, listingType = 'all' }) => {
	const { get } = useAxios()
	const [filters, setFilters] = useState<any>({
		search: '',
		price_from: '',
		price_to: '',
		region_id: null,
		material_category_id: null,
		material_type_id: null,
		manufacturer_id: null,
		condition_id: null,
		delivery_type_id: null,
		unit_id: null,
		quantity_from: '',
		quantity_to: '',
		service_category_id: null,
		service_type_id: null,
		experience_years: null,
	})

	const [materialCategories, setMaterialCategories] = useState<any[]>([])
	const [serviceCategories, setServiceCategories] = useState<any[]>([])
	const [materialTypes, setMaterialTypes] = useState<any[]>([])
	const [serviceTypes, setServiceTypes] = useState<any[]>([])
	const [manufacturers, setManufacturers] = useState<any[]>([])
	const [conditions, setConditions] = useState<any[]>([])
	const [deliveryTypes, setDeliveryTypes] = useState<any[]>([])
	const [units, setUnits] = useState<any[]>([])
	const [regions, setRegions] = useState<any[]>([])

	useEffect(() => {
		loadReferenceData()
	}, [])

	useEffect(() => {
		if (filters.material_category_id) {
			loadMaterialTypes(filters.material_category_id)
		} else {
			setMaterialTypes([])
		}
	}, [filters.material_category_id])

	useEffect(() => {
		if (filters.service_category_id) {
			loadServiceTypes(filters.service_category_id)
		} else {
			setServiceTypes([])
		}
	}, [filters.service_category_id])

	const loadReferenceData = async () => {
		try {
			const [materialCats, serviceCats, manufs, conds, delTypes, unitsData, regs] = await Promise.all([
				get('/categories/materials'),
				get('/categories/services'),
				get('/manufacturers'),
				get('/conditions'),
				get('/delivery-types'),
				get('/units'),
				get('/regions/top-level'),
			])
			setMaterialCategories(materialCats)
			setServiceCategories(serviceCats)
			setManufacturers(manufs)
			setConditions(conds)
			setDeliveryTypes(delTypes)
			setUnits(unitsData)
			setRegions(regs)
		} catch (error) {
			console.error('Ошибка при загрузке справочников:', error)
		}
	}

	const loadMaterialTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/materials/${categoryId}/types`)
			setMaterialTypes(types)
		} catch (error) {
			console.error('Ошибка при загрузке типов материалов:', error)
		}
	}

	const loadServiceTypes = async (categoryId: number) => {
		try {
			const types = await get(`/categories/services/${categoryId}/types`)
			setServiceTypes(types)
		} catch (error) {
			console.error('Ошибка при загрузке типов услуг:', error)
		}
	}

	const handleFilterChange = (key: string, value: any) => {
		const newFilters = { ...filters, [key]: value }
		setFilters(newFilters)
		onFiltersChange(newFilters)
	}

	const resetFilters = () => {
		const initialFilters = {
			search: '',
			price_from: '',
			price_to: '',
			region_id: null,
			material_category_id: null,
			material_type_id: null,
			manufacturer_id: null,
			condition_id: null,
			delivery_type_id: null,
			unit_id: null,
			quantity_from: '',
			quantity_to: '',
			service_category_id: null,
			service_type_id: null,
			experience_years: null,
		}
		setFilters(initialFilters)
		onFiltersChange(initialFilters)
		setMaterialTypes([])
		setServiceTypes([])
	}


	return (
		<div className='filters'>
			<div className='filters__header'>
				<h3>Фильтры</h3>
				<Button
					type='text'
					icon={<ReloadOutlined />}
					onClick={resetFilters}
					size='small'
				>
					Сбросить
				</Button>
			</div>

			<Collapse defaultActiveKey={['search', 'price']} ghost>
				<Panel header='Поиск' key='search'>
					<Input
						placeholder='Поиск по названию и описанию'
						value={filters.search}
						onChange={e => handleFilterChange('search', e.target.value)}
						allowClear
					/>
				</Panel>

				<Panel header='Цена' key='price'>
					<div className='filters__range'>
						<InputNumber
							placeholder='От'
							value={filters.price_from}
							onChange={value => handleFilterChange('price_from', value)}
							style={{ width: '100%', marginBottom: 8 }}
							min={0}
							formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
						/>
						<InputNumber
							placeholder='До'
							value={filters.price_to}
							onChange={value => handleFilterChange('price_to', value)}
							style={{ width: '100%' }}
							min={0}
							formatter={value => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}
						/>
					</div>
				</Panel>

				{(listingType === 'all' || listingType === 'material') && (
					<Panel header='Фильтры для материалов' key='materials'>
						<div className='filters__group'>
							<label>Категория материала</label>
							<Select
								placeholder='Выберите категорию'
								value={filters.material_category_id}
								onChange={value => handleFilterChange('material_category_id', value)}
								style={{ width: '100%', marginBottom: 12 }}
								allowClear
								showSearch
								filterOption={(input, option) =>
									(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
								}
								options={materialCategories.map(cat => ({
									value: cat.id,
									label: cat.name,
								}))}
							/>

							{filters.material_category_id && (
								<>
									<label>Тип материала</label>
									<Select
										placeholder='Выберите тип'
										value={filters.material_type_id}
										onChange={value => handleFilterChange('material_type_id', value)}
										style={{ width: '100%', marginBottom: 12 }}
										allowClear
										options={materialTypes.map(type => ({
											value: type.id,
											label: type.name,
										}))}
									/>
								</>
							)}

							<label>Производитель</label>
							<Select
								placeholder='Выберите производителя'
								value={filters.manufacturer_id}
								onChange={value => handleFilterChange('manufacturer_id', value)}
								style={{ width: '100%', marginBottom: 12 }}
								allowClear
								showSearch
								filterOption={(input, option) =>
									(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
								}
								options={manufacturers.map(m => ({
									value: m.id,
									label: m.name,
								}))}
							/>

							<label>Состояние</label>
							<Select
								placeholder='Выберите состояние'
								value={filters.condition_id}
								onChange={value => handleFilterChange('condition_id', value)}
								style={{ width: '100%', marginBottom: 12 }}
								allowClear
								options={conditions.map(c => ({
									value: c.id,
									label: c.name,
								}))}
							/>

							<label>Тип доставки</label>
							<Select
								placeholder='Выберите тип доставки'
								value={filters.delivery_type_id}
								onChange={value => handleFilterChange('delivery_type_id', value)}
								style={{ width: '100%', marginBottom: 12 }}
								allowClear
								options={deliveryTypes.map(dt => ({
									value: dt.id,
									label: dt.name,
								}))}
							/>

							<label>Количество</label>
							<div className='filters__range'>
								<InputNumber
									placeholder='От'
									value={filters.quantity_from}
									onChange={value => handleFilterChange('quantity_from', value)}
									style={{ width: '100%', marginBottom: 8 }}
									min={0}
								/>
								<InputNumber
									placeholder='До'
									value={filters.quantity_to}
									onChange={value => handleFilterChange('quantity_to', value)}
									style={{ width: '100%' }}
									min={0}
								/>
							</div>

							<label>Единица измерения</label>
							<Select
								placeholder='Выберите единицу'
								value={filters.unit_id}
								onChange={value => handleFilterChange('unit_id', value)}
								style={{ width: '100%' }}
								allowClear
								options={units.map(u => ({
									value: u.id,
									label: `${u.name} (${u.abbreviation})`,
								}))}
							/>
						</div>
					</Panel>
				)}

				{(listingType === 'all' || listingType === 'service') && (
					<Panel header='Фильтры для услуг' key='services'>
						<div className='filters__group'>
							<label>Категория услуги</label>
							<Select
								placeholder='Выберите категорию'
								value={filters.service_category_id}
								onChange={value => handleFilterChange('service_category_id', value)}
								style={{ width: '100%', marginBottom: 12 }}
								allowClear
								showSearch
								filterOption={(input, option) =>
									(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
								}
								options={serviceCategories.map(cat => ({
									value: cat.id,
									label: cat.name,
								}))}
							/>

							{filters.service_category_id && (
								<>
									<label>Тип услуги</label>
									<Select
										placeholder='Выберите тип'
										value={filters.service_type_id}
										onChange={value => handleFilterChange('service_type_id', value)}
										style={{ width: '100%', marginBottom: 12 }}
										allowClear
										options={serviceTypes.map(type => ({
											value: type.id,
											label: type.name,
										}))}
									/>
								</>
							)}

							<label>Опыт работы (лет)</label>
							<InputNumber
								placeholder='Минимальный опыт'
								value={filters.experience_years}
								onChange={value => handleFilterChange('experience_years', value)}
								style={{ width: '100%' }}
								min={0}
							/>
						</div>
					</Panel>
				)}

				<Panel header='Регион' key='region'>
					<Select
						placeholder='Выберите регион'
						value={filters.region_id}
						onChange={value => handleFilterChange('region_id', value)}
						style={{ width: '100%' }}
						allowClear
						showSearch
						filterOption={(input, option) =>
							(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
						}
						options={regions.map(r => ({
							value: r.id,
							label: r.name,
						}))}
					/>
				</Panel>
			</Collapse>
		</div>
	)
}

export default Filters
