import { Card, Typography, Button, Flex } from 'antd'
import { GlobalOutlined, PlusOutlined, MinusOutlined } from '@ant-design/icons'

const { Text, Title } = Typography

function ManualOrderCard({ item, onIncrease, onDecrease, onRemove, hideControls = false }) {
  if (!item) return null

  const unitPrice = Number(item.price || item.sellingPrice || 0)
  const quantity = Number(item.quantity || 0)
  const imageUrl = item.product?.imageUrl || item.imageUrl

  return (
    <Card
      hoverable
      style={{
        borderRadius: 12,
        borderColor: '#e5e7eb',
        width: '100%',
        height: hideControls ? undefined : 360,
        boxSizing: 'border-box',
        marginBottom: hideControls ? 12 : 0,
        boxShadow: '0 1px 3px rgba(0,0,0,0.03)',
      }}
      styles={{
        body: {
          padding: '16px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          height: hideControls ? undefined : '100%',
          boxSizing: 'border-box',
          overflow: hideControls ? undefined : 'hidden',
        },
      }}
    >
      <div style={hideControls ? undefined : { minHeight: 0, overflow: 'hidden' }}>
        {hideControls ? (
          imageUrl && (
            <img
              src={imageUrl}
              alt={item.name}
              style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 8, marginBottom: 12 }}
            />
          )
        ) : (
          <div
            style={{
              width: '100%',
              height: 150,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              background: '#f3f4f6',
              borderRadius: 8,
              marginBottom: 12,
              overflow: 'hidden',
            }}
          >
            {imageUrl ? (
              <img src={imageUrl} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <GlobalOutlined style={{ color: '#9ca3af', fontSize: 32 }} />
            )}
          </div>
        )}
        {/* Header: Icon & Name */}
        <Flex justify="space-between" align="center" style={{ marginBottom: 12 }}>
          <Flex align="center" gap={8} style={{ minWidth: 0, overflow: 'hidden' }}>
            <GlobalOutlined style={{ color: '#059669', fontSize: 18, flexShrink: 0 }} />
            <Title
              level={5}
              ellipsis={{ tooltip: item.name }}
              style={{ minWidth: 0, margin: 0, fontWeight: 700, fontSize: 15 }}
            >
              {item.name}
            </Title>
          </Flex>
        </Flex>

        {/* Details Grid */}
        <Flex vertical gap={6} style={{ marginBottom: hideControls ? 0 : 16 }}>
          <Flex justify="space-between">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Unit Price
            </Text>
            <Text style={{ fontSize: 12, color: '#4b5563' }}>
              ${unitPrice.toFixed(2)}
            </Text>
          </Flex>

          <Flex justify="space-between">
            <Text type="secondary" style={{ fontSize: 12 }}>
              Quantity
            </Text>
            <Text style={{ fontSize: 12, color: '#4b5563' }}>
              {quantity} units
            </Text>
          </Flex>

          {(item.product?.category || item.category) && (
            <Flex justify="space-between" gap={8}>
              <Text type="secondary" style={{ fontSize: 12 }}>
                Category
              </Text>
              <Text
                ellipsis={{ tooltip: item.product?.category || item.category }}
                style={{ maxWidth: '60%', fontSize: 12, color: '#4b5563', textAlign: 'right' }}
              >
                {item.product?.category || item.category}
              </Text>
            </Flex>
          )}
        </Flex>
      </div>

      {/* Centered Footer Controls */}
      {!hideControls && (
        <Flex
          justify="center"
          align="center"
          style={{ paddingTop: 10, borderTop: '1px solid #f3f4f6' }}
        >
          <Flex align="center" gap={12}>
            <Button
              size="small"
              shape="circle"
              icon={<MinusOutlined />}
              style={{ borderRadius: '50%' }}
              onClick={(e) => {
                e.stopPropagation()
                onDecrease && onDecrease(item)
              }}
            />
            <Text strong style={{ minWidth: 24, textAlign: 'center', fontSize: 14 }}>
              {quantity}
            </Text>
            <Button
              size="small"
              shape="circle"
              icon={<PlusOutlined />}
              style={{ borderRadius: '50%' }}
              onClick={(e) => {
                e.stopPropagation()
                onIncrease && onIncrease(item)
              }}
            />
          </Flex>
        </Flex>
      )}
    </Card>
  )
}

export default ManualOrderCard