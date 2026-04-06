import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import Icon from '../../components/AppIcon';
import Button from '../../components/ui/Button';
import Image from '../../components/AppImage';
import orderApi from '../../services/orderApi';
import apiClient from '../../services/api';
import { sendOrderDetailsToWhatsApp } from '../../utils/whatsapp';
import { downloadInvoice, printInvoice } from '../../utils/invoiceGenerator';

const OrderTracking = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedSection, setExpandedSection] = useState(null);
  const [actionLoading, setActionLoading] = useState(null); // 'cancel' | 'return' | null
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelStep, setCancelStep] = useState(1);
  const [cancelDetails, setCancelDetails] = useState({
    orderId: null,
    reason: '',
    refundMode: 'UPI',
    upiId: '',
    bankAccountHolder: '',
    bankAccountNumber: '',
    bankIfscCode: '',
    bankName: ''
  });

  // simple toast helper
  const showToast = (message, type = 'success') => {
    try {
      const el = document.createElement('div');
      el.className = `fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white ${
        type === 'success' ? 'bg-green-600' : type === 'warning' ? 'bg-yellow-600' : 'bg-red-600'
      }`;
      el.innerHTML = `<div class="flex items-center gap-2">${message}</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    } catch (_) {
      // no-op fallback
    }
  };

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

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        setError(null);
        console.log('Fetching order with ID:', orderId);
        
        const fetchedOrder = await orderApi.getOrderById(orderId);
        console.log('Order fetched successfully:', fetchedOrder);
        
        // Normalize images
        const normalizedOrder = {
          ...fetchedOrder,
          items: (fetchedOrder?.items || []).map((item) => ({
            ...item,
            productImage: resolveImageUrl(item?.productImage || item?.image || item?.imageUrl || ''),
          })),
        };
        
        setOrder(normalizedOrder);
        setError(null);
      } catch (err) {
        console.error('Error fetching order:', err);
        setError(err.message || 'Failed to load order details. Please make sure the order ID is valid.');
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  const getStatusColor = (status) => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'refunded':
        return 'text-purple-600';
      case 'delivered':
        return 'text-green-600';
      case 'shipped':
        return 'text-blue-600';
      case 'processing':
        return 'text-orange-600';
      case 'pending':
        return 'text-yellow-600';
      case 'cancelled':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusBgColor = (status) => {
    const normalizedStatus = status?.toLowerCase() || 'pending';
    switch (normalizedStatus) {
      case 'refunded':
        return 'bg-purple-50';
      case 'delivered':
        return 'bg-green-50';
      case 'shipped':
        return 'bg-blue-50';
      case 'processing':
        return 'bg-orange-50';
      case 'pending':
        return 'bg-yellow-50';
      case 'cancelled':
        return 'bg-red-50';
      default:
        return 'bg-gray-50';
    }
  };

  const getStatusTimeline = () => {
    const status = order?.status?.toLowerCase() || 'pending';
    const timeline = [
      { label: 'Order Confirmed', status: 'confirmed', active: true },
      { label: 'Processing', status: 'processing', active: ['processing', 'shipped', 'delivered'].includes(status) },
      { label: 'Shipped', status: 'shipped', active: ['shipped', 'delivered'].includes(status) },
      { label: 'Out For Delivery', status: 'outfordelivery', active: ['delivered'].includes(status) },
      { label: 'Delivered', status: 'delivered', active: status === 'delivered' },
    ];
    return timeline;
  };

  // Action helpers
  const status = (order?.status || '').toLowerCase();
  const canCancel = ['pending', 'processing'].includes(status);
  // Prefer explicit delivered timestamps if provided by API
  const deliveredAt = order?.deliveredAt || order?.statusUpdatedAt || null;
  const deliveredMs = deliveredAt ? new Date(deliveredAt).getTime() : null;
  const hoursSinceDelivery = deliveredMs ? Math.floor((Date.now() - deliveredMs) / (1000 * 60 * 60)) : null;
  
  // Check if return is allowed:
  // 1. Order must be delivered
  // 2. Within 24 hours of delivery
  // 3. Not previously rejected
  const canReturn = status === 'delivered' && 
    !order?.returnRejected && 
    (deliveredMs ? (Date.now() - deliveredMs) <= 24 * 60 * 60 * 1000 : true);

  const handleCancelOrder = () => {
    if (!canCancel) {
      showToast('Cancellation unavailable after the order is shipped.', 'error');
      return;
    }
    setCancelDetails((d) => ({ ...d, orderId: order.id }));
    setCancelStep(1);
    setShowCancelModal(true);
  };

  const submitCancellation = async () => {
    const { orderId } = cancelDetails;
    console.log("📤 Submitting cancellation for orderId:", orderId, "with details:", cancelDetails);
    if (!orderId) {
      showToast('Order ID is required', 'error');
      return;
    }
    try {
      console.log("🌐 Calling API...");
      const result = await orderApi.cancelOrder(orderId, cancelDetails);
      console.log("✅ API Response:", result);
      setOrder(result.order);
      setShowCancelModal(false);
      showToast('Order cancelled successfully. Refund initiated (if paid online).', 'success');
      // Redirect to order history
      setTimeout(() => navigate('/user-account-dashboard'), 400);
    } catch (err) {
      console.error("❌ Cancel failed:", err);
      showToast(err?.message || 'Failed to cancel order', 'error');
    }
  };

  // Cancel Modal Component
  function CancelModalComponent() {
    if (!showCancelModal) return null;
    const close = () => { setShowCancelModal(false); setCancelStep(1); };
    const next = () => setCancelStep((s) => Math.min(3, s + 1));
    const back = () => setCancelStep((s) => Math.max(1, s - 1));

    const isRefundModeUPI = cancelDetails.refundMode === 'UPI';
    const canProceedFromStep2 = !!cancelDetails.reason?.trim();
    const canSubmitFromStep3 = isRefundModeUPI
      ? !!cancelDetails.upiId?.trim()
      : !!cancelDetails.bankAccountHolder?.trim() && !!cancelDetails.bankAccountNumber?.trim() && !!cancelDetails.bankIfscCode?.trim() && !!cancelDetails.bankName?.trim();

    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-black/50">
        <div className="bg-white w-full max-w-md rounded-lg shadow-xl p-6">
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
      </div>
    );
  }

  const openWhatsAppReturnRequest = () => {
    // Navigate to in-app Return & Refund page instead of WhatsApp
    navigate(`/order-return/${order?.id}`);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading order details...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Header />
        <main className="flex-1 py-20">
          <div className="max-w-4xl mx-auto px-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
              <Icon name="AlertCircle" size={48} className="text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-800 mb-2">Order Not Found</h3>
              <p className="text-red-600 mb-2">
                {error || `Order #${orderId} could not be found.`}
              </p>
              <p className="text-sm text-red-500 mb-6">
                Please make sure you're viewing the correct order or try going back to your order history.
              </p>
              <div className="flex gap-4 justify-center flex-wrap">
                <Button 
                  variant="outline" 
                  onClick={() => navigate('/user-account-dashboard')}
                  className="flex items-center gap-2"
                >
                  <Icon name="ArrowLeft" size={18} />
                  Back to Orders
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => window.location.reload()}
                  className="flex items-center gap-2"
                >
                  <Icon name="RotateCcw" size={18} />
                  Retry
                </Button>
              </div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const timeline = getStatusTimeline();

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Helmet>
        <title>{order ? `Order Tracking - Order #${order?.id} | Deepus` : 'Order Tracking | Deepus'}</title>
        <meta name="description" content={order ? `Track your order #${order?.id}` : 'Track your order'} />
      </Helmet>
      <Header />

      <main className="flex-1 py-8">
        <div className="max-w-5xl mx-auto px-4">
          {/* Multi-step Cancel Modal */}
          <CancelModalComponent />
          {/* Header Section */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Order #{order?.id}</h1>
                <p className="text-sm text-gray-600 mt-1">
                  Placed on {order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}
                </p>
              </div>
              <div className="flex gap-2 items-center">
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => downloadInvoice(order, order?.user || {}, {})}
                >
                  <Icon name="Download" size={18} />
                  Download Invoice
                </Button>
                <Button
                  variant="outline"
                  className="flex items-center gap-2"
                  onClick={() => printInvoice(order, order?.user || {}, {})}
                >
                  <Icon name="Printer" size={18} />
                  Print Invoice
                </Button>
                <button
                  onClick={() => navigate('/user-account-dashboard')}
                  className="text-gray-600 hover:text-gray-900"
                >
                  <Icon name="X" size={24} />
                </button>
              </div>
            </div>

            {/* Tracking Info */}
            <div className={`border-l-4 border-blue-500 bg-blue-50 p-4 rounded`}>
              <p className="text-sm text-gray-700">
                <span className="font-semibold">Tracking ID:</span> {order?.id}
              </p>
              <p className="text-xs text-gray-600 mt-1">Tracking updates will be shared via SMS</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Timeline and Items */}
            <div className="lg:col-span-2 space-y-6">
              {/* Order Timeline */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Order Status</h2>
                <div className="space-y-4">
                  {timeline.map((step, idx) => (
                    <div key={step.status} className="flex gap-4">
                      {/* Timeline Circle */}
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold text-sm ${
                            step.active
                              ? 'bg-green-500 text-white'
                              : 'bg-gray-300 text-gray-600'
                          }`}
                        >
                          {step.active ? <Icon name="Check" size={16} /> : idx + 1}
                        </div>
                        {idx < timeline.length - 1 && (
                          <div
                            className={`w-1 h-12 mt-2 ${
                              step.active ? 'bg-green-500' : 'bg-gray-300'
                            }`}
                          />
                        )}
                      </div>

                      {/* Timeline Content */}
                      <div className="pb-4">
                        <h3 className={`font-semibold ${step.active ? 'text-green-600' : 'text-gray-600'}`}>
                          {step.label}
                        </h3>
                        {step.active && step.status === 'confirmed' && (
                          <p className="text-sm text-gray-600 mt-1">
                            {order?.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'Unknown date'}
                          </p>
                        )}
                        {step.active && step.status !== 'confirmed' && (
                          <p className="text-sm text-gray-600 mt-1">Today</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Order Items */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-6">Order Items</h2>
                <div className="space-y-4">
                  {order?.items?.map((item, idx) => (
                    <div key={idx} className="flex gap-4 pb-4 border-b border-gray-200 last:border-b-0">
                      {/* Product Image */}
                      <div className="w-20 h-20 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                        {item?.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item?.productName || 'Product'}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <Icon name="Package" size={32} className="text-gray-400" />
                        )}
                      </div>

                      {/* Product Details */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900">{item?.productName}</h3>
                        {item?.variant && (
                          <p className="text-sm text-gray-600 mt-1">
                            <span className="font-medium">Variant:</span> {item.variant}
                          </p>
                        )}
                        {item?.size && (
                          <p className="text-sm text-gray-600 mt-1">
                            <span className="font-medium">Size:</span> {item.size}
                          </p>
                        )}
                        <p className="text-sm text-gray-600 mt-1">
                          <span className="font-medium">Qty:</span> {item?.quantity}
                        </p>
                        <p className="text-lg font-semibold text-gray-900 mt-2">
                          ₹{(item?.price * item?.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Actions */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Actions</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                  {/* Cancel Order */}
                  <Button
                    variant="outline"
                    className={`w-full flex items-center justify-center gap-2 ${!canCancel ? 'opacity-60 cursor-not-allowed' : ''} ${canCancel ? 'border-red-200 text-red-600 hover:bg-red-50' : ''}`}
                    onClick={handleCancelOrder}
                    disabled={!canCancel || actionLoading === 'cancel'}
                  >
                    {actionLoading === 'cancel' ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-current border-t-transparent" />
                        Cancelling...
                      </>
                    ) : (
                      <>
                        <Icon name="XCircle" size={20} />
                        Cancel Order
                      </>
                    )}
                  </Button>

                  {/* Return & Refund */}
                  <Button
                    variant="outline"
                    className={`w-full flex items-center justify-center gap-2 ${!canReturn ? 'opacity-60 cursor-not-allowed' : ''}`}
                    onClick={openWhatsAppReturnRequest}
                    disabled={!canReturn || actionLoading === 'return'}
                  >
                    <Icon name="RotateCcw" size={20} />
                    Request Return & Refund
                  </Button>
                </div>

                {/* Hints */}
                <div className="text-xs text-gray-600 space-y-1 mb-6">
                  <p>
                    {canCancel
                      ? 'You can cancel while the order is Pending or Processing.'
                      : 'Cancellation is unavailable after the order is shipped.'}
                  </p>
                  {status === 'delivered' && (
                    <p>
                      {order?.returnRejected
                        ? 'Return requests for this order have been rejected and are no longer allowed.'
                        : canReturn
                        ? (
                            deliveredMs !== null
                              ? `Return available for 24 hours after delivery${hoursSinceDelivery !== null ? ` (≈${Math.max(0, 24 - hoursSinceDelivery)}h left)` : ''}.`
                              : 'Return available for 24 hours after delivery.'
                          )
                        : 'Return window closed (available only within 24 hours after delivery).'}
                    </p>
                  )}
                </div>

                {/* Secondary actions */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                    <Icon name="MessageSquare" size={20} />
                    Chat with us
                  </Button>
                  <Button variant="outline" className="w-full flex items-center justify-center gap-2">
                    <Icon name="Share2" size={20} />
                    Send Order Details
                  </Button>
                </div>
              </div>
            </div>

            {/* Right Column - Delivery & Price Details */}
            <div className="space-y-6">
              {/* Delivery Details */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Delivery Details</h2>
                <div className="space-y-3">
                  {/* Delivery Address */}
                  <div className="flex gap-3">
                    <Icon name="MapPin" size={20} className="text-gray-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {order?.shipping?.street}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {order?.shipping?.city}, {order?.shipping?.state} {order?.shipping?.pincode}
                      </p>
                    </div>
                  </div>

                  {/* Delivery Person */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <Icon name="User" size={20} className="text-gray-600 flex-shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {order?.shipping?.name}
                      </p>
                      <p className="text-sm text-gray-600 mt-1">
                        {order?.shipping?.phone}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Price Details */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Price Details</h2>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="text-gray-900 font-medium">₹{order?.subtotal?.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping Fee</span>
                    <span className="text-gray-900 font-medium">₹{order?.shippingFee?.toFixed(2)}</span>
                  </div>
                  {order?.discount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span className="font-medium">-₹{order?.discount?.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 pt-3 flex justify-between">
                    <span className="font-semibold text-gray-900">Total</span>
                    <span className="text-lg font-bold text-gray-900">₹{order?.total?.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Payment Details */}
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Details</h2>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Payment Method</span>
                    <span className="font-medium text-gray-900 capitalize">
                      {order?.paymentMethod === 'cod' ? 'Cash On Delivery' : order?.paymentMethod}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Delivery Type</span>
                    <span className="font-medium text-gray-900 capitalize">
                      {order?.deliveryOption || 'Standard'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                    <span className="font-semibold text-gray-900">Status</span>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStatusColor(
                        order?.status
                      )} ${getStatusBgColor(order?.status)}`}
                    >
                      {order?.status || 'Pending'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Rate Experience Section */}
          <div className="bg-white rounded-lg shadow p-6 mt-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Rate Your Experience</h2>
            <p className="text-gray-600 mb-4">Help us improve by sharing your feedback</p>
            <Button variant="outline">Share Your Feedback</Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OrderTracking;
