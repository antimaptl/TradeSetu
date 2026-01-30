import axiosInstance from '../../axiosInstance';
import { CONTRACT_ENDPOINTS } from '../../../../constants/apiEndpoints';

/**
 * Search contracts for sending invoice
 * @param {Object} searchParams - Search parameters (seller_name, buyer_name, commodity, contract_number, delivery_period_from, delivery_period_to, price)
 * @returns {Promise} API response with contract list
 */
export const searchContractsApi = async (searchParams) => {
  try {
    // Build query string from search params
    const queryParams = new URLSearchParams();
    
    if (searchParams.seller_name) queryParams.append('seller_name', searchParams.seller_name);
    if (searchParams.buyer_name) queryParams.append('buyer_name', searchParams.buyer_name);
    if (searchParams.commodity) queryParams.append('commodity', searchParams.commodity);
    if (searchParams.contract_number) queryParams.append('contract_number', searchParams.contract_number);
    if (searchParams.delivery_period_from) queryParams.append('delivery_period_from', searchParams.delivery_period_from);
    if (searchParams.delivery_period_to) queryParams.append('delivery_period_to', searchParams.delivery_period_to);
    if (searchParams.price) queryParams.append('price', searchParams.price);

    const queryString = queryParams.toString();
    const url = `${CONTRACT_ENDPOINTS.SEARCH}${queryString ? `?${queryString}` : ''}`;

    const response = await axiosInstance.get(url);
    return response.data;
  } catch (error) {
    console.error('Error searching contracts:', error);
    throw error.response?.data || error.message;
  }
};
