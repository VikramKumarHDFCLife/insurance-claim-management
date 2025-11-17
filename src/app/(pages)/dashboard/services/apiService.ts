// API Service - Centralized API handling for insurance claim management

/**
 * Base API configuration
 */
const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://192.168.254.36",
  ENDPOINTS: {
    POLICIES: "/api/user/policies",
    CLAIMS: "/api/user/claims", 
    CLAIM_HISTORY: "/api/user/claims/history",
    ADMIN_CLAIMS: "/api/admin/claims",
    CLAIM_APPROVE: "/api/admin/claims/{id}/approve",
    CLAIM_REJECT: "/api/admin/claims/{id}/reject"
  }
};

/**
 * Get authentication token from localStorage
 */
const getAuthToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem("access_token");
  }
  return null;
};

/**
 * Base API call function with authentication
 */
export const apiCall = async (
  endpoint: string, 
  options: RequestInit = {}
): Promise<any> => {
  const token = getAuthToken();
  
  if (!token) {
    throw new Error("No authentication token found. Please login again.");
  }

  const url = `${API_CONFIG.BASE_URL}${endpoint}`;
  const defaultOptions: RequestInit = {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    },
  };

  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  try {
    console.log(`🔗 API Call: ${finalOptions.method} ${url}`);
    const response = await fetch(url, finalOptions);

    if (!response.ok) {
      if (response.status === 401) {
        // Token expired or invalid - redirect to login
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
        throw new Error("Authentication expired. Please login again.");
      }
      
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    console.log(`✅ API Response:`, data);
    return data;
  } catch (error) {
    console.error(`❌ API Error for ${url}:`, error);
    throw error;
  }
};

/**
 * Policy-related API calls
 */
export const policyAPI = {
  /**
   * Fetch user policies
   */
  getUserPolicies: async () => {
    return await apiCall(API_CONFIG.ENDPOINTS.POLICIES);
  },

  /**
   * Submit a claim for a policy using policy number
   */
  submitClaim: async (policyNumber: string) => {
    const endpoint = `/api/user/claims/${policyNumber}`;
    return await apiCall(endpoint, {
      method: "POST",
    });
  }
};

/**
 * Claims-related API calls  
 */
export const claimsAPI = {
  /**
   * Get user's claim history
   */
  getClaimHistory: async () => {
    return await apiCall(API_CONFIG.ENDPOINTS.CLAIM_HISTORY);
  },

  /**
   * Get all claims for admin (pending approval)
   */
  getAdminClaims: async () => {
    return await apiCall(API_CONFIG.ENDPOINTS.ADMIN_CLAIMS);
  },

  /**
   * Approve a claim (admin only)
   */
  approveClaim: async (claimId: string) => {
    const endpoint = API_CONFIG.ENDPOINTS.CLAIM_APPROVE.replace("{id}", claimId);
    return await apiCall(endpoint, {
      method: "PUT",
    });
  },

  /**
   * Reject a claim (admin only)
   */
  rejectClaim: async (claimId: string, reason?: string) => {
    const endpoint = API_CONFIG.ENDPOINTS.CLAIM_REJECT.replace("{id}", claimId);
    return await apiCall(endpoint, {
      method: "PUT",
      body: JSON.stringify({ reason }),
    });
  }
};

/**
 * Data transformation utilities
 */
export const dataTransforms = {
  /**
   * Transform API policy data to component format
   */
  transformPolicyData: (apiData: any[]) => {
    console.log("🔄 Transforming API policy data:", apiData);
    
    const transformedData = apiData.map((item: any) => {
      const transformed = {
        id: item.id?.toString() || item.policy_id?.toString(),
        policy_number: item.policyNumber || item.policy_number,
        policy_type: item.policyType || item.policy_type || item.type,
        premium_amount: item.premiumAmount?.toString() || item.premium_amount?.toString() || item.premium?.toString(),
        coverage_amount: item.coverageAmount?.toString() || item.coverage_amount?.toString() || item.coverage?.toString(),
        start_date: item.startDate || item.start_date,
        end_date: item.endDate || item.end_date,
        status: item.status,
        created_date: item.createdDate || item.created_date || new Date().toISOString(),
        user_name: item.userName || item.policyHolderName || item.user_name || item.holder_name,
      };
      
      console.log("🔄 Original item:", item);
      console.log("✅ Transformed item:", transformed);
      return transformed;
    });
    
    console.log("🎯 Final transformed data:", transformedData);
    return transformedData;
  },

  /**
   * Transform API claim data to component format
   */
  transformClaimData: (apiData: any[]) => {
    console.log("🔄 Transforming API claim data:", apiData);
    
    const transformedData = apiData.map((item: any) => {
      const transformed = {
        id: item.id || item.claimNumber || item.claim_id,
        policy_number: item.policyNumber || item.policy_number || "N/A",
        user_name: item.userName || item.claimantName || item.user_name,
        claim_amount: item.claimAmount || item.claim_amount || item.amount || 0,
        claim_date: item.createdDate || item.claim_date || item.claimDate || item.submitted_date,
        submitted_date: item.createdDate || item.submitted_date || item.claim_date,
        processed_date: item.processedDate || item.processed_date || null,
        status: item.status || "Unknown",
        reason: item.reason || item.description || "No reason provided",
      };
      
      console.log("🔄 Original claim item:", item);
      console.log("✅ Transformed claim item:", transformed);
      return transformed;
    });
    
    console.log("🎯 Final transformed claim data:", transformedData);
    return transformedData;
  }
};

export default {
  apiCall,
  policyAPI,
  claimsAPI,
  dataTransforms,
  API_CONFIG
};
