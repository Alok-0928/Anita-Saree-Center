# How to add a new saree

You need 4 photos and 5 minutes. You only touch **one folder of photos** and **one file**.

## Step 1: Take 4 photos

Square photos work best (about 1200 × 1200, JPG).

| Photo | Put it in this folder |
|---|---|
| Saree folded (main photo) | `public/Saree-Website-Images/01-Product-Photos` |
| Model wearing it | `public/Saree-Website-Images/02-Model-Photos` |
| Close-up of border or work | `public/Saree-Website-Images/03-Fabric-Closeups` |
| Folded, from another side | `public/Saree-Website-Images/04-Bonus-Product-Angles` |

**Give all 4 photos the same name.** Use small letters and dashes, no spaces.
Example: `12-red-zari-georgette.jpg` in all four folders.

Do not worry about file size. The website makes small copies by itself.

## Step 2: Add the saree to the list

1. Open `src/content/sarees.json`.
2. Copy one full saree, from `{` to `}`.
3. Paste it at the end, before the last `]`.
4. **Put a comma** after the `}` of the saree above it. Do not put a comma after the last one.
5. Change the details:

| Name | What to write |
|---|---|
| `id` | A new number, like `"12"`. Never use the same number twice |
| `slug` | The page address: small letters and dashes, like `"red-zari-georgette"` |
| `name` | The name customers see |
| `collection` | One of: `rangeen-zari`, `shringar-stone`, `embroidered`, `basmati-siroski`, `bandhani` |
| `occasions` | One or more of: `"Wedding"`, `"Festive"`, `"Party"`, `"Haldi & Mehendi"`, `"Daily"` |
| `colour` | The colour in your words |
| `colourGroup` | For the colour filter: `Pink`, `Orange`, `Yellow`, `Green`, `Blue` or `Purple` |
| `fabric`, `work` | Short and true, like `"Georgette"` |
| `price` | Selling price, only the number: `1250` |
| `mrp` | MRP, only the number: `1599` |
| `stock` | How many pieces you have: `5` |
| `isNew` | `true` shows it in New Arrivals. `false` removes it |
| `isBestseller` | `true` shows it in Bestsellers |
| `description`, `care` | 2 or 3 honest sentences |
| `sareeLength`, `blousePiece` | Like `"5.5 m"` and `"0.8 m"` |
| `photo` | The photo name from Step 1: `"12-red-zari-georgette.jpg"` |
| `addedOn` | Today's date: `"2027-01-15"` (year-month-day) |

## Step 3: Check and publish

Run `npm run build`. If something is wrong, it stops and tells you what, for example "Photo not found".
If it finishes, the saree is ready to publish.

## Everyday changes (same file)

- **Change a price:** edit `price` or `mrp`. The "% off" updates itself.
- **Sold one:** lower `stock`. At 3 or less it says "Only 3 left". At `0` it says "Out of stock".
- **Remove a saree:** delete it from `{` to `}` with its comma.

The website does not lower `stock` by itself when an order comes on WhatsApp. Please update it.

Phone number, address, coupons, shipping and add-on prices are in `src/config/store.ts`.
