import React from 'react'
import { Pagination as AntPagination } from 'antd'
import './Pagination.css'

interface PaginationProps {
	page: number
	totalPages: number
	onPageChange: (page: number) => void
}

const Pagination: React.FC<PaginationProps> = ({
	page,
	totalPages,
	onPageChange,
}) => {
	// Не показываем пагинацию если только одна страница или меньше
	if (!totalPages || totalPages <= 1) {
		return null
	}

	return (
		<div className='pagination'>
			<AntPagination
				current={page}
				total={totalPages * 10} // Ant Design использует total элементов, а не страниц (10 элементов на страницу)
				pageSize={10}
				onChange={onPageChange}
				showSizeChanger={false}
				showQuickJumper={false}
				showTotal={(total, range) => {
					if (total === 0) return 'Нет результатов'
					return `${range[0]}-${range[1]} из ${total}`
				}}
			/>
		</div>
	)
}

export default Pagination
