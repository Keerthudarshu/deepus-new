import apiClient from './api';

/**
 * Returns API service for handling return/refund operations
 */
const returnsApi = {
  /**
   * Get all return requests (admin)
   */
  async getAllReturns() {
    try {
      const res = await apiClient.get('/returns/admin/all');
      return res.data;
    } catch (error) {
      console.error('Error fetching all returns:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch returns');
    }
  },

  /**
   * Get all refunds (admin)
   */
  async getAllRefunds() {
    try {
      // Add cache-busting param and no-cache header
      const res = await apiClient.get('/returns/admin/refunds/all', {
        headers: { 'Cache-Control': 'no-cache' },
        params: { t: Date.now() }
      });
      return res.data;
    } catch (error) {
      console.error('Error fetching all refunds:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch refunds');
    }
  },

  /**
   * Get refunds by status (admin)
   * @param {string} status - PENDING, PROCESSING, COMPLETED, FAILED
   */
  async getRefundsByStatus(status) {
    try {
      const res = await apiClient.get(`/returns/admin/refunds/status/${status}`);
      return res.data;
    } catch (error) {
      console.error('Error fetching refunds by status:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch refunds');
    }
  },

  /**
   * Get all return requests for a user
   * @param {string} email
   */
  async getUserReturns(email) {
    try {
      const res = await apiClient.get('/returns/user', { params: { email } });
      return res.data;
    } catch (error) {
      console.error('Error fetching user returns:', error);
      throw new Error(error.response?.data?.error || 'Failed to fetch returns');
    }
  },

  /**
   * Create a new return request
   * @param {Object} payload - { orderId, productId?, reason, notes?, attachmentsJson?, pickupName, pickupPhone, pickupStreet, pickupCity, pickupState, pickupPincode }
   */
  async createReturn(payload) {
    try {
      const res = await apiClient.post('/returns', payload);
      return res.data;
    } catch (error) {
      console.error('Error creating return:', error);
      throw new Error(error.response?.data?.error || 'Failed to create return');
    }
  },

  /** Admin: approve a return */
  async approveReturn(returnId) {
    try {
      const res = await apiClient.post(`/returns/${returnId}/approve`);
      return res.data;
    } catch (error) {
      console.error('Error approving return:', error);
      throw new Error(error.response?.data?.error || 'Failed to approve return');
    }
  },

  /** Admin: reject a return */
  async rejectReturn(returnId, reason = '') {
    try {
      const res = await apiClient.post(`/returns/${returnId}/reject`, { reason });
      return res.data;
    } catch (error) {
      console.error('Error rejecting return:', error);
      throw new Error(error.response?.data?.error || 'Failed to reject return');
    }
  },

  /** Admin: schedule reverse pickup */
  async schedulePickup(returnId, courierName, awb) {
    try {
      const res = await apiClient.post(`/returns/${returnId}/pickup`, { courierName, awb });
      return res.data;
    } catch (error) {
      console.error('Error scheduling pickup:', error);
      throw new Error(error.response?.data?.error || 'Failed to schedule pickup');
    }
  },

  /** Admin: complete refund */
  async completeRefund(returnId, amount, paymentMode, transactionId, upiId) {
    try {
      const res = await apiClient.post(`/returns/${returnId}/refund`, { 
        amount, 
        paymentMode, 
        transactionId,
        upiId // Include customer's UPI ID
      });
      return res.data;
    } catch (error) {
      console.error('Error completing refund:', error);
      throw new Error(error.response?.data?.error || 'Failed to complete refund');
    }
  },

  /** Admin: process refund by refund ID */
  async processRefund(refundId, paymentMode, transactionId, upiId) {
    try {
      const res = await apiClient.post(`/returns/admin/refunds/${refundId}/process`, { 
        paymentMode, 
        transactionId,
        upiId
      });
      return res.data;
    } catch (error) {
      console.error('Error processing refund:', error);
      throw new Error(error.response?.data?.error || 'Failed to process refund');
    }
  }
};

export default returnsApi;
