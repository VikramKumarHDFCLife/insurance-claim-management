// Claim Service - Handles claim-related operations
import { policyAPI } from "../../services/apiService";

export interface ClaimResponse {
  approved: boolean;
  reason?: string;
  claimNumber?: string;
  status?: string;
}

/**
 * Submit a claim request for a specific policy using policy number
 * @param policyNumber - The policy number to claim (e.g., "POL001")
 * @returns Promise with claim response
 */
export const submitClaimRequest = async (policyNumber: string): Promise<ClaimResponse> => {
  try {
    console.log(`🔗 Submitting claim for policy: ${policyNumber}`);
    
    // Use the updated policyAPI service
    const result = await policyAPI.submitClaim(policyNumber);
    
    console.log("✅ Claim API Response:", result);
    
    // Handle the new response format
    // Expected response: { claimNumber, userName, userId, status: "PROCESS" }
    const response: ClaimResponse = {
      approved: result.status === "PROCESS" || result.status === "APPROVED",
      reason: result.status === "PROCESS" ? "Claim submitted successfully" : result.reason,
      claimNumber: result.claimNumber,
      status: result.status
    };
    
    console.log("🎯 Processed claim response:", response);
    return response;
  } catch (error) {
    console.error("❌ Error submitting claim:", error);
    throw error;
  }
};

/**
 * Handle claim submission with complete workflow
 * @param policyId - The ID of the policy to claim
 * @returns Promise with claim response
 */
export const handleClaim = async (policyNumber: string): Promise<ClaimResponse> => {
  try {
    console.log(`🎯 Processing claim for policy: ${policyNumber}`);
    
    // API call for claim verification using policy number
    const response = await submitClaimRequest(policyNumber);
    
    console.log(`✅ Claim processed successfully:`, response);
    
    // Handle response
    if (response.approved || response.status === "PROCESS") {
      // Claim submitted/approved successfully
      console.log(`🎉 Claim ${response.claimNumber || 'submitted'} for policy ${policyNumber}`);
      
      // TODO: After successful claim, refresh the data:
      // 1. Backend will remove/update the policy in database
      // 2. Make GET request to fetch updated policy list
      // 3. Update parent component's data state
      // Example: await refreshPolicies() or onDataRefresh()
      
    } else {
      // Claim rejected or failed
      console.log(`❌ Claim rejected for policy ${policyNumber}: ${response.reason}`);
      
      // TODO: After rejected claim, may need to refresh data:
      // 1. Backend updates policy status to rejected
      // 2. Make GET request to fetch updated policy list
      // 3. Update parent component to show rejection status
      // Example: await refreshPolicies() or onDataRefresh()
    }
    
    return response;
    
  } catch (error) {
    console.error(`❌ Error processing claim for policy ${policyNumber}:`, error);
    
    // TODO: Backend will handle error responses:
    // - Return appropriate error status
    // - Frontend will show error message based on backend response
    
    // Return error response
    throw error;
  }
};
