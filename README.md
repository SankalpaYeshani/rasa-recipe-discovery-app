# Rasa Recipe Discovery App

Rasa is a React Native recipe discovery application that allows users to discover recipes, search for meals, explore recipe details, and save their favourite recipes.

The application integrates with **TheMealDB API** and follows an **Offline-First** approach, allowing users to access previously cached recipes and saved favourites when an internet connection is unavailable.

Rasa also includes user authentication, persistent favourites, network connectivity indicators, and Light/Dark Mode with saved theme preferences.

## Application Screenshots

The following screenshots demonstrate the main screens and features of the Rasa Recipe Discovery application.

<table>
  <tr>
    <th>Splash Screen</th>
    <th>Login Screen</th>
  </tr>
  <tr>
    <td><img src="screenshots/splash-screen.png" width="220" alt="Rasa Splash Screen" /></td>
    <td><img src="screenshots/login.png" width="220" alt="Login Screen" /></td>
  </tr>
  <tr>
    <th>Registration Screen</th>
    <th>Home / Discover Screen</th>
  </tr>
  <tr>
    <td><img src="screenshots/registration.png" width="220" alt="Registration Screen" /></td>
    <td><img src="screenshots/home.png" width="220" alt="Home Screen" /></td>
  </tr>
  <tr>
    <th>Recipe Details – Part 1</th>
    <th>Recipe Details – Part 2</th>
  </tr>
  <tr>
    <td><img src="screenshots/recipe-details-1.png" width="220" alt="Recipe Details Screen Part 1" /></td>
    <td><img src="screenshots/recipe-details-2.png" width="220" alt="Recipe Details Screen Part 2" /></td>
  </tr>
  <tr>
    <th>Saved / Favourites Screen</th>
    <th>Profile Screen</th>
  </tr>
  <tr>
    <td><img src="screenshots/favourites.png" width="220" alt="Favourites Screen" /></td>
    <td><img src="screenshots/profile.png" width="220" alt="Profile Screen" /></td>
  </tr>
  <tr>
    <th>Offline-First Functionality</th>
    <th>Dark Mode</th>
  </tr>
  <tr>
    <td><img src="screenshots/offline-mode-twist.png" width="220" alt="Offline Mode with Cached Recipes" /></td>
    <td><img src="screenshots/dark-mode.png" width="220" alt="Dark Mode Screen" /></td>
  </tr>
</table>

**Note:** Registration is simulated using the DummyJSON user creation endpoint. Newly registered accounts are not permanently stored by the API.

## Technology Stack

The application is developed using the following technologies, frameworks, and libraries.

### Core Technologies

| Technology | Version | Purpose |
|---|---|---|
| React Native | 0.88.1 | Building the cross-platform mobile application. |
| React | 19.3.0 | Building the application UI using components. |
| Expo | ~58.1.1 | Development environment and tooling for React Native. |
| TypeScript | ~6.0.3 | Type safety and improved code maintainability. |

### State Management and Data Persistence

| Technology | Version | Purpose |
|---|---|---|
| Redux Toolkit | ^2.16.0 | Managing centralized application state. |
| RTK Query | Included in Redux Toolkit | Managing API requests, responses, and caching. |
| React Redux | ^9.3.1 | Connecting React Native components to the Redux store. |
| Redux Persist | ^6.0.0 | Persisting selected Redux state across application restarts. |
| AsyncStorage | 2.2.0 | Storing non-sensitive local application data. |
| Expo SecureStore | ~58.0.3 | Secure storage for authentication tokens. |

### Navigation and UI

| Technology | Version | Purpose |
|---|---|---|
| React Navigation | 7.x | Managing application navigation. |
| React Navigation Native Stack | ^7.21.1 | Managing stack-based navigation. |
| React Navigation Bottom Tabs | ^7.22.0 | Managing bottom tab navigation. |
| Expo Vector Icons | ^15.0.2 | Providing icons throughout the application. |
| React Native SVG | 15.16.0 | Rendering scalable vector graphics. |
| React Native Safe Area Context | ~5.11.1 | Handling device safe areas. |
| React Native Screens | ~4.30.1 | Providing native screen optimizations. |
| Expo Status Bar | ~58.0.5 | Managing the device status bar appearance. |

