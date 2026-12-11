# rasa-recipe-discovery-app
A React Native recipe discovery application with authentication, TheMealDB integration, favourites, personal cooking notes and photo attachments.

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
- No dependency on a live internet connection for the mocked API, storage and network-related tests.
- TypeScript verification completed successfully.

The tests cover authentication validation, favourites management, recipe processing, theme preferences and offline-first functionality.

**Note:** The testing implementation focuses on automated unit and utility-level tests. Maestro end-to-end testing and React Native UI component testing were not included.
