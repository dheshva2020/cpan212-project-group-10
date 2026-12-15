
# Contributions

## M1

### Prabu Elangovan (@dheshva2020)
- Set up the project repository structure.
- Researched TheMealDB external API and tested an example API request.
- Created the draft data model.
- Created the API endpoint list.
- Added the team roles.
- Created the project `.gitignore`.

### Syeda Shah (@nowalshah)
- Responsible for problem and target users.
- Responsible for MVP and later features.
- Responsible for wireframes.

## M2

### Prabu Elangovan (@dheshva2020)
- Set up the Node.js 24 and Express 5 API project.
- Implemented Meal Plans CRUD endpoints.
- Added Zod validation for Meal Plans create and update requests.
- Implemented TheMealDB recipe search endpoint.
- Added external API timeout handling and in-memory caching.
- Added cache-hit logging.
- Updated the API README with setup instructions and endpoint documentation.
- Initial M2 commit: 7c7d567.

### Syeda Shah (@nowalshah)
- Implemented Meals CRUD endpoints (GET, POST, PUT, DELETE).
- Added Zod validation for Meals create and update requests.
- Added 404 and error-handling middleware.
- Created Bruno requests and tests for Meals and error responses.
- Commit: 1114b18.

## M3

### Syeda Shah (@nowalshah)
- Created React Context to share recipe search state between the Home and Recipes pages.
- Developed the Recipe Search page using the Express API.
- Displayed recipe images, names, categories, and origins.
- Added loading, empty-result, and error states.
- Updated the Home page and navigation links.
- Configured Next.js API rewrites using API_ORIGIN.
- Added the example environment configuration.
- Successfully built the Next.js frontend.
- Tested recipe search with the running Express backend.

## M4

### Syeda Shah (@nowalshah)
- Improved the Meal Plans page by adding a search filter to help users find meal plans by name.
- Added sorting options to organize meal plans by name or date.
- Implemented pagination with Previous and Next buttons.
- Updated the Add Meal Plan form to display validation errors beside the correct fields, making it easier for users to understand and fix mistakes.
- Improved error handling in the Edit Meal Plan form.
- Tested the frontend using `npm run build` and confirmed it compiled successfully.

### Prabu Elangovan (@dheshva2020)
- Integrated MongoDB Atlas with the Express backend using Mongoose.
- Created Meal and MealPlan database models.
- Implemented database relationships and schema validation.
- Migrated Meals and Meal Plans CRUD operations to MongoDB.
- Implemented backend filtering, sorting and pagination.
- Created a database seed script with sample data.
- Updated environment configuration and protected database credentials.
- Tested API endpoints and validation errors using Bruno.
- Verified frontend and backend integration.
- Tested meal plan creation, editing, filtering and sorting.
- Verified successful Next.js production build.

## M5

### Prabu Elangovan (@dheshva2020)

#### User Authentication
- Created the MongoDB User model with unique email addresses.
- Implemented password hashing using bcryptjs.
- Added password validation with a minimum of 8 characters and a maximum of 72 bytes.
- Prevented password hashes from being returned in API responses.
- Implemented registration, login, logout and current-user authentication endpoints.
- Added consistent authentication errors for invalid login credentials.

#### Session Management
- Implemented express-session with connect-mongo for MongoDB-backed sessions.
- Configured httpOnly, sameSite and production secure cookie settings.
- Implemented session regeneration after successful registration and login.
- Implemented session destruction and cookie removal during logout.
- Added required SESSION_SECRET environment variable validation.

#### Protected Routes and Ownership
- Created authentication middleware to protect API operations.
- Protected all Meal and Meal Plan create, update and delete endpoints.
- Added ownership fields to the Meal and MealPlan database models.
- Implemented server-side ownership assignment.
- Restricted update and delete operations to resource owners.
- Implemented 401 Unauthorized and 403 Forbidden responses.

#### API Security
- Integrated Helmet for HTTP security headers.
- Implemented general API rate limiting.
- Implemented authentication rate limiting for registration and login.
- Verified HTTP 429 responses after exceeding the authentication request limit.
- Enabled Mongoose sanitizeFilter.
- Improved database validation and error handling.

#### Database and Configuration
- Improved the database seed script to reset application collections in a dedicated test database.
- Added two test users, two meals and thirty meal plans.
- Added ownership relationships to seeded records.
- Added safeguards against accidental database resets.
- Updated the backend `.env.example` configuration.
- Verified that private environment files are ignored and untracked by Git.

#### Testing and Documentation
- Tested registration, login, logout and current-user endpoints using Bruno.
- Tested all six unauthenticated create, update and delete operations.
- Tested non-owner update and delete restrictions for Meals and Meal Plans.
- Tested authenticated resource creation and owner updates.
- Tested authentication rate limiting using curl.
- Created additional Bruno security test requests.
- Updated the API README with authentication, session management, ownership, environment configuration and security testing instructions.
- Added reproducible curl testing instructions using session cookie files.

### Syeda Shah (@nowalshah)

#### M5 Frontend Authentication
- Created the Register page and Login page.
- Added error messages for failed registration and login.
- Added Logout functionality.
- Updated the navigation bar to show the logged-in user's name.
- Added Login and Register links for signed-out users.
- Added login checks to the Create and Edit Meal Plan pages.
- Redirected signed-out users to the Login page.
- Removed the hardcoded userId from Meal Plan creation and editing requests.
- Integrated frontend authentication with the Express API.
- Tested registration, login, meal plan creation, editing, saving and persistence after refreshing.
- Tested that users cannot edit or delete another user's meal plans.
- Successfully tested the frontend production build.
## M6

### Syeda Shah (@nowalshah)

#### Deployment and Testing
- Updated the API Node.js engine requirement to `24.x`.
- Verified the Render backend configuration, including proxy trust and secure production cookies.
- Configured and successfully deployed the Next.js frontend to Vercel.
- Configured the Vercel environment variable `API_ORIGIN` to connect with the Render backend.
- Tested registration and login on the deployed Vercel website.
- Tested meal plan creation, editing, deletion and data persistence.
- Tested recipe search and external API integration.
- Tested ownership restrictions using a second account.
- Verified that the deployed website works on Vercel.