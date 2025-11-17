# Remote API Configuration Guide

## Quick Setup Instructions

### Step 1: Find Your Remote System's IP Address
On the remote system where your APIs are running, execute:
```bash
# On Windows
ipconfig

# On Mac/Linux  
ifconfig
# or
ip addr show
```

Look for the IP address in your local network (usually starts with 192.168.x.x, 10.x.x.x, or 172.16-31.x.x)

### Step 2: Update Environment Variables
Edit the `.env.local` file in your project root and replace `<REMOTE_SYSTEM_IP>` with the actual IP:

```bash
# Example: If your remote system IP is 192.168.1.50
NEXT_PUBLIC_AUTH_BASE_URL=http://192.168.1.50:8080
NEXT_PUBLIC_API_BASE_URL=http://192.168.1.50
```

### Step 3: Verify Network Connectivity
Test if you can reach the remote system from your development machine:

```bash
# Test if the remote system is reachable
ping 192.168.1.50

# Test if the authentication service is running
curl http://192.168.1.50:8080/realms/intelli-claim/protocol/openid-connect/token

# Test if the API service is running  
curl http://192.168.1.50/api/user/policies
```

### Step 4: Restart Development Server
After updating `.env.local`, restart your Next.js development server:

```bash
npm run dev
```

## API Endpoints That Will Be Called

### Authentication (Keycloak)
- **URL**: `http://<REMOTE_IP>:8080/realms/intelli-claim/protocol/openid-connect/token`
- **Used for**: User login and JWT token generation

### Insurance APIs
- **Policies**: `http://<REMOTE_IP>/api/user/policies`
- **Claim Submission**: `http://<REMOTE_IP>/api/user/claims/{policyNumber}`
- **Admin Claims**: `http://<REMOTE_IP>/api/admin/claims`
- **Claim Approval**: `http://<REMOTE_IP>/api/admin/claims/{id}/approve`
- **Claim Rejection**: `http://<REMOTE_IP>/api/admin/claims/{id}/reject`

## Troubleshooting

### Common Issues:
1. **Connection Refused**: Check if the services are running on the remote system
2. **Timeout**: Verify both systems are on the same network
3. **CORS Errors**: The remote APIs may need CORS configuration to allow requests from your development machine
4. **Port Blocked**: Check if firewall is blocking the ports (8080 for auth, 80/8000/3000 for APIs)

### Network Test Commands:
```bash
# Test connectivity
telnet <REMOTE_IP> 8080
telnet <REMOTE_IP> 80

# Test HTTP response
curl -i http://<REMOTE_IP>:8080
curl -i http://<REMOTE_IP>/api/user/policies
```

### Firewall Configuration (on remote system):
If connection fails, you might need to allow incoming connections:

**Windows:**
```cmd
netsh advfirewall firewall add rule name="Allow Port 8080" dir=in action=allow protocol=TCP localport=8080
netsh advfirewall firewall add rule name="Allow Port 80" dir=in action=allow protocol=TCP localport=80
```

**Linux/Mac:**
```bash
# Using ufw (Ubuntu)
sudo ufw allow 8080
sudo ufw allow 80

# Using iptables
sudo iptables -A INPUT -p tcp --dport 8080 -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 80 -j ACCEPT
```

## Current Configuration Status
✅ LoginModal.jsx - Updated to use environment variable
✅ apiService.ts - Updated to use environment variable  
✅ .env.local - Template ready for IP configuration

**Next Step**: Update `.env.local` with your remote system's actual IP address!
