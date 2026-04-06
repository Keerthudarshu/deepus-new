import React, { useEffect, useState } from "react";
import { Button } from "../../../components/ui/Button";
import returnsApi from "../../../services/returnsApi";

const RefundManagement = () => {
  const [refunds, setRefunds] = useState([]);
  const [filteredRefunds, setFilteredRefunds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [selectedRefund, setSelectedRefund] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [refundData, setRefundData] = useState({
    paymentMode: "upi",
    transactionId: "",
    upiId: ""
  });

  const refundStatuses = ["PENDING", "PROCESSING", "COMPLETED", "FAILED"];

  useEffect(() => {
    fetchAllRefunds();
  }, []);

  useEffect(() => {
    filterRefunds();
  }, [refunds, statusFilter]);

  const fetchAllRefunds = async () => {
    try {
      setLoading(true);
      const data = await returnsApi.getAllRefunds();
      setRefunds(data || []);
      setError("");
    } catch (err) {
      setError("Failed to load refunds: " + err.message);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filterRefunds = () => {
    if (statusFilter === "ALL") {
      setFilteredRefunds(refunds);
    } else {
      setFilteredRefunds(refunds.filter((r) => r.refundStatus === statusFilter));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "PENDING":
        return "bg-yellow-100 text-yellow-800";
      case "PROCESSING":
        return "bg-blue-100 text-blue-800";
      case "COMPLETED":
        return "bg-green-100 text-green-800";
      case "FAILED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPaymentModeIcon = (mode) => {
    if (!mode) return "💳";
    if (mode.toLowerCase().includes("upi")) return "📱";
    if (mode.toLowerCase().includes("card")) return "💳";
    if (mode.toLowerCase().includes("netbanking")) return "🏦";
    if (mode.toLowerCase().includes("wallet")) return "👛";
    return "💰";
  };

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleViewDetails = (refund) => {
    setSelectedRefund(refund);
    setRefundData({
      paymentMode: refund.paymentMode || "upi",
      transactionId: refund.transactionId || "",
      upiId: refund.upiId || ""
    });
    setShowDetailModal(true);
  };

  const handleProcessRefund = async () => {
    if (!selectedRefund) return;

    // Validate required fields
    if (!refundData.transactionId.trim()) {
      alert("Transaction ID is required");
      return;
    }
    if (refundData.paymentMode === "upi" && !refundData.upiId.trim()) {
      alert("UPI ID is required");
      return;
    }

    setProcessing(true);
    try {
      // Show info to admin about refund method
      if (selectedRefund.returnRequest?.order?.paymentMethod?.toLowerCase() === "cod") {
        alert("This is a Cash on Delivery order. Please refund the customer manually (e.g., UPI, bank transfer). Mark as completed only after payment is made.");
        setProcessing(false);
        return;
      }

      const result = await returnsApi.processRefund(
        selectedRefund.id,
        refundData.paymentMode,
        refundData.transactionId,
        refundData.upiId
      );

      // Update the refunds list
      setRefunds(prev => prev.map(r => 
        r.id === selectedRefund.id ? result.refund : r
      ));

      // Show success message
      const el = document.createElement('div');
      el.className = 'fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white bg-green-600';
      el.innerHTML = `<div class="flex items-center gap-2">Refund processed successfully</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 5000);

      // Close modal
      setShowDetailModal(false);
    } catch (err) {
      // If refund fails, suggest manual payout
      alert("Refund failed: " + err.message + "\nYou may need to refund the customer manually (e.g., UPI, bank transfer).");
      const el = document.createElement('div');
      el.className = 'fixed top-4 right-4 z-[1000] p-4 rounded-lg shadow-lg max-w-sm text-white bg-red-600';
      el.innerHTML = `<div class="flex items-center gap-2">${err.message || 'Failed to process refund'}</div>`;
      document.body.appendChild(el);
      setTimeout(() => el.remove(), 5000);
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading refunds...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white rounded-lg shadow-lg">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
          <span>💰</span> Refund Management
        </h1>
        <Button
          onClick={fetchAllRefunds}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2"
        >
          <span>🔄</span> Refresh
        </Button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded border border-blue-200">
          <p className="text-gray-600 text-sm font-medium">Total Refunds</p>
          <p className="text-2xl font-bold text-blue-600">{refunds.length}</p>
        </div>
        <div className="bg-yellow-50 p-4 rounded border border-yellow-200">
          <p className="text-gray-600 text-sm font-medium">Pending</p>
          <p className="text-2xl font-bold text-yellow-600">
            {refunds.filter((r) => r.refundStatus === "PENDING").length}
          </p>
        </div>
        <div className="bg-blue-50 p-4 rounded border border-blue-200">
          <p className="text-gray-600 text-sm font-medium">Processing</p>
          <p className="text-2xl font-bold text-blue-600">
            {refunds.filter((r) => r.refundStatus === "PROCESSING").length}
          </p>
        </div>
        <div className="bg-green-50 p-4 rounded border border-green-200">
          <p className="text-gray-600 text-sm font-medium">Completed</p>
          <p className="text-2xl font-bold text-green-600">
            {refunds.filter((r) => r.refundStatus === "COMPLETED").length}
          </p>
        </div>
      </div>

      {/* Filter Buttons */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <Button
          onClick={() => setStatusFilter("ALL")}
          className={`px-4 py-2 rounded transition ${
            statusFilter === "ALL"
              ? "bg-gray-800 text-white"
              : "bg-gray-200 text-gray-800 hover:bg-gray-300"
          }`}
        >
          All ({refunds.length})
        </Button>
        {refundStatuses.map((status) => (
          <Button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded transition ${
              statusFilter === status
                ? "bg-blue-600 text-white"
                : "bg-gray-200 text-gray-800 hover:bg-gray-300"
            }`}
          >
            {status} ({refunds.filter((r) => r.refundStatus === status).length})
          </Button>
        ))}
      </div>

      {/* Refunds List */}
      {filteredRefunds.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded border border-gray-200">
          <p className="text-gray-600 text-lg">No refunds found</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 border-b-2 border-gray-300">
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Order ID
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Customer
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Amount
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Payment Method
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Status
                </th>
                <th className="px-4 py-3 text-left font-semibold text-gray-700">
                  Date
                </th>
                <th className="px-4 py-3 text-center font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredRefunds.map((refund) => (
                <tr
                  key={refund.id}
                  className="border-b border-gray-200 hover:bg-gray-50 transition"
                >
                  <td className="px-4 py-3">
                    <span className="font-semibold text-gray-800">
                      #{refund.returnRequest?.order?.id || "N/A"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div>
                      <p className="font-medium text-gray-800">
                        {refund.returnRequest?.order?.user?.name || "Unknown"}
                      </p>
                      <p className="text-sm text-gray-600">
                        {refund.returnRequest?.order?.user?.email || "N/A"}
                      </p>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-lg font-bold text-green-600">
                      ₹{refund.amount?.toFixed(2) || "0.00"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">
                        {getPaymentModeIcon(refund.originalPaymentMethod)}
                      </span>
                      <span className="text-sm font-medium text-gray-700">
                        {refund.originalPaymentMethod || refund.paymentMode || "N/A"}
                      </span>
                    </div>
                    {refund.upiId && (
                      <p className="text-xs text-gray-600 mt-1">
                        UPI: {refund.upiId}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                        refund.refundStatus
                      )}`}
                    >
                      {refund.refundStatus || "PENDING"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {formatDate(
                      refund.completedAt || refund.createdAt || "N/A"
                    )}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Button
                      onClick={() => handleViewDetails(refund)}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                    >
                      View Details
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail Modal */}
      {showDetailModal && selectedRefund && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto my-8">
            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span>💰</span> Refund Details
              </h2>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-white hover:bg-white hover:text-blue-600 px-2 py-1 rounded transition"
              >
                ✕
              </button>
            </div>

            <div className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <p className="text-gray-600 text-sm font-medium">Order ID</p>
                  <p className="text-xl font-bold text-gray-800">
                    #{selectedRefund.returnRequest?.order?.id || "N/A"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Refund Status</p>
                  <p
                    className={`inline-block px-3 py-1 rounded-full text-sm font-semibold ${getStatusColor(
                      selectedRefund.refundStatus
                    )}`}
                  >
                    {selectedRefund.refundStatus || "PENDING"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Refund Amount</p>
                  <p className="text-lg font-bold text-green-600">
                    ₹{selectedRefund.amount?.toFixed(2) || "0.00"}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm font-medium">Payment Method</p>
                  <p className="text-gray-800 font-medium">
                    {selectedRefund.originalPaymentMethod ||
                      selectedRefund.paymentMode ||
                      "N/A"}
                  </p>
                </div>
              </div>

              <div className="border-t pt-4">
                <h3 className="font-bold text-gray-800 mb-3">Customer Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600 text-sm">Name</p>
                    <p className="text-gray-800 font-medium">
                      {selectedRefund.returnRequest?.order?.user?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Email</p>
                    <p className="text-gray-800 font-medium">
                      {selectedRefund.returnRequest?.order?.user?.email || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600 text-sm">Phone</p>
                    <p className="text-gray-800 font-medium">
                      {selectedRefund.returnRequest?.order?.user?.phone || "N/A"}
                    </p>
                  </div>
                </div>
              </div>

              {selectedRefund.upiId && (
                <div className="border-t mt-4 pt-4">
                  <h3 className="font-bold text-gray-800 mb-3">Refund Details</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">UPI ID</p>
                      <p className="text-gray-800 font-medium">
                        {selectedRefund.upiId}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Transaction ID</p>
                      <p className="text-gray-800 font-medium">
                        {selectedRefund.transactionId || "Pending"}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border-t mt-4 pt-4">
                <p className="text-gray-600 text-sm">Created At</p>
                <p className="text-gray-800">
                  {formatDate(selectedRefund.createdAt)}
                </p>
                {selectedRefund.completedAt && (
                  <>
                    <p className="text-gray-600 text-sm mt-2">Completed At</p>
                    <p className="text-gray-800">
                      {formatDate(selectedRefund.completedAt)}
                    </p>
                  </>
                )}
              </div>
            </div>

            <div className="bg-gray-100 px-6 py-4 flex justify-end gap-3">
              <Button
                onClick={() => setShowDetailModal(false)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded"
              >
                Close
              </Button>
              
              {selectedRefund?.refundStatus !== "COMPLETED" && (
                  <div className="flex flex-wrap items-center gap-2 pl-4 border-l border-gray-300">
                  <select
                    id="refund-payment-mode"
                    name="paymentMode"
                    value={refundData.paymentMode}
                    onChange={(e) => setRefundData(d => ({ ...d, paymentMode: e.target.value }))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm min-w-[100px]"
                  >
                    <option value="upi">UPI</option>
                    <option value="bank">Bank Transfer</option>
                    <option value="wallet">Wallet</option>
                  </select>
                  
                  <input
                    id="refund-transaction-id"
                    name="transactionId"
                    type="text"
                    placeholder="Transaction ID"
                    value={refundData.transactionId}
                    onChange={(e) => setRefundData(d => ({ ...d, transactionId: e.target.value }))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm min-w-[140px]"
                  />
                  
                  <input
                    id="refund-upi-id"
                    name="upiId"
                    type="text"
                    placeholder="UPI ID"
                    value={refundData.upiId}
                    onChange={(e) => setRefundData(d => ({ ...d, upiId: e.target.value }))}
                    className="border border-gray-300 rounded px-2 py-1 text-sm min-w-[120px]"
                  />
                  
                  <Button
                    onClick={handleProcessRefund}
                    disabled={processing}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded text-sm"
                  >
                    {processing ? "Processing..." : "Process Refund"}
                  </Button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RefundManagement;
