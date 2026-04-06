import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import Header from '../../components/ui/Header';
import Footer from '../../components/ui/Footer';
import Button from '../../components/ui/Button';
import Icon from '../../components/AppIcon';
import orderApi from '../../services/orderApi';
import returnsApi from '../../services/returnsApi';
import apiClient from '../../services/api';

const ReturnRequestPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [form, setForm] = useState({
    reason: '',
    notes: '',
    pickupName: '',
    pickupPhone: '',
    pickupStreet: '',
    pickupCity: '',
    pickupState: '',
    pickupPincode: '',
  });
  const [attachments, setAttachments] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const showToast = (message, type = 'success') => {
    try {
      const el = document.createElement('div');
      el.className = `fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white ${
        type === 'success' ? 'bg-green-600' : type === 'warning' ? 'bg-yellow-600' : 'bg-red-600'
      }`;
      el.innerHTML = `<div class="flex items-center gap-2">${message}</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 3000);
    } catch (_) {}
  };

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        const fetchedOrder = await orderApi.getOrderById(orderId);
        setOrder(fetchedOrder);
        // Prefill pickup address from shipping snapshot
        const ship = fetchedOrder?.shipping || {};
        setForm((f) => ({
          ...f,
          pickupName: ship.name || '',
          pickupPhone: ship.phone || '',
          pickupStreet: ship.street || '',
          pickupCity: ship.city || '',
          pickupState: ship.state || '',
          pickupPincode: ship.pincode || '',
        }));
        setError(null);
      } catch (err) {
        setError(err.message || 'Failed to load order');
        setOrder(null);
      } finally {
        setLoading(false);
      }
    };
    if (orderId) fetchOrder();
  }, [orderId]);

  const status = (order?.status || '').toLowerCase();
  const deliveredAt = order?.deliveredAt || order?.statusUpdatedAt || null;
  const deliveredMs = deliveredAt ? new Date(deliveredAt).getTime() : null;
  
  // Check return eligibility
  const canReturn = status === 'delivered' && 
    !order?.returnRejected && 
    (deliveredMs ? (Date.now() - deliveredMs) <= 24 * 60 * 60 * 1000 : true);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const onFiles = (e) => {
    const files = Array.from(e.target.files || []);
    setAttachments(files);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canReturn) {
      showToast('Return window closed. Available only within 24 hours after delivery.', 'error');
      return;
    }
    if (!form.reason) {
      showToast('Please select a reason for return.', 'error');
      return;
    }
    try {
      setSubmitting(true);
      
      // Upload files if present
      let attachmentsJson = '[]';
      if (attachments.length > 0) {
        console.log(`Uploading ${attachments.length} files...`);
        const formData = new FormData();
        attachments.forEach((file) => {
          console.log(`Adding file to FormData: ${file.name} (${file.size} bytes)`);
          formData.append('files', file);
        });
        
        try {
          console.log('Sending upload request to /api/admin/upload/attachments');
          const uploadRes = await apiClient.post('/admin/upload/attachments', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
          console.log('Upload response:', uploadRes.data);
          
          const uploadedUrls = uploadRes.data?.files || [];
          console.log('Uploaded URLs:', uploadedUrls);
          
          if (uploadedUrls.length === 0) {
            console.warn('No URLs returned from upload endpoint');
            throw new Error('Upload succeeded but returned no URLs');
          }
          
          const attachmentsArray = uploadedUrls.map((url) => ({ 
            url, 
            name: url.split('/').pop(),
            type: 'image'
          }));
          console.log('Attachments array:', attachmentsArray);
          
          attachmentsJson = JSON.stringify(attachmentsArray);
          console.log('Final attachmentsJson:', attachmentsJson);
          
        } catch (uploadErr) {
          console.error('File upload failed:', uploadErr);
          console.error('Error details:', uploadErr.response?.data || uploadErr.message);
          // Fallback to metadata-only if upload fails
          const metadataArray = attachments.map((f) => ({ name: f.name, size: f.size }));
          attachmentsJson = JSON.stringify(metadataArray);
          console.warn('Using metadata-only fallback:', attachmentsJson);
          showToast('Warning: Could not upload images. Return request will be submitted without images.', 'warning');
        }
      }
      
      const payload = {
        orderId: Number(orderId),
        productId: null,
        reason: form.reason,
        notes: form.notes,
        attachmentsJson,
        pickupName: form.pickupName,
        pickupPhone: form.pickupPhone,
        pickupStreet: form.pickupStreet,
        pickupCity: form.pickupCity,
        pickupState: form.pickupState,
        pickupPincode: form.pickupPincode,
      };
      const res = await returnsApi.createReturn(payload);
      showToast('Return request submitted. We will contact you soon.');
      setTimeout(() => navigate('/user-account-dashboard'), 600);
    } catch (err) {
      showToast(err.message || 'Failed to submit return request.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const pageTitle = order?.id 
    ? `Return & Refund - Order #${order.id} | Deepus`
    : 'Return & Refund | Deepus';
  const pageDesc = order?.id
    ? `Initiate return/refund for order #${order.id}`
    : 'Initiate a return and refund request';

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Helmet>
          <title>Loading... | Deepus</title>
        </Helmet>
        <Header />
        <main className="flex-1 flex items-center justify-center py-20">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading order...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <Helmet>
          <title>Order Not Found | Deepus</title>
        </Helmet>
        <Header />
        <main className="flex-1 py-20">
          <div className="max-w-3xl mx-auto px-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-8 text-center">
              <Icon name="AlertCircle" size={48} className="text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-red-800 mb-2">Order Not Found</h3>
              <p className="text-red-600 mb-2">{error || `Order #${orderId} could not be found.`}</p>
              <Button variant="outline" onClick={() => navigate('/user-account-dashboard')}>Back to Orders</Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
      </Helmet>
      <Header />
      <main className="flex-1 py-8">
        <div className="max-w-3xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Return & Refund</h1>
                <p className="text-sm text-gray-600 mt-1">Order #{order?.id}</p>
              </div>
              <Button variant="outline" onClick={() => navigate(`/order-tracking/${order?.id}`)}>Back to Tracking</Button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            {order?.returnRejected ? (
              <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-4 mb-4">
                <div className="flex items-start gap-3">
                  <Icon name="XCircle" size={20} className="flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold mb-1">Return Request Not Allowed</p>
                    <p>Previous return requests for this order have been rejected. You cannot submit new return requests for this order.</p>
                  </div>
                </div>
              </div>
            ) : canReturn ? (
              <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded p-3 mb-4">
                Return available within 24 hours after delivery.
              </p>
            ) : (
              <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded p-3 mb-4">
                Return window closed. Available only within 24 hours after delivery.
              </p>
            )}

            {!order?.returnRejected && (
            <form onSubmit={onSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Reason for Return</label>
                <select
                  name="reason"
                  value={form.reason}
                  onChange={onChange}
                  className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Select a reason</option>
                  <option value="Damaged product">Damaged product</option>
                  <option value="Wrong item received">Wrong item received</option>
                  <option value="Size/fit issue">Size/fit issue</option>
                  <option value="Quality not as expected">Quality not as expected</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Notes (optional)</label>
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={onChange}
                  rows={3}
                  className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2"
                  placeholder="Share more details about the issue"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">Attachments (optional)</label>
                <input type="file" multiple onChange={onFiles} className="mt-1" />
                {attachments.length > 0 && (
                  <p className="text-xs text-gray-500 mt-1">{attachments.length} file(s) selected</p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pickup Name</label>
                  <input name="pickupName" value={form.pickupName} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pickup Phone</label>
                  <input name="pickupPhone" value={form.pickupPhone} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium text-gray-700">Street</label>
                  <input name="pickupStreet" value={form.pickupStreet} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">City</label>
                  <input name="pickupCity" value={form.pickupCity} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">State</label>
                  <input name="pickupState" value={form.pickupState} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Pincode</label>
                  <input name="pickupPincode" value={form.pickupPincode} onChange={onChange} className="mt-1 block w-full border border-gray-300 rounded-lg px-3 py-2" />
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button variant="outline" type="button" onClick={() => navigate(`/order-tracking/${order?.id}`)}>Cancel</Button>
                <Button variant="default" type="submit" disabled={!canReturn || submitting}>
                  {submitting ? 'Submitting…' : 'Submit Return Request'}
                </Button>
              </div>
            </form>
            )}

            {order?.returnRejected && (
              <div className="flex justify-end">
                <Button variant="outline" onClick={() => navigate('/user-account-dashboard')}>
                  Back to Order History
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ReturnRequestPage;
