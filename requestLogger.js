// src/docs/openapi.js
// Complete OpenAPI 3.0 specification for the TradeCRO API.
// Served at /api/docs via Swagger UI.

const pkg = require('../../package.json');

const spec = {
  openapi: '3.0.3',
  info: {
    title:       'TradeCRO API',
    version:     pkg.version,
    description: `
## TradeCRO — CRONIMET Internal Trading Platform

A closed, registration-only platform for sharing metal scrap offers and requests
across CRONIMET group companies.

### Authentication
All endpoints (except \`/auth/login\` and \`/auth/register\`) require a Bearer JWT token.
Obtain a token via **POST /auth/login** and include it as:
\`\`\`
Authorization: Bearer <token>
\`\`\`

### Roles
| Role | Description |
|------|-------------|
| \`supplier\` | Creates offer/request posts. Linked to one trader. |
| \`trader\`   | Approves supplier posts, sends feedback, sets preferences. |
| \`admin\`    | Full access. Links suppliers to traders, manages accounts. |

### Rate Limits
- General API: **200 requests / 15 min** per IP
- Login: **10 failed attempts / 15 min** per IP + email
- Uploads: **20 uploads / hour** per IP
    `,
    contact: {
      name:  'CRONIMET Turkey — Cagri Ozer',
      email: 'cagri.ozer@cronimet.com',
    },
  },

  servers: [
    { url: '/api/v1',                                    description: 'Current server' },
    { url: 'http://localhost:3000/api/v1',               description: 'Local development' },
    { url: 'https://api.tradecro.cronimet.com/api/v1',  description: 'Production' },
    { url: 'https://staging-api.tradecro.cronimet.com/api/v1', description: 'Staging' },
  ],

  // ── Security scheme ───────────────────────────────────────────────────────
  components: {
    securitySchemes: {
      bearerAuth: {
        type:         'http',
        scheme:       'bearer',
        bearerFormat: 'JWT',
        description:  'JWT token from POST /auth/login',
      },
    },

    // ── Reusable schemas ────────────────────────────────────────────────────
    schemas: {

      // ── Common ─────────────────────────────────────────────────────────────
      Error: {
        type: 'object',
        properties: {
          error:     { type: 'string', example: 'Not found' },
          requestId: { type: 'string', format: 'uuid', example: 'a1b2c3d4-...' },
        },
      },
      ValidationError: {
        type: 'object',
        properties: {
          errors: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                field:   { type: 'string' },
                message: { type: 'string' },
              },
            },
          },
        },
      },

      // ── User ───────────────────────────────────────────────────────────────
      User: {
        type: 'object',
        properties: {
          id:             { type: 'string', format: 'uuid' },
          email:          { type: 'string', format: 'email' },
          role:           { type: 'string', enum: ['supplier', 'trader', 'admin'] },
          companyName:    { type: 'string', example: 'Acme Metals' },
          country:        { type: 'string', example: 'Turkey' },
          isActive:       { type: 'boolean' },
          linkedTraderId: { type: 'string', format: 'uuid', nullable: true },
          createdAt:      { type: 'string', format: 'date-time' },
        },
      },

      RegisterRequest: {
        type: 'object',
        required: ['email', 'password', 'role', 'companyName', 'country'],
        properties: {
          email:       { type: 'string', format: 'email',   example: 'trader@cronimet.com' },
          password:    { type: 'string', minLength: 8,      example: 'securepassword' },
          role:        { type: 'string', enum: ['supplier', 'trader'], example: 'trader' },
          companyName: { type: 'string', example: 'CRONIMET Turkey' },
          country:     { type: 'string', example: 'Turkey' },
        },
      },

      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email:    { type: 'string', format: 'email', example: 'trader@cronimet.com' },
          password: { type: 'string', example: 'securepassword' },
        },
      },

      LoginResponse: {
        type: 'object',
        properties: {
          token: { type: 'string', description: 'JWT Bearer token' },
          user:  { $ref: '#/components/schemas/User' },
        },
      },

      // ── Post ───────────────────────────────────────────────────────────────
      Post: {
        type: 'object',
        properties: {
          id:          { type: 'string', format: 'uuid' },
          type:        { type: 'string', enum: ['offer', 'request'] },
          status:      { type: 'string', enum: ['pending', 'approved', 'rejected', 'closed'] },
          material:    { type: 'string', example: 'HMS1' },
          quantity:    { type: 'number', example: 50 },
          unit:        { type: 'string', example: 'MT', default: 'MT' },
          country:     { type: 'string', example: 'Turkey' },
          description: { type: 'string', nullable: true, example: 'Clean HMS1, baled, ready for shipment' },
          photos:      { type: 'array', items: { type: 'string', format: 'uri' } },
          authorRole:  { type: 'string', enum: ['supplier', 'trader'] },
          createdAt:   { type: 'string', format: 'date-time' },
          updatedAt:   { type: 'string', format: 'date-time' },
        },
      },

      PostWithSupplier: {
        allOf: [
          { $ref: '#/components/schemas/Post' },
          {
            type: 'object',
            properties: {
              supplier: {
                type: 'object',
                nullable: true,
                description: 'Only visible to the linked trader',
                properties: {
                  id:          { type: 'string', format: 'uuid' },
                  companyName: { type: 'string' },
                  country:     { type: 'string' },
                },
              },
            },
          },
        ],
      },

      // ── Feedback ───────────────────────────────────────────────────────────
      Feedback: {
        type: 'object',
        properties: {
          id:        { type: 'string', format: 'uuid' },
          postId:    { type: 'string', format: 'uuid' },
          traderId:  { type: 'string', format: 'uuid' },
          type:      { type: 'string', enum: ['interest', 'question'] },
          message:   { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },

      FeedbackRequest: {
        type: 'object',
        required: ['type', 'message'],
        properties: {
          type:    { type: 'string', enum: ['interest', 'question'], example: 'interest' },
          message: { type: 'string', example: 'We are very interested in this offer. Can we discuss pricing?' },
        },
      },

      // ── Preferences ────────────────────────────────────────────────────────
      TraderPreferences: {
        type: 'object',
        properties: {
          traderId:  { type: 'string', format: 'uuid' },
          materials: { type: 'array', items: { type: 'string' }, example: ['HMS1', 'Copper'] },
          countries: { type: 'array', items: { type: 'string' }, example: ['Turkey', 'Germany'] },
        },
      },

      PreferencesRequest: {
        type: 'object',
        properties: {
          materials: { type: 'array', items: { type: 'string' }, example: ['HMS1', 'HMS2', 'Copper'] },
          countries: { type: 'array', items: { type: 'string' }, example: ['Turkey', 'Germany', 'Spain'] },
        },
      },

      // ── Device Token ───────────────────────────────────────────────────────
      DeviceTokenRequest: {
        type: 'object',
        required: ['token', 'platform'],
        properties: {
          token:    { type: 'string', description: 'FCM registration token', example: 'fxCg7...' },
          platform: { type: 'string', enum: ['ios', 'android'] },
        },
      },
    },

    // ── Reusable responses ──────────────────────────────────────────────────
    responses: {
      Unauthorized: {
        description: 'Missing or invalid Bearer token',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      Forbidden: {
        description: 'Authenticated but insufficient role permissions',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      NotFound: {
        description: 'Resource not found',
        content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } },
      },
      TooManyRequests: {
        description: 'Rate limit exceeded',
        content: {
          'application/json': {
            schema: {
              type: 'object',
              properties: {
                error:      { type: 'string', example: 'Too many requests' },
                retryAfter: { type: 'integer', example: 60 },
              },
            },
          },
        },
      },
    },

    // ── Reusable parameters ─────────────────────────────────────────────────
    parameters: {
      postId: {
        name: 'id', in: 'path', required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'Post UUID',
      },
      userId: {
        name: 'id', in: 'path', required: true,
        schema: { type: 'string', format: 'uuid' },
        description: 'User UUID',
      },
    },
  },

  // ── Global security ───────────────────────────────────────────────────────
  security: [{ bearerAuth: [] }],

  // ── Tags ─────────────────────────────────────────────────────────────────
  tags: [
    { name: 'Auth',        description: 'Registration, login, current user' },
    { name: 'Posts',       description: 'Offer and request posts — the core of TradeCRO' },
    { name: 'Offers',      description: 'Trader feedback on posts (interest / questions)' },
    { name: 'Preferences', description: 'Trader matching preferences' },
    { name: 'Users',       description: 'User management (admin only)' },
    { name: 'Devices',     description: 'Push notification device token registration' },
    { name: 'System',      description: 'Health check and system endpoints' },
  ],

  // ── Paths ─────────────────────────────────────────────────────────────────
  paths: {

    // ── Health ──────────────────────────────────────────────────────────────
    '/health': {
      get: {
        tags: ['System'],
        summary: 'Health check',
        security: [],
        responses: {
          200: {
            description: 'Service is healthy',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    status:  { type: 'string', example: 'ok' },
                    service: { type: 'string', example: 'tradecro-api' },
                  },
                },
              },
            },
          },
        },
      },
    },

    // ── Auth ────────────────────────────────────────────────────────────────
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Register a new account',
        description: 'Creates an inactive account. An admin must activate it by linking the supplier to a trader.',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/RegisterRequest' } } },
        },
        responses: {
          201: {
            description: 'Account created — awaiting admin activation',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string', example: 'Account created. Awaiting admin activation.' },
                    userId:  { type: 'string', format: 'uuid' },
                  },
                },
              },
            },
          },
          400: { description: 'Validation error', content: { 'application/json': { schema: { $ref: '#/components/schemas/ValidationError' } } } },
          409: { description: 'Email already registered', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
        },
      },
    },

    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login and obtain a JWT token',
        description: '⚠️ Rate limited: 10 failed attempts per 15 minutes per IP+email.',
        security: [],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginRequest' } } },
        },
        responses: {
          200: {
            description: 'Login successful',
            content: { 'application/json': { schema: { $ref: '#/components/schemas/LoginResponse' } } },
          },
          401: { description: 'Invalid credentials', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          403: { description: 'Account not yet activated', content: { 'application/json': { schema: { $ref: '#/components/schemas/Error' } } } },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },

    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Get current user profile',
        responses: {
          200: { description: 'Current user', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },

    // ── Posts ────────────────────────────────────────────────────────────────
    '/posts': {
      get: {
        tags: ['Posts'],
        summary: 'Get post feed',
        description: 'Returns all approved posts. Supplier identities are always hidden except to their linked trader.',
        parameters: [
          { name: 'type',     in: 'query', schema: { type: 'string', enum: ['offer', 'request'] }, description: 'Filter by post type' },
          { name: 'material', in: 'query', schema: { type: 'string' },                             description: 'Filter by material name (exact match)' },
          { name: 'country',  in: 'query', schema: { type: 'string' },                             description: 'Filter by country' },
        ],
        responses: {
          200: {
            description: 'List of approved posts',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Post' } },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      post: {
        tags: ['Posts'],
        summary: 'Create a new post',
        description: `
**Supplier** posts go to \`pending\` status and require linked trader approval before being published.

**Trader** posts are published immediately with \`approved\` status.

⚠️ Upload rate limited: 20 uploads/hour per IP.
        `,
        requestBody: {
          required: true,
          content: {
            'multipart/form-data': {
              schema: {
                type: 'object',
                required: ['type', 'material', 'quantity', 'country'],
                properties: {
                  type:        { type: 'string', enum: ['offer', 'request'] },
                  material:    { type: 'string', example: 'HMS1' },
                  quantity:    { type: 'number', example: 50 },
                  unit:        { type: 'string', default: 'MT', example: 'MT' },
                  country:     { type: 'string', example: 'Turkey' },
                  description: { type: 'string', example: 'Clean HMS1, baled' },
                  photos:      { type: 'array', items: { type: 'string', format: 'binary' }, maxItems: 5 },
                },
              },
            },
          },
        },
        responses: {
          201: {
            description: 'Post created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message: { type: 'string' },
                    postId:  { type: 'string', format: 'uuid' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          429: { $ref: '#/components/responses/TooManyRequests' },
        },
      },
    },

    '/posts/{id}': {
      get: {
        tags: ['Posts'],
        summary: 'Get post by ID',
        description: 'The linked trader additionally receives supplier identity in the response.',
        parameters: [{ $ref: '#/components/parameters/postId' }],
        responses: {
          200: { description: 'Post detail', content: { 'application/json': { schema: { $ref: '#/components/schemas/PostWithSupplier' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/posts/{id}/approve': {
      patch: {
        tags: ['Posts'],
        summary: 'Approve a pending post',
        description: 'Only the **linked trader** or an **admin** can approve a post. Triggers the matching algorithm and notifies matched traders.',
        parameters: [{ $ref: '#/components/parameters/postId' }],
        responses: {
          200: { description: 'Post approved and published', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/posts/{id}/reject': {
      patch: {
        tags: ['Posts'],
        summary: 'Reject a pending post',
        description: 'Only the **linked trader** or an **admin** can reject a post. Notifies the supplier via push notification.',
        parameters: [{ $ref: '#/components/parameters/postId' }],
        responses: {
          200: { description: 'Post rejected', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Offers ───────────────────────────────────────────────────────────────
    '/offers/{postId}/feedback': {
      post: {
        tags: ['Offers'],
        summary: 'Send feedback on a post',
        description: 'Traders can express interest or ask a question on any approved post. Each trader can only send one feedback per post.',
        parameters: [
          { name: 'postId', in: 'path', required: true, schema: { type: 'string', format: 'uuid' }, description: 'Target post UUID' },
        ],
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/FeedbackRequest' } } },
        },
        responses: {
          201: {
            description: 'Feedback sent',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    message:    { type: 'string', example: 'Feedback sent.' },
                    feedbackId: { type: 'string', format: 'uuid' },
                  },
                },
              },
            },
          },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    // ── Preferences ──────────────────────────────────────────────────────────
    '/preferences': {
      get: {
        tags: ['Preferences'],
        summary: 'Get my matching preferences',
        description: 'Returns the current trader\'s material and country preferences used by the matching algorithm.',
        responses: {
          200: { description: 'Trader preferences', content: { 'application/json': { schema: { $ref: '#/components/schemas/TraderPreferences' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
      put: {
        tags: ['Preferences'],
        summary: 'Update my matching preferences',
        description: 'Upserts the trader\'s preferences. Used by the matching algorithm to score and notify on new posts.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/PreferencesRequest' } } },
        },
        responses: {
          200: { description: 'Preferences updated', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' }, preferences: { $ref: '#/components/schemas/TraderPreferences' } } } } } },
          201: { description: 'Preferences created' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    // ── Users ────────────────────────────────────────────────────────────────
    '/users': {
      get: {
        tags: ['Users'],
        summary: 'List all users',
        description: '**Admin only.** Returns all users without password hashes.',
        responses: {
          200: { description: 'All users', content: { 'application/json': { schema: { type: 'array', items: { $ref: '#/components/schemas/User' } } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    '/users/{id}': {
      get: {
        tags: ['Users'],
        summary: 'Get user by ID',
        parameters: [{ $ref: '#/components/parameters/userId' }],
        responses: {
          200: { description: 'User profile', content: { 'application/json': { schema: { $ref: '#/components/schemas/User' } } } },
          401: { $ref: '#/components/responses/Unauthorized' },
          404: { $ref: '#/components/responses/NotFound' },
        },
      },
    },

    '/users/link-supplier-trader': {
      post: {
        tags: ['Users'],
        summary: 'Link a supplier to a trader',
        description: '**Admin / Trader only.** Links a supplier account to a trader and activates the supplier account. Sends a push notification to the trader.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['supplierId', 'traderId'],
                properties: {
                  supplierId: { type: 'string', format: 'uuid' },
                  traderId:   { type: 'string', format: 'uuid' },
                },
              },
            },
          },
        },
        responses: {
          200: { description: 'Supplier linked and activated', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
          400: { description: 'Invalid supplier or trader ID' },
          401: { $ref: '#/components/responses/Unauthorized' },
          403: { $ref: '#/components/responses/Forbidden' },
        },
      },
    },

    // ── Device Tokens ────────────────────────────────────────────────────────
    '/device-tokens': {
      post: {
        tags: ['Devices'],
        summary: 'Register a push notification token',
        description: 'Called by the mobile app after permission is granted. Upserts the token to avoid duplicates on re-install.',
        requestBody: {
          required: true,
          content: { 'application/json': { schema: { $ref: '#/components/schemas/DeviceTokenRequest' } } },
        },
        responses: {
          200: { description: 'Token registered', content: { 'application/json': { schema: { type: 'object', properties: { message: { type: 'string' } } } } } },
          400: { description: 'Missing token or platform' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
      delete: {
        tags: ['Devices'],
        summary: 'Deregister a push notification token',
        description: 'Called on logout. Deactivates the token so no further push notifications are sent to this device.',
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['token'],
                properties: { token: { type: 'string' } },
              },
            },
          },
        },
        responses: {
          200: { description: 'Token deregistered' },
          401: { $ref: '#/components/responses/Unauthorized' },
        },
      },
    },
  },
};

module.exports = spec;
