# 🔧 URGENT: Update IP Address in .env.local

## ⚠️ Current Issue
The error occurs because the `.env.local` file still contains placeholder text `<REMOTE_SYSTEM_IP>` instead of an actual IP address.

## ✅ Solution Steps

### Step 1: Find Your Remote System's IP Address

**On the remote system (where APIs are running), execute:**

#### Windows:
```cmd
ipconfig
```
Look for "IPv4 Address" under your network adapter (usually starts with 192.168.x.x)

#### Mac/Linux:
```bash
ifconfig
# or
ip addr show
```
Look for inet address (usually starts with 192.168.x.x, 10.x.x.x, or 172.16-31.x.x)

### Step 2: Update .env.local File

**Replace the example IP `192.168.1.100` in `.env.local` with your actual IP:**

```bash
# Example: If your remote system IP is 192.168.0.50
NEXT_PUBLIC_AUTH_BASE_URL=http://192.168.0.50:8080
NEXT_PUBLIC_API_BASE_URL=http://192.168.0.50
```

### Step 3: Restart Development Server

After updating `.env.local`:
```bash
# Stop current server (Ctrl+C)
# Then restart
npm run dev
```

## 🧪 Quick Test

**Before updating .env.local, test connectivity from your development machine:**

```bash
# Replace 192.168.0.50 with your remote system's actual IP
ping 192.168.0.50

# Test if Keycloak is running
curl http://192.168.0.50:8080

# Test if API server is running  
curl http://192.168.0.50
```

## 📝 Common IP Address Ranges

- **192.168.x.x** - Most common home/office networks
- **10.x.x.x** - Corporate networks
- **172.16.x.x to 172.31.x.x** - Corporate networks

## 🚨 Example Fix

**If your remote system IP is `192.168.0.75`, update `.env.local` to:**
```bash
NEXT_PUBLIC_AUTH_BASE_URL=http://192.168.0.75:8080
NEXT_PUBLIC_API_BASE_URL=http://192.168.0.75
```

**Then restart your dev server!**
