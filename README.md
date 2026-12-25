# Rosy administrator dashboard

Angular 22 dashboard for the Rosy catalogue. Deploy this project separately from the customer storefront and Rust backend.

## Development

Use Node 22.23.5 or a compatible Node release and npm. From the repository root run

```sh
npm ci
npm start -- --port 4201
```

Open http://localhost:4201/products and sign in with an existing administrator account. The default development and production API is https://rosy.douxtelecom.com/api. **Manual saves and deletions affect the live store.** Use a test API for experiments. Change `apiUrl` in `src/environments/environment.development.ts` or `src/environments/environment.ts` to select the development or production API root. Use HTTPS and omit the trailing slash. Angular selects the development file through `angular.json`. Both files are public. Keep passwords, Cloudflare secrets and permanent tokens out of the application.

## Access and catalogue

- The dashboard checks `POST /login` and `GET /users/me` for the same account and requires a boolean `is_admin` of true. The server must enforce permissions on every write.
- Access tokens live in memory. Refreshing a protected route requires signing in again and preserves the requested path. Sign out before leaving to revoke the token with `POST /logout`. A reload alone cannot revoke it. Persistent sessions would require a separately designed server session or refresh mechanism.
- The overview and Products use `GET /articles`. Add a product at `/products/new`. Edit at `/products/:id/edit` using `GET` and `PATCH /articles/{id}`. Confirm deletion to send `DELETE /articles/{id}`. The server assigns ownership on `POST /articles`.
- Prices are sent as two-decimal strings to match the backend validator. The API supplies no currency code. Product forms keep the optional HTTPS image URL for compatibility and also accept multiple JPEG, PNG or WebP uploads (up to 8 per product, 5 MB each). Drop files into the upload area or choose them from a computer/mobile device. Previews, per-file progress, retry after a failed upload, primary selection, ordering, replacement and deletion use the authenticated image API. The article is saved first; an upload failure does not discard it or the remaining retry queue.
- Image uploads use `POST /articles/{id}/images` as multipart `image`, replacements use `PUT /articles/{id}/images/{imageId}`, and gallery ordering/primary/deletion use their corresponding `PATCH`/`DELETE` routes. The bearer interceptor leaves multipart `Content-Type` to the browser so its boundary is preserved.
- Stock quantities, password reset and store-wide orders, customers, reports and settings need further API support. Preview screens do not save live data.

## Verification

```sh
npm test -- --watch=false
npm run build
```

The test suite uses mocked HTTP responses. The project has no lint target. For a read-only smoke test, open Products, verify search and open an existing product. Cancel the form without saving. Sign out and check that a protected link prompts for sign-in.

Image API responses provide `url`, `thumbnail_url`, `is_primary` and `sort_order`. The customer storefront uses the primary image and renders the ordered gallery on product details; `image_url` remains supported for older articles. Configure the backend CORS allowlist for the admin deployment origin and allow `/api/articles/*` requests through the edge. Authorization for all writes remains enforced by the API.

## Vercel

1. Import this repository as a separate project using the repository root, Other preset, Node 22.x and npm. The supplied `vercel.json` builds with `npm run build` and serves `dist/rosyAdmin/browser`.
2. Deploy a preview. Static sign-in pages are prerendered. The rewrite sends client routes to Angular's `index.csr.html`. This deployment needs no Express process.
3. Test direct navigation and refresh on `/products` and an existing edit URL. Check that the requested page opens after administrator verification. Verify the API accepts the preview origin and Authorization header.
4. Attach `admin.douxtelecom.com` after verification and follow Vercel's DNS instructions. Keep the API hostname separate. If the backend restricts origins later, include the production admin and approved preview and development origins.
