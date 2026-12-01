import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import {
  Alert,
  Card,
  Col,
  Flex,
  List,
  Row,
  Spin,
  Table,
  Tag,
  Typography,
} from 'antd'
import {
  AppstoreOutlined,
  DollarOutlined,
  TeamOutlined,
  WarningOutlined,
} from '@ant-design/icons'
import { getCategories } from '../services/categoryapi.js'
import { getOrders } from '../services/orderapi.js'
import { getPayments } from '../services/paymentapi.js'
import { getProducts } from '../services/productapi.js'

const { Text, Title } = Typography
const LOW_STOCK_THRESHOLD = 10
const API_BASE = import.meta.env.VITE_API_URL

const formatCurrency = (amount) => `$${Number(amount || 0).toFixed(2)}`

function SummaryCard({ title, value, icon, color, details, onClick }) {
  return (
    <Card
      className="dashboard-summary-card"
      styles={{ body: { padding: 16 } }}
      onClick={onClick}
      hoverable={Boolean(onClick)}
    >
      <Flex justify="space-between" align="center" gap={12}>
        <Flex align="center" gap={10}>
          <span
            style={{
              color,
              border: `1px solid ${color}`,
              borderRadius: '50%',
              width: 30,
              height: 30,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            {icon}
          </span>
          <Text strong>{title}</Text>
        </Flex>
        <Text strong style={{ color, fontSize: 16 }}>
          {value}
        </Text>
      </Flex>
      <div style={{ marginTop: 16 }}>
        {details.map(([label, detail]) => (
          <Flex key={label} justify="space-between" style={{ marginTop: 8 }}>
            <Text strong style={{ fontSize: 12 }}>{label}</Text>
            <Text type="secondary" style={{ fontSize: 12 }}>{detail}</Text>
          </Flex>
        ))}
      </div>
    </Card>
  )
}

function HomePage() {
  const navigate = useNavigate()
  const [dashboard, setDashboard] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadDashboard() {
      try {
        setLoading(true)
        setError('')

        const [
          productResult,
          categoryResult,
          orderResult,
          todayOrderResult,
          paymentResult,
          userResponse,
        ] = await Promise.all([
          getProducts(1, 1000),
          getCategories(),
          getOrders({
            page: 1,
            perPage: 6,
            sortBy: 'id',
            sortDirection: 'desc',
          }),
          getOrders({
            page: 1,
            perPage: 1000,
            sortBy: 'id',
            sortDirection: 'desc',
            today: true,
          }),
          getPayments(1, 'all', 1000),
          fetch(`${API_BASE}/users?per_page=1000`, {
            headers: { Accept: 'application/json' },
          }),
        ])

        if (!userResponse.ok) {
          throw new Error(`Failed to fetch staff (${userResponse.status})`)
        }

        const userResult = await userResponse.json()
        if (!active) return

        const products = productResult.products
        const users = userResult.data || []
        const staff = users.filter((user) =>
          ['admin', 'cashier'].includes(user.role?.toLowerCase()),
        )
        const paymentsByOrderId = new Map()
        for (const payment of paymentResult.payments) {
          const orderPayments = paymentsByOrderId.get(payment.orderId) || []
          orderPayments.push(payment.amount)
          paymentsByOrderId.set(payment.orderId, orderPayments)
        }
        const paidOrdersToday = todayOrderResult.orders.filter(
          (order) =>
            ['completed', 'paid'].includes(order.status.toLowerCase()) &&
            paymentsByOrderId.has(order.id),
        )
        const todaysSales = paidOrdersToday.reduce(
          (total, order) =>
            total +
            paymentsByOrderId
              .get(order.id)
              .reduce((orderTotal, amount) => orderTotal + amount, 0),
          0,
        )
        const stockAlerts = products
          .filter((product) => product.quantity <= LOW_STOCK_THRESHOLD)
          .sort((a, b) => a.quantity - b.quantity)

        setDashboard({
          totalProducts: productResult.pagination.total,
          activeProducts: products.filter(
            (product) => product.status.toLowerCase() === 'active',
          ).length,
          categories: categoryResult.pagination.total,
          orders: orderResult.orders,
          paymentsToday: paidOrdersToday.length,
          salesToday: todaysSales,
          averageOrder:
            paidOrdersToday.length > 0
              ? todaysSales / paidOrdersToday.length
              : 0,
          stockAlerts,
          lowStockCount: stockAlerts.filter(
            (product) => product.quantity > 0,
          ).length,
          outOfStockCount: stockAlerts.filter(
            (product) => product.quantity === 0,
          ).length,
          staff,
          suspendedCount: staff.filter(
            (user) => user.status?.toLowerCase() === 'suspended',
          ).length,
          usersById: new Map(users.map((user) => [user.id, user.name])),
        })
      } catch (loadError) {
        if (active) {
          setError(loadError.message || 'Failed to load dashboard data.')
        }
      } finally {
        if (active) setLoading(false)
      }
    }

    loadDashboard()

    return () => {
      active = false
    }
  }, [])

  const columns = [
    {
      title: 'Invoice',
      dataIndex: 'invoiceNo',
      key: 'invoiceNo',
    },
    {
      title: 'Customer',
      key: 'customer',
      render: (_, order) =>
        order.customerName && order.customerName.toLowerCase() !== 'moc'
          ? order.customerName
          : 'Walk-in',
    },
    {
      title: 'Cashier',
      key: 'cashier',
      render: (_, order) =>
        dashboard?.usersById.get(order.cashierId) || '—',
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      render: (total) => <Text strong>{formatCurrency(total)}</Text>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => {
        const colors = {
          Completed: 'success',
          Paid: 'success',
          Pending: 'warning',
          Cancelled: 'error',
          Refunded: 'error',
        }

        return <Tag color={colors[status] || 'default'}>{status}</Tag>
      },
    },
  ]

  return (
    <div
      className="dashboard-page"
      style={{
        margin: -28,
        padding: 24,
        minHeight: 'calc(100vh - 180px)',
        background: '#f1f4f9',
        color: '#0f172a',
      }}
    >
      <div style={{ marginBottom: 16 }}>
        <Title level={4} style={{ margin: 0, color: '#0f172a' }}>
          Dashboard
        </Title>
        <Text type="secondary">Store overview for today</Text>
      </div>

      {error && (
        <Alert
          message="Dashboard data could not be loaded"
          description={error}
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      <Spin spinning={loading}>
        {dashboard && (
          <>
            <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
              <Col xs={24} sm={12} xl={6}>
                <SummaryCard
                  title="Sales Today"
                  value={formatCurrency(dashboard.salesToday)}
                  icon={<DollarOutlined />}
                  color="#00bfa5"
                  details={[
                    ['Paid orders', dashboard.paymentsToday],
                    ['Avg. order', formatCurrency(dashboard.averageOrder)],
                  ]}
                />
              </Col>
              <Col xs={24} sm={12} xl={6}>
                <SummaryCard
                  title="Products"
                  value={dashboard.totalProducts}
                  icon={<AppstoreOutlined />}
                  color="#3478f6"
                  onClick={() => navigate('/products')}
                  details={[
                    ['Categories', dashboard.categories],
                    ['Active', dashboard.activeProducts],
                  ]}
                />
              </Col>
              <Col xs={24} sm={12} xl={6}>
                <SummaryCard
                  title="Stock Alerts"
                  value={dashboard.stockAlerts.length}
                  icon={<WarningOutlined />}
                  color="#ff9800"
                  details={[
                    ['Low stock', dashboard.lowStockCount],
                    ['Out of stock', dashboard.outOfStockCount],
                  ]}
                />
              </Col>
              <Col xs={24} sm={12} xl={6}>
                <SummaryCard
                  title="Employees"
                  value={dashboard.staff.filter(
                    (user) => user.status?.toLowerCase() === 'active',
                  ).length}
                  icon={<TeamOutlined />}
                  color="#854dff"
                  onClick={() => navigate('/users')}
                  details={[
                    ['Total staff', dashboard.staff.length],
                    ['Suspended', dashboard.suspendedCount],
                  ]}
                />
              </Col>
            </Row>

            <Row gutter={[16, 16]}>
              <Col xs={24} xl={16}>
                <Card
                  title={<Text strong>Recent orders</Text>}
                  className="dashboard-panel"
                  styles={{ body: { padding: '0 16px 16px' } }}
                >
                  <Table
                    rowKey="id"
                    columns={columns}
                    dataSource={dashboard.orders}
                    pagination={false}
                    size="small"
                    scroll={{ x: 620 }}
                    locale={{ emptyText: 'No orders yet.' }}
                  />
                </Card>
              </Col>
              <Col xs={24} xl={8}>
                <Card
                  title={<Text strong>Stock alerts</Text>}
                  className="dashboard-panel"
                  style={{ height: '100%' }}
                  styles={{ body: { padding: '0 16px 16px' } }}
                >
                  <List
                    dataSource={dashboard.stockAlerts.slice(0, 8)}
                    locale={{ emptyText: 'All products are well stocked.' }}
                    renderItem={(product) => (
                      <List.Item
                        key={product.id}
                        style={{ padding: '10px 0' }}
                      >
                        <Text>{product.name}</Text>
                        <Tag
                          color={product.quantity === 0 ? 'error' : 'warning'}
                          style={{ marginInlineEnd: 0 }}
                        >
                          {product.quantity === 0
                            ? 'Out'
                            : `${product.quantity} left`}
                        </Tag>
                      </List.Item>
                    )}
                  />
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Spin>
    </div>
  )
}

export default HomePage
