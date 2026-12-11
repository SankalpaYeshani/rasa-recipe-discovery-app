# AI Usage Documentation

## 1. AI Tools Used

During the development of the Rasa Recipe Discovery application, I used the following AI tools:

- **ChatGPT:** Used for understanding technical concepts, planning features, debugging errors, reviewing implementation approaches, generating code suggestions, and preparing project documentation.
- **GitHub Copilot:** Used within Visual Studio Code for code suggestions, improving existing code, and refining UI components.

## 2. How AI Tools Assisted During Development

### Understanding and Planning

ChatGPT helped me understand technologies and concepts used in the application, including Redux Toolkit, RTK Query, Redux Persist, AsyncStorage, Expo SecureStore, and React Navigation.

It also helped break down larger development tasks into smaller steps and explain how different application features work together.

### Code Development

ChatGPT and GitHub Copilot assisted with code suggestions and implementation across several parts of the application, including:

- Authentication and input validation.
- Redux state management and data persistence.
- Recipe API integration using RTK Query.
- Offline-First functionality and local recipe caching.
- Network connectivity monitoring.
- Light Mode and Dark Mode implementation.
- Reusable components and UI improvements.

### Debugging and Testing

AI assistance was also used to investigate development issues and resolve problems encountered during implementation.

Examples include:

- Troubleshooting Jest and Expo testing configuration.
- Resolving test-related configuration and transformation issues.
- Understanding Redux Toolkit performance warnings.
- Reviewing TypeScript errors and implementation problems.
- Preparing and reviewing automated test cases.


## 3. Examples of AI Suggestions That Were Modified

AI-generated suggestions were not always followed exactly. I reviewed the suggestions and changed them when necessary to match the application's requirements, existing architecture, and intended user experience.

### Example 1: Reusing the Shared Recipe Card Component

During development, an AI-generated implementation suggestion involved creating separate recipe card implementations for different screens. I corrected this suggestion by explaining that the application already had a shared `RecipeCard` component that should be reused across the Home, Search Results, and Favourites screens.

Instead of maintaining separate implementations, I used the existing shared component across these screens, passing the required recipe information and actions through props.

**Reason for the change:** I wanted to avoid duplicate code, maintain a consistent design across the application, and make future changes easier by managing the recipe card in one place.

### Example 2: Improving UI Usability and Accessibility

During UI implementation, I reviewed AI-generated UI suggestions and made several adjustments to improve the usability and accessibility of the application. Although some suggested layouts were visually appealing, I found that certain elements needed improvements to make the application easier to use.

I modified UI components by improving spacing, adjusting element sizes, making interactive elements easier to use, and improving text readability and visual consistency. I also reviewed the screens on an actual Android device to identify areas where the user experience could be improved.

**Reason for the changes:** I wanted to make the application not only visually attractive but also comfortable and easy to use.

## 4. Reviewing and Verifying AI-Generated Code

I did not rely on AI-generated code without reviewing it.

During development, I:

- Reviewed suggested code before adding it to the project.
- Adjusted suggestions to match the existing folder structure and coding conventions.
- Checked that implementations matched the assignment requirements.
- Tested implemented features using an Android device or emulator.
- Used TypeScript verification to identify compilation errors.
- Used Jest to test important application logic.
- Modified or rejected suggestions that did not match the actual application requirements.

All final implementation decisions and submitted code were reviewed and verified as part of the development process.

## 5. Conclusion

AI tools were used as development assistants throughout the Rasa project. They helped me understand technical concepts, solve problems, improve code, and prepare documentation.

However, I reviewed and tested the resulting implementations and made changes when AI suggestions did not match my requirements. I take responsibility for the final code and the technical decisions made in the application.