### Network Connectivity

| Technology | Version | Purpose |
|---|---|---|
| React Native NetInfo | 12.0.1 | Monitoring network connectivity and detecting offline status. |

### External APIs

- **TheMealDB API** – Provides recipe information, meal categories, ingredients, images, and other recipe data.
- **DummyJSON API** – Provides authentication, simulated user registration, and user account information.

### Development and Testing Tools

| Technology | Version | Purpose |
|---|---|---|
| Jest | ~30.5.2 | Running automated tests. |
| jest-expo | ~58.0.16 | Configuring Jest for the Expo environment. |
| @types/jest | 30.0.0 | Providing TypeScript definitions for Jest. |
| ESLint | ^9.0.0 | Identifying code quality and formatting issues. |
| eslint-config-expo | ~58.0.4 | Providing Expo-specific ESLint rules. |

## Installation and Setup

Follow these steps to download, install, and run the Rasa Recipe Discovery application.

### Prerequisites

Before running the application, make sure you have installed:

- Node.js compatible with the project's Expo SDK version.
- npm (included with Node.js).
- Git.
- Visual Studio Code or another code editor.
- Expo Go (for running the application on a compatible physical device).
- Android Studio and Android SDK (for running the application through an Android emulator or building the native Android application).

### 1. Clone the Repository

Clone the GitHub repository:

```bash
git clone https://github.com/SankalpaYeshani/rasa-recipe-discovery-app.git
```

Navigate to the project directory:

```bash
cd rasa-recipe-discovery-app
```

### 2. Install Dependencies

Install the required project dependencies:

```bash
npm install
```

### 3. Start the Application

Start the Expo development server:

```bash
npm start
```

This starts the Expo development server and displays a QR code in the terminal.

### 4. Run on a Physical Android Device

1. Install a compatible version of Expo Go on your Android device.
2. Connect your computer and mobile device to the same Wi-Fi network.
3. Start the Expo development server using `npm start`.
4. Scan the QR code displayed in the terminal using Expo Go.
5. Wait for the application to load.

### 5. Run on an Android Emulator

1. Install and configure Android Studio and the Android SDK.
2. Create and start an Android Virtual Device (AVD).
3. Open a terminal in the project directory.
4. Run the following command:

```bash
npm run android
```

This command builds and launches the application on the Android emulator.

### 6. Run on iOS (Optional)

On a macOS computer with Xcode installed, run:

```bash
npm run ios
```

### 7. Available Project Commands

Start the Expo development server:

```bash
npm start
```

Run the application on Android:

```bash
npm run android
```

Run the application on iOS:

```bash
npm run ios
```

Run the application on the web:

```bash
npm run web
```

Run ESLint:

```bash
npm run lint
```

Run automated tests:

```bash
npm test -- --runInBand
```

Check TypeScript for compilation errors:

```bash
npx tsc --noEmit
```

### API Configuration

Rasa uses the following external APIs:

- **TheMealDB API:** Provides recipe categories, recipe lists, search results, and detailed recipe information.
- **DummyJSON API:** Handles login, simulated user registration, token refresh, and authenticated user information.

The API base URLs are configured in the application source code. No additional API keys or environment variables are required by the current implementation.

**Registration note:** Registration uses DummyJSON's `/users/add` endpoint to simulate account creation. Newly registered accounts are not permanently saved by DummyJSON. Users must sign in using an existing DummyJSON account.

## Project Structure

The application follows a feature-based folder structure. Each major feature has its own screens, components, state management logic, API-related files, and types where applicable. Shared functionality is kept in separate folders to make the code easier to maintain and reuse.

