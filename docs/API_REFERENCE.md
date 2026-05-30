# API Reference

All APIs return the same wrapper shape:

```json
{
  "success": true,
  "data": {},
  "meta": {
    "timestamp": "2026-04-11T12:00:00.000Z",
    "path": "/request-path",
    "pagination": {
      "page": 1,
      "totalPages": 1,
      "pageSize": 20,
      "totalItems": 1
    }
  }
}
```

For non-paginated endpoints, `meta.pagination` is omitted.

Protected admin endpoints require:

```http
Authorization: Bearer <token>
```

## Health

### `GET /`

- Auth: public
- Request: no body
- Response data:

```json
"Hello World!"
```

## Auth

### `POST /auth/login`

- Auth: public
- Request body:

```json
{
  "email": "admin@example.com",
  "password": "secret12"
}
```

- Response data:

```json
{
  "accessToken": "jwt-token",
  "tokenType": "Bearer"
}
```

### `GET /auth/me`

- Auth: admin
- Request: no body
- Response data:

```json
{
  "authenticated": true,
  "user": {
    "userId": 1,
    "email": "admin@example.com"
  }
}
```

## Public APIs

### `GET /config`

- Auth: public
- Request: no body
- Response data:

```json
{
  "icon": {
    "favicon": {
      "id": "img-favicon",
      "filePath": "./public/site-config/favicon.png"
    },
    "mainLogo": {
      "id": "img-main-logo",
      "filePath": "./public/site-config/main-logo.png"
    },
    "subLogo": {
      "id": "img-sub-logo",
      "filePath": "./public/site-config/sub-logo.png"
    }
  },
  "topBar": [
    {
      "index": 1,
      "content": "Top bar"
    }
  ],
  "contact": {
    "content": "Contact",
    "link": "tel:0123",
    "image": {
      "id": "img-contact",
      "filePath": "./public/site-config/contact.png"
    }
  },
  "contactInfor": {
    "name": "MediBiotech",
    "address": "HCM",
    "taxCode": "TAX",
    "phoneNumber": "0123",
    "email": "a@b.com",
    "lng": 106.7,
    "lat": 10.77
  },
  "heroSection": {
    "home": {
      "title": "Home",
      "content": "Home content",
      "image": { "id": "img-home", "filePath": "./public/site-config/home.png" }
    },
    "about": {
      "title": "About",
      "content": "About content",
      "image": {
        "id": "img-about",
        "filePath": "./public/site-config/about.png"
      }
    },
    "manuProcess": {
      "title": "Manu",
      "content": "Manu content",
      "image": { "id": "img-manu", "filePath": "./public/site-config/manu.png" }
    }
  },
  "color": {
    "primary": "#111111",
    "secondary": "#222222"
  }
}
```

### `GET /products`

- Auth: public
- Note: only published products are returned (`isDraft = false`)
- Query:

```text
cateId?: positive integer
categoryId?: positive integer
offset?: integer, default 0
limit?: integer, default 20
```

- Response data:

```json
[
  {
    "id": 42,
    "name": "Product",
    "isDraft": false,
    "thumbnailUrl": "/products/42/hero"
  }
]
```

- Pagination:

```json
{
  "page": 1,
  "totalPages": 1,
  "pageSize": 20,
  "totalItems": 1
}
```

### `GET /products/:id`

- Auth: public
- Note: draft product (`isDraft = true`) returns 404
- Request params:

```json
{
  "id": 42
}
```

- Response data:

```json
{
  "id": 42,
  "name": "Product",
  "isDraft": false,
  "thumbnailUrl": "/products/42/hero",
  "images": []
}
```

### `GET /popular-products`

- Auth: public
- Query:

```text
limit?: integer, default 8
```

- Response data:

```json
[
  {
    "id": 42,
    "name": "Product",
    "thumbnailUrl": "/products/42/hero"
  }
]
```

### `GET /blogs`

- Auth: public
- Note: only published blogs are returned (`isDraft = false`)
- Query:

```text
offset?: integer, default 0
limit?: integer, default 20
```

- Response data:

```json
[
  {
    "id": 1,
    "title": "Blog",
    "isDraft": false
  }
]
```

- Pagination:

```json
{
  "page": 1,
  "totalPages": 1,
  "pageSize": 20,
  "totalItems": 1
}
```

### `GET /blogs/:id`

- Auth: public
- Note: draft blog (`isDraft = true`) returns 404
- Request params:

```json
{
  "id": 1
}
```

- Response data:

```json
{
  "id": 1,
  "title": "Blog",
  "content": "Content",
  "isDraft": false,
  "thumbnailUrl": "/blogs/1"
}
```

### `GET /categories`

- Auth: public
- Request: no body
- Response data:

