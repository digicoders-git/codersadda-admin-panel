import http from './http';

export const getWithdrawals = async (params) => {
  const response = await http.get('/payment/admin/withdrawals', { params });
  return response.data;
};

export const approveWithdrawal = async (id, data) => {
  const response = await http.patch(`/payment/admin/withdrawals/${id}/approve`, data);
  return response.data;
};

export const rejectWithdrawal = async (id, data) => {
  const response = await http.patch(`/payment/admin/withdrawals/${id}/reject`, data);
  return response.data;
};
