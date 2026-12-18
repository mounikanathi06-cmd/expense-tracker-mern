\# 💰 Expense Tracker MERN



A full-stack Expense Tracker application developed using the MERN stack (MongoDB, Express.js, React.js, and Node.js). This application helps users manage their income and expenses, track transactions, manage budgets, and monitor their financial activities through a simple and user-friendly dashboard.



\## 📌 Project Overview



The Expense Tracker is designed to help users maintain their personal finances efficiently. Users can register, log in, manage transactions, monitor income and expenses, and view their financial activities through a dashboard.



\## ✨ Features and Functionality


- **User Registration:** Create a new account.
- **User Login:** Securely access the application.
- **Dashboard:** View financial information in one place.
- **Income Management:** Track and manage income.
- **Expense Management:** Add and manage expenses.
- **Transaction History:** View recorded financial transactions.

\- \*\*Expense Analysis:\*\* Monitor spending through visual analysis.

\- \*\*Budget Management:\*\* Manage budgets.

\- \*\*User Profile:\*\* View and manage user profile information.

\- \*\*MongoDB Atlas:\*\* Store application data in the cloud.



\## 🛠️ Technologies Used



\### Frontend

\- React.js

\- JavaScript

\- HTML5

\- CSS3

\- Vite



\### Backend

\- Node.js

\- Express.js

\- REST API



\### Database

\- MongoDB Atlas



\### Tools

\- Visual Studio Code

\- Git

\- GitHub

\- Code0 AI



\## 🏗️ Application Architecture



This project follows a full-stack MERN architecture.



```text

Expense Tracker MERN

│

├── client/                  # React Frontend

│   ├── src/

│   │   ├── App.jsx

│   │   ├── Dashboard.jsx

│   │   ├── Login.jsx

│   │   ├── Register.jsx

│   │   ├── Profile.jsx

│   │   ├── App.css

│   │   └── index.css

│   └── package.json

│

├── backend/                 # Node.js Backend

│   ├── config/

│   │   └── db.js

│   ├── middleware/

│   │   └── authMiddleware.js

│   ├── models/

│   │   ├── Transaction.js

│   │   └── User.js

│   ├── routes/

│   │   ├── authRoutes.js

│   │   ├── budgetRoutes.js

│   │   └── transactionRoutes.js

│   ├── server.js

│   └── package.json

│

├── screenshots/

│   ├── Registration.jpeg

│   ├── Login.jpeg

│   ├── Dashboard.jpeg

│   ├── Expense Analysis.jpeg

│   └── Transactions.jpeg

│

└── README.md

```



\### Architecture Workflow



1\. Users interact with the React frontend.

2\. The frontend communicates with the backend using HTTP requests.

3\. Express.js handles API requests and application logic.

4\. MongoDB Atlas stores and retrieves application data.

5\. The backend returns responses to the frontend.



\## ⚙️ Setup and Installation



\### Prerequisites



Install the following before running the project:



\- Node.js

\- npm

\- MongoDB Atlas account

\- Git



\### Step 1: Clone the Repository



```bash

git clone https://github.com/mounikanathi06-cmd/expense-tracker-mern.git

```



\### Step 2: Navigate to the Project



```bash

cd expense-tracker-mern

```



\### Step 3: Install Backend Dependencies



```bash

cd backend

npm install

```



\### Step 4: Configure MongoDB Atlas



1\. Create a MongoDB Atlas account.

2\. Create a cluster.

3\. Configure database network access and a database user.

4\. Copy your MongoDB connection string.



Create a `.env` file inside the `backend` folder.



Example:



```env

PORT=5000

MONGO\_URI=your\_mongodb\_atlas\_connection\_string

JWT\_SECRET=your\_secret\_key

```



Replace the example values with your actual configuration. Check `backend/config/db.js` and `backend/server.js` for the exact environment variable names used by your code.



\*\*Important:\*\* Never upload your `.env` file or database credentials to GitHub.



\### Step 5: Install Frontend Dependencies



Open another terminal and run:



```bash

cd client

npm install

```



\## ▶️ How to Run the Application



\### Start the Backend



Open a terminal:



```bash

cd backend

npm start

```



The backend runs on the configured port.



\### Start the Frontend



Open another terminal:



```bash

cd client

npm run dev

```



Vite will display a local development URL. Open that URL in your browser (usually `http://localhost:5173`).



\## 📸 Application Screenshots



## 📸 Application Screenshots

### 1. User Registration
![Registration](screenshots/Registration.jpeg)

### 2. User Login
![Login](screenshots/Login.jpeg)

### 3. Dashboard
![Dashboard](screenshots/Dashboard.jpeg)

### 4. Expense Analysis
![Expense Analysis](screenshots/Expense%20Analysis.jpeg)

### 5. Transactions
![Transactions](screenshots/Transactions.jpeg)

\## 🤖 AI Development Experience – Code0

Code0 AI was used as an AI development assistant during the development of this Expense Tracker application.



It helped with frontend development, dashboard design, backend implementation, database configuration, and debugging.



\### Specific Tasks Performed Using Code0



1\. \*\*Frontend Development:\*\* Used Code0 to assist in creating React components and application pages.

2\. \*\*Dashboard Design:\*\* Used Code0 to help design the dashboard and improve the user interface.

3\. \*\*Backend Development:\*\* Used Code0 to assist with Node.js, Express.js, and API implementation.

4\. \*\*MongoDB Atlas Integration:\*\* Used Code0 to help configure database connectivity and data handling.

5\. \*\*Debugging and Error Fixing:\*\* Used Code0 to identify errors, troubleshoot issues, and improve application functionality.



\### Learning Outcomes



\- Improved understanding of full-stack development.

\- Learned how frontend and backend components communicate.

\- Gained practical experience with MongoDB Atlas.

\- Improved debugging and problem-solving skills.

\- Learned to use AI tools as development assistants.



\## 🧪 Application Testing



The following application areas can be tested:



\- User registration and login.

\- Dashboard display.

\- Income and expense management.

\- Transaction history.

\- Expense analysis.

\- Budget management.

\- MongoDB Atlas connectivity.



\## 🔗 GitHub Repository



\*\*Project Name:\*\* Expense Tracker MERN



\*\*GitHub Repository:\*\*  

https://github.com/mounikanathi06-cmd/expense-tracker-mern



\*\*Demonstration:\*\* See the application screenshots above. A live demo link can be added after deployment.



\## 🎯 Conclusion



The Expense Tracker MERN project demonstrates full-stack web development using React.js, Node.js, Express.js, and MongoDB Atlas. It provides a simple platform for managing personal financial activities while demonstrating practical development, database integration, and AI-assisted problem-solving skills.



\---



\*\*Developed as a Full-Stack MERN Project with Code0 AI Assistance.\*\*
## 🎥 Project Demo Video

Watch the demonstration of my Expense Tracker MERN application:

[Click here to watch the Expense Tracker Demo](https://github.com/mounikanathi06-cmd/expense-tracker-mern/tree/main)
