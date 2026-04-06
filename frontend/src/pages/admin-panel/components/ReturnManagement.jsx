import React, { useState, useEffect } from 'react';
import Icon from '../../../components/AppIcon';
import Button from '../../../components/ui/Button';
import returnsApi from '../../../services/returnsApi';

const ReturnManagement = () => {
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedReturn, setSelectedReturn] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalAction, setModalAction] = useState(null); // 'approve', 'reject', 'pickup', 'refund'
  const [actionData, setActionData] = useState({});
  const [actionLoading, setActionLoading] = useState(false);

  const statusColors = {
    REQUESTED: 'bg-blue-50 text-blue-700 border-blue-200',
    RETURN_APPROVED: 'bg-green-50 text-green-700 border-green-200',
    RETURN_REJECTED: 'bg-red-50 text-red-700 border-red-200',
    PICKUP_SCHEDULED: 'bg-orange-50 text-orange-700 border-orange-200',
    PICKED_UP: 'bg-purple-50 text-purple-700 border-purple-200',
    IN_TRANSIT_TO_WAREHOUSE: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    REFUND_COMPLETED: 'bg-green-50 text-green-700 border-green-200',
  };

  const fetchReturns = async () => {
    try {
      setLoading(true);
      const allReturns = await returnsApi.getAllReturns();
      console.log('Fetched returns:', allReturns);
      // Log attachment details for debugging
      allReturns?.forEach((ret, idx) => {
        if (ret.attachmentsJson) {
          console.log(`Return ${idx} (ID: ${ret.id}) attachments:`, ret.attachmentsJson);
        }
      });
      setReturns(allReturns || []);
    } catch (error) {
      console.error('Error fetching returns:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReturns();
  }, []);

  const openModal = (returnItem, action) => {
    setSelectedReturn(returnItem);
    setModalAction(action);
    setActionData({});
    setShowModal(true);
  };

  const handleApprove = async () => {
    if (!selectedReturn) return;
    try {
      setActionLoading(true);
      await returnsApi.approveReturn(selectedReturn.id);
      setReturns((prev) =>
        prev.map((r) =>
          r.id === selectedReturn.id ? { ...r, status: 'RETURN_APPROVED' } : r
        )
      );
      setShowModal(false);
    } catch (error) {
      alert('Error approving return: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!selectedReturn) return;
    try {
      setActionLoading(true);
      await returnsApi.rejectReturn(selectedReturn.id, actionData.reason || '');
      setReturns((prev) =>
        prev.map((r) =>
          r.id === selectedReturn.id ? { ...r, status: 'RETURN_REJECTED' } : r
        )
      );
      setShowModal(false);
    } catch (error) {
      alert('Error rejecting return: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSchedulePickup = async () => {
    if (!selectedReturn) return;
    try {
      setActionLoading(true);
      await returnsApi.schedulePickup(
        selectedReturn.id,
        actionData.courierName || 'Shiprocket',
        actionData.awb || 'AUTO-AWB'
      );
      setReturns((prev) =>
        prev.map((r) =>
          r.id === selectedReturn.id ? { ...r, status: 'PICKUP_SCHEDULED' } : r
        )
      );
      setShowModal(false);
    } catch (error) {
      alert('Error scheduling pickup: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCompleteRefund = async () => {
    if (!selectedReturn) return;
    
    // Validation
    if (!actionData.amount || actionData.amount <= 0) {
      alert('Please enter a valid refund amount');
      return;
    }
    if (!actionData.upiId || actionData.upiId.trim() === '') {
      alert('Please enter customer UPI ID for refund');
      return;
    }
    
    try {
      setActionLoading(true);
      await returnsApi.completeRefund(
        selectedReturn.id,
        actionData.amount || 0,
        actionData.paymentMode || 'upi',
        actionData.transactionId || '',
        actionData.upiId || '' // Pass UPI ID
      );
      setReturns((prev) =>
        prev.map((r) =>
          r.id === selectedReturn.id ? { ...r, status: 'REFUND_COMPLETED' } : r
        )
      );
      setShowModal(false);
      alert('Refund completed successfully! Amount refunded to customer UPI ID: ' + actionData.upiId);
    } catch (error) {
      alert('Error completing refund: ' + error.message);
    } finally {
      setActionLoading(false);
    }
  };

  // Filter out refund-completed returns for admin panel
  const filteredReturns = filterStatus === 'all'
    ? returns.filter((r) => r.status !== 'REFUND_COMPLETED')
    : returns.filter((r) => r.status === filterStatus && r.status !== 'REFUND_COMPLETED');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Return & Refund Management</h2>
          <p className="text-sm text-gray-600 mt-1">Manage customer return requests and process refunds</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
        >
          <option value="all">All Statuses</option>
          <option value="REQUESTED">Requested</option>
          <option value="RETURN_APPROVED">Approved</option>
          <option value="RETURN_REJECTED">Rejected</option>
          <option value="PICKUP_SCHEDULED">Pickup Scheduled</option>
          <option value="PICKED_UP">Picked Up</option>
          <option value="IN_TRANSIT_TO_WAREHOUSE">In Transit</option>
          <option value="REFUND_COMPLETED">Refund Completed</option>
        </select>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-gray-600">Loading returns...</p>
          </div>
        </div>
      ) : filteredReturns.length === 0 ? (
        <div className="text-center py-12 bg-white border border-gray-200 rounded-lg">
          <Icon name="Package" size={48} className="mx-auto text-gray-400 mb-4" />
          <h3 className="font-semibold text-gray-900 mb-2">No returns found</h3>
          <p className="text-gray-600">No return requests with this status</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredReturns.map((returnItem) => (
            <div key={returnItem.id} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="font-semibold text-gray-900">Return #{returnItem.id}</h3>
                  <p className="text-sm text-gray-600">Order #{returnItem.order?.id}</p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${
                    statusColors[returnItem.status] || 'bg-gray-50 text-gray-700'
                  }`}
                >
                  {returnItem.status}
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm">
                <div>
                  <p className="text-gray-600">Reason</p>
                  <p className="font-medium text-gray-900">{returnItem.reason}</p>
                </div>
                <div>
                  <p className="text-gray-600">Requested On</p>
                  <p className="font-medium text-gray-900">
                    {returnItem.requestedAt
                      ? new Date(returnItem.requestedAt).toLocaleDateString()
                      : 'N/A'}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">Customer</p>
                  <p className="font-medium text-gray-900">{returnItem.order?.user?.name || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-gray-600">Phone</p>
                  <p className="font-medium text-gray-900">{returnItem.pickupPhone || 'N/A'}</p>
                </div>
              </div>

              {returnItem.notes && (
                <div className="mb-4 p-3 bg-gray-50 rounded text-sm">
                  <p className="text-gray-600">Notes: {returnItem.notes}</p>
                </div>
              )}

              {returnItem.attachmentsJson && (
                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Attachments</p>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {(() => {
                      try {
                        let attachments = [];
                        if (typeof returnItem.attachmentsJson === 'string') {
                          try {
                            attachments = JSON.parse(returnItem.attachmentsJson);
                          } catch (parseErr) {
                            console.error('Failed to parse attachments JSON:', parseErr, 'Raw:', returnItem.attachmentsJson);
                            return <p className="text-gray-500 text-xs col-span-4">Invalid attachment data</p>;
                          }
                        } else if (Array.isArray(returnItem.attachmentsJson)) {
                          attachments = returnItem.attachmentsJson;
                        }
                        
                        console.log(`Rendering attachments for return ${returnItem.id}:`, attachments);
                        
                        if (!Array.isArray(attachments) || attachments.length === 0) {
                          return <p className="text-gray-500 text-xs col-span-4">No attachments</p>;
                        }
                        
                        return attachments.map((att, idx) => {
                          const hasUrl = att.url && (typeof att.url === 'string');
                          const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp'];
                          const isImage = hasUrl && imageExtensions.some(ext => att.url.toLowerCase().includes(ext));
                          
                          console.log(`Attachment ${idx}: URL="${att.url}", isImage=${isImage}, hasUrl=${hasUrl}`);
                          
                          return (
                            <div key={idx} className="group">
                              {hasUrl && isImage ? (
                                <div className="relative bg-gray-100 rounded overflow-hidden h-32 border border-gray-200">
                                  <img
                                    src={att.url}
                                    alt={att.name || 'Attachment'}
                                    className="w-full h-full object-cover group-hover:opacity-75 transition-opacity"
                                    onError={(e) => {
                                      e.target.style.display = 'none';
                                      const fallback = e.target.nextElementSibling;
                                      if (fallback) fallback.style.display = 'flex';
                                    }}
                                  />
                                  <div 
                                    className="absolute inset-0 bg-gray-100 flex items-center justify-center text-xs text-gray-600 flex-col gap-1"
                                    style={{ display: 'none' }}
                                  >
                                    <span>📄</span>
                                    <span className="text-center truncate px-1">{att.name || 'Image'}</span>
                                  </div>
                                  <p className="mt-1 text-xs text-gray-600 truncate text-center">
                                    {att.name ? att.name.split('/').pop() : 'Image'}
                                  </p>
                                </div>
                              ) : (
                                <div className="bg-gray-100 rounded p-3 text-center h-32 flex flex-col items-center justify-center text-xs border border-gray-200">
                                  <div className="text-gray-600 text-lg">📄</div>
                                  <div className="text-gray-600 mt-1 truncate max-w-full">
                                    {att.name ? att.name.split('/').pop().substring(0, 20) : 'File'}
                                  </div>
                                  {att.size && <div className="text-gray-500 text-xs">{(att.size / 1024).toFixed(1)}KB</div>}
                                </div>
                              )}
                            </div>
                          );
                        });
                      } catch (e) {
                        console.error('Error rendering attachments:', e);
                        return <p className="text-gray-500 text-xs col-span-4">Error loading attachments</p>;
                      }
                    })()}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2">
                {returnItem.status === 'REQUESTED' && (
                  <>
                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => openModal(returnItem, 'approve')}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openModal(returnItem, 'reject')}
                    >
                      Reject
                    </Button>
                  </>
                )}
                {returnItem.status === 'RETURN_APPROVED' && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => openModal(returnItem, 'pickup')}
                  >
                    Schedule Pickup
                  </Button>
                )}
                {/* Hide refund actions in admin panel */}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && selectedReturn && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              {modalAction === 'approve' && 'Approve Return Request'}
              {modalAction === 'reject' && 'Reject Return Request'}
              {modalAction === 'pickup' && 'Schedule Reverse Pickup'}
              {modalAction === 'refund' && 'Complete Refund'}
            </h3>

            {modalAction === 'reject' && (
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason (optional)
                </label>
                <textarea
                  value={actionData.reason || ''}
                  onChange={(e) =>
                    setActionData({ ...actionData, reason: e.target.value })
                  }
                  rows={3}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  placeholder="Explain why you're rejecting this return"
                />
              </div>
            )}

            {modalAction === 'pickup' && (
              <div className="space-y-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Courier Name
                  </label>
                  <input
                    type="text"
                    value={actionData.courierName || ''}
                    onChange={(e) =>
                      setActionData({ ...actionData, courierName: e.target.value })
                    }
                    placeholder="e.g., Shiprocket, FedEx"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    AWB Number
                  </label>
                  <input
                    type="text"
                    value={actionData.awb || ''}
                    onChange={(e) =>
                      setActionData({ ...actionData, awb: e.target.value })
                    }
                    placeholder="e.g., AUTO-AWB"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            {modalAction === 'refund' && (
              <div className="space-y-4 mb-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-3">
                  <p className="text-xs text-blue-800">
                    <strong>Original Payment Method:</strong> {selectedReturn?.order?.paymentMethod || 'N/A'}
                  </p>
                  <p className="text-xs text-blue-800 mt-1">
                    <strong>Order Total:</strong> ₹{selectedReturn?.order?.total?.toFixed(2) || '0.00'}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Refund Amount <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={actionData.amount || ''}
                    onChange={(e) =>
                      setActionData({ ...actionData, amount: parseFloat(e.target.value) })
                    }
                    placeholder="₹0.00"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Mode
                  </label>
                  <select
                    value={actionData.paymentMode || 'upi'}
                    onChange={(e) =>
                      setActionData({ ...actionData, paymentMode: e.target.value })
                    }
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="upi">UPI</option>
                    <option value="wallet">Wallet</option>
                    <option value="card">Credit/Debit Card</option>
                    <option value="bank">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer UPI ID <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={actionData.upiId || ''}
                    onChange={(e) =>
                      setActionData({ ...actionData, upiId: e.target.value })
                    }
                    placeholder="customer@upi"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Enter the customer's UPI ID to process the refund
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Transaction ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={actionData.transactionId || ''}
                    onChange={(e) =>
                      setActionData({ ...actionData, transactionId: e.target.value })
                    }
                    placeholder="Optional transaction ID"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowModal(false)}>
                Cancel
              </Button>
              <Button
                variant="default"
                onClick={() => {
                  if (modalAction === 'approve') handleApprove();
                  else if (modalAction === 'reject') handleReject();
                  else if (modalAction === 'pickup') handleSchedulePickup();
                  else if (modalAction === 'refund') handleCompleteRefund();
                }}
                disabled={actionLoading}
              >
                {actionLoading ? 'Processing...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ReturnManagement;
