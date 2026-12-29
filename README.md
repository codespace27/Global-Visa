# GlobalVisa

A responsive U.S. visa assistance website with separate Home, Visa Types, How It Works, FAQs and Contact Us pages.

## Run locally

Requires Node.js 18 or newer. No dependencies need installing.

Run `node server.js`, then open http://localhost:3110.

On Windows, double-click start.cmd. The launcher uses Node.js on PATH or the bundled Codex runtime when available.

## Features

- Animated CSS 3D globe and passport artwork
- Visa category selection and appointment request forms
- Request tracking by reference and email
- Contact form with full name, email, phone, optional WhatsApp and message
- Shared navigation and footer across all pages
- Reduced-motion support

## Local data

Requests are saved as JSON files in requests/, which is excluded from Git. This local prototype has no email delivery or official embassy scheduling integration.