```text
rasa-recipe-discovery-app/
├── assets/                   # Application icons and splash assets
├── screenshots/              # Application screenshots for documentation
│   ├── splash-screen.png
│   ├── login.png
│   ├── registration.png
│   ├── home.png
│   ├── recipe-details-1.png
│   ├── recipe-details-2.png
│   ├── favourites.png
│   ├── profile.png
│   ├── offline-mode-twist.png
│   └── dark-mode.png
├── src/
│   ├── components/           # Shared UI components
│   │   ├── ForkKnifeIcon.tsx
│   │   └── OfflineBanner.tsx
│   ├── features/
│   │   ├── auth/             # Authentication feature
│   │   │   ├── __tests__/
│   │   │   │   └── authValidation.test.ts
│   │   │   ├── components/
│   │   │   ├── hooks/
│   │   │   │   ├── useLoginValidation.ts
│   │   │   │   └── useRegisterValidation.ts
│   │   │   ├── screens/
│   │   │   │   ├── LoginScreen.tsx
│   │   │   │   ├── RegisterScreen.tsx
│   │   │   │   └── SplashScreen.tsx
│   │   │   ├── authApi.ts
│   │   │   ├── authSlice.ts
│   │   │   ├── authStorage.ts
│   │   │   ├── authTypes.ts
│   │   │   └── authValidation.ts
│   │   ├── favourites/       # Saved recipes management
│   │   │   ├── __tests__/
│   │   │   │   └── favouritesSlice.test.ts
│   │   │   ├── screens/
│   │   │   │   └── FavouritesScreen.tsx
│   │   │   ├── favouritesSlice.ts
│   │   │   └── favouriteTypes.ts
│   │   ├── profile/          # User profile
│   │   │   └── screens/
│   │   │       └── ProfileScreen.tsx
│   │   ├── recipes/          # Recipe discovery and details
│   │   │   ├── __tests__/
│   │   │   │   └── recipeCache.test.ts
│   │   │   ├── components/
│   │   │   │   ├── FavouriteHeart.tsx
│   │   │   │   └── RecipeCard.tsx
│   │   │   ├── screens/
│   │   │   │   ├── HomeScreen.tsx
│   │   │   │   ├── RecipeDetailsScreen.tsx
│   │   │   │   └── SearchResultsScreen.tsx
│   │   │   ├── mealsApi.ts
│   │   │   ├── recipeCache.ts
│   │   │   ├── recipesApi.ts
│   │   │   ├── mealTypes.ts
│   │   │   └── recipeTypes.ts
│   │   └── theme/            # Theme management
│   │       ├── __tests__/
│   │       │   └── themeSlice.test.ts
│   │       ├── themePersist.ts
│   │       ├── themeSlice.ts
│   │       └── useAppTheme.ts
│   ├── hooks/                # Shared application hooks
│   │   └── useNetworkStatus.ts
│   ├── navigation/           # Navigation configuration
│   │   ├── AuthNavigator.tsx
│   │   ├── FavouritesStackNavigator.tsx
│   │   ├── HomeStackNavigator.tsx
│   │   ├── MainTabNavigator.tsx
│   │   ├── ProfileStackNavigator.tsx
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── services/             # Shared application services
│   │   ├── __tests__/
│   │   │   └── networkService.test.ts
│   │   ├── networkService.ts
│   │   └── README.md
│   ├── store/                # Redux store configuration
│   │   ├── hooks.ts
│   │   └── store.ts
│   ├── theme/                # Light and dark theme definitions
│   │   └── themes.ts
│   └── utils/                # Shared utility functions
│       ├── __tests__/
│       │   └── ingredients.test.ts
│       └── ingredients.ts
├── App.tsx
├── index.ts
├── app.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── eslint.config.js
├── AGENTS.md
├── LICENSE
├── AI_USAGE.md
└── README.md
```

### Architecture Overview

Rasa uses a feature-based architecture to separate different parts of the application.

The main responsibilities are organised as follows:

