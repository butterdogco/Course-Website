# CAD Course Website

Source code for the CAD Course website. Learn more about us [in ABOUT_US.md](./ABOUT_US.md).

## Development

The CAD course website is a static website, with all the content located in the `docs` directory. Meaning, the website does not rely on a server for processing, and does everything on the client. However, it cannot be run under the `file:` protocol in a web browser due to the JavaScript utilizing ES Modules.

### Hosting a Development Server

Any static server should work, but this repo also includes a simple development server. To use it, you need to have [Node.js](https://nodejs.org/) installed on your machine. Any current supported LTS version works best.

1. Clone this GitHub repo:

    ```git clone https://github.com/butterdogco/Course-Website.git```

2. In the cloned repo's directory, install dependicies with:

    ```npm install```

3. Run the development server:

    ```npm run dev```

4. Visit the hosted website in your browser at: <http://localhost:3000>

### Icons

Icons were sourced from [Google Fonts](https://fonts.google.com/icons) with fill enabled, 600 weight (default), 0 grade (default), 32px optical size, and rounded style.
