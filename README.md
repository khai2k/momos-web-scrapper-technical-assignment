# Momo's Web Scraper

A simple React web scraping application with a modern, responsive UI.

## Features

- Clean, modern interface with gradient backgrounds
- URL input for web scraping
- Responsive design that works on mobile and desktop
- Loading states and error handling
- Beautiful card-based results display
- Assets Browser with filtering and pagination
- Pages Browser with asset previews
- Environment-based API configuration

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

### Environment Configuration

Create a `.env.local` file in the root directory with your API configuration:

```bash
# API Configuration
REACT_APP_API_URL=http://localhost:3000

# Example for production
# REACT_APP_API_URL=https://your-api-domain.com
```

**Note**: The app will default to `http://localhost:3000` if no environment variable is set.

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
│   ├── App.js              # Main React component with routing
│   ├── App.css             # Main component styles
│   ├── Assets.js           # Assets Browser component
│   ├── Assets.css          # Assets Browser styles
│   ├── Pages.js            # Pages Browser component
│   ├── Pages.css           # Pages Browser styles
│   ├── config.js           # API configuration
│   ├── index.js            # Application entry point
│   └── index.css           # Global styles
├── package.json            # Dependencies and scripts
└── README.md              # This file
```

## API Integration

The application integrates with your scraping API endpoints:

- **Scraping**: `POST /api/scrape` - Scrape URLs for images and videos
- **Assets**: `GET /api/assets` - Browse and filter scraped assets
- **Pages**: `GET /api/pages` - Browse scraped pages with their assets

### Environment Variables

- `REACT_APP_API_URL`: Base URL for your API (defaults to `http://localhost:3000`)

## Customization

The current implementation includes a mock scraping function. To implement actual web scraping:

1. Add a web scraping library like `puppeteer` or `cheerio`
2. Replace the mock function in `App.js` with your scraping logic
3. Handle CORS and other web scraping challenges as needed

## Technologies Used

- React 18
- React Router DOM
- Create React App
- CSS3 with modern features (gradients, backdrop-filter, etc.)
- Responsive design principles

## License

This project is open source and available under the MIT License.