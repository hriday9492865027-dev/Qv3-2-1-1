# Implementation Plan - Quikz

Goal: Create a web-based quiz application "Quikz" with Teacher and Student portals, using vanilla HTML, CSS, and JavaScript.

## User Review Required
> [!IMPORTANT]
> This application uses `localStorage` for data persistence. Data will not be shared across different browsers or devices.

## Proposed Changes

### Project Structure
#### [NEW] [index.html](file:///C:/Users/Hriday/.gemini/antigravity/brain/3bdb4d02-4046-4122-b913-117c335f2af7/index.html)
- Main entry point.
- Contains container divs for different "views" (Login, Dashboard, Quiz, etc.) which will be toggled via JS.

#### [NEW] [style.css](file:///C:/Users/Hriday/.gemini/antigravity/brain/3bdb4d02-4046-4122-b913-117c335f2af7/style.css)
- Global styles.
- Modern, premium aesthetic (glassmorphism, vibrant colors).
- Utility classes for hiding/showing views.

#### [NEW] [script.js](file:///C:/Users/Hriday/.gemini/antigravity/brain/3bdb4d02-4046-4122-b913-117c335f2af7/script.js)
- **State Management**: Handles current user, navigation history.
- **Data Layer**: Wrappers around `localStorage` for Users, Questions, Assignments.
- **View Logic**: Functions to render different sections dynamically.
- **Quiz Logic**: Timer, scoring, submission.

### Data Models (LocalStorage)
- **Users**: `[{ username, password, role, classSection }]`
- **Questions**: `[{ id, subject, unit, text, options: [], correctIndex, level }]`
- **Assignments**: `[{ id, teacherId, classSection, subject, unit, questionIds: [], status }]`
- **Results**: `[{ studentId, assignmentId, score, date }]`

## Verification Plan

### Manual Verification
- **Teacher Flow**:
    1. Sign up/Login with Key.
    2. Add questions to Quiz Bank.
    3. Create an assignment for a specific class-section.
- **Student Flow**:
    1. Sign up/Login with Class-Section.
    2. Verify assigned quiz appears.
    3. Take quiz -> Check timer -> Submit -> Check score.
    4. Try "Create Own Quiz" practice mode.
