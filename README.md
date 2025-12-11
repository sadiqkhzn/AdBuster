# AdBuster

A Next.js application that embeds within webpages through an iframe to detect and replace advertisements with contextual content.

## Features

* Iframe-based architecture for easy embedding
* Pattern-based ad detection within iframe DOM
* Content generation using Google Gemini API
* Four replacement modes: Adaptive, Vampire, Exorcism, and Interactive
* PostMessage communication between parent and iframe
* Real time statistics tracking

## Prerequisites

* Node.js 18 or higher
* npm package manager
* Google Gemini API key

## Installation

1. Install dependencies

```bash
npm install
```

2. Configure environment variables

Create a `.env` file in the root directory:

```
GEMINI_API_KEY=your_api_key_here
NEXT_PUBLIC_APP_URL=http://localhost:3003
```

3. Start the development server

```bash
npm run dev
```

The application will be available at http://localhost:3003

## Usage

### Embedding the Iframe

Embed AdBuster on any webpage using an iframe:

```html
<iframe 
  src="http://localhost:3003/iframe?mode=adaptive&auto=true"
  width="100%"
  height="800"
></iframe>
```

### URL Parameters

* mode: adaptive, vampire, exorcism, or interactive
* auto: true or false (auto detect ads on load)

### Available Pages

**Iframe Page** (/iframe)
* Embeddable page with ad detection
* Simulated ads for testing
* All 4 replacement modes available

**Parent Demo** (/parent-demo)
* Example of iframe embedding
* Mode switching controls
* PostMessage communication demonstration
* Real time statistics display

## Replacement Modes

### Adaptive Mode
Replaces ads with contextual content based on page topic.

```
http://localhost:3003/iframe?mode=adaptive&auto=true
```

### Vampire Mode
Applies monochrome desaturation for a minimalist aesthetic.

```
http://localhost:3003/iframe?mode=vampire&auto=true
```

### Exorcism Mode
Completely removes detected ads from the page.

```
http://localhost:3003/iframe?mode=exorcism&auto=true
```

### Interactive Mode
Allows users to click and regenerate content.

```
http://localhost:3003/iframe?mode=interactive&auto=true
```

## Project Structure

```
AdBuster/
├── app/
│   ├── iframe/
│   │   └── page.tsx          # Embeddable iframe page
│   ├── parent-demo/
│   │   └── page.tsx          # Parent integration demo
│   ├── api/
│   │   └── generate-replacement/
│   │       └── route.ts      # Gemini API endpoint
│   ├── page.tsx              # Landing page
│   └── layout.tsx            # Root layout
├── lib/
│   ├── gemini-client.ts      # Gemini API integration
│   └── ad-detector.ts        # Ad detection utilities
└── README.md
```

## How It Works

1. Iframe loads with URL parameters for configuration
2. Detects ads using pattern matching (class names, IDs, data attributes)
3. Calls API at /api/generate-replacement with page context
4. Gemini generates contextual replacement content
5. Replaces ads based on selected mode
6. Sends updates to parent page via PostMessage

## PostMessage Communication

**Parent to Iframe:**

```javascript
iframe.contentWindow.postMessage({
  type: 'CONFIG_UPDATE',
  mode: 'adaptive'
}, '*');
```

**Iframe to Parent:**

```javascript
window.addEventListener('message', (event) => {
  if (event.data.type === 'STATUS_UPDATE') {
    console.log('Detected:', event.data.detected);
    console.log('Replaced:', event.data.replaced);
  }
});
```

## API Configuration

The application uses Google Gemini API for content generation. Configure your API key in the `.env` file:

```
GEMINI_API_KEY
```

The API endpoint (/api/generate-replacement) accepts:
* pageTitle: Title of the page
* pageDescription: Page description
* surroundingText: Context from surrounding elements
* adDimensions: Width and height of the ad
* mode: Replacement mode

## Development

### Running Locally

```bash
npm run dev
```

### Building for Production

```bash
npm run build
npm start
```

## Technical Details

* Framework: Next.js 15 with App Router
* Language: TypeScript
* Styling: Tailwind CSS
* Content Generation: Google Gemini API
* Communication: PostMessage API

## Limitations

* Iframe can only detect ads within its own DOM due to browser security restrictions
* Requires Gemini API key with available quota
* Demo uses simulated ads for testing purposes