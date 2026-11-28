# LMS Docker deployment

This repository runs the React frontend, Spring Boot API, MySQL, and Nginx with
Docker Compose. Nginx serves the frontend and proxies `/api/` to the backend.
Only HTTP port 80 is exposed, so the app is available at `http://SERVER_PUBLIC_IP`
without a domain name or TLS certificate. MySQL and the backend are private to
the Docker network. HTTP has no transport encryption; use this for testing,
not for sensitive production logins or data.

## Requirements

- Ubuntu server with a public IPv4 address.
- Docker Engine and the Docker Compose plugin (`docker compose`).
- Allow inbound SSH and HTTP (TCP 80) in the server/provider firewall. Do not
  expose ports 3306 or 8080.

Install Docker if needed, then verify both commands work:

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2
sudo systemctl enable --now docker
sudo docker --version
sudo docker compose version
```

## Deploy

If switching from the previous host-based setup, stop its services first.
The Compose MySQL database uses a separate Docker volume; it does not
automatically import data from the old host MySQL installation.

```bash
sudo systemctl disable --now lms nginx mysql
cd ~/LMS
cp .env.example .env
openssl rand -base64 48
nano .env
```

In `.env`, replace `MYSQL_PASSWORD` and `MYSQL_ROOT_PASSWORD` with different,
strong passwords. Put the output of `openssl rand -base64 48` in
`APP_JWT_SECRET`. Keep `.env` private and never commit it:

```bash
chmod 600 .env
sudo docker compose up -d --build
sudo docker compose ps
sudo docker compose logs -f backend
```

Open `http://SERVER_PUBLIC_IP` in a browser. The first image build downloads
dependencies and may take a few minutes. The MySQL data survives container
restarts and `docker compose down`; do not use `docker compose down -v` unless
you intend to delete the database.

## Optional services

- **Email verification:** registration requires working SMTP. Set
  `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, and
  `SPRING_MAIL_PASSWORD` in `.env`, then run `sudo docker compose up -d`.
  For Gmail, use an app password, not the account password.
- **Media uploads:** S3 is disabled by default. To enable it, set
  `APP_AWS_S3_ENABLED=true`, the bucket and region in `.env`, and provide AWS
  credentials to the backend using the optional AWS variables in `.env` (or
  an EC2 IAM role with container access to instance metadata). Rebuild/recreate
  with `sudo docker compose up -d --build`.

## First admin account

Register and verify the intended account after configuring SMTP. Public
registration creates a regular `USER`; promote the verified user in the
database:

```bash
sudo docker compose exec database mysql -uroot -p auth_db
```

Enter the `MYSQL_ROOT_PASSWORD` from `.env`, then run:

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'admin@example.com';
SELECT id, email, role FROM users WHERE email = 'admin@example.com';
EXIT;
```

Replace the example email and confirm the selected account before continuing.

## Updating and troubleshooting

After pulling the latest repository changes:

```bash
cd ~/LMS
git pull
sudo docker compose up -d --build
```

Useful commands:

```bash
sudo docker compose ps
sudo docker compose logs -f backend
sudo docker compose logs -f web
sudo docker compose logs -f database
sudo docker compose restart
```

If the page is unreachable, check that Nginx's `web` container is running and
TCP 80 is allowed by the firewall. Database initialization can take a short
time on first startup; the backend waits for MySQL's health check before
starting.
