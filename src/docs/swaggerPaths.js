/**
 * @swagger
 * components:
 *   securitySchemes:
 *     bearerAuth:
 *       type: http
 *       scheme: bearer
 *       bearerFormat: SessionToken
 *       description: "Standard JWT session token for authenticated alumni and admins."
 *     apiClientToken:
 *       type: apiKey
 *       in: header
 *       name: x-api-token
 *       description: "External client token for AR applications and other university platforms."
 *   schemas:
 *     MessageResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *         data:
 *           nullable: true
 *
 * tags:
 *   - name: Auth
 *     description: User authentication, email verification, and password management.
 *   - name: Profile
 *     description: Alumni profile management including degrees, skills, and employment.
 *   - name: Bidding
 *     description: Blind bidding system for the "Alumni of the Day" featured slot.
 *   - name: Analytics
 *     description: University dashboard data for curriculum gaps, industry trends, and student success.
 *   - name: Featured
 *     description: Public and private endpoints for retrieving the featured alumnus.
 *   - name: Admin
 *     description: Administrative tools for system management, API client control, and manual jobs.
 *
 * # ==========================================
 * # AUTH SECTION
 * # ==========================================
 *
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new alumnus
 *     description: Creates a new alumnus account. Requires a university email address.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *               password:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         description: Validation error or account already exists
 *
 * /api/auth/verify-email:
 *   get:
 *     tags: [Auth]
 *     summary: Verify email address
 *     description: Verifies the user's email using the token sent via email.
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Email verified successfully
 *
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: User login
 *     description: Authenticates user and returns a Bearer token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Login successful
 *
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: User logout
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Session revoked
 *
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Forgot password
 *     description: Sends a password reset link to the user's email.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Reset email sent
 *
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Reset password
 *     description: Resets password using the reset token.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token, newPassword]
 *             properties:
 *               token:
 *                 type: string
 *               newPassword:
 *                 type: string
 *                 minLength: 10
 *     responses:
 *       200:
 *         description: Password updated
 *
 * # ==========================================
 * # PROFILE SECTION
 * # ==========================================
 *
 * /api/profile/me:
 *   get:
 *     tags: [Profile]
 *     summary: Get my profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Profile data
 *   put:
 *     tags: [Profile]
 *     summary: Update profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstName: { type: string }
 *               lastName: { type: string }
 *               biography: { type: string }
 *               location: { type: string }
 *               linkedinUrl: { type: string, format: uri }
 *     responses:
 *       200:
 *         description: Profile updated
 *
 * /api/profile/me/image:
 *   post:
 *     tags: [Profile]
 *     summary: Upload profile photo
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               image: { type: string, format: binary }
 *     responses:
 *       200:
 *         description: Photo uploaded
 *
 * /api/profile/me/degrees:
 *   post:
 *     tags: [Profile]
 *     summary: Add degree
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [title, source_url, completion_date]
 *             properties:
 *               title: { type: string }
 *               source_url: { type: string }
 *               completion_date: { type: string, format: date }
 *     responses:
 *       201:
 *         description: Degree added
 *
 * /api/profile/me/employment:
 *   post:
 *     tags: [Profile]
 *     summary: Add employment
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [company_name, role_title, industry, start_date]
 *             properties:
 *               company_name: { type: string }
 *               role_title: { type: string }
 *               industry: { type: string }
 *               start_date: { type: string, format: date }
 *               end_date: { type: string, format: date }
 *     responses:
 *       201:
 *         description: Employment record added
 *
 * /api/profile/me/{section}/{itemId}:
 *   delete:
 *     tags: [Profile]
 *     summary: Delete profile item
 *     description: Delete a specific degree, certification, etc.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: section
 *         required: true
 *         schema:
 *           type: string
 *           enum: [degrees, certifications, licences, short-courses, employment]
 *       - in: path
 *         name: itemId
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Item deleted
 *
 * # ==========================================
 * # BIDDING SECTION
 * # ==========================================
 *
 * /api/bids:
 *   post:
 *     tags: [Bidding]
 *     summary: Place a bid
 *     description: Place a blind bid for the next featured alumni slot.
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number, format: float }
 *     responses:
 *       201:
 *         description: Bid placed
 *
 * /api/bids/active-bid:
 *   get:
 *     tags: [Bidding]
 *     summary: Get my active bid
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Active bid info
 *
 * /api/bids/history:
 *   get:
 *     tags: [Bidding]
 *     summary: Get my bidding history
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of past bids
 *
 * /api/bids/{id}/increase:
 *   put:
 *     tags: [Bidding]
 *     summary: Increase bid amount
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount]
 *             properties:
 *               amount: { type: number, format: float }
 *     responses:
 *       200:
 *         description: Bid increased
 *
 * # ==========================================
 * # ANALYTICS SECTION
 * # ==========================================
 *
 * /api/analytics/dashboard:
 *   get:
 *     tags: [Analytics]
 *     summary: Get university dashboard stats
 *     description: Returns all charts and summary stats for the admin dashboard.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: programme
 *         schema: { type: string }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *     responses:
 *       200:
 *         description: Complete analytics package
 *
 * /api/analytics/alumni:
 *   get:
 *     tags: [Analytics]
 *     summary: List alumni with filters
 *     description: Returns a filterable list of alumni for the directory.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: programme
 *         schema: { type: string }
 *       - in: query
 *         name: year
 *         schema: { type: integer }
 *       - in: query
 *         name: industry
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Alumni list
 *
 * /api/analytics/featured-alumni:
 *   get:
 *     tags: [Analytics]
 *     summary: Get featured alumni for dashboard
 *     description: Returns today's winner or triggers a demo run.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Featured alumni details
 *
 * # ==========================================
 * # FEATURED SECTION
 * # ==========================================
 *
 * /api/featured/today:
 *   get:
 *     tags: [Featured]
 *     summary: Public featured alumni
 *     description: Endpoint for web and mobile platforms to show the Alumnus of the Day.
 *     responses:
 *       200:
 *         description: Featured alumni data
 *
 * /api/client/featured/today:
 *   get:
 *     tags: [Featured]
 *     summary: AR client featured alumni
 *     description: Authenticated endpoint for external AR clients.
 *     security:
 *       - apiClientToken: []
 *     responses:
 *       200:
 *         description: Featured alumni data
 *
 * # ==========================================
 * # ADMIN SECTION
 * # ==========================================
 *
 * /api/clients:
 *   get:
 *     tags: [Admin]
 *     summary: List API clients
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: API client list
 *   post:
 *     tags: [Admin]
 *     summary: Register new API client
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties: { name: { type: string } }
 *     responses:
 *       201:
 *         description: Client created
 *
 * /api/clients/{id}/tokens:
 *   post:
 *     tags: [Admin]
 *     summary: Issue API token for client
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               label: { type: string }
 *               scope: { type: string, default: "featured:read" }
 *     responses:
 *       201:
 *         description: Token issued
 */
