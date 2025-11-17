// Test API endpoints configuration
const testPolicyAPI = () => {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://192.168.254.36";
  const endpoint = "/api/user/policies";
  const fullUrl = `${baseUrl}${endpoint}`;
  
  console.log("🔍 Policy API Configuration Test:");
  console.log("📍 Base URL:", baseUrl);
  console.log("📍 Endpoint:", endpoint);  
  console.log("🎯 Full URL:", fullUrl);
  console.log("✅ Expected:", "http://192.168.254.36:8083/api/user/policies");
  
  return fullUrl === "http://192.168.254.36:8083/api/user/policies";
};

// Test the configuration
if (typeof window !== 'undefined') {
  testPolicyAPI();
}
