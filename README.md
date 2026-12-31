# HoverPrice – Currency Converter

HoverPrice converts the prices you see on web pages into your own currency. Hover over a converted price to see the original.

## Features

- Automatically converts prices to the currency you choose (USD by default)
- Shows the original price on hover
- **Restore** button for misread prices (turn conversion off and on to convert them again)
- Subtle highlighting of converted prices, which you can switch off
- Choose what a plain “$” means, or let the site’s domain decide
- Interface in 24 languages

## Build

Requires Python 3 and no other dependencies. One command builds both browsers from the same source:

```sh
python3 build.py
```

The result is in `dist/`: an unpacked folder and a zip for each of Chrome and Firefox. GitHub Actions runs the same build on every push; download the packages from the run’s **Artifacts**.

- `src/` – shared source code
- `manifests/` – common manifest plus the per-browser differences

## Install from source

**Chromium-based browsers:** open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select `dist/chrome`.

**Firefox 140 or newer:** open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `dist/firefox/manifest.json`. A temporary add-on is removed when Firefox closes.

## Privacy

**The exchange rates come to your browser. Your pages never leave it.**

```mermaid
flowchart LR
    API["ExchangeRate-API<br>(open.er-api.com)"]
    subgraph device["Your device"]
        BG["Background worker"]
        STORE[("Local storage<br>rates and settings")]
        CS["Calculation<br>price ÷ source rate × target rate"]
        PAGE["Web page"]
    end
    BG -- "1. one request for ALL rates, about once a day" --> API
    API -- "2. rates of about 160 currencies" --> BG
    BG -- "3. saves rates" --> STORE
    STORE -- "4. rates and settings" --> CS
    PAGE -- "5. price text" --> CS
    CS -- "6. converted price" --> PAGE
```

### How the price is calculated

Every rate says how much of a currency equals 1 US dollar. The extension first divides the price by the rate of its currency (giving dollars), then multiplies by the rate of your currency:

`converted price = price ÷ source rate × target rate`

Example with made-up round rates (1 USD = 0.90 EUR and 1 USD = 0.80 GBP), converting €20 to British pounds:

1. €20 ÷ 0.90 = $22.22
2. $22.22 × 0.80 = £17.78 (calculated without rounding in between)

| Stays on your device | Seen by the rate provider |
| --- | --- |
| Page content and addresses | Your IP address |
| The prices you look at | The time of the request |
| Your chosen currency and settings | Standard browser request data |

**Why this matters**

- **All rates are downloaded at once**, not only the ones you need. A single request returns about 160 currencies, each expressed against the US dollar (USD is just the reference point).
- So the request is identical for everyone: the provider cannot tell which currency you chose or which prices you saw. The conversion happens on your device.
- Rates are cached, so browsing more pages does not mean more requests.
- There is no account, analytics or advertising.

**What to be aware of:** the extension needs access to the pages you visit so it can find and replace prices. A website can also notice that its prices were changed on your screen.

**Check it yourself:** open `chrome://extensions`, go to the extension’s **Details**, open the **service worker** inspector and watch the **Network** tab. The source code is all here. See also [PRIVACY.md](PRIVACY.md).

## Exchange rates

[Rates By Exchange Rate API](https://www.exchangerate-api.com)

Rates are updated once a day and are for information only. Your bank, card or shop may use a different rate and charge fees.

## Limitations

- Prices in images, PDFs and shadow DOM components are not converted.
- Symbols such as “$”, “¥” and “kr” are ambiguous and may be read as the wrong currency.
- Prices split across several page elements may be missed or misread. Check the original before buying.

## Contributing

Bug reports are welcome, ideally with the page address and the price that was misread. Translation fixes are welcome too.

## License

[GPL-3.0](LICENSE)