```json
[
  {
    "id": 1,
    "name": "Category"
  }
]
```

### `GET /categories/:id`

- Auth: public
- Request params:

```json
{
  "id": 1
}
```

- Response data:

```json
{
  "id": 1,
  "name": "Category"
}
```

### `GET /policies`

- Auth: public
- Request: no body
- Response data:

```json
[
  {
    "id": 1,
    "title": "Policy"
  }
]
```

### `GET /policies/:id`

- Auth: public
- Request params:

```json
{
  "id": 1
}
```

- Response data:

```json
{
  "id": 1,
  "title": "Policy",
  "content": "Terms"
}
```

### `GET /about`

- Auth: public
- Request: no body
- Response data:

```json
{
  "id": 1,
  "intro": "Intro",
  "vision": "Vision",
  "mission": "Mission",
  "core_values": ["Core"]
}
```

### `POST /notifications`

- Auth: public
- Request body:

```json
{
  "type": "contact",
  "name": "Alice",
  "phone": "0123456789",
  "email": "alice@example.com",
  "message": "Hello"
}
```

- Response data:

```json
{
  "id": 1,
  "type": "contact",
  "name": "Alice",
  "phone": "0123456789",
  "email": "alice@example.com",
  "message": "Hello"
}
```

## Admin APIs

### Categories

#### `GET /admin/categories`

- Request: no body
- Response data:

```json
[
  {
    "id": 1,
    "name": "Category"
  }
]
```

#### `GET /admin/categories/:id`

- Request params:

```json
{
  "id": 1
}
```

- Response data:

```json
{
  "id": 1,
  "name": "Category"
}
```

#### `POST /admin/categories`

- Request body:

```json
{
  "name": "Category"
}
```

- Response data:

```json
{
  "id": 1,
  "name": "Category"
}
```

#### `PATCH /admin/categories/:id`

- Request body:

```json
{
  "name": "Updated"
}
```

- Response data:

```json
{
  "id": 1,
  "name": "Updated"
}
```

#### `DELETE /admin/categories/:id`

- Request params:

```json
{
  "id": 1
}
```

- Response data:

```json
{
  "success": true,
  "id": 1
}
```

### Policies

#### `GET /admin/policies`

- Request: no body
- Response data:

```json
[
  {
    "id": 1,
    "title": "Policy"
  }
]
```

#### `GET /admin/policies/:id`

- Response data:

```json
{
  "id": 1,
  "title": "Policy",
  "content": "Terms"
}
```

#### `POST /admin/policies`

- Request body:

```json
{
  "title": "Policy",
  "content": "Terms"
}
```

- Response data:

```json
{
  "id": 1,
  "title": "Policy",
  "content": "Terms"
}
```

#### `PATCH /admin/policies/:id`

- Request body:

```json
{
  "title": "Updated"
}
```

- Response data:

```json
{
  "id": 1,
  "title": "Updated"
}
```

#### `DELETE /admin/policies/:id`

- Response data:

```json
{
  "success": true,
  "id": 1
}
```

### Notifications

#### `GET /admin/notifications`

- Response data:

```json
[
  {
    "id": 1,
    "type": "contact",
    "name": "Alice"
  }
]
```

#### `GET /admin/notifications/:id`

- Response data:

```json
{
  "id": 1,
  "type": "contact",
  "name": "Alice",
  "message": "Hello"
}
```

#### `DELETE /admin/notifications/:id`

- Response data:

```json
{
  "success": true,
  "id": 1
}
```

### About

#### `GET /admin/about`

- Response data:

```json
{
  "id": 1,
  "intro": "Intro",
  "vision": "Vision",
  "mission": "Mission",
  "core_values": ["Core"]
}
```

#### `PATCH /admin/about`

- Request body:

```json
{
  "intro": "Updated intro",
  "vision": "Updated vision",
  "mission": "Updated mission",
  "core_values": ["Value 1", "Value 2"]
}
```

- Response data:

```json
{
  "id": 1,
  "intro": "Updated intro",
  "vision": "Updated vision",
  "mission": "Updated mission",
  "core_values": ["Value 1", "Value 2"]
}
```

### Manu Process

Manu process is now managed under Site Config APIs:

- `GET /admin/site-configs/manu`
- `POST /admin/site-configs/manu/upsert`

### Blogs

#### `GET /admin/blogs`

- Note: admin endpoint returns both draft and published blogs

- Response data:

```json
[
  {
    "id": 1,
    "title": "Blog",
    "isDraft": true
  }
]
```

- Pagination:

```json
{
  "page": 1,
  "totalPages": 1,
  "pageSize": 20,
  "totalItems": 1
}
```

#### `GET /admin/blogs/:id`

- Response data:

