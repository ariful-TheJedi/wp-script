=== WP React Component (WordPress + React) ===

This project gives you a reusable React frontend component for WordPress.
It mounts on element id `#my-custom-react-root`.

You do NOT need a separate PHP file in this repo.
Add PHP code in your existing:
1) plugin main file, or
2) theme `functions.php`



== 1. Build output (recommended workflow) ==
This repo uses `@wordpress/scripts` with these npm scripts:
1) `npm run start`
2) `npm run build`

After build, WordPress output is:
1) `build/index.js`
2) `build/index.asset.php`
3) `build/index.css` (if CSS is imported by your entry)

Use `build/index.asset.php` to load script dependencies and version.

== 2. Quick start (recommended for this repo) ==
1) Install dependencies:
`npm install`

2) Development watch mode:
`npm run start`

3) Production build:
`npm run build`

#The Directory map of enqueue_my_custom_react_assets
wp-content/
└── themes/
    └── your-active-theme/
        ├── functions.php          <-- Paste the PHP snippet at the bottom of this file
        └── wp-react-component/    <-- Create this main folder
            ├── src/               <-- You create this to write your code
            │   ├── index.js       <-- Your raw React code goes here
            │   └── index.scss/css <-- Your raw styles go here
            └── build/             <-- YOUR BUILD TOOL CREATES THIS FOLDER
                ├── index.asset.php 
                ├── index.js       
                └── index.css

4) Enqueue build files in WordPress:

<?php
function enqueue_my_custom_react_assets() {
    // Grab the auto-generated asset file and define the base URL
    /*
    * --- DIRECTORY vs. URI Cheat Sheet ---
    * * get_stylesheet_directory()     => SERVER PATH (e.g., /var/www/.../theme)
    * Use for PHP logic (include, file_exists).
    * * get_stylesheet_directory_uri() => PUBLIC WEB URL (e.g., https://.../theme)
    * Use for HTML/Browsers (wp_enqueue_script, <img>).
    */
    $asset_file_path = get_stylesheet_directory() . '/wp-react-component/build/index.asset.php';
    $asset_file      = include $asset_file_path;
    $base_url        = get_stylesheet_directory_uri() . '/wp-react-component/build';

    // Enqueue the JavaScript
    wp_enqueue_script(
        'my-custom-react-script',     // 1. Handle: A unique ID/name for your script
        $base_url . '/index.js',      // 2. Source: URL path to your compiled JS file
        $asset_file['dependencies'],  // 3. Dependencies: Array of scripts this relies on (managed by your build tool)
        $asset_file['version'],       // 4. Version: Cache-busting string from your build tool (ensures users get latest version)
        true                          // 5. In Footer: 'true' forces the script to load at the bottom of the page
    );

    // Enqueue the CSS
    wp_enqueue_style(
        'my-custom-react-style',      // 1. Handle: A unique ID/name for your stylesheet
        $base_url . '/index.css',     // 2. Source: URL path to your compiled CSS file
        array(),                      // 3. Dependencies: Array of other stylesheets this depends on (empty array is fine here)
        $asset_file['version']        // 4. Version: Same cache-busting string used for the JavaScript
    );
}

// Hook it into WordPress
add_action( 'wp_enqueue_scripts', 'enqueue_my_custom_react_assets' );
?>

5) Print a mount div where you want the component:

<?php
function inject_react_mount() {
    if ( is_front_page() ) {
        $employee_id = get_current_user_id();
        echo '<div id="my-custom-react-root"></div>';
    }
}
add_action( 'wp_footer', 'inject_react_mount' );
?>

== 3. How data can passed from PHP to React ==
PHP:
`<div id="my-custom-react-root" data-employee-id="15"></div>`

React reads:
`myDiv.dataset.employeeId` -> `"15"`

Rule:
1) HTML: `data-employee-id`
2) JS: `dataset.employeeId`

== 4. Customize component ==
1) UI file: `src/components/EmployeeWidget.jsx`
2) Mount logic: `src/main.js`
3) Tailwind source: `src/styles/tailwind.css`
4) Rebuild after changes: `npm run build` (or `npm run start` in watch mode)

== 5. Troubleshooting ==
1) Verify `build/index.js` and `build/index.asset.php` exist after build.
2) Verify mount div exists in page source.
3) Always load dependencies from `index.asset.php` (do not hardcode React handles).
4) Keep enqueue condition and mount condition aligned (same page).
