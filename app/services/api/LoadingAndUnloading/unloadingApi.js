import axiosInstance, { BASE_URL } from '../axiosInstance';
import { CONTRACT_UNLOADING_ENDPOINTS } from '../../../constants/apiEndpoints';

/**
 * Helper to create FormData from object
 */
const createFormData = (data) => {
    const formData = new FormData();
    Object.keys(data).forEach(key => {
        const value = data[key];
        if (Array.isArray(value)) {
            value.forEach((item) => {
                formData.append(key, item);
            });
        } else if (value !== null && value !== undefined) {
            formData.append(key, value);
        }
    });
    return formData;
};

/**
 * Add Contract Unloading (Main Record)
 * @param {Object} data - Unloading data (JSON)
 */
export const addContractUnloadingApi = async (data) => {
    console.log(">>> API REQUEST: addContractUnloadingApi");
    console.log("URL:", CONTRACT_UNLOADING_ENDPOINTS.ADD_UNLOADING);
    console.log("Payload:", JSON.stringify(data, null, 2));
    try {
        const response = await axiosInstance.post(CONTRACT_UNLOADING_ENDPOINTS.ADD_UNLOADING, data);
        console.log("<<< API RESPONSE (Add Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Add Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Pre-Unloading Details
 * @param {string} id - Contract Unloading ID
 * @param {FormData} data - Form Data with files
 */
export const addPreUnloadingDetailApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_PRE_UNLOADING(id);
    console.log(">>> API REQUEST: addPreUnloadingDetailApi");
    console.log("URL:", url);
    // Logging FormData parts
    if (data._parts) {
        console.log("Payload (FormData):", data._parts);
    } else {
        console.log("Payload:", data);
    }

    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Pre-Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Pre-Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Interim Quality Report
 * @param {string} id - Contract Unloading ID
 * @param {FormData} data - Form Data with files
 */
export const addInterimReportApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_INTERIM_REPORT(id);
    console.log(">>> API REQUEST: addInterimReportApi");
    console.log("URL:", url);
    if (data._parts) {
        console.log("Payload (FormData):", data._parts);
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Interim):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Interim):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Post-Unloading Details
 * @param {string} id - Contract Unloading ID
 * @param {FormData} data - Form Data with files
 */
export const addPostUnloadingDetailApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_POST_UNLOADING(id);
    console.log(">>> API REQUEST: addPostUnloadingDetailApi");
    console.log("URL:", url);
    if (data instanceof FormData || data._parts) {
        console.log("Payload (FormData):", data._parts || "FormData object");
    } else {
        console.log("Payload:", JSON.stringify(data, null, 2));
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Post-Unloading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Post-Unloading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        console.log("- Config Headers:", error.config?.headers);
        throw error.response?.data || error.message;
    }
};

/**
 * Add Rejected Consignment
 * @param {string} id - Contract Unloading ID
 * @param {FormData} data - Form Data with files
 */
export const addRejectedConsignmentApi = async (id, data) => {
    const url = CONTRACT_UNLOADING_ENDPOINTS.ADD_REJECTED_CONSIGNMENT(id);
    console.log(">>> API REQUEST: addRejectedConsignmentApi");
    console.log("URL:", url);
    if (data._parts) {
        console.log("Payload (FormData):", data._parts);
    }
    try {
        const response = await axiosInstance.post(url, data);
        console.log("<<< API RESPONSE (Rejection):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Rejection):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};

/**
 * Search Contract Loading records (e.g., by truck_no)
 * @param {Object} params - Search params { truck_no: '...' }
 */
export const searchLoadingApi = async (params) => {
    console.log(">>> API REQUEST: searchLoadingApi");
    console.log("URL:", CONTRACT_UNLOADING_ENDPOINTS.SEARCH_LOADING);
    console.log("Params:", params);
    try {
        const response = await axiosInstance.get(CONTRACT_UNLOADING_ENDPOINTS.SEARCH_LOADING, { params });
        console.log("<<< API RESPONSE (Search Loading):", response.data);
        return response.data;
    } catch (error) {
        console.log("!!! API ERROR (Search Loading):");
        console.log("- Message:", error.message);
        console.log("- Response Data:", error.response?.data);
        console.log("- Status:", error.response?.status);
        throw error.response?.data || error.message;
    }
};