- **Features:** Contain functionality related to authentication, recipes, favourites, user profiles, and theme management.
- **Components:** Contain reusable UI elements shared across multiple screens.
- **Hooks:** Provide reusable application logic, such as monitoring network connectivity.
- **Navigation:** Manages screen transitions and navigation flows.
- **Services:** Handle shared application services, including network-related functionality.
- **Store:** Configures the Redux store and application state persistence.
- **Theme:** Defines the application's Light Mode and Dark Mode color configurations.
- **Utils:** Contains reusable helper functions.

This structure keeps UI components, API-related logic, and application state organised separately.

### Navigation and Authentication Flow

React Navigation is used to manage navigation throughout the application.

The navigation structure includes:

- **Authentication flow:** Splash, Login, and Register screens.
- **Discover flow:** Home screen, search results, and recipe details.
- **Saved flow:** Favourites screen.
- **Profile flow:** User profile and account-related actions.

The main application uses three bottom navigation tabs:

1. Discover
2. Saved
3. Profile

The `RootNavigator` manages the main application flow, while the authentication and individual tab navigators organise their respective screens.

### State Management

Rasa uses **Redux Toolkit** for centralized application state management.

The Redux store is configured in `src/store/store.ts`, while Redux-related logic is organised within the corresponding feature folders.

Main state management responsibilities include:

- **Authentication:** Manages authentication-related application state.
- **Favourites:** Manages recipes saved by users.
- **Theme:** Manages the selected Light Mode or Dark Mode preference.

React Redux connects the application components to the Redux store.

**RTK Query**, included in Redux Toolkit, is used to manage TheMealDB API requests and responses. It manages API loading and error states, caches query results, and supports refreshing active queries when network connectivity returns.

Authentication uses separate reusable fetch functions in `src/features/auth/authApi.ts` rather than RTK Query.

### Data Persistence and Offline-First Functionality

Rasa uses different storage solutions depending on the type of data being stored.

#### Expo SecureStore

Expo SecureStore is used to store authentication information securely on the device, including:

- Access tokens.
- Refresh tokens.
- The saved first name and user ID.

Sensitive authentication information is kept separate from ordinary application data.

#### AsyncStorage and Redux Persist

AsyncStorage is used for non-sensitive local application data.

Redux Persist is used to preserve selected Redux state across application restarts, including:

- User-specific favourite recipes.
- Selected theme preference.

The Home recipe cache is also stored locally using AsyncStorage.

#### Offline-First Functionality

Rasa includes offline support to allow users to continue accessing previously retrieved recipe information when an internet connection is unavailable.

The offline functionality works as follows:

1. When recipe data is successfully retrieved from TheMealDB API, the Home recipe list is saved locally.
2. When the application cannot retrieve updated recipe data, it attempts to display the previously cached recipes.
3. Previously saved favourite recipes remain available through local persistence.
4. React Native NetInfo monitors network connectivity.
5. An offline banner informs users when the device has lost its internet connection.
6. When connectivity returns, the application refreshes relevant API data.

The recipe cache stores recipe information and image URLs. Actual image files are not downloaded and stored as part of this cache, so previously displayed recipe images are not guaranteed to remain available after an offline restart.

#### Dark Mode and Theme Persistence

Rasa supports both Light Mode and Dark Mode.

Users can switch between the two themes through the Profile screen.

The selected theme mode is managed by the Redux theme slice. Redux Persist and AsyncStorage save the selected preference locally, allowing the application to restore the previously selected theme after restarting.

The theme definitions are maintained separately in `src/theme/themes.ts`, while the `useAppTheme` hook provides the active theme to application components.

## Key Decisions

### 1. Choosing Redux Toolkit with RTK Query

I chose Redux Toolkit because it provides an organized way to manage the application's state in a central store. I used RTK Query to handle API requests and manage recipe data. One advantage is that it automatically handles loading and error states, as well as caching API responses. This means I don't have to write all this logic manually. It also supports refreshing data when the internet connection is restored.

### 2. Using a Feature-Based Folder Structure

