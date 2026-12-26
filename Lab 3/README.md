# Lab 3 — DOM and Event Handling Drills

**Course:** Web Technologies  
**Student:** Ahmad Ali Khan (`FA24-BCS-142`)  
**Difficulty:** Medium · **Covers:** Lectures 11–14

## Overview

Three self-contained vanilla HTML, CSS, and JavaScript pages demonstrating DOM manipulation, event listeners, dynamic array filtering, and real-time regular expression validation.

## Folder Structure

```text
lab-3/
├── stepper.html
├── stepper.js
├── search.html
├── search.js
├── email.html
├── email.js
└── styles.css
```

## Drills Included

1. **Quantity Stepper (`stepper.html` / `stepper.js`)**
   - `+` and `−` buttons update the selected quantity in real time.
   - Disables the minus (`−`) button and prevents the value from ever going below `1`.
   - Displays a status message showing the current count.

2. **Live Product Search (`search.html` / `search.js`)**
   - Filters a hardcoded list of 10 products instantly as you type (no page reload).
   - Displays a live result count, a clear (`✕`) button, and a `"No matching products found."` message when there are no matches.

3. **Real-Time Email Validation (`email.html` / `email.js`)**
   - Validates the email input on every keystroke using the regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
   - Shows a green check message for valid emails and a red error message for invalid ones.

## How to Run

No server, build tools, or dependencies are needed.

1. Open the `lab-3/` folder in File Explorer (or VS Code).
2. Double-click any of the HTML files to open it in your browser:
   - `stepper.html` — Drill 1 (Quantity Stepper)
   - `search.html` — Drill 2 (Live Product Search)
   - `email.html` — Drill 3 (Real-Time Email Validation)
3. _(Optional)_ If using VS Code, right-click `stepper.html` and select **Open with Live Server**.
4. Use the footer links at the bottom of each card to navigate between the three drills.

## Quick Test Steps

- **Stepper:** Click `+` to increase the number, then click `−` until it reaches `1` and verify the `−` button becomes disabled.
- **Search:** Type `TB` to confirm it filters down to `External SSD 1TB`, clear the box, and type `asasd` to see `"No matching products found."`.
- **Email:** Type `ali@.com` to see the red error message, then type `ali@gmail.com` to see the green check message.
