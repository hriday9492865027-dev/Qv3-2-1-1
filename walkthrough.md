# Quikz - Application Walkthrough

## Overview
Quikz is a premium quiz platform with separate portals for Teachers and Students. It uses `localStorage` to save data, so no backend is required.

## Getting Started
1. Open `index.html` in your browser.
2. You will see the Landing Page with options for "Teacher Portal" and "Student Portal".

## Verification Steps

### 1. Teacher Flow
1. **Login**:
   - Go to **Teacher Portal**.
   - Use the Entry Key: `TEACH123`.
   - Enter any username (e.g., `MrSmith`) and password.
   - Click **Sign In** (or Sign Up with the same key).
2. **Quiz Bank**:
   - Click **Quiz Bank**.
   - Select a Subject (e.g., Math) and Unit (e.g., Algebra).
   - Add a new question using the form.
   - Verify the question appears in the list below.
3. **Create Assignment**:
   - Go back to Dashboard and click **Create Assignment**.
   - **Step 1**: Select Subject and Unit.
   - **Step 2**: Adjust difficulty percentages and click **Auto Select**.
   - **Step 3**: Select a Class Section (e.g., Class A) and click **Assign Quiz**.
   - Confirm the pop-up dialog.
   - You should be redirected to the dashboard with the new assignment listed.

### 2. Student Flow
1. **Login**:
   - Open the app in a new tab or logout.
   - Go to **Student Portal**.
   - Enter a username (e.g., `JohnDoe`) and password.
   - **Crucial**: Select the same Class Section you assigned the quiz to (e.g., Class A).
   - Click **Sign In**.
2. **Take Quiz**:
   - You should see the assignment under "Pending Assignments".
   - Click **Start Quiz**.
   - Answer the questions. The timer will count down.
   - Click **Submit Quiz** (only available on the last question).
   - View your score and result message.
3. **Practice Mode**:
   - From the dashboard, click **Create Your Own Quiz**.
   - Select Subject, Unit, and number of questions.
   - Start the quiz and practice.

## Key Features to Check
- **Timer**: Verify it counts down and auto-submits when time runs out.
- **Scoring**: Verify the score calculation (10 points per question).
- **Persistence**: Refresh the page; you should stay logged in.

## Verification Recording
![Verification Flow](file:///C:/Users/Hriday/.gemini/antigravity/brain/3bdb4d02-4046-4122-b913-117c335f2af7/quikz_verification_flow_1764042070933.webp)

### Results Page Verification
![Results Page Verification](file:///C:/Users/Hriday/.gemini/antigravity/brain/3bdb4d02-4046-4122-b913-117c335f2af7/verify_results_page_final_1764078827280.webp)


