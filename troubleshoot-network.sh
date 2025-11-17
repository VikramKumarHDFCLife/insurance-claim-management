#!/bin/bash

# 🔧 Network Connectivity Troubleshooting Script
# Run this script to test connectivity to your remote authentication server

echo "🔍 Troubleshooting Authentication Server Connectivity"
echo "=================================================="

# Read current .env.local configuration
if [ -f ".env.local" ]; then
    echo "📁 Reading .env.local configuration..."
    source .env.local
    echo "🔗 Auth Base URL: $NEXT_PUBLIC_AUTH_BASE_URL"
    echo "🔗 API Base URL: $NEXT_PUBLIC_API_BASE_URL"
    echo ""
else
    echo "❌ .env.local file not found!"
    exit 1
fi

# Extract IP and port from AUTH_BASE_URL
if [[ $NEXT_PUBLIC_AUTH_BASE_URL =~ http://([^:]+):([0-9]+) ]]; then
    REMOTE_IP="${BASH_REMATCH[1]}"
    AUTH_PORT="${BASH_REMATCH[2]}"
    echo "🎯 Extracted Remote IP: $REMOTE_IP"
    echo "🎯 Extracted Auth Port: $AUTH_PORT"
    echo ""
else
    echo "❌ Could not parse IP address from AUTH_BASE_URL"
    exit 1
fi

# Test 1: Basic network connectivity
echo "🌐 Test 1: Basic Network Connectivity"
echo "======================================"
if ping -c 3 "$REMOTE_IP" > /dev/null 2>&1; then
    echo "✅ SUCCESS: Can reach $REMOTE_IP"
else
    echo "❌ FAILED: Cannot reach $REMOTE_IP"
    echo "💡 Check if both systems are on the same network"
    echo "💡 Verify the IP address is correct"
fi
echo ""

# Test 2: Port connectivity
echo "🔌 Test 2: Port Connectivity"
echo "============================="
if command -v nc > /dev/null 2>&1; then
    if nc -z -w5 "$REMOTE_IP" "$AUTH_PORT" > /dev/null 2>&1; then
        echo "✅ SUCCESS: Port $AUTH_PORT is open on $REMOTE_IP"
    else
        echo "❌ FAILED: Port $AUTH_PORT is not accessible on $REMOTE_IP"
        echo "💡 Check if Keycloak is running on the remote system"
        echo "💡 Check firewall settings on the remote system"
    fi
else
    echo "⚠️  SKIPPED: netcat (nc) not available for port testing"
fi
echo ""

# Test 3: HTTP connectivity
echo "🌍 Test 3: HTTP Connectivity"
echo "============================="
if command -v curl > /dev/null 2>&1; then
    echo "Testing HTTP connection to Keycloak..."
    if curl -f -s -o /dev/null -w "HTTP Status: %{http_code}\n" --connect-timeout 10 "$NEXT_PUBLIC_AUTH_BASE_URL" 2>/dev/null; then
        echo "✅ SUCCESS: HTTP connection to Keycloak server"
    else
        echo "❌ FAILED: Cannot establish HTTP connection"
        echo "💡 Keycloak may not be running"
        echo "💡 Check if the service is started on the remote system"
    fi
else
    echo "⚠️  SKIPPED: curl not available for HTTP testing"
fi
echo ""

# Test 4: Keycloak realm endpoint
echo "🔐 Test 4: Keycloak Realm Endpoint"
echo "=================================="
REALM_URL="$NEXT_PUBLIC_AUTH_BASE_URL/realms/intelli-claim"
if command -v curl > /dev/null 2>&1; then
    echo "Testing Keycloak realm endpoint..."
    if curl -f -s -o /dev/null -w "HTTP Status: %{http_code}\n" --connect-timeout 10 "$REALM_URL" 2>/dev/null; then
        echo "✅ SUCCESS: Keycloak realm 'intelli-claim' is accessible"
    else
        echo "❌ FAILED: Keycloak realm 'intelli-claim' not found"
        echo "💡 Check if the realm name is correct"
        echo "💡 Verify Keycloak configuration"
    fi
else
    echo "⚠️  SKIPPED: curl not available"
fi
echo ""

# Summary and recommendations
echo "📋 Summary & Recommendations"
echo "============================="
echo "1. Check .env.local has the correct IP address"
echo "2. Ensure Keycloak is running on the remote system"
echo "3. Verify firewall allows connections on port $AUTH_PORT"
echo "4. Confirm both systems are on the same network"
echo "5. Test from browser: $NEXT_PUBLIC_AUTH_BASE_URL"
echo ""
echo "🔧 Quick Commands to Run on Remote System:"
echo "- Check if Keycloak is running: sudo systemctl status keycloak"  
echo "- Start Keycloak: sudo systemctl start keycloak"
echo "- Check port: sudo netstat -tlnp | grep $AUTH_PORT"
echo "- Allow firewall: sudo ufw allow $AUTH_PORT"