```json
{
  "id": 1,
  "title": "Blog",
  "content": "Content",
  "isDraft": true,
  "thumbnailUrl": "/blogs/1"
}
```

#### `POST /admin/blogs`

- Request body: not required

```json
{}
```

- Behavior: create an empty draft (`isDraft = true`) and return id

- Response data:

```json
{
  "id": 1
}
```

#### `PATCH /admin/blogs/:id`

- Request body:

```json
{
  "title": "Updated",
  "content": "Updated content",
  "isDraft": false
}
```

- Response data:

```json
{
  "id": 1
}
```

#### `DELETE /admin/blogs/:id`

- Response data:

```json
{
  "success": true,
  "id": 1
}
```

### Products

#### `GET /admin/products`

- Note: admin endpoint returns both draft and published products

- Query:

```text
cateId?: positive integer
categoryId?: positive integer
offset?: integer, default 0
limit?: integer, default 20
```

- Response data:

```json
[
  {
    "id": 42,
    "name": "Product",
    "isDraft": true,
    "thumbnailUrl": "/products/42/hero"
  }
]
```

- Pagination:

```json
{
  "page": 1,
  "totalPages": 1,
  "pageSize": 20,
  "totalItems": 1
}
```

#### `GET /admin/products/:id`

- Response data:

```json
{
  "id": 42,
  "name": "Product",
  "isDraft": true,
  "thumbnailUrl": "/products/42/hero",
  "images": []
}
```

#### `POST /admin/products`

- Request body: not required

```json
{}
```

- Behavior: create an empty draft (`isDraft = true`) and return id

- Response data:

```json
{
  "id": 42
}
```

#### `PATCH /admin/products/:id`

- Request body:

```json
{
  "name": "Updated product",
  "description": "Updated desc",
  "price": 100,
  "categoryId": 1,
  "isDraft": false,
  "img": ["product-42-1"]
}
```

- Response data:

```json
{
  "id": 42,
  "name": "Updated product",
  "img": ["product-42-1"]
}
```

- Note: image order is determined by the order of ids in `img`

#### `DELETE /admin/products/:id`

- Response data:

```json
{
  "success": true,
  "id": 42
}
```

### Site Config

#### `GET /admin/site-configs`

- Response data:

```json
[
  {
    "id": "site-config-1",
    "type": "contact"
  }
]
```

#### `GET /admin/site-configs/about`

- Response data:

```json
{
  "intro": "Intro",
  "vision": "Vision",
  "mission": "Mission",
  "core_values": ["Core"]
}
```

#### `GET /admin/site-configs/manu`

- Response data:

```json
{
  "title": "Manufacturing",
  "intro": "Intro",
  "steps": [
    {
      "title": "Step 1",
      "content": "Do",
      "image": {
        "id": "img-step-1",
        "filePath": "./public/site-config/step-1.png"
      }
    }
  ]
}
```

#### `POST /admin/site-configs/:type/upsert`

- Canonical `type` values:

```text
favicon
main_logo
sub_logo
top_bar
contact
company_name
company_address
company_tax_code
company_phone_number
company_email
company_lng
company_lat
section_home
section_about
section_manu_process
color_primary
color_secondary
```

- Request body example:

```json
{
  "title": "Contact us",
  "content": "Contact",
  "imageId": "img-contact",
  "link": "tel:0123"
}
```

- Response data example:

```json
{
  "id": "site-config-1",
  "type": "contact",
  "title": "Contact us",
  "content": "Contact",
  "imageId": "img-contact",
  "image": {
    "id": "img-contact",
    "filePath": "./public/site-config/contact.png"
  },
  "link": "tel:0123"
}
```

#### `POST /admin/site-configs/about/upsert`

- Request body:

```json
{
  "intro": "Intro",
  "vision": "Vision",
  "mission": "Mission",
  "core_values": ["Core"]
}
```

- Response data:

```json
{
  "intro": "Intro",
  "vision": "Vision",
  "mission": "Mission",
  "core_values": ["Core"]
}
```

#### `POST /admin/site-configs/manu/upsert`

- Request body:

```json
{
  "title": "Manufacturing",
  "intro": "Intro",
  "steps": [
    {
      "title": "Step 1",
      "content": "Do",
      "imageId": "img-step-1"
    }
  ]
}
```

- Response data:

```json
{
  "title": "Manufacturing",
  "intro": "Intro",
  "steps": [
    {
      "title": "Step 1",
      "content": "Do",
      "imageId": "img-step-1"
    }
  ]
}
```

## Upload APIs

### `POST /admin/uploads`

- Auth: admin
- Request: multipart
- Text fields:

```text
type: product | blog | site-config | manu-process
ownerId: required
```

- File field:

