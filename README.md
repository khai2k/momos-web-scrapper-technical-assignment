# Momo's Web Scraper

A simple React web scraping application with a modern, responsive UI.

## Features

- Clean, modern interface with gradient backgrounds
- URL input for web scraping
- Responsive design that works on mobile and desktop
- Loading states and error handling
- Beautiful card-based results display

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm or yarn

### Installation

1. Clone or download this repository
2. Navigate to the project directory
3. Install dependencies:

```bash
npm install
```

### Running the Application

Start the development server:

```bash
npm start
```

The application will open in your browser at `http://localhost:3000`.

### Building for Production

To create a production build:

```bash
npm run build
```

This will create an optimized build in the `build` folder.

## Project Structure

```
momos-web-scrapper/
├── public/
│   └── index.html          # Main HTML template
├── src/
│   ├── App.js              # Main React component
│   ├── App.css             # Component styles
│   ├── index.js            # Application entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## Customization

The current implementation includes a mock scraping function. To implement actual web scraping:

1. Add a web scraping library like `puppeteer` or `cheerio`
2. Replace the mock function in `App.js` with your scraping logic
3. Handle CORS and other web scraping challenges as needed

## Technologies Used

- React 18
- Create React App
- CSS3 with modern features (gradients, backdrop-filter, etc.)
- Responsive design principles

## License

This project is open source and available under the MIT License.
