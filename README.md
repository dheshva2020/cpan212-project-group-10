## Recipe & Meal Planner

CPAN 212 Term Project – Group 10

A web application that allows users to search for recipes and create, manage and organize meal plans.

## Live Application

- **Website:** https://cpan212-project-group-10.vercel.app
- **Backend API:** https://cpan212-group10-api.onrender.com

## Screenshots

### Meal Plans Page
![Meal Plans](screenshots/mealplan.M6.png)

### Create Meal Plan Page
![Create Meal Plan](screenshots/createmealplan.png)

### Home Page
![Home Page](screenshots/homepage.png)

## Group Members

- Prabu Elangovan (@Dheshva2020)
- Syeda Shah (@nowalshah)

## Technology Stack

- Frontend: Next.js and React
- Backend: Node.js and Express
- Database: MongoDB Atlas and Mongoose
- Authentication: Express sessions
- Deployment: Vercel and Render
- External API: TheMealDB

## Milestone 3 – Next.js Frontend

We developed a Next.js frontend connected to our Express REST API.

### Features

- Meal Plans list page
- View individual Meal Plan details
- Create new Meal Plans
- Edit existing Meal Plans
- Recipe Search using TheMealDB through our Express API
- React Context for shared state
- Loading, empty-result and error handling

### How to Run

1. Open the project in VS Code.
2. Open a terminal and start the Express API:

```bash
cd api
npm install
npm run dev
```

3. Open a second terminal and start Next.js:

```bash
cd web
npm install
npm run dev
```

4. Open http://localhost:3000/meal-plans
5. Open http://localhost:3000/recipes for Recipe Search.

### Testing

- Tested the Meal Plans list, details, create and edit pages with the Express API.
- Successfully completed the Next.js production build using `npm run build`.

## Milestone 4 – MongoDB Integration

In M4, we integrated MongoDB to save Meals and Meal Plans in the database.

### Database Setup

- Set up MongoDB using MongoDB Atlas.
- Added `MONGODB_URI` to the API `.env` file.
- Installed dependencies using `npm install` inside the `api` folder.
- Added a database seed script to insert sample data.

To seed the local development database, use:

```bash
npm run seed
```

Run this command inside the `api` folder and follow the seed script's confirmation requirements. Do not run a database reset against production.

### New Features

- Added filtering and sorting options to the Meal Plans page.
- Added Previous and Next buttons for pagination.
- Improved validation error messages in the Add and Edit Meal Plan forms.

### Backend Implementation

- Integrated MongoDB Atlas using Mongoose.
- Created Meal and MealPlan database models.
- Migrated CRUD operations to MongoDB.
- Implemented database seeding.
- Added backend filtering, sorting and pagination.
- Implemented request validation and error handling.

### Backend and Integration Testing

- Tested meal and meal plan CRUD operations using Bruno.
- Verified successful creation and update operations.
- Verified invalid requests return 400 Bad Request.
- Tested frontend meal plan creation and editing.
- Verified filtering and sorting.
- Successfully completed the frontend production build.

## Milestone 5 – User Authentication

- Created Register and Login pages.
- Implemented user authentication and session management.
- Added Logout functionality.
- Added error messages for failed registration and login.
- Protected meal plan creation and editing pages.
- Prevented users from editing or deleting other users' meal plans.
- Added Helmet security middleware and rate limiting.

## Milestone 6 – Deployment

The application is deployed using:

- **Frontend:** Vercel
- **Backend:** Render
- **Database:** MongoDB Atlas

The frontend connects to the backend using the `API_ORIGIN` environment variable.

### Environment Variables

**Frontend (`web/.env.local`):**

```env
API_ORIGIN=http://localhost:4000
```

For production, Vercel uses:

```env
API_ORIGIN=https://cpan212-group10-api.onrender.com
```

**Backend (`api/.env`):**

- `MONGODB_URI` – MongoDB connection string.
- `SESSION_SECRET` – Session security secret.
- `PORT` – API server port.
- `NODE_ENV` – Application environment.

The project uses Node.js `24.x`.

Actual secret values must not be committed to GitHub.

### Deployment Testing

- Tested registration and login on the deployed website.
- Tested meal plan creation, editing and deletion.
- Verified data remains saved after refreshing.
- Tested ownership restrictions using a second account and confirmed that other users cannot edit or delete another user's meal plans.
- Tested filtering by meal plan name.
- Tested sorting by date.
- Tested pagination and confirmed that the displayed items change when moving to the next page.
- Tested logout.
- Checked the website at approximately 390px mobile width and confirmed there was no horizontal scrolling.
- Successfully completed the frontend production build.

**Recipe Search testing issue:** During testing, opening the Recipe Search page displayed the login form even though the navigation showed that the user was logged in. This issue needs further investigation, so Recipe Search has not been confirmed as working correctly in the deployed application.

## Test Account

- **Email:** sharul@gmail.com
- **Password:** Sharul987

## Beyond the Checklist

### Dark Mode

**Developed by: Syeda Shah**

A Dark Mode toggle was added to the application. Users can switch between Light Mode and Dark Mode using the button in the navigation area. The selected theme is saved in local storage so the preference remains after refreshing the page.

The feature was tested locally and committed to GitHub. 

## Presentation Video
Youtube link: https://youtu.be/2Kko3ByVA-A?si=HChZC_IUSsJSy2qE

## Known Problems

- The free Render service may sleep when inactive. The first request may take longer while the service wakes up.
- Recipe Search displayed a login form during deployed testing, even when the navigation showed that the user was logged in. This issue needs further investigation.
- Dark Mode was tested locally, but its production deployment still needs verification.
- Recipe Search requires an internet connection to access TheMealDB.
