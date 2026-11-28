# LMS deployment guide

This repository contains a Spring Boot API (`LMS/`) and a React/Vite web app
(`lms-react/`). These instructions deploy both on one Ubuntu 24.04 server:

- Nginx serves the built React app and forwards `/api/` requests to Spring Boot.
- Spring Boot runs as a `systemd` service on `127.0.0.1:8080`.
- MySQL stores users, courses, and other application data.
- SMTP sends the email verification codes required for account registration.
- AWS S3 stores uploaded course media.

The browser uses same-origin `/api` URLs, so you do not need to expose the
backend port or configure a separate frontend API URL.

## Important: rotate the committed credentials

Earlier repository revisions included hard-coded credentials and a JWT
signing key. Treat those values as exposed: rotate the database and SMTP
credentials and replace the JWT key before deploying. Do not reuse those old
values. The application now reads secrets from environment variables; keep
them out of the repository.

## 1. Requirements

Use an Ubuntu 24.04 server with a public IP address, a domain name pointing to
that address, and sudo access. Allow inbound SSH, HTTP (80), and HTTPS (443)
in your provider firewall. Do not expose MySQL (3306) or the backend (8080) to
the public internet.

SSH into the server as your normal sudo-enabled account, not as `root`.

## 2. Install Java, Maven, Node.js, MySQL, and Nginx

The backend targets Java 17. The Vite 8 frontend requires a recent Node.js
release; use Node.js 22.

```bash
sudo apt update
sudo apt install -y openjdk-17-jdk maven mysql-server nginx git curl ca-certificates gnupg

# Install Node.js 22 from the NodeSource APT repository.
sudo mkdir -p /etc/apt/keyrings
curl -fsSL https://deb.nodesource.com/gpgkey/nodesource-repo.gpg.key \
  | sudo gpg --dearmor -o /etc/apt/keyrings/nodesource.gpg
echo "deb [signed-by=/etc/apt/keyrings/nodesource.gpg] https://deb.nodesource.com/node_22.x nodistro main" \
  | sudo tee /etc/apt/sources.list.d/nodesource.list
sudo apt update
sudo apt install -y nodejs

java -version
mvn -version
node --version
npm --version
```

## 3. Create the MySQL database and application user

Start MySQL and open its local administrative shell:

```bash
sudo systemctl enable --now mysql
sudo mysql
```

Run these SQL statements in the MySQL prompt. Replace the example password
with a new, strong password; use the same value later for
`SPRING_DATASOURCE_PASSWORD`.

```sql
CREATE DATABASE auth_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'lms_app'@'localhost' IDENTIFIED BY 'REPLACE_WITH_A_LONG_RANDOM_PASSWORD';
GRANT ALL PRIVILEGES ON auth_db.* TO 'lms_app'@'localhost';
EXIT;
```

The app uses Hibernate `ddl-auto=update` to create/update tables on startup.
The application database user is limited to this database; do not configure
the app to connect as MySQL `root`.

## 4. Get the code and build the application

Clone the repository into `~/LMS`. Since the repository itself has `LMS/` and
`lms-react/` subdirectories, build from those exact paths:

```bash
cd ~
git clone https://github.com/anilkumarjaat7/LMS.git
cd ~/LMS/LMS
mvn clean package

cd ~/LMS/lms-react
npm ci
npm run build
```

The backend JAR should be
`LMS/target/LMS-0.0.1-SNAPSHOT.jar`; the production frontend files are in
`lms-react/dist/`.

## 5. Configure production secrets and service account

Create a dedicated, non-login Linux account and install the JAR:

```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin lms
sudo install -d -o root -g lms -m 0750 /opt/lms
cd ~/LMS
sudo install -o root -g lms -m 0640 \
  LMS/target/LMS-0.0.1-SNAPSHOT.jar /opt/lms/app.jar
sudo install -d -o root -g root -m 0755 /etc/lms
sudo nano /etc/lms/lms.env
```

Put the following in `/etc/lms/lms.env`, replacing every example value. Do not
commit this file. Generate a new signing key with
`openssl rand -base64 48` and paste its output as `APP_JWT_SECRET`.

```ini
SPRING_DATASOURCE_URL=jdbc:mysql://127.0.0.1:3306/auth_db
SPRING_DATASOURCE_USERNAME=lms_app
SPRING_DATASOURCE_PASSWORD=REPLACE_WITH_THE_MYSQL_PASSWORD

APP_JWT_SECRET=REPLACE_WITH_OUTPUT_FROM_OPENSSL
APP_COOKIE_SECURE=true

SPRING_MAIL_HOST=smtp.gmail.com
SPRING_MAIL_PORT=587
SPRING_MAIL_USERNAME=YOUR_SMTP_EMAIL
SPRING_MAIL_PASSWORD=YOUR_SMTP_APP_PASSWORD

APP_AWS_S3_BUCKET=YOUR_S3_BUCKET_NAME
APP_AWS_S3_REGION=YOUR_AWS_REGION

SPRING_SERVLET_MULTIPART_MAX_FILE_SIZE=500MB
SPRING_SERVLET_MULTIPART_MAX_REQUEST_SIZE=510MB
```

