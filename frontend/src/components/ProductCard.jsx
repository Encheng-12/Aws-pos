import { Card, Tag, Typography, Button, Flex } from 'antd'
import { GlobalOutlined, DeleteOutlined } from '@ant-design/icons'

const { Text, Title } = Typography

function ProductCard({ product, onEdit, onDelete }) {
  if (!product) return null

  const isActive = product.status === 'Active' || product.status === 'active'

  return (
    <Card
      hoverable
      onClick={() => onEdit && onEdit(product)}
      style={{
        borderRadius: 12,
        borderColor: '#e5e7eb',
        width: '100%',
        height: 360,
        boxSizing: 'border-box',
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}
      styles={{
        body: {
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: '100%',
          boxSizing: 'border-box',
          overflow: 'hidden',
        },
      }}
    >
      <div
        style={{
          width: '100%',
          height: 150,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#f3f4f6',
          borderRadius: 8,
          overflow: 'hidden',
        }}
      >
        {product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
          />
        ) : (
          <GlobalOutlined style={{ color: '#9ca3af', fontSize: 32 }} />
        )}
      </div>
      {/* Header: Icon, Name & Quantity */}
      <Flex justify="space-between" align="center">
        <Flex align="center" gap={8} style={{ minWidth: 0, overflow: 'hidden' }}>
          <GlobalOutlined style={{ color: '#059669', fontSize: 18 }} />
          <Title
            level={5}
            ellipsis={{ tooltip: product.name }}
            style={{ minWidth: 0, margin: 0, fontWeight: 700, fontSize: 15 }}
          >
            {product.name}
          </Title>
        </Flex>
        <Text strong style={{ color: '#059669', fontSize: 15 }}>
          {product.quantity}
        </Text>
      </Flex>

      {/* Details Grid */}
      <Flex vertical gap={6}>
        <Flex justify="space-between" gap={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>Category</Text>
          <Text
            ellipsis={{ tooltip: product.category }}
            style={{ maxWidth: '60%', fontSize: 12, color: '#4b5563', textAlign: 'right' }}
          >
            {product.category}
          </Text>
        </Flex>

        <Flex justify="space-between" gap={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>Selling Price / Cost</Text>
          <Text ellipsis style={{ maxWidth: '60%', fontSize: 12, color: '#4b5563', textAlign: 'right' }}>
            ${Number(product.sellingPrice || 0).toFixed(2)} / ${Number(product.costPrice || 0).toFixed(2)}
          </Text>
        </Flex>

        <Flex justify="space-between" gap={8}>
          <Text type="secondary" style={{ fontSize: 12 }}>Barcode</Text>
          <Text
            ellipsis={{ tooltip: product.barcode || '-' }}
            style={{ maxWidth: '60%', fontSize: 12, color: '#4b5563', textAlign: 'right' }}
          >
            {product.barcode || '-'}
          </Text>
        </Flex>
      </Flex>

      {/* Card Footer: Status Tag & Delete Action */}
      <Flex justify="space-between" align="center" style={{ paddingTop: 8 }}>
        <Tag
          color={isActive ? 'success' : 'default'}
          style={{
            borderRadius: 12,
            padding: '2px 10px',
            fontSize: 11,
            fontWeight: 500,
          }}
        >
          {isActive ? 'active' : 'inactive'}
        </Tag>

        <Button
          type="text"
          danger
          icon={<DeleteOutlined />}
          style={{ borderRadius: 6 }}
          onClick={(e) => {
            e.stopPropagation() // Prevent triggering card click (edit)
            onDelete && onDelete(product.id)
          }}
        />
      </Flex>
    </Card>
  )
}

export default ProductCard