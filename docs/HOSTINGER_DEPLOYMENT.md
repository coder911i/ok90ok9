# Hostinger Production Deployment Guide — AstroLogical Solutions

Target Environment: **Hostinger KVM VPS (Ubuntu 24.04 LTS / Debian 12)**  
Runtime: **Node.js 22.x LTS (Native `node:sqlite` in WAL mode)**  
Process Supervisor: **systemd**  
Reverse Proxy & SSL: **Nginx + Let's Encrypt Certbot**  
Primary Domain: **astrologicalsolutions.in**  

---

## 1. Hostinger Hosting Product Assessment

### Why Hostinger VPS is Required (Do NOT Use Shared Web Hosting)
1. **Node.js 22.x Engine Requirement**: AstroLogical Solutions utilizes the native `node:sqlite` standard library module introduced in Node 22 (`import { DatabaseSync } from 'node:sqlite'`). Hostinger Shared/cPanel hosting typically defaults to older Node.js versions or runs in restrictive passenger environments without persistent disk write access.
2. **Persistent WAL SQLite Storage**: High-concurrency e-commerce requires the database file to reside on persistent NVMe block storage with write permissions for WAL journal files (`store.db-wal`, `store.db-shm`).
3. **Long-Running Process & Cron Jobs**: Background invoice generation, Turso sync, automated nightly backups, and payment webhook listeners require a long-lived persistent process supervised by `systemd`.
4. **Recommended Plan**: **Hostinger KVM 2 VPS** (2 vCPU, 8 GB RAM, 100 GB NVMe Disk) or higher.

---

## 2. Server Provisioning & Prerequisites

Connect to the Hostinger VPS via SSH:
```bash
ssh root@YOUR_HOSTINGER_SERVER_IP
```

### 2.1 Update System & Install Node.js 22.x
```bash
# Update base repositories
apt update && apt upgrade -y

# Install essential build and network tools
apt install -y curl wget git nginx certbot python3-certbot-nginx ufw rsync

# Install Node.js 22.x LTS from NodeSource
curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
apt install -y nodejs

# Verify Node and NPM versions
node -v   # Must report v22.x.x
npm -v    # Must report v10.x.x
```

### 2.2 Create Dedicated Service User
```bash
# Create an unprivileged system user for the store
useradd -m -s /bin/bash appuser
usermod -aG sudo appuser

# Create persistent storage and backup directories
mkdir -p /var/data/uploads
mkdir -p /var/backups/als-db
chown -R appuser:appuser /var/data
chown -R appuser:appuser /var/backups/als-db
chmod 750 /var/data
```

---

## 3. Application Deployment & Building

### 3.1 Clone Repository & Install Dependencies
```bash
# Switch to the application directory
cd /home/appuser
git clone https://github.com/YOUR_ORGANIZATION/astrological-solutions.git app
cd /home/appuser/app
chown -R appuser:appuser /home/appuser/app

# Install production dependencies as appuser
su - appuser
cd /home/appuser/app
npm install --omit=dev

# Build the client SPA bundles into dist/
npm run build
```

### 3.2 Configure Environment Variables
Create the production environment file `/home/appuser/app/.env`:
```bash
nano /home/appuser/app/.env
```
Ensure the permissions are locked:
```bash
chmod 600 /home/appuser/app/.env
```

*Refer to `docs/ENVIRONMENT_VARIABLES.md` for the complete production checklist.*

---

## 4. Process Supervisor Configuration (systemd)

Create the systemd service file `/etc/systemd/system/astrological.service`:
```ini
[Unit]
Description=AstroLogical Solutions Production Server (Node 22)
After=network.target

[Service]
Type=simple
User=appuser
WorkingDirectory=/home/appuser/app
Environment=NODE_ENV=production
Environment=PORT=3000
Environment=DATA_DB_PATH=/var/data/store.db
EnvironmentFile=/home/appuser/app/.env
ExecStart=/usr/bin/node server.ts
Restart=always
RestartSec=5
StandardOutput=journal
StandardError=journal
LimitNOFILE=65536

[Install]
WantedBy=multi-user.target
```

Enable and start the service:
```bash
systemctl daemon-reload
systemctl enable astrological
systemctl start astrological
systemctl status astrological
```

---

## 5. Reverse Proxy & SSL Configuration (Nginx)

### 5.1 Create Nginx Site Configuration
Create `/etc/nginx/sites-available/astrologicalsolutions.in`:
```nginx
server {
    listen 80;
    server_name astrologicalsolutions.in www.astrologicalsolutions.in;

    # Maximum upload size for media & spreadsheet imports
    client_max_body_size 15M;

    # Security Headers
    add_header X-Content-Type-Options "nosniff" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    # Proxy to Node.js backend
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 60s;
    }
}
```

Enable the configuration and reload Nginx:
```bash
ln -s /etc/nginx/sites-available/astrologicalsolutions.in /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t
systemctl reload nginx
```

### 5.2 Configure SSL with Let's Encrypt
```bash
certbot --nginx -d astrologicalsolutions.in -d www.astrologicalsolutions.in --non-interactive --agree-tos -m support@astrologicalsolutions.in
```

### 5.3 Configure Firewall (UFW)
```bash
ufw allow OpenSSH
ufw allow 'Nginx Full'
ufw enable
ufw status
```

---

## 6. Zero-Downtime Deployment Script (`deploy.sh`)

Place this script on the Hostinger VPS at `/home/appuser/deploy.sh`:
```bash
#!/bin/bash
set -e

echo "=== Starting AstroLogical Solutions Deployment ==="
cd /home/appuser/app

echo "1. Fetching latest verified commits..."
git fetch origin main
git reset --hard origin/main

echo "2. Installing dependencies..."
npm install --omit=dev

echo "3. Building production assets..."
npm run build

echo "4. Running database readiness checks..."
NODE_ENV=production node -e "
  import('./server/db.js').then(({ StoreDatabase }) => {
    const db = new StoreDatabase(process.env.DATA_DB_PATH || '/var/data/store.db');
    console.log('Database verified healthy. Products count:', db.getProducts().length);
    db.close();
  });
"

echo "5. Restarting application service..."
sudo systemctl restart astrological

echo "6. Verifying health endpoint..."
sleep 2
curl -sf http://127.0.0.1:3000/api/v1/health | grep '"status":"ok"'

echo "=== Deployment Successfully Completed! ==="
```
Make executable: `chmod +x /home/appuser/deploy.sh`.
