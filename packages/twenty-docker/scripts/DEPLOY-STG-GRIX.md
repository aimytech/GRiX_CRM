# Deploy GRiX CRM lên staging (`/var/www/twenty`)

Staging: **https://dev.app.aimytech.co.jp/** — Apache → Docker (`127.0.0.1:3010`).

## 1. Build trên Mac (local)

```bash
colima start -p x86build   # nếu chưa có VM amd64
docker context use colima-x86build

cd /path/to/GRiX_CRM
bash packages/twenty-docker/scripts/build-grix-prod-image.sh
# → image: twenty:grix-stg-YYYYMMDD

docker save twenty:grix-stg-YYYYMMDD | gzip > twenty-grix-stg-YYYYMMDD.tar.gz
scp twenty-grix-stg-YYYYMMDD.tar.gz user@<stg>:/tmp/
```

## 2. Trên Ubuntu (`/var/www/twenty`)

```bash
cd /var/www/twenty
# .env: SERVER_URL=https://dev.app.aimytech.co.jp
#      ENCRYPTION_KEY / PG_* — giữ nguyên, không đổi khi chỉ nâng image

sudo bash /path/to/stg-redeploy-from-image-tar.sh \
  /tmp/twenty-grix-stg-YYYYMMDD.tar.gz \
  grix-stg-YYYYMMDD
```

Hoặc copy script từ repo: `packages/twenty-docker/scripts/stg-redeploy-from-image-tar.sh`.

### `docker-compose.yml` staging (gợi ý)

- `server` + `worker`: `image: twenty:${TAG}`
- `server.ports`: `"127.0.0.1:3010:3000"` (hoặc chỉ reverse proxy, không publish)
- **Không** `docker compose down -v`

## 3. DB / cột mới (migration)

Twenty chạy **migration + upgrade workspace** khi **server** container start (TypeORM + upgrade commands).

- Lần đầu sau deploy bản có schema mới: theo dõi `docker compose logs -f server` vài phút.
- Nếu lỗi upgrade:

```bash
docker compose exec server yarn command:prod upgrade:status
docker compose exec server yarn command:prod upgrade:status --failed-only
```

Rollback: đặt lại `TAG` image cũ → `docker compose up -d`; restore file backup `.sql` nếu cần.

## 4. Kiểm tra

```bash
curl -sf http://127.0.0.1:3010/healthz
# Mở https://dev.app.aimytech.co.jp — logo/copy GRiX, đăng nhập OK
```