import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useAuth } from '../../../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import orderApi from '../../../services/orderApi';
import apiClient from '../../../services/api';
import { sendOrderDetailsToWhatsApp } from '../../../utils/whatsapp';

const OrderHistory = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [cancelling, setCancelling] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelStep, setCancelStep] = useState(1); // 1: confirm, 2: reason, 3: refund
  const [cancelDetails, setCancelDetails] = useState({
    orderId: null,
    reason: '',
    refundMode: 'UPI', // UPI or BANK_TRANSFER
    upiId: '',
    bankAccountHolder: '',
    bankAccountNumber: '',
    bankIfscCode: '',
    bankName: ''
  });

  const statusOptions = [
    { value: 'all', label: 'All Orders' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'shipped', label: 'Shipped' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'cancelled', label: 'Cancelled' }
  ];

  // Resolve product image URL
  const resolveImageUrl = (candidate) => {
    if (!candidate || typeof candidate !== 'string') return '';
    if (/^(https?:)?\/\//i.test(candidate) || candidate.startsWith('data:')) return candidate;
    if (/^[a-zA-Z]:\\/.test(candidate) || candidate.startsWith('\\\\') || candidate.startsWith('/') || candidate.includes('\\')) {
      const parts = candidate.split(/\\|\//);
      candidate = parts[parts.length - 1];
    }
    if (/^[^/]+\.[a-zA-Z0-9]+$/.test(candidate)) {
      candidate = `/admin/products/images/${candidate}`;
    }
    const base = apiClient?.defaults?.baseURL || '';
    return candidate.startsWith('/') ? `${base}${candidate}` : `${base}/${candidate}`;
  };

  // Fetch user orders from API
  useEffect(() => {
    const fetchOrders = async () => {
      if (!user?.email) return;
      
      setLoading(true);
      setError(null);
      
      try {
        const userOrders = await orderApi.getUserOrders(user.email);
        
        // Normalize each order and its items
        const normalized = (userOrders || []).map((order) => {
          const orderStatus = order?.status || 'pending';
          
          return {
            ...order,
            status: orderStatus,
            items: (order?.items || []).map((item) => {
              const resolved = resolveImageUrl(item?.productImage || item?.image || item?.imageUrl || '');
              return { ...item, productImage: resolved };
            }),
          };
        });
        setOrders(normalized);
      } catch (err) {
        console.error('Error fetching orders:', err);
        setError(err.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [user?.email]);

  const filteredOrders = filterStatus === 'all' 
    ? (Array.isArray(orders) ? orders : [])
    : (Array.isArray(orders) ? orders.filter(order => order?.status === filterStatus) : []);

  const getStatusBadge = (status, refundStatus) => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    
    // If refunded, show refund status instead
    if (normalizedStatus === 'refunded' || refundStatus === 'COMPLETED') {
      return { dot: '●', color: 'text-purple-600', text: 'Refunded' };
    }
    
    switch (normalizedStatus) {
      case 'delivered':
        return { dot: '●', color: 'text-green-600', text: 'Delivered' };
      case 'shipped':
        return { dot: '●', color: 'text-orange-600', text: 'Shipped' };
      case 'processing':
        return { dot: '●', color: 'text-blue-600', text: 'Processing' };
      case 'pending':
        return { dot: '●', color: 'text-yellow-600', text: 'Pending' };
      case 'cancelled':
        return { dot: '●', color: 'text-red-600', text: 'Cancelled' };
      default:
        return { dot: '●', color: 'text-blue-600', text: 'Order Confirmed' };
    }
  };

  const getDeliveryDate = (order) => {
    const status = order?.status?.toLowerCase();
    // You can customize this based on your order data
    if (status === 'delivered') {
      return `Delivered on ${order?.updatedAt ? new Date(order.updatedAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }) : 'Unknown'}`;
    }
    return `Arriving by ${order?.expectedDelivery || 'Dec 28'}`;
  };

  const getDeliveryMessage = (order) => {
    const status = order?.status?.toLowerCase();
    
    // Show refund message if refunded
    if (status === 'refunded' || order?.refundStatus === 'COMPLETED') {
      return `Refund of ₹${order?.refundAmount?.toFixed(2) || '0.00'} has been processed`;
    }
    
    switch (status) {
      case 'delivered':
        return 'Your item has been delivered';
      case 'shipped':
        return 'Your item is out for delivery';
      case 'processing':
        return 'Your item has been shipped';
      case 'pending':
        return 'Your order is confirmed';
      case 'cancelled':
        return 'Your order has been cancelled';
      default:
        return 'Order in progress';
    }
  };

  const startCancelFlow = (orderId) => {
    console.log("🔴 startCancelFlow called with orderId:", orderId);
    setCancelDetails((d) => ({ ...d, orderId }));
    setCancelStep(1);
    setShowCancelModal(true);
    console.log("🟢 Modal should now be visible");
  };

  const submitCancellation = async () => {
    const { orderId } = cancelDetails;
    console.log("📤 Submitting cancellation for orderId:", orderId, "with details:", cancelDetails);
    if (!orderId) {
      console.error("❌ No orderId provided");
      return;
    }
    setCancelling(orderId);
    try {
      console.log("🌐 Calling API...");
      const result = await orderApi.cancelOrder(orderId, cancelDetails);
      console.log("✅ API Response:", result);
      setOrders(prev => prev.map(order => order.id === orderId ? result.order : order));
      setShowCancelModal(false);
      const el = document.createElement('div');
      el.className = 'fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white bg-green-600';
      el.innerHTML = `<div class=\"flex items-center gap-2\">Order cancelled successfully. Refund started (if paid online).</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 5000);
    } catch (err) {
      const el = document.createElement('div');
      el.className = 'fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white bg-red-600';
      el.innerHTML = `<div class=\"flex items-center gap-2\">${err.message || 'Failed to cancel order'}</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 5000);
    } finally {
      setCancelling(null);
    }
  };

  // Cancel Modal UI (hoisted declaration before usage)
  function CancelModal() {
    if (!showCancelModal) return null;
    const close = () => { setShowCancelModal(false); setCancelStep(1); };
    const next = () => setCancelStep((s) => Math.min(3, s + 1));
    const back = () => setCancelStep((s) => Math.max(1, s - 1));

    const isRefundModeUPI = cancelDetails.refundMode === 'UPI';
    const canProceedFromStep2 = !!cancelDetails.reason?.trim();
    const canSubmitFromStep3 = isRefundModeUPI
      ? !!cancelDetails.upiId?.trim()
      : !!cancelDetails.bankAccountHolder?.trim() && !!cancelDetails.bankAccountNumber?.trim() && !!cancelDetails.bankIfscCode?.trim() && !!cancelDetails.bankName?.trim();

    return createPortal(
      <div
        className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50"
        onKeyDownCapture={(e) => e.stopPropagation()}
        onMouseDownCapture={(e) => e.stopPropagation()}
        onWheelCapture={(e) => e.stopPropagation()}
      >
        <div
          className="bg-white w-full max-w-md rounded-lg shadow-xl p-6 pointer-events-auto"
          role="dialog"
          aria-modal="true"
          onKeyDown={(e) => e.stopPropagation()}
        >
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Cancel Order</h2>
            <p className="text-sm text-gray-600">Step {cancelStep} of 3</p>
          </div>

          {cancelStep === 1 && (
            <div>
              <p className="text-sm text-gray-700 mb-4">Are you sure you want to cancel this order? This action cannot be undone.</p>
              <div className="flex justify-end gap-2">
                <Button variant="secondary" onClick={close}>No</Button>
                <Button variant="destructive" onClick={next}>Yes, Cancel</Button>
              </div>
            </div>
          )}

          {cancelStep === 2 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Reason for Cancellation</label>
              <textarea
                value={cancelDetails.reason}
                onChange={(e) => setCancelDetails((d) => ({ ...d, reason: e.target.value }))}
                className="w-full border border-gray-300 rounded p-2 text-sm"
                rows={3}
                placeholder="Enter the reason (required)"
                autoFocus
                onKeyDown={(e) => e.stopPropagation()}
              />
              <div className="flex justify-between mt-4">
                <Button variant="secondary" onClick={back}>Back</Button>
                <Button variant="default" disabled={!canProceedFromStep2} onClick={next}>Next</Button>
              </div>
            </div>
          )}

          {cancelStep === 3 && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Refund Method</label>
              <select
                value={cancelDetails.refundMode}
                onChange={(e) => setCancelDetails((d) => ({ ...d, refundMode: e.target.value }))}
                className="w-full border border-gray-300 rounded p-2 text-sm mb-3"
                onKeyDown={(e) => e.stopPropagation()}
              >
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>

              {isRefundModeUPI ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">UPI ID</label>
                  <input
                    type="text"
                    value={cancelDetails.upiId}
                    onChange={(e) => setCancelDetails((d) => ({ ...d, upiId: e.target.value }))}
                    className="w-full border border-gray-300 rounded p-2 text-sm"
                    placeholder="example@upi"
                    autoFocus
                    onKeyDown={(e) => e.stopPropagation()}
                  />
                </div>
              ) : (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Holder Name</label>
                    <input type="text" className="w-full border border-gray-300 rounded p-2 text-sm" value={cancelDetails.bankAccountHolder}
                      onChange={(e) => setCancelDetails((d) => ({ ...d, bankAccountHolder: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Account Number</label>
                    <input type="text" className="w-full border border-gray-300 rounded p-2 text-sm" value={cancelDetails.bankAccountNumber}
                      onChange={(e) => setCancelDetails((d) => ({ ...d, bankAccountNumber: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">IFSC Code</label>
                    <input type="text" className="w-full border border-gray-300 rounded p-2 text-sm" value={cancelDetails.bankIfscCode}
                      onChange={(e) => setCancelDetails((d) => ({ ...d, bankIfscCode: e.target.value }))} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Bank Name</label>
                    <input type="text" className="w-full border border-gray-300 rounded p-2 text-sm" value={cancelDetails.bankName}
                      onChange={(e) => setCancelDetails((d) => ({ ...d, bankName: e.target.value }))} />
                  </div>
                </div>
              )}

              <div className="flex justify-between mt-4">
                <Button variant="secondary" onClick={back}>Back</Button>
                <Button variant="default" disabled={!canSubmitFromStep3} onClick={submitCancellation}>
                  Confirm Cancel & Submit Refund Details
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="space-y-6">
        <CancelModal />
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        </div>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  // CancelModal defined earlier
  // Error state
  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
          <Icon name="AlertCircle" size={48} className="text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Orders</h3>
          <p className="text-red-600 mb-4">{error}</p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <CancelModal />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900">Order History</h1>
        <div className="flex items-center gap-2">
          <Icon name="Filter" size={18} className="text-gray-600" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm font-medium bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
            <Icon name="Package" size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="font-semibold text-gray-900 mb-2">No orders found</h3>
            <p className="text-gray-600 mb-4">
              {filterStatus === 'all' ? "You haven't placed any orders yet." : `No orders with status "${filterStatus}" found.`}
            </p>
            <Button variant="default">Start Shopping</Button>
          </div>
        ) : (
          filteredOrders.map((order) => (
            <div key={order?.id} className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              {/* Order Header */}
              <div className="px-4 py-3 border-b border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="text-sm font-medium text-gray-700">
                    Order #{order?.id} • Placed on {order?.createdAt ? new Date(order.createdAt).toLocaleDateString('en-IN') : 'Unknown date'}
                  </div>
                  <div className="text-sm font-medium text-gray-900">
                    ₹{order?.total?.toFixed(2)}
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="divide-y divide-gray-100">
                {order?.items?.map((item, idx) => {
                  const badge = getStatusBadge(order?.status, order?.refundStatus);
                  return (
                    <div 
                      key={idx}
                      className="px-4 py-4 hover:bg-gray-50 cursor-pointer transition-colors"
                      onClick={() => navigate(`/order-tracking/${order?.id}`)}
                    >
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-20 h-20 bg-gray-100 rounded flex-shrink-0 overflow-hidden">
                          {item?.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item?.productName || 'Product'}
                              className="w-full h-full object-contain p-1"
                              onError={(e) => {
                                e.target.src = '';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-200">
                              <Icon name="Package" size={24} className="text-gray-400" />
                            </div>
                          )}
                        </div>

                        {/* Product Details */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-sm font-semibold text-gray-900 truncate hover:text-blue-600">
                            {item?.productName}
                          </h3>
                          {item?.variant && (
                            <p className="text-xs text-gray-600 mt-1">
                              Color: {item.variant}
                            </p>
                          )}
                          {item?.size && (
                            <p className="text-xs text-gray-600 mt-1">
                              Size: {item.size}
                            </p>
                          )}
                          {item?.quantity && (
                            <p className="text-xs text-gray-600">
                              Qty: {item.quantity}
                            </p>
                          )}
                          <div className="mt-2 text-sm font-semibold text-gray-900">
                            ₹{(item?.price * (item?.quantity || 1)).toFixed(2)}
                          </div>
                        </div>

                        {/* Status Section */}
                        <div className="text-right min-w-[200px]">
                          <div className={`flex items-center justify-end gap-2 text-sm font-medium ${badge.color} mb-2`}>
                            <span>{badge.dot}</span>
                            <span>{badge.text}</span>
                          </div>
                          <p className="text-xs text-gray-600 mb-3">
                            {getDeliveryDate(order)}
                          </p>
                          <p className="text-xs text-gray-500 mb-3">
                            {getDeliveryMessage(order)}
                          </p>
                          {order?.status?.toLowerCase() === 'delivered' && (
                            <Button 
                              variant="link" 
                              className="text-xs text-blue-600 hover:text-blue-700 p-0"
                            >
                              ★ Rate & Review Product
                            </Button>
                          )}
                          {order?.status?.toLowerCase() === 'delivered' && !order?.returnRejected && (
                            <Button 
                              variant="link"
                              className="text-xs text-green-600 hover:text-green-700 p-0 ml-3"
                              onClick={(e) => {
                                e.stopPropagation();
                                navigate(`/order-return/${order?.id}`);
                              }}
                            >
                              ↩ Return & Refund
                            </Button>
                          )}
                          {(order?.status?.toLowerCase() === 'pending' || order?.status?.toLowerCase() === 'processing') && (
                            <Button 
                              variant="link"
                              className="text-xs text-red-600 hover:text-red-700 p-0 ml-3"
                              disabled={cancelling === order?.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                startCancelFlow(order?.id);
                              }}
                            >
                              {cancelling === order?.id ? '✓ Cancelling...' : '✕ Cancel Order'}
                            </Button>
                          )}
                          {order?.returnRejected && (
                            <p className="text-xs text-red-600 mt-2">
                              Return request rejected
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default OrderHistory;