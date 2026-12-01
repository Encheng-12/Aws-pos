import { useEffect, useState } from "react";
import { Outlet, useLocation, Link } from "react-router";
import { Layout, Breadcrumb, Typography, ConfigProvider, Drawer, Button, Grid } from "antd";
import { MenuOutlined } from "@ant-design/icons";
import Navigation from "../components/Navigation.jsx";

const { Header, Content, Sider, Footer } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const screens = useBreakpoint();
  const isMobile = screens.md === false;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const breadcrumbMap = {
    "/home": ["Overview"],
    "/products": ["Products"],
    "/users": ["Users"],
    "/add-product": ["Add Product"],
    "/team": ["Team"],
    "/team/team-1": ["Team", "Team 1"],
    "/team/team-2": ["Team", "Team 2"],
    "/stock-movement": ["Stock Movement"],
    "/payments": ["Payments"],
  };

  const currentBreadcrumbs = breadcrumbMap[location.pathname] || ["Overview"];

  const breadcrumbItems = [
    {
      title: <Link to="/">Inventory</Link>,
    },
    ...currentBreadcrumbs.map((crumb, index) => ({
      title:
        index === currentBreadcrumbs.length - 1 ? crumb : <Text>{crumb}</Text>,
    })),
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <ConfigProvider
        theme={{
          components: {
            Layout: {
              siderBg: "white",
              triggerBg: "white",
              triggerColor: "black",
            },
            Menu: {
              itemSelectedBg: "#BBF1D2",
              itemSelectedColor: "black",
              itemSelectedBorderColor: "red",
              // activeBarWidth: 3,
              // activeBarBorderWidth: 0,
            },
          },
        }}
      >
        {isMobile ? (
          <Drawer
            className="mobile-nav-drawer"
            placement="left"
            open={mobileMenuOpen}
            onClose={() => setMobileMenuOpen(false)}
            size={280}
            styles={{ header: { display: "none" }, body: { padding: 0 } }}
            destroyOnHidden
          >
            <Navigation isCollapsed={false} />
          </Drawer>
        ) : (
          <Sider
            className="desktop-sider"
            collapsible
            collapsed={collapsed}
            onCollapse={(value) => setCollapsed(value)}
            width={240}
            collapsedWidth={80}
            style={{
              overflow: "auto",
              height: "100vh",
              position: "sticky",
              top: 0,
              left: 0,
              background: "#001529",
            }}
          >
            <Navigation isCollapsed={collapsed} />
          </Sider>
        )}
      </ConfigProvider>

      <Layout style={{ background: "#f5f7fa" }}>
        <Header
          className="app-header"
          style={{
            padding: isMobile ? "0 16px" : "0 24px",
            background: "#ffffff",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            borderBottom: "1px solid #e8e8e8",
            height: 56,
            lineHeight: "56px",
          }}
        >
          {isMobile ? (
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Button
                type="text"
                icon={<MenuOutlined />}
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Open navigation"
                style={{ width: 40, height: 40 }}
              />
              <Text strong style={{ color: "#22a95a", fontSize: 18 }}>
                MyPOS
              </Text>
            </div>
          ) : (
            <div
              className="window-controls"
              aria-hidden="true"
              style={{ display: "flex", gap: 8, alignItems: "center" }}
            />
          )}
          {!isMobile && (
            <Text type="secondary" style={{ fontSize: 13, fontWeight: 500 }}>
              React Inventory Practice • Ant Design UI
            </Text>
          )}
        </Header>

        <Content
          className="app-content"
          style={{
            margin: isMobile ? "12px 12px 0" : "20px 24px 0",
            minHeight: 280,
          }}
        >
          {!isMobile && (
            <Breadcrumb items={breadcrumbItems} style={{ marginBottom: 16 }} />
          )}
          <div
            className="content-surface"
            style={{
              padding: isMobile ? 12 : 28,
              background: "#ffffff",
              borderRadius: 10,
              minHeight: "calc(100vh - 180px)",
              boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
            }}
          >
            <Outlet />
          </div>
        </Content>

        <Footer
          style={{
            textAlign: "center",
            color: "#8c8c8c",
            padding: "16px 50px",
          }}
        >
          Stock Starter © {new Date().getFullYear()} — Built with React & Ant
          Design
        </Footer>
      </Layout>
    </Layout>
  );
}

export default MainLayout;