For Gmail, use an app password (or another SMTP provider's credentials), not
your normal account password. Email delivery is required for registration OTP
verification. Keep `APP_COOKIE_SECURE=true` when serving the site over HTTPS.

Media upload requires a configured S3 bucket and AWS credentials. Prefer an
IAM role attached to the server with only the required bucket permissions
(object upload and download); the AWS SDK uses its default credential chain.
Do not put AWS access keys in the frontend or commit them to Git. If S3 is not
configured, media uploads will not work.

Protect the environment file:

```bash
sudo chown root:root /etc/lms/lms.env
sudo chmod 600 /etc/lms/lms.env
```

## 6. Run Spring Boot permanently with systemd

Write the unit file (do not paste the `[Unit]` contents as shell commands):

```bash
sudo tee /etc/systemd/system/lms.service >/dev/null <<'EOF'
[Unit]
Description=LMS Spring Boot API
After=network.target mysql.service
Requires=mysql.service

[Service]
User=lms
Group=lms
WorkingDirectory=/opt/lms
EnvironmentFile=/etc/lms/lms.env
ExecStart=/usr/bin/java -jar /opt/lms/app.jar
Restart=on-failure
RestartSec=5
SuccessExitStatus=143

[Install]
WantedBy=multi-user.target
EOF
```

Enable and start the service:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now lms
sudo systemctl status lms
sudo journalctl -u lms -n 100 --no-pager
```

Follow live logs with `sudo journalctl -u lms -f`. The API listens on port
8080; keep that port closed in the server firewall and provider firewall.

## 7. Configure Nginx for the frontend and API

Build the frontend with `VITE_API_BASE_URL` unset (or empty). The app then calls
`/api` on the same host, which Nginx will send to Spring Boot.

```bash
sudo install -d -o www-data -g www-data -m 0755 /var/www/lms
cd ~/LMS
sudo cp -a lms-react/dist/. /var/www/lms/
sudo nano /etc/nginx/sites-available/lms
```

Use this server configuration and replace `lms.example.com` with your domain:

```nginx
server {
    listen 80;
    listen [::]:80;
    server_name lms.example.com;

    root /var/www/lms;
    index index.html;
    client_max_body_size 510m;

    location /api/ {
        proxy_pass http://127.0.0.1:8080;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 300s;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

Enable the site and check the Nginx configuration:

```bash
sudo ln -s /etc/nginx/sites-available/lms /etc/nginx/sites-enabled/lms
sudo nginx -t
sudo systemctl reload nginx
```

If the default Nginx site conflicts with your domain, disable it with
`sudo rm /etc/nginx/sites-enabled/default`, then run `sudo nginx -t` and reload
Nginx again.

### Enable HTTPS

After DNS points to this server and HTTP works, install a TLS certificate:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d lms.example.com
```

Choose the HTTPS redirect option when prompted. Verify renewal with
`sudo certbot renew --dry-run`.

## 8. Create the first admin user

1. Open `https://lms.example.com`, register with the email address that should
   own the administrator account, and verify it using the emailed OTP.
2. The public registration endpoint always creates a `USER`, not an admin.
   Promote the verified account directly in MySQL:

   ```bash
   sudo mysql auth_db
   ```

   ```sql
   UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
   SELECT id, email, role FROM users WHERE email = 'admin@example.com';
   EXIT;
   ```

   Replace the email with the address used in step 1. Confirm the selected
   account is the intended one. Then sign out and sign back in to use the
   administrator role.
3. Use the dashboard's user management screen to assign `TEACHER` roles as
   needed. Do not expose or leave open a public admin-registration path.

## 9. Verify, update, and back up

- Visit the domain over HTTPS and test registration, email verification, and
  sign-in.
- Check API/service errors with `sudo journalctl -u lms -f`.
- Check Nginx errors with `sudo tail -f /var/log/nginx/error.log`.
- Confirm media upload and playback after configuring S3.

For an update, pull the intended Git changes, rebuild both parts, install the
new JAR, copy the new frontend build, then restart services:

```bash
cd ~/LMS
git pull
cd ~/LMS/LMS && mvn clean package
cd ~/LMS/lms-react && npm ci && npm run build
cd ~/LMS
sudo install -o root -g lms -m 0640 \
  LMS/target/LMS-0.0.1-SNAPSHOT.jar /opt/lms/app.jar
sudo cp -a lms-react/dist/. /var/www/lms/
sudo systemctl restart lms
sudo systemctl reload nginx
```

Back up MySQL regularly and store backups away from this server. For example:

```bash
sudo mysqldump --single-transaction auth_db > "$HOME/auth_db-$(date +%F).sql"
```

Protect and securely transfer the resulting backup, define a retention policy,
and test restoring a backup before relying on it.

## Local development

Run MySQL locally and configure the required database, mail, JWT, and (if
needed) S3 settings for the backend. Then start each app in its own terminal:

```bash
cd LMS
mvn spring-boot:run
```

```bash
cd lms-react
npm ci
npm run dev
```

The Vite development server proxies `/api` to `http://localhost:8080`.