I organized the project using a feature-based folder structure. Inside the `src` folder, I created separate folders for the main features, such as authentication, recipes, favourites, profile, and themes. Each feature contains its own related files, such as screens, components, API functions, hooks, and types where needed. I also kept common parts of the application, such as shared components, navigation, services, the Redux store, and utility functions, in separate folders. This makes the project easier to navigate, understand, and maintain.

### 3. Choosing an Offline-First Approach

My Offline-First feature allows users to access previously loaded recipes and their saved favourites even when there is no internet connection.

When recipes are successfully loaded on the Home screen, I save them locally using AsyncStorage. When the user goes offline, the application can display the previously saved recipes instead of depending only on the API. I also use Redux Persist with AsyncStorage to save favourite recipes, allowing users to view their favourites and access their details offline. Additionally, I use NetInfo to detect changes in the internet connection and display an offline banner. Once the connection is restored, RTK Query refreshes the relevant recipe data.

## Automated Testing

The Rasa Recipe Discovery application uses **Jest** with the **jest-expo** preset to test important application logic in the Expo TypeScript environment.

### Testing Technologies

- Jest – Automated test runner.
- jest-expo – Expo-compatible Jest configuration.
- TypeScript – Type-safe test implementation.
- AsyncStorage Mock – Simulates local storage operations.
- NetInfo Mock – Simulates network connectivity changes.

### Test Organisation

Tests are organised by application feature.

```text
src/
├── features/
│   ├── auth/
│   │   └── __tests__/
│   │       └── authValidation.test.ts
│   ├── favourites/
│   │   └── __tests__/
│   │       └── favouritesSlice.test.ts
│   ├── recipes/
│   │   └── __tests__/
│   │       └── recipeCache.test.ts
│   └── theme/
│       └── __tests__/
│           └── themeSlice.test.ts
├── services/
│   └── __tests__/
│       └── networkService.test.ts
└── utils/
    └── __tests__/
        └── ingredients.test.ts
```

### Test Coverage

| Test File | Description |
|---|---|
| `authValidation.test.ts` | Login and registration validation, required fields, email format, password length and confirmation matching. |
| `favouritesSlice.test.ts` | Adding, removing, updating and preventing duplicate favourites, user-specific favourites and Redux selectors. |
| `ingredients.test.ts` | Ingredient and measurement pairing, empty fields, missing measurements and incomplete recipe data. |
| `themeSlice.test.ts` | Light/Dark Mode switching, theme configurations and saved preference restoration. |
| `recipeCache.test.ts` | Saving and retrieving cached recipes, duplicate removal, invalid data handling and cache preservation. |
| `networkService.test.ts` | Network status retrieval, connectivity changes, offline detection and error handling. |

### Running Tests

Run all automated tests:

```bash
npm test
```

Run tests sequentially:

```bash
npm test -- --runInBand
```

Run tests in watch mode:

```bash
npm run test:watch
```

Run a specific test file:

```bash
npm test -- --runInBand src/features/auth/__tests__/authValidation.test.ts
```

Check TypeScript for compilation errors:

```bash
npx tsc --noEmit
```

### Test Results

The automated test suite successfully completed with:

- 6 test suites passed.
- 59 automated tests passed.
- No failing tests.
- The automated tests do not require a live internet connection.
- TypeScript verification completed successfully.

The tests cover authentication validation, favourites management, recipe processing, theme preferences and offline-first functionality.

**Note:** The testing implementation focuses on automated unit and utility-level tests. Maestro end-to-end testing and React Native UI component testing were not included.

## Code Quality and Verification

The application was checked using ESLint, TypeScript, and Jest to verify code quality, type safety, and important application logic.

### Verification Results

| Check | Result |
|---|---|
| ESLint (`npm run lint`) | Passed |
| TypeScript (`npx tsc --noEmit`) | Passed |
| Jest test suites | 6 passed |
| Automated tests | 59 passed |
| Failed tests | 0 |

All automated tests completed successfully, and the application passed ESLint and TypeScript verification.