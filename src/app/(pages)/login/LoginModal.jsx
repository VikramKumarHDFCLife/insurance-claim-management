import {
  Button,
  Dialog,
  Header,
  IconButton,
  Text,
  TextField,
} from "@hdfclife-insurance/one-x-ui";
import { Eye, EyeSlash, SignIn } from "@phosphor-icons/react";
import { useState } from "react";

import { jwtDecode } from "jwt-decode";

export default function LoginModal() {
  const [loginDialog, setLoginDialog] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

const handleLogin = async (e) => {
  e.preventDefault(); // Prevents default form submission (page refresh)
  setIsLoading(true); // This triggers re-render (button shows 'Logging in...')

  try {
    // Use Next.js API route as proxy to bypass CORS issues
    const authUrl = "/api/auth-proxy";
    
    console.log("🔗 Attempting login via proxy:", authUrl);
    console.log("🔑 Proxy will forward to Keycloak server");
    
    const res = await fetch(authUrl, {
      method: "POST",
      headers: { 
        "Content-Type": "application/json",
        "Accept": "application/json"
      },
      body: JSON.stringify({
        client_id: "intelli-claim-ui",
        grant_type: "password", 
        username: email,
        password: password
      }),
    });

    console.log("Response status:", res.status);
    console.log("Response headers:", Object.fromEntries(res.headers.entries()));

    const tokens = await res.json();
    console.log("Tokens received:", tokens);
    
    if (!res.ok) {
      throw new Error(tokens.error_description || tokens.error || "Authentication failed");
    }
    
    if (!tokens.access_token) {
      throw new Error("Invalid credentials - no access token received");
    }
    
    // console.log("🎫 Raw JWT Token:", tokens.access_token);
    // console.log("🎫 Token Parts:", tokens.access_token.split('.'));
    
    const decoded = jwtDecode(tokens.access_token);
    // console.log("🔍 Decoded JWT Token (Object):");
    // console.log(JSON.stringify(decoded, null, 2));
    
    const roles = decoded.realm_access?.roles || [];
    // console.log("🎭 User Roles:", roles);
    // console.log("👤 Username:", decoded.preferred_username || decoded.username || decoded.sub);
    // console.log("📧 Email:", decoded.email);
    // console.log("⏰ Token Expires:", new Date(decoded.exp * 1000));

    // Pause execution to allow console inspection
    // console.log("🔍 Check the console above for JWT token details. Continuing in 5 seconds...");
    // await new Promise(resolve => setTimeout(resolve, 500));

    // Clean up any leftover authentication artifacts from other sources
    localStorage.removeItem("nextauth.message");
    localStorage.removeItem("persist:root");
    
    // Store tokens in localStorage for future use
    localStorage.setItem("access_token", tokens.access_token);
    if (tokens.refresh_token) {
      localStorage.setItem("refresh_token", tokens.refresh_token);
    }

    // Also store in cookies for middleware access
    document.cookie = `access_token=${tokens.access_token}; path=/; max-age=3600; SameSite=Strict`;
    if (tokens.refresh_token) {
      document.cookie = `refresh_token=${tokens.refresh_token}; path=/; max-age=86400; SameSite=Strict`;
    }

    // Role-based navigation
    if (roles.includes("user")) {
      window.location.replace("/dashboard/user-dashboard");
    } else if (roles.includes("admin")) {
      window.location.replace("/dashboard/admin-dashboard");
    } else {
      throw new Error("No valid role found!");
    }
  } catch (error) {
    console.error("❌ Login Error:", error);
    
    let errorMessage = "Login failed. Please try again.";
    
    if (error.message === "Failed to fetch") {
      errorMessage = `Cannot connect to authentication server. Please check:\n\n1. Is the remote system running?\n2. Is the IP address correct in .env.local?\n3. Are both systems on the same network?\n4. Is port 8080 accessible?`;
    } else if (error.message.includes("NetworkError")) {
      errorMessage = "Network error. Please check your connection and server availability.";
    } else {
      errorMessage = error.message || "Login failed. Please try again.";
    }
    
    alert(errorMessage);
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="bg-white min-h-dvh">
      <Header className="flex justify-between gap-8 items-center">
        <Header.Logo />
        <Button
          variant="secondary"
          color="gray"
          startIcon={<SignIn />}
          onClick={() => {
            setLoginDialog(true);
          }}
        >
          Login
        </Button>
      </Header>

      {/* Login Dialog  */}
      <Dialog
        title="Welcome back,"
        description="Login to get started"
        open={loginDialog}
        classNames={{
          content: "data-[padding=md]:[--padding:1.5rem]",
          title: "font-semibold",
          description: "text-gray-700 text-base",
        }}
        closeButtonProps={{
          variant: "secondary",
          color: "gray",
          size: "xs",
        }}
        // handling the x button
        onOpenChange={(details) => setLoginDialog(details.open)}
      >
        <form className="space-y-5" onSubmit={handleLogin}>
          <TextField
            variant="underline"
            label="Email id"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            type="email"
            placeholder="Enter your email"
            required
            autoFocus
          />
          <TextField
            type={showPassword ? "text" : "password"}
            variant="underline"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            rightSection={
              <IconButton
                variant="tertiary"
                color="gray"
                size="sm"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeSlash /> : <Eye />}
              </IconButton>
            }
            label="Password"
          />
          {/* <Button variant="link" disabled>Forget password</Button> */}
          <Button fullWidth type="submit" disabled={isLoading}>
            {isLoading ? "Logging in..." : "Login"}
          </Button>
        </form>
      </Dialog>
    </div>
  );
}
