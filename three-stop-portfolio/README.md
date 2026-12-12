# Three-stop portfolio prototype

Open index.html in a browser to preview the Dashboard, Projects & Certs, and Hobbies. Use ordinary scrolling to move the camera through the scene. The top navigation jumps directly to each section.

## Browser checks

Install the Python packages and Chromium browser, then run the checks from this folder.

    python -m pip install playwright
    python -m playwright install chromium
    python verify-preview.py

Set PLAYWRIGHT_CHROMIUM_EXECUTABLE to use an existing Chromium or Chrome executable.