```text
files
```

- Allowed extensions:

```text
png, jpg, jpeg, gif, webp
```

### `GET /admin/uploads`

- Auth: admin
- Query:

```text
type?: product | blog | site-config | manu-process
ownerId?: required when filtering by owner, must include type
```

- Response data:

```json
[
  {
    "id": "product-42-1",
    "url": "/product/42/image-1",
    "filePath": "public/product/42/image-1.jpg",
    "scope": "product",
    "productId": 42,
    "blogId": null,
    "siteConfigId": null,
    "index": 1,
    "active": true,
    "deleted": false
  }
]
```

#### Product upload example

- Request:

```bash
curl -X POST http://localhost:3000/admin/uploads \
  -H "Authorization: Bearer <token>" \
  -F "type=product" \
  -F "ownerId=42" \
  -F "files=@product.jpg"
```

- Response data:

```json
[
  {
    "id": "product-42-1",
    "url": "/product/42/image-1",
    "scope": "product",
    "productId": 42,
    "blogId": null,
    "siteConfigId": null
  }
]
```

#### Blog upload example

- Request:

```bash
curl -X POST http://localhost:3000/admin/uploads \
  -H "Authorization: Bearer <token>" \
  -F "type=blog" \
  -F "ownerId=1" \
  -F "files=@blog.jpg"
```

- Response data:

```json
[
  {
    "id": "blog-1-1",
    "url": "/blog/1/image-1",
    "scope": "blog",
    "productId": null,
    "blogId": 1,
    "siteConfigId": null
  }
]
```

#### Site config upload example

- Request:

```bash
curl -X POST http://localhost:3000/admin/uploads \
  -H "Authorization: Bearer <token>" \
  -F "type=site-config" \
  -F "ownerId=site-config-1" \
  -F "files=@config.jpg"
```

- Response data:

```json
[
  {
    "id": "site-config-site-config-1-1",
    "url": "/site-config/site-config-1/image-1",
    "scope": "site-config",
    "productId": null,
    "blogId": null,
    "siteConfigId": "site-config-1"
  }
]
```

#### Manu process upload example

- Request:

```bash
curl -X POST http://localhost:3000/admin/uploads \
  -H "Authorization: Bearer <token>" \
  -F "type=manu-process" \
  -F "ownerId=<site-config-id>" \
  -F "files=@manu.jpg"
```

- Note: `ownerId` for `manu-process` is now the related Site Config id.
- Response data:

```json
[
  {
    "id": "manu-process-<site-config-id>-1",
    "url": "/manu-process/<site-config-id>/image-1",
    "scope": "manu-process",
    "productId": null,
    "blogId": null,
    "siteConfigId": "<site-config-id>"
  }
]
```

### `DELETE /admin/uploads`

- Auth: admin
- Request body:

```json
{
  "ids": ["product-42-1"]
}
```

- Response data:

```json
{
  "success": ["product-42-1"],
  "failed": []
}
```

### `DELETE /admin/uploads/:id`

- Auth: admin
- Request params:

```json
{
  "id": "product-42-1"
}
```

- Response data:

```json
{
  "success": true,
  "id": "product-42-1"
}
```

## CMS Flow Samples

### Product (create draft -> edit -> add/remove images -> publish)

1. `POST /admin/products` (no body) -> receive `{ "id": 42 }`
2. `POST /admin/uploads` with `type=product`, `ownerId=42`, files -> receive image ids
3. `GET /admin/uploads?type=product&ownerId=42` -> list uploaded images
4. `PATCH /admin/products/42` with content + `img` ordered image ids + `isDraft: false`
5. Optional remove image: `DELETE /admin/uploads/:id`
6. Public verify: `GET /products/42`

### Blog (create draft -> edit -> add/remove images -> publish)

1. `POST /admin/blogs` (no body) -> receive `{ "id": 1 }`
2. `POST /admin/uploads` with `type=blog`, `ownerId=1`, files
3. `GET /admin/uploads?type=blog&ownerId=1` -> list images
4. `PATCH /admin/blogs/1` with `title`, `content`, `isDraft: false`
5. Optional remove image: `DELETE /admin/uploads/:id`
6. Public verify: `GET /blogs/1`

### Site Config (edit section -> add/remove images)

1. Upload image: `POST /admin/uploads` with `type=site-config`, `ownerId=<site-config-id>`
2. List available images: `GET /admin/uploads?type=site-config&ownerId=<site-config-id>`
3. Bind image by section: `POST /admin/site-configs/:type/upsert` with `imageId`
4. Manu section: `POST /admin/site-configs/manu/upsert` with step `imageId`
5. Remove unused image: `DELETE /admin/uploads/:id`
6. Public verify: `GET /config`
