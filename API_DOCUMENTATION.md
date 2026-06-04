# Course Progress Tracker API Documentation

This API handles the tracking of student progress through various courses.

## Base URL
`http://localhost:5000/api/enroll`

---

## Endpoints

### 1. API Status (Welcome Page)
Check if the API is running and see available endpoints.

- **URL**: `/`
- **Method**: `GET`
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    {
      "message": "Course Progress API is active",
      "endpoints": { ... }
    }
    ```

---

### 2. Update Course Progress
Updates the status and calculates percentage based on completed modules.

- **URL**: `/status`
- **Method**: `PATCH`
- **Headers**:
  - `Content-Type: application/json`
- **Request Body**:
  ```json
  {
    "studentId": "STU001", 
    "courseId": "65f123...", 
    "status": "in progress", // Optional
    "completedModules": 5 // Optional: Updates percentage automatically
  }
  ```
- **Success Response**: 200 OK
- **Note**: `progressPercentage` is automatically calculated as `(completedModules / totalModules) * 100`. 

---

### 3. Get Student Enrollments
Retrieves all courses, their status, and progress percentage.

- **URL**: `/student/:studentId`
- **Method**: `GET`
- **Example**: `http://localhost:5000/api/enroll/student/STU001`
- **Success Response**:
  - **Code**: 200 OK
  - **Content**:
    ```json
    [
      {
        "status": "in progress",
        "completedModules": 5,
        "progressPercentage": 50,
        "courseId": { ... }
      }
    ]
    ```


---

## Testing Utilities

I have provided helper scripts to make testing easier:

1. **Seed Data**: Create a dummy course.
   ```bash
   node seed.js
   ```

2. **Create Test Enrollment**: Link a student to the course so you can test the API.
   ```bash
   node test_enroll.js
   ```

---

## Data Status Enum
The `status` field strictly accepts only these 4 values:
1. `not started`
2. `in progress`
3. `review`
4. `completed`
