KARATE FEES TRACKER — LOCAL SETUP GUIDE

This guide explains how to install, run, and use the Karate Fees Tracker software on a computer with no coding knowledge.

--------------------------------------------------
1. WHAT THIS SOFTWARE DOES
--------------------------------------------------
- Add / edit / delete students
- Track monthly fees
- Record partial and full payments
- View yearly fee calendar
- Download student receipts
- Stores all data locally on your computer
- Works offline after installation

--------------------------------------------------
2. REQUIRED SOFTWARE
--------------------------------------------------
You must install these first:

1. Node.js (LTS version)
   Download from: https://nodejs.org

2. MongoDB Community Server
   Download from: https://www.mongodb.com/try/download/community

3. Git
   Download from: https://git-scm.com

After installing, restart your computer once.

--------------------------------------------------
3. CREATE A FOLDER FOR THE PROJECT
--------------------------------------------------
1. Go to Desktop
2. Right click → New Folder → Name it: karate-fees-tracker

--------------------------------------------------
4. DOWNLOAD (CLONE) THE PROJECT FROM GITHUB
--------------------------------------------------
Open Command Prompt and type:

cd Desktop
cd karate-fees-tracker

Then clone the project:

git clone https://github.com/yashit25/karate-fees-tracker.git


--------------------------------------------------
5. INSTALL DEPENDENCIES
--------------------------------------------------

Backend:
cd backend
npm install

Frontend:
cd ../frontend
npm install

--------------------------------------------------
6. SET UP DATABASE CONNECTION
--------------------------------------------------

NO need of creating connection

--------------------------------------------------
7. RUN THE SOFTWARE
--------------------------------------------------

Start MongoDB (if not auto running):

net start MongoDB

Start Backend:
cd backend
npm run dev

Start Frontend (new terminal):
cd frontend
npm start

Open browser:
http://localhost:3000

--------------------------------------------------
8. WHERE IS DATA STORED?
--------------------------------------------------

Data is saved locally in MongoDB database:
karate_fees_tracker

As long as MongoDB is installed, data will never be lost.

--------------------------------------------------
9. OFFLINE USAGE
--------------------------------------------------
Once installed:
- Internet is NOT required
- Everything runs locally

--------------------------------------------------
10. BACKUP DATA
--------------------------------------------------
Open MongoDB Compass → Export collections.

--------------------------------------------------
11. IMPORTANT NOTES
--------------------------------------------------
- Do not uninstall MongoDB
- Do not delete the database unless you want to lose data
- Backup regularly

--------------------------------------------------
END OF GUIDE
--------------------------------------------------
