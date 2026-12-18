# Income & Expense Tracker

Milestone Project 1 for the HTML, CSS and JavaScript checkpoint.

This is a responsive browser-based tracker built with HTML5, CSS3 and vanilla JavaScript (ES6+). It lets a user record income and expenses, view totals and balance, filter transactions, delete entries, and keep data after refreshing the browser.

## Features

### Core requirements

- Add a transaction with description, amount, type, category and date.
- Show total income, total expenses and current balance.
- Display income and expenses with visually distinct colours.
- Delete transactions and update summaries immediately.
- Validate required fields and positive amounts with clear messages.
- Show a friendly empty state when there are no transactions.
- Save transactions in `localStorage`.
- Responsive layout for mobile, tablet and desktop.
- Semantic HTML5 structure and labels for every form control.

### Bonus features

- Light/dark mode toggle.
- Spending-by-category bar chart using plain JavaScript and CSS.
- Export transactions as CSV.

## Project files

```text
income-expense-tracker/
├── index.html
├── style.css
├── script.js
├── README.md
└── .gitignore
```

The technical rules from the brief are followed: there are separate `index.html`, `style.css` and `script.js` files, with no React or other framework.

## Run in VS Code

1. Open this folder in VS Code.
2. Open `index.html` in a browser.
3. For a local development server, run one of these commands in the VS Code terminal:

```bash
python3 -m http.server 5500
```

Then open `http://localhost:5500` in your browser.

If the Live Server extension is installed, right-click `index.html` and choose **Open with Live Server**.

## Checks run from the terminal

From the project folder:

```bash
node --check script.js
python3 -m http.server 5500
```

The first command checks JavaScript syntax. The second serves the project locally. Stop the server with `Ctrl+C`.

## Git and GitHub

Create the first commit:

```bash
git init
git add .
git commit -m "Build income and expense tracker"
git branch -M main
```

Create an empty repository on GitHub named `income-expense-tracker`, then connect and push it:

```bash
git remote add origin https://github.com/YOUR-USERNAME/income-expense-tracker.git
git push -u origin main
```

For future changes:

```bash
git add .
git commit -m "Describe the change"
git push
```

## AI assistance note

AI assistance was used for project planning, debugging support, and implementation suggestions. The submitted code remains plain HTML, CSS and JavaScript, and should be reviewed and understood before the viva.
