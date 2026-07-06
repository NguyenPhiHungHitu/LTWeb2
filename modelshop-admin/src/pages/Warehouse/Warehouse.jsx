import React, { useState, useEffect } from 'react';
import productStoreService from '../../services/productStoreService';
import productService from '../../services/productService';
import useAuth from '../../hooks/useAuth';
import { Plus, Trash2, X, Archive, Calendar, DollarSign, Tag } from 'lucide-react';
import { formatCurrency } from '../../utils/formatters';

const Warehouse = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [currentStore, setCurrentStore] = useState(null);

  const [formData, setFormData] = useState({
    productId: '',
    priceroot: 0,
    qty: '1'
  });
  const [formError, setFormError] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [storesRes, productsRes] = await Promise.all([
        productStoreService.getAllProductStores(),
        productService.getAllProducts()
      ]);
      setStores(storesRes.data?.data || []);
      const productsList = productsRes.data?.data || [];
      setProducts(productsList);

      if (productsList.length > 0) {
        setFormData(prev => ({ ...prev, productId: productsList[0].id }));
      }
    } catch (err) {
      console.error('Failed to load warehouse data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenAddModal = () => {
    setCurrentStore(null);
    setFormData({
      productId: products.length > 0 ? products[0].id : '',
      priceroot: 0,
      qty: '1'
    });
    setFormError('');
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Bạn có chắc chắn muốn xóa bản ghi nhập kho này? Tồn kho thực tế không tự thay đổi!')) {
      try {
        await productStoreService.deleteProductStore(id);
        loadData();
      } catch (err) {
        alert(err.response?.data?.message || 'Không thể xóa bản ghi này!');
      }
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!formData.productId || formData.priceroot <= 0 || !formData.qty) {
      setFormError('Vui lòng điền đầy đủ thông tin hợp lệ!');
      return;
    }

    try {
      const payload = {
        productId: parseInt(formData.productId),
        priceroot: parseFloat(formData.priceroot),
        qty: String(formData.qty),
        createdBy: user?.id || 1,
        updatedBy: user?.id || 1
      };

      await productStoreService.createProductStore(payload);
      
      // Bonus logical touch: we can also update the stock of the product in the product table!
      // But since backend might handle this or we can let admin manage product stock directly in the modal, 
      // let's just create the warehouse entry as a log as required by the schema.
      
      setShowModal(false);
      loadData();
    } catch (err) {
      setFormError(err.response?.data?.message || 'Có lỗi xảy ra khi nhập kho!');
    }
  };

  const getProductInfo = (productId) => {
    const p = products.find(prod => prod.id === productId);
    return p ? { name: p.name, image: p.imageUrl } : { name: `Sản phẩm #${productId}`, image: '' };
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-xl)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ fontSize: '24px', fontWeight: '800' }}>Quản Lý Nhập Kho (ProductStore)</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>Theo dõi lịch sử nhập hàng mô hình, kiểm tra giá gốc đầu vào và số lượng nhập kho</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAddModal}>
          <Plus size={16} />
          <span>Nhập lô hàng mới</span>
        </button>
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-secondary)' }}>Đang tải danh sách kho...</div>
      ) : (
        <div className="table-container glass-panel">
          <table className="admin-table">
            <thead>
              <tr>
                <th style={{ width: '80px' }}>Lô ID</th>
                <th>Hình ảnh</th>
                <th>Tên mô hình</th>
                <th>Giá nhập gốc</th>
                <th>Số lượng nhập</th>
                <th>Ngày nhập</th>
                <th>Người thực hiện</th>
                <th style={{ width: '100px', textAlign: 'right' }}>Hành động</th>
              </tr>
            </thead>
            <tbody>
              {stores.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: 'var(--text-secondary)', padding: '24px' }}>
                    Kho trống. Chưa có ghi nhận lô hàng nhập nào.
                  </td>
                </tr>
              ) : (
                stores.map((store) => {
                  const prod = getProductInfo(store.productId);
                  return (
                    <tr key={store.id}>
                      <td>#{store.id}</td>
                      <td>
                        <img 
                          src={prod.image || 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40"><rect width="40" height="40" fill="%231e293b"/></svg>'} 
                          alt={prod.name} 
                          style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: '600', color: '#fff' }}>{prod.name}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>Mã SP: #{store.productId}</div>
                      </td>
                      <td style={{ color: 'var(--accent)', fontWeight: '700' }}>
                        {formatCurrency(store.priceroot)}
                      </td>
                      <td style={{ fontWeight: '700' }}>
                        {store.qty} chiếc
                      </td>
                      <td>{new Date(store.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td>Admin #{store.createdBy}</td>
                      <td style={{ textAlign: 'right' }}>
                        <button className="action-btn delete" onClick={() => handleDelete(store.id)} title="Xóa">
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="modal-content glass-panel" style={{ maxWidth: '500px' }}>
            <div className="modal-header">
              <h3>Nhập Kho Mô Hình</h3>
              <button className="close-btn" onClick={() => setShowModal(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleFormSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '16px' }}>
              <div>
                <label className="form-label">Chọn mô hình nhập hàng</label>
                <select 
                  className="form-input" 
                  value={formData.productId} 
                  onChange={(e) => setFormData(prev => ({ ...prev, productId: e.target.value }))}
                  required
                >
                  {products.length === 0 ? (
                    <option value="">-- Chưa có sản phẩm --</option>
                  ) : (
                    products.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (Tồn hiện tại: {p.stock})</option>
                    ))
                  )}
                </select>
              </div>

              <div>
                <label className="form-label">Giá nhập gốc (Priceroot)</label>
                <div style={{ position: 'relative' }}>
                  <input 
                    type="number" 
                    className="form-input" 
                    value={formData.priceroot} 
                    onChange={(e) => setFormData(prev => ({ ...prev, priceroot: parseFloat(e.target.value) || 0 }))} 
                    placeholder="Nhập giá vốn gốc..."
                    required 
                  />
                </div>
              </div>

              <div>
                <label className="form-label">Số lượng nhập (Qty)</label>
                <input 
                  type="text" 
                  className="form-input" 
                  value={formData.qty} 
                  onChange={(e) => setFormData(prev => ({ ...prev, qty: e.target.value }))} 
                  placeholder="Nhập số lượng (Ví dụ: 50)"
                  required 
                />
              </div>

              {formError && (
                <div style={{ color: 'var(--danger)', fontSize: '13px', fontWeight: '600' }}>
                  {formError}
                </div>
              )}

              <div className="modal-footer" style={{ marginTop: '8px' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Hủy</button>
                <button type="submit" className="btn btn-primary">Xác nhận nhập kho</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Warehouse;
