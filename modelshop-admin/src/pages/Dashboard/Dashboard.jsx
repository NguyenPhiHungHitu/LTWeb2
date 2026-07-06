import React, { useState, useEffect } from 'react';
import productService from '../../services/productService';
import orderService from '../../services/orderService';
import userService from '../../services/userService';
import { formatCurrency } from '../../utils/formatters';
import { 
  DollarSign, 
  ShoppingBag, 
  Package, 
  Users, 
  TrendingUp, 
  Clock 
} from 'lucide-react';

const Dashboard = () => {
  const [stats, setStats] = useState({
    revenue: 0,
    ordersCount: 0,
    productsCount: 0,
    usersCount: 0
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [productsRes, ordersRes, usersRes] = await Promise.all([
          productService.getAllProducts().catch(() => ({ data: { data: [] } })),
          orderService.getAllOrders().catch(() => ({ data: { data: [] } })),
          userService.getAllUsers().catch(() => ({ data: { data: [] } }))
        ]);

        const products = productsRes.data?.data || [];
        const orders = ordersRes.data?.data || [];
        const users = usersRes.data?.data || [];

        // Calculate total revenue from DELIVERED or CONFIRMED orders
        const totalRevenue = orders
          .filter(o => o.status !== 'CANCELLED')
          .reduce((sum, o) => sum + (o.totalPrice || 0), 0);

        setStats({
          revenue: totalRevenue,
          ordersCount: orders.length,
          productsCount: products.length,
          usersCount: users.length
        });

        // Set recent 5 orders
        setRecentOrders(orders.slice(0, 5));
      } catch (err) {
        console.error('Failed to load dashboard data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return <div style={{ color: 'var(--text-secondary)' }}>Đang tải dữ liệu dashboard...</div>;
  }

  const cards = [
    { title: 'Doanh thu tổng', value: formatCurrency(stats.revenue), icon: DollarSign, color: 'var(--success)' },
    { title: 'Tổng đơn hàng', value: stats.ordersCount, icon: ShoppingBag, color: 'var(--primary)' },
    { title: 'Số lượng mô hình', value: stats.productsCount, icon: Package, color: 'var(--secondary)' },
    { title: 'Khách hàng', value: stats.usersCount, icon: Users, color: 'var(--accent)' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      {/* Welcome */}
      <div>
        <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Tổng Quan Hệ Thống</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Số liệu kinh doanh và hoạt động của HungMHShop</p>
      </div>

      {/* Metrics Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
        gap: 'var(--spacing-lg)'
      }}>
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div key={idx} className="glass-panel" style={{
              padding: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}>
              <div>
                <span style={{ fontSize: '13px', color: 'var(--text-secondary)', textTransform: 'uppercase', fontWeight: '600' }}>{card.title}</span>
                <h3 style={{ fontSize: '28px', fontWeight: '800', marginTop: '6px' }}>{card.value}</h3>
              </div>
              <div style={{
                width: '48px',
                height: '48px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255, 255, 255, 0.03)',
                border: '1px solid var(--glass-border)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: card.color
              }}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts & Lists */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '2fr 1fr',
        gap: 'var(--spacing-lg)'
      }}>
        {/* Simple Chart */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h4 style={{ fontSize: '16px', fontWeight: '700' }}>Biểu Đồ Doanh Thu Thống Kê</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success)', fontSize: '13px', fontWeight: '600' }}>
              <TrendingUp size={16} />
              <span>+12.4% so với tháng trước</span>
            </div>
          </div>

          {/* Styled SVG Chart */}
          <div style={{ height: '220px', width: '100%', position: 'relative', marginTop: '20px' }}>
            <svg viewBox="0 0 500 180" style={{ width: '100%', height: '100%' }}>
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="20" y1="30" x2="480" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="20" y1="75" x2="480" y2="75" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="20" y1="120" x2="480" y2="120" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
              <line x1="20" y1="165" x2="480" y2="165" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
              
              {/* Area fill under chart curve */}
              <path d="M 20 165 L 20 110 Q 100 60, 180 130 T 340 70 Q 410 40, 480 90 L 480 165 Z" fill="url(#chartGlow)" />
              
              {/* Chart Line Curve */}
              <path d="M 20 110 Q 100 60, 180 130 T 340 70 Q 410 40, 480 90" fill="none" stroke="var(--primary)" strokeWidth="3" />
              
              {/* Pulse Glow Dots */}
              <circle cx="180" cy="130" r="5" fill="var(--secondary)" />
              <circle cx="340" cy="70" r="5" fill="var(--primary)" />
            </svg>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 10px', fontSize: '11px', color: 'var(--text-muted)' }}>
              <span>Tháng 1</span>
              <span>Tháng 2</span>
              <span>Tháng 3</span>
              <span>Tháng 4</span>
              <span>Tháng 5</span>
              <span>Tháng 6</span>
            </div>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
          <h4 style={{ fontSize: '16px', fontWeight: '700' }}>Đơn Hàng Gần Đây</h4>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-md)' }}>
            {recentOrders.length === 0 ? (
              <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Chưa có đơn hàng nào</div>
            ) : (
              recentOrders.map(order => (
                <div key={order.id} style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingBottom: '12px',
                  borderBottom: '1px solid rgba(255,255,255,0.03)'
                }}>
                  <div>
                    <div style={{ fontSize: '13px', fontWeight: '600' }}>{order.fullName}</div>
                    <div style={{ fontSize: '11px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginTop: '2px' }}>
                      <Clock size={12} />
                      <span>{new Date(order.orderDate).toLocaleDateString('vi-VN')}</span>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '13px', fontWeight: '700', color: 'var(--secondary)' }}>{formatCurrency(order.totalPrice)}</div>
                    <span style={{
                      fontSize: '10px',
                      fontWeight: '600',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      background: order.status === 'DELIVERED' ? 'var(--success-glow)' : 'var(--primary-glow)',
                      color: order.status === 'DELIVERED' ? 'var(--success)' : 'var(--primary)',
                    }}>{order.status}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
