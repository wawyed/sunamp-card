# Installation

## Marketplace

The card is not in the Marketplace's list yet, so add it as a custom repository:

1. Go to **Settings**, **Marketplace** (administrators only).
2. Open the three-dot menu, **Custom repositories**, add `https://github.com/wawyed/sunamp-card` with type
   **Dashboard**.
3. Open **Sunamp Card**, select **Install**, then **Install** again.
4. Reload your browser.

The Marketplace asks you to connect GitHub if you haven't. It replaced HACS in Home Assistant 2026.11; on an
older version, add the repository to HACS as a custom repository of type **Dashboard**.

Updates then show up in the Marketplace, with the changes listed.

## Manual

1. Download `sunamp-card.js` from the [latest release](https://github.com/wawyed/sunamp-card/releases/latest)
   into `config/www/`.
2. Under **Settings, Dashboards**, open the three-dot menu, **Resources**, and add `/local/sunamp-card.js` as a
   **JavaScript module**.
3. When you update the file, change the address (for example add `?v=2`) so browsers fetch the new one.

## Add the card

Edit a dashboard, choose **Add card** and search for **Sunamp Card**. If it finds a Sunamp sensor in % (or a
temperature one), it starts with that; otherwise pick your sensors in the editor.